import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  auditLogTable,
  branchesTable,
  containersTable,
  customsChargesTable,
  shipmentsTable,
  usersTable,
  workflowNotificationsTable,
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

// Fixes 38-41 (owner 2026-12-22): follow-up note starts fresh at each stage,
// old values kept in the audit history; a closed job's note cannot change.
// (Setup shared with the stage-followup test.)
// Fix 33 (owner rule 2026-12-22): a job closes only when its empty is returned to
// the shipping line, with the date and the container card (EIR) number. An empty
// brought back to the terminal (Empty Gate-In / Gate-Out) does not count, and the
// rule applies to administrators too.

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
const released = new Date("2026-12-21T10:00:00Z");
let branchId = 0;
const userIds: number[] = [];
const containerIds: number[] = [];
let deliveryJobId = 0;
let adminJobId = 0;
type Session = { agent: ReturnType<typeof request.agent>; csrf: string };
let delivery: Session;
let admin: Session;

async function login(email: string): Promise<Session> {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").send({ email, password });
  if (res.status !== 200) throw new Error(`Test login failed: ${res.status} ${JSON.stringify(res.body)}`);
  return { agent, csrf: (await agent.get("/api/auth/csrf")).body.token };
}

function send(session: Session, method: "patch" | "post", url: string, body: object = {}) {
  return session.agent[method](url).set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", session.csrf).send(body);
}

async function job(id: number) {
  const [row] = await db.select().from(containersTable).where(eq(containersTable.id, id));
  return row;
}

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable)
    .values({ name: `Stage Followup ${suffix}`, shortCode: "ISF" })
    .returning({ id: branchesTable.id });
  branchId = branch.id;

  const passwordHash = await bcrypt.hash(password, 10);
  const users = await db.insert(usersTable).values([
    {
      name: "Stage Followup Desk", email: `stage-followup-desk-${suffix}@example.test`, passwordHash,
      role: "staff", authorityLevel: "staff", jobFunction: "delivery",
      workspaceAccess: JSON.stringify(["delivery"]), accessProfileMigratedAt: new Date(), branchId,
    },
    {
      name: "Stage Followup Admin", email: `stage-followup-admin-${suffix}@example.test`, passwordHash,
      role: "admin", authorityLevel: "admin", jobFunction: "general_staff",
      workspaceAccess: JSON.stringify([]), accessProfileMigratedAt: new Date(), branchId,
    },
  ]).returning({ id: usersTable.id });
  userIds.push(...users.map(u => u.id));

  const ready = {
    branchId, customerName: "Stage Followup QA", verifiedAt: released,
    paarNumber: `PAAR/ISF/${suffix}`, paarReleasedAt: released, transireReleasedAt: released,
    doReleasedAt: released, tdoReleasedAt: released, pulloutReleasedAt: released,
  };
  const jobs = await db.insert(containersTable).values([
    { ...ready, containerNumber: `ISFU${suffix.slice(-7)}`, blNumber: `ISF-BL-${suffix}`, status: "documentation" },
    { ...ready, containerNumber: `ISFA${suffix.slice(-7)}`, blNumber: `ISF-ADM-BL-${suffix}`, status: "closed" },
  ]).returning({ id: containersTable.id });
  containerIds.push(...jobs.map(j => j.id));
  [deliveryJobId, adminJobId] = containerIds;

  delivery = await login(`stage-followup-desk-${suffix}@example.test`);
  admin = await login(`stage-followup-admin-${suffix}@example.test`);
});

afterAll(async () => {
  if (containerIds.length) {
    await db.delete(workflowNotificationsTable).where(inArray(workflowNotificationsTable.containerId, containerIds));
    await db.delete(auditLogTable).where(inArray(auditLogTable.containerId, containerIds));
    await db.delete(customsChargesTable).where(inArray(customsChargesTable.containerId, containerIds));
    await db.delete(containersTable).where(inArray(containersTable.id, containerIds));
  }
  if (branchId) await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  if (userIds.length) await db.delete(usersTable).where(inArray(usersTable.id, userIds));
  if (branchId) await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

describe("stage follow-up note (stage owner, next action, due date, delay reason)", () => {
  it("clears the note when the job moves to the next stage and keeps the old values in the history", async () => {
    const note = { stageOwner: "Docs Officer A", nextAction: "Chase PAAR", nextActionDueDate: "2026-12-20", delayReason: "Waiting for customs portal" };
    expect((await send(admin, "patch", `/api/containers/${deliveryJobId}`, note)).status).toBe(200);
    await db.update(containersTable).set({ stageEnteredAt: new Date("2026-12-01T00:00:00Z") }).where(eq(containersTable.id, deliveryJobId));
    const res = await send(admin, "patch", `/api/containers/${deliveryJobId}/status`, { status: "duty_assessment" });
    expect(res.status).toBe(200);
    const row = await job(deliveryJobId);
    expect(row).toMatchObject({ status: "duty_assessment", stageOwner: null, nextAction: null, nextActionDueDate: null, delayReason: null });
    expect(new Date(row.stageEnteredAt!).getTime()).toBeGreaterThan(new Date("2026-12-02T00:00:00Z").getTime());
    const history = await db.select().from(auditLogTable).where(eq(auditLogTable.containerId, deliveryJobId));
    const cleared = history.find(h => h.action === "stage_followup_cleared");
    expect(cleared?.reason).toContain("Waiting for customs portal");
    expect(cleared?.reason).toContain("Docs Officer A");
  });

  it("starts the Registered stage fresh when a job is verified (fix 44)", async () => {
    const [created] = await db.insert(containersTable).values({
      branchId, customerName: "Stage Followup QA", containerNumber: `ISFV${suffix.slice(-7)}`, blNumber: `ISF-VER-BL-${suffix}`,
      status: "pending_verification", verificationOfficerIds: JSON.stringify([userIds[1]]),
      stageEnteredAt: new Date("2026-11-01T00:00:00Z"), delayReason: "TEST waiting for customer papers",
    }).returning({ id: containersTable.id });
    containerIds.push(created.id);
    const res = await send(admin, "post", `/api/containers/${created.id}/verify`);
    expect(res.status).toBe(200);
    const row = await job(created.id);
    expect(row.status).toBe("registered");
    expect(row.delayReason).toBeNull();
    expect(new Date(row.stageEnteredAt!).getTime()).toBeGreaterThan(new Date("2026-12-01T00:00:00Z").getTime());
  });

  it("refuses to change the follow-up note of a closed job but still allows delivery record corrections", async () => {
    const res = await send(admin, "patch", `/api/containers/${adminJobId}`, { delayReason: "late note" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("JOB_CLOSED");
    expect((await job(adminJobId)).delayReason).toBeNull();
    expect((await send(admin, "patch", `/api/containers/${adminJobId}`, { emptyReturnEir: "EIR-CORRECTED-1" })).status).toBe(200);
  });
});
