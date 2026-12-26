import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  auditLogTable,
  bankFundAdditionsTable,
  banksTable,
  branchesTable,
  containerExpensePaymentsTable,
  containersTable,
  containerTimelineTable,
  customsChargesTable,
  deliveryChargesTable,
  operationsChargesTable,
  sectionApprovalsTable,
  shipmentsTable,
  shippingChargesTable,
  terminalChargesTable,
  usersTable,
  workflowNotificationsTable,
} from "@workspace/db";
import { eq, inArray, like } from "drizzle-orm";

// Retest batch 5 (owner standing yes 2026-12-25, owner answer Q5).

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0;
let otherBranchId = 0;
let bankId = 0;
let containerId = 0;
let otherContainerId = 0;
const agents: Record<string, { agent: ReturnType<typeof request.agent>; csrf: string }> = {};

async function makeUser(key: string, authorityLevel: string, userBranch: number) {
  const email = `b5-${key}-${suffix}@example.test`;
  await db.insert(usersTable).values({
    name: `B5 ${key}`, email, passwordHash: await bcrypt.hash(password, 10), role: authorityLevel, authorityLevel,
    jobFunction: "general_staff", workspaceAccess: "[]", accessProfileMigratedAt: new Date(), branchId: userBranch,
  });
  const agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login ${key} failed: ${login.status}`);
  agents[key] = { agent, csrf: (await agent.get("/api/auth/csrf")).body.token };
}
const post = (key: string, url: string, body: unknown = {}) => agents[key].agent.post(url).set("X-CSRF-Token", agents[key].csrf).set("X-Branch-Id", String(branchId)).send(body as object);
const get = (key: string, url: string) => agents[key].agent.get(url).set("X-Branch-Id", String(branchId));

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable).values({ name: `B5 ${suffix}`, shortCode: `B5${suffix.slice(-5)}` }).returning({ id: branchesTable.id });
  branchId = branch.id;
  const [other] = await db.insert(branchesTable).values({ name: `B5 Other ${suffix}`, shortCode: `B5O${suffix.slice(-5)}` }).returning({ id: branchesTable.id });
  otherBranchId = other.id;
  const [bank] = await db.insert(banksTable).values({ name: `B5 Bank ${suffix}`, branchId }).returning({ id: banksTable.id });
  bankId = bank.id;
  await db.insert(bankFundAdditionsTable).values({ bankId, amount: "1000000.00", branchId, reference: `B5-FUND-${suffix}` });
  const [c] = await db.insert(containersTable).values({
    branchId, containerNumber: `BFIV${suffix.slice(-7)}`, blNumber: `B5-BL-${suffix}`, customerName: "B5 QA",
    status: "documentation", clearingCharges: "300000", verifiedAt: new Date(),
  }).returning({ id: containersTable.id });
  containerId = c.id;
  const [oc] = await db.insert(containersTable).values({
    branchId: otherBranchId, containerNumber: `BFIO${suffix.slice(-7)}`, blNumber: `B5-OBL-${suffix}`, customerName: "B5 Other",
    status: "documentation", clearingCharges: "0",
  }).returning({ id: containersTable.id });
  otherContainerId = oc.id;
  await makeUser("owner", "super_admin", branchId);
  await makeUser("admin", "admin", branchId);
});

afterAll(async () => {
  const ids = [containerId, otherContainerId];
  await db.delete(containerExpensePaymentsTable).where(inArray(containerExpensePaymentsTable.containerId, ids));
  for (const t of [shippingChargesTable, customsChargesTable, terminalChargesTable, deliveryChargesTable, operationsChargesTable]) {
    await db.delete(t).where(inArray(t.containerId, ids));
  }
  await db.delete(sectionApprovalsTable).where(inArray(sectionApprovalsTable.containerId, ids));
  await db.delete(containerTimelineTable).where(inArray(containerTimelineTable.containerId, ids));
  await db.delete(auditLogTable).where(inArray(auditLogTable.containerId, ids));
  await db.delete(workflowNotificationsTable).where(inArray(workflowNotificationsTable.branchId, [branchId, otherBranchId]));
  await db.delete(containersTable).where(inArray(containersTable.id, ids));
  await db.delete(shipmentsTable).where(inArray(shipmentsTable.branchId, [branchId, otherBranchId]));
  await db.delete(bankFundAdditionsTable).where(eq(bankFundAdditionsTable.bankId, bankId));
  await db.delete(banksTable).where(eq(banksTable.id, bankId));
  await db.delete(usersTable).where(like(usersTable.email, `%${suffix}%`));
  await db.delete(branchesTable).where(inArray(branchesTable.id, [branchId, otherBranchId]));
});

describe("RT-27 and Q5: cost sections", () => {
  it("refuses an empty section, then allows it once an amount is entered", async () => {
    const empty = await post("admin", `/api/containers/${containerId}/sections/shipping/submit`);
    expect(empty.status).toBe(400);
    expect(empty.body.error).toContain("Enter at least one amount");
    await db.insert(shippingChargesTable).values({ containerId, branchId, shippingCompany: "80000" })
      .onConflictDoUpdate({ target: shippingChargesTable.containerId, set: { shippingCompany: "80000" } });
    const ok = await post("admin", `/api/containers/${containerId}/sections/shipping/submit`);
    expect(ok.status, JSON.stringify(ok.body)).toBe(200);
  });

  it("only the Owner can unlock approved costs (owner answer Q5)", async () => {
    expect((await post("owner", `/api/containers/${containerId}/sections/shipping/approve`)).status).toBe(200);
    const byAdmin = await post("admin", `/api/containers/${containerId}/sections/shipping/unlock`);
    expect(byAdmin.status).toBe(403);
    expect(byAdmin.body.error).toContain("Only the Owner");
    expect((await post("owner", `/api/containers/${containerId}/sections/shipping/unlock`)).status).toBe(200);
  });
});

describe("RT-31: over-budget warning", () => {
  it("records a payment above the budget and warns by how much", async () => {
    const res = await post("admin", "/api/container-expense-payments/batch", {
      items: [{ containerId, amount: 100000 }], section: "shipping", bankId, paymentMethod: "bank", reference: `B5-CP-${suffix}`,
    });
    expect(res.status, JSON.stringify(res.body)).toBe(201);
    expect(res.body.warnings).toHaveLength(1);
    expect(res.body.warnings[0]).toContain("₦20,000 over the budget");
    const within = await post("admin", "/api/container-expense-payments/batch", {
      items: [{ containerId, amount: 1000 }], section: "operations", bankId, paymentMethod: "bank", reference: `B5-CP2-${suffix}`,
    });
    expect(within.body.warnings[0]).toContain("no operations budget");
  });
});

describe("RT-23: timeline shows the main steps", () => {
  it("includes approvals from the Audit Trail without money amounts, and stays inside the branch", async () => {
    const res = await get("admin", `/api/containers/${containerId}/timeline`);
    expect(res.status).toBe(200);
    const titles = res.body.map((e: { title: string }) => e.title);
    expect(titles).toContain("Costs approved");
    expect(titles).toContain("Costs unlocked");
    const fromAudit = res.body.filter((e: { id: number }) => e.id < 0);
    expect(fromAudit.length).toBeGreaterThan(0);
    expect(JSON.stringify(fromAudit)).not.toMatch(/₦|100000|80000/);
    const outside = await get("admin", `/api/containers/${otherContainerId}/timeline`);
    expect(outside.status).toBe(404);
  });
});

describe("RT-57: branch edit and switching off", () => {
  it("says to use Deactivate instead of silently ignoring isActive=false", async () => {
    const res = await agents.owner.agent.patch(`/api/branches/${otherBranchId}`).set("X-CSRF-Token", agents.owner.csrf).send({ isActive: false });
    expect(res.status).toBe(400);
    expect(res.body.error).toContain("Deactivate");
    const unchanged = await agents.owner.agent.patch(`/api/branches/${otherBranchId}`).set("X-CSRF-Token", agents.owner.csrf).send({ isActive: true, location: "Apapa" });
    expect(unchanged.status).toBe(200);
  });
});
