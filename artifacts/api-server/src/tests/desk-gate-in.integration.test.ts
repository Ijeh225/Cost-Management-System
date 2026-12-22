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

// Fixes 17 + 19 (2026-12-22 live test step 42): a fully released job whose real
// stage is still Transire must reach Gate-In through the Terminal Manager's
// desk, without an Admin. The desk list must show its real stage and list it once.

type PipelineEntry = { id: number; status: string; actualStatus?: string };

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
const released = new Date("2026-12-21T10:00:00Z");
let branchId = 0;
let managerId = 0;
let containerId = 0;
let agent: ReturnType<typeof request.agent>;
let csrf = "";

async function gateInGroup(): Promise<PipelineEntry[]> {
  const res = await agent.get("/api/containers/pipeline").set("X-Branch-Id", String(branchId));
  expect(res.status).toBe(200);
  return ((res.body.stages?.gate_in ?? []) as PipelineEntry[]).filter(entry => entry.id === containerId);
}

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable)
    .values({ name: `Desk Gate-In ${suffix}`, shortCode: "IDG" })
    .returning({ id: branchesTable.id });
  branchId = branch.id;

  const email = `desk-gate-in-tm-${suffix}@example.test`;
  const [manager] = await db.insert(usersTable).values({
    name: "Desk Gate-In Terminal Manager",
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "staff",
    authorityLevel: "staff",
    jobFunction: "terminal_manager",
    workspaceAccess: JSON.stringify(["terminal_manager"]),
    accessProfileMigratedAt: new Date(),
    branchId,
  }).returning({ id: usersTable.id });
  managerId = manager.id;

  const [container] = await db.insert(containersTable).values({
    branchId,
    containerNumber: `IDGU${suffix.slice(-7)}`,
    blNumber: `IDG-BL-${suffix}`,
    customerName: "Desk Gate-In QA",
    status: "transire_processing",
    verifiedAt: released,
    paarNumber: `PAAR/IDG/${suffix}`,
    paarReleasedAt: released,
    transireReleasedAt: released,
    doReleasedAt: released,
    tdoReleasedAt: released,
    pulloutReleasedAt: released,
  }).returning({ id: containersTable.id });
  containerId = container.id;

  agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`Test login failed: ${login.status} ${JSON.stringify(login.body)}`);
  csrf = (await agent.get("/api/auth/csrf")).body.token;
});

afterAll(async () => {
  if (containerId) {
    await db.delete(workflowNotificationsTable).where(eq(workflowNotificationsTable.containerId, containerId));
    await db.delete(auditLogTable).where(eq(auditLogTable.containerId, containerId));
    await db.delete(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
    await db.delete(containersTable).where(inArray(containersTable.id, [containerId]));
  }
  if (branchId) await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  if (managerId) await db.delete(usersTable).where(eq(usersTable.id, managerId));
  if (branchId) await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

describe("Terminal Manager moves a fully released job to Gate-In", () => {
  it("lists the waiting job once under Gate-In with its real stage", async () => {
    const entries = await gateInGroup();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ status: "gate_in", actualStatus: "transire_processing" });
  });

  it("refuses skipping straight to Examination", async () => {
    const res = await agent.patch(`/api/containers/${containerId}/status`)
      .set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", csrf)
      .send({ status: "examination" });
    expect(res.status).toBe(403);
  });

  it("moves the job to Gate-In through the desk action, without an Admin", async () => {
    const res = await agent.patch(`/api/containers/${containerId}/status`)
      .set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", csrf)
      .send({ status: "gate_in" });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("gate_in");
  });

  it("still lists the job only once after it really reaches Gate-In", async () => {
    const entries = await gateInGroup();
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ status: "gate_in", actualStatus: "gate_in" });
  });
});
