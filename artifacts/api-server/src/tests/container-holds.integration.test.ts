import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import { db, pool, auditLogTable, branchesTable, containersTable, customsChargesTable, shipmentsTable, usersTable, workflowNotificationsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

// Hold button (RT-22, owner approved 2026-12-28).
const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
const released = new Date("2026-12-21T10:00:00Z");
const branchIds: number[] = [];
const userIds: number[] = [];
const containerIds: number[] = [];
let heldId = 0;
let otherBranchContainer = 0;
type Agent = { agent: ReturnType<typeof request.agent>; csrf: string; branchId: number };
let manager: Agent; let delivery: Agent; let outsider: Agent;

async function makeUser(name: string, branchId: number, workspace: string): Promise<Agent> {
  const email = `hold-${workspace}-${branchId}-${suffix}@example.test`;
  const [user] = await db.insert(usersTable).values({
    name, email, passwordHash: await bcrypt.hash(password, 10), role: "staff", authorityLevel: "staff",
    jobFunction: workspace, workspaceAccess: JSON.stringify([workspace]), accessProfileMigratedAt: new Date(), branchId,
  }).returning({ id: usersTable.id });
  userIds.push(user.id);
  const agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login failed ${login.status}`);
  return { agent, csrf: (await agent.get("/api/auth/csrf")).body.token, branchId };
}
async function makeContainer(branchId: number, status: string) {
  const [c] = await db.insert(containersTable).values({
    branchId, containerNumber: `HOLD${String(containerIds.length)}${suffix.slice(-6)}`, blNumber: `HOLD-BL-${containerIds.length}-${suffix}`,
    customerName: "Hold QA", status, verifiedAt: released, paarNumber: `PAAR/HOLD/${containerIds.length}/${suffix}`,
    paarReleasedAt: released, transireReleasedAt: released, doReleasedAt: released, tdoReleasedAt: released, pulloutReleasedAt: released,
  }).returning({ id: containersTable.id });
  containerIds.push(c.id);
  return c.id;
}
const send = (a: Agent, method: "post" | "patch", path: string, body: unknown) =>
  a.agent[method](`/api${path}`).set("X-Branch-Id", String(a.branchId)).set("X-CSRF-Token", a.csrf).send(body as object);
const get = (a: Agent, path: string) => a.agent.get(`/api${path}`).set("X-Branch-Id", String(a.branchId));

beforeAll(async () => {
  for (const code of ["IHA", "IHB"]) {
    const [b] = await db.insert(branchesTable).values({ name: `Hold ${code} ${suffix}`, shortCode: code }).returning({ id: branchesTable.id });
    branchIds.push(b.id);
  }
  manager = await makeUser("Hold Terminal Manager", branchIds[0], "terminal_manager");
  delivery = await makeUser("Hold Delivery", branchIds[0], "delivery");
  outsider = await makeUser("Hold Other Branch TM", branchIds[1], "terminal_manager");
  heldId = await makeContainer(branchIds[0], "examination");
  otherBranchContainer = await makeContainer(branchIds[1], "examination");
});

afterAll(async () => {
  if (containerIds.length) {
    await pool.query(`DELETE FROM container_holds WHERE container_id = ANY($1)`, [containerIds]);
    await db.delete(workflowNotificationsTable).where(inArray(workflowNotificationsTable.containerId, containerIds));
    await db.delete(auditLogTable).where(inArray(auditLogTable.containerId, containerIds));
    await db.delete(customsChargesTable).where(inArray(customsChargesTable.containerId, containerIds));
    await db.delete(containersTable).where(inArray(containersTable.id, containerIds));
  }
  if (branchIds.length) await db.delete(shipmentsTable).where(inArray(shipmentsTable.branchId, branchIds));
  if (userIds.length) await db.delete(usersTable).where(inArray(usersTable.id, userIds));
  for (const id of branchIds) await db.delete(branchesTable).where(eq(branchesTable.id, id));
});

describe("Hold button at Examination", () => {
  it("needs a reason and a note", async () => {
    expect((await send(manager, "post", `/containers/${heldId}/hold`, { reason: "customs_query", note: "  " })).status).toBe(400);
    expect((await send(manager, "post", `/containers/${heldId}/hold`, { reason: "made_up", note: "x" })).status).toBe(400);
  });

  it("refuses people without the Terminal Manager desk, and other branches", async () => {
    expect((await send(delivery, "post", `/containers/${heldId}/hold`, { reason: "customs_query", note: "x" })).status).toBe(403);
    expect((await send(outsider, "post", `/containers/${heldId}/hold`, { reason: "customs_query", note: "x" })).status).toBe(404);
    expect((await get(outsider, `/containers/${heldId}/holds`)).status).toBe(404);
  });

  it("only puts a hold on at Examination", async () => {
    const gateIn = await makeContainer(branchIds[0], "gate_in");
    const res = await send(manager, "post", `/containers/${gateIn}/hold`, { reason: "customs_query", note: "x" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("HOLD_WRONG_STAGE");
  });

  it("puts a hold on, once, and tells everyone who can see the job", async () => {
    const res = await send(manager, "post", `/containers/${heldId}/hold`, { reason: "demand_notice", note: "DN raised N450,000", expectedRelease: "2027-01-05" });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ reason: "demand_notice", reasonLabel: "Demand notice / extra duty to pay", note: "DN raised N450,000", expectedRelease: "2027-01-05", days: 0, placedByName: "Hold Terminal Manager" });
    const again = await send(manager, "post", `/containers/${heldId}/hold`, { reason: "other", note: "again" });
    expect(again.status).toBe(409);
    expect(again.body.code).toBe("ALREADY_ON_HOLD");
    const open = await get(delivery, "/container-holds/open");
    expect(open.status).toBe(200);
    expect(open.body.map((h: { containerId: number }) => h.containerId)).toContain(heldId);
    const outsiderOpen = await get(outsider, "/container-holds/open");
    expect(outsiderOpen.body.map((h: { containerId: number }) => h.containerId)).not.toContain(heldId);
    const audit = await db.select().from(auditLogTable).where(eq(auditLogTable.containerId, heldId));
    expect(audit.some(a => a.action === "hold_placed")).toBe(true);
  });

  it("blocks Final Release while held", async () => {
    const res = await send(manager, "patch", `/containers/${heldId}/status`, { status: "final_release" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("CONTAINER_ON_HOLD");
    expect(res.body.error).toContain("Lift the hold first");
    const [row] = await db.select({ status: containersTable.status }).from(containersTable).where(eq(containersTable.id, heldId));
    expect(row.status).toBe("examination");
  });

  it("lifts the hold with a note, then Final Release works, and history is kept", async () => {
    expect((await send(delivery, "post", `/containers/${heldId}/hold/lift`, { note: "x" })).status).toBe(403);
    expect((await send(manager, "post", `/containers/${heldId}/hold/lift`, { note: "" })).status).toBe(400);
    const lifted = await send(manager, "post", `/containers/${heldId}/hold/lift`, { note: "DN paid, Customs released" });
    expect(lifted.status).toBe(200);
    expect(lifted.body).toMatchObject({ liftNote: "DN paid, Customs released", liftedByName: "Hold Terminal Manager" });
    expect((await send(manager, "post", `/containers/${heldId}/hold/lift`, { note: "again" })).body.code).toBe("NOT_ON_HOLD");
    const history = await get(delivery, `/containers/${heldId}/holds`);
    expect(history.body).toMatchObject({ open: null, canHold: false });
    expect(history.body.history).toHaveLength(1);
    const moved = await send(manager, "patch", `/containers/${heldId}/status`, { status: "final_release" });
    expect(moved.status).toBe(200);
    expect(moved.body.status).toBe("final_release");
  });

  it("allows a second hold later, and the other branch's own job is untouched", async () => {
    const res = await send(outsider, "post", `/containers/${otherBranchContainer}/hold`, { reason: "physical_exam", note: "100% exam" });
    expect(res.status).toBe(201);
    expect((await get(manager, `/containers/${otherBranchContainer}/holds`)).status).toBe(404);
  });

  it("warns on Home only after more than 3 days on hold", async () => {
    const onHold = async () => ((await get(outsider, "/intelligence/alerts")).body.alerts as { type: string; containerId?: number; message: string }[])
      .filter(a => a.type === "on_hold" && a.containerId === otherBranchContainer);
    expect(await onHold()).toHaveLength(0);
    await pool.query(`UPDATE container_holds SET placed_at = now() - interval '4 days' WHERE container_id = $1 AND lifted_at IS NULL`, [otherBranchContainer]);
    const alerts = await onHold();
    expect(alerts).toHaveLength(1);
    expect(alerts[0].message).toContain("On hold 4 days at Examination: Physical examination ordered");
    expect(((await get(manager, "/intelligence/alerts")).body.alerts ?? []).some((a: { containerId?: number }) => a.containerId === otherBranchContainer)).toBe(false);
  });
});
