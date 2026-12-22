import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  auditLogTable,
  branchesTable,
  containerExpensePaymentsTable,
  containersTable,
  customsChargesTable,
  dutyPaymentTransactionsTable,
  shipmentsTable,
  usersTable,
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

// Fix 26 (2026-12-22 live test): duty paid on the Duty Payments page must count
// as money paid out for the container's Customs section, net of reversals.
// Fix 29: the disbursement reconciliation report budget must count only real cost
// fields, not branchId or the duty paid / not paid split.
// Fixes 21, 34, 36: Duty Paid changes only through the Duty Payments page; typed
// values are ignored, Not Paid is derived, and Customs container payments never
// change Duty Paid.

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0;
let adminId = 0;
let containerId = 0;
let ruleContainerId = 0;
let csrf = "";
let agent: ReturnType<typeof request.agent>;

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable)
    .values({ name: `Duty Disbursed ${suffix}`, shortCode: "IDD" })
    .returning({ id: branchesTable.id });
  branchId = branch.id;

  const [admin] = await db.insert(usersTable).values({
    name: "Duty Disbursed Admin",
    email: `duty-disbursed-admin-${suffix}@example.test`,
    passwordHash: await bcrypt.hash(password, 10),
    role: "admin",
    authorityLevel: "admin",
    jobFunction: "general_staff",
    workspaceAccess: JSON.stringify([]),
    accessProfileMigratedAt: new Date(),
    branchId,
  }).returning({ id: usersTable.id });
  adminId = admin.id;

  const [container] = await db.insert(containersTable).values({
    branchId,
    containerNumber: `IDDU${suffix.slice(-7)}`,
    blNumber: `IDD-BL-${suffix}`,
    customerName: "Duty Disbursed QA",
    status: "closed",
  }).returning({ id: containersTable.id });
  containerId = container.id;

  await db.insert(customsChargesTable).values({
    branchId,
    containerId,
    duty: "250000",
    dutyPaid: "250000",
    dutyNotPaid: "0",
  });

  // Payment, its linked reversal, then the correct payment again.
  const [first] = await db.insert(dutyPaymentTransactionsTable).values({
    branchId, containerId, amount: "250000", entryType: "payment", paymentMethod: "cash", reference: "IDD-001",
  }).returning({ id: dutyPaymentTransactionsTable.id });
  await db.insert(dutyPaymentTransactionsTable).values([
    { branchId, containerId, amount: "-250000", entryType: "reversal", reversalOfTransactionId: first.id, reversalReason: "test", paymentMethod: "cash", reference: "IDD-REV-001" },
    { branchId, containerId, amount: "250000", entryType: "payment", paymentMethod: "cash", reference: "IDD-002" },
  ]);

  agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email: `duty-disbursed-admin-${suffix}@example.test`, password });
  if (login.status !== 200) throw new Error(`Test login failed: ${login.status} ${JSON.stringify(login.body)}`);
  csrf = (await agent.get("/api/auth/csrf")).body.token;

  const [ruleContainer] = await db.insert(containersTable).values({
    branchId,
    containerNumber: `IDDR${suffix.slice(-7)}`,
    blNumber: `IDD-RULE-BL-${suffix}`,
    customerName: "Duty Rule QA",
    status: "duty_payment",
  }).returning({ id: containersTable.id });
  ruleContainerId = ruleContainer.id;
  await db.insert(customsChargesTable).values({
    branchId, containerId: ruleContainerId, duty: "300000", dutyPaid: "100000", dutyNotPaid: "1",
  });
});

afterAll(async () => {
  const ids = [containerId, ruleContainerId].filter(Boolean);
  if (ids.length) {
    await db.delete(containerExpensePaymentsTable).where(inArray(containerExpensePaymentsTable.containerId, ids));
    await db.delete(auditLogTable).where(inArray(auditLogTable.containerId, ids));
    await db.delete(dutyPaymentTransactionsTable).where(inArray(dutyPaymentTransactionsTable.containerId, ids));
    await db.delete(customsChargesTable).where(inArray(customsChargesTable.containerId, ids));
    await db.delete(containersTable).where(inArray(containersTable.id, ids));
  }
  // Creating a container also creates its shipment (BL) record.
  if (branchId) await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  if (adminId) await db.delete(usersTable).where(eq(usersTable.id, adminId));
  if (branchId) await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

describe("container money summary counts duty paid on the Duty Payments page", () => {
  it("shows net duty as Customs paid with nothing outstanding", async () => {
    const res = await agent.get(`/api/containers/${containerId}/expense-payments/by-section`).set("X-Branch-Id", String(branchId));
    expect(res.status).toBe(200);
    const customs = res.body.find((row: { section: string }) => row.section === "customs");
    expect(customs).toMatchObject({ charged: 250000, paid: 250000, outstanding: 0 });
  });

  it("includes net duty in the container reconciliation once", async () => {
    const res = await agent.get(`/api/containers/${containerId}/reconciliation`).set("X-Branch-Id", String(branchId));
    expect(res.status).toBe(200);
    const customs = res.body.sections.find((row: { section: string }) => row.section === "customs");
    expect(customs).toMatchObject({ budgeted: 250000, disbursed: 250000, variance: 0 });
    expect(res.body.totals).toMatchObject({ budgeted: 250000, disbursed: 250000, variance: 0 });
  });

  it("budgets the container in the disbursement reconciliation report from real cost fields only", async () => {
    const res = await agent.get("/api/reports/disbursement-reconciliation").set("X-Branch-Id", String(branchId));
    expect(res.status).toBe(200);
    const row = res.body.rows.find((item: { containerId: number }) => item.containerId === containerId);
    expect(row).toBeDefined();
    expect(row.sections.customs).toMatchObject({ budgeted: 250000, disbursed: 250000, variance: 0 });
    expect(row.totals).toMatchObject({ budgeted: 250000, disbursed: 250000, variance: 0 });
  });
});

describe("duty paid changes only through the Duty Payments page", () => {
  async function storedCustoms() {
    const [row] = await db.select().from(customsChargesTable).where(eq(customsChargesTable.containerId, ruleContainerId));
    return { duty: Number(row.duty), dutyPaid: Number(row.dutyPaid), dutyNotPaid: Number(row.dutyNotPaid), valuation: Number(row.valuation) };
  }

  it("ignores typed Duty Paid / Not Paid when the Customs box is saved and derives Not Paid", async () => {
    const res = await agent.put(`/api/containers/${ruleContainerId}/charges`)
      .set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", csrf)
      .send({ section: "customs", customs: { duty: 300000, dutyPaid: 999999, dutyNotPaid: 5, valuation: 15000 } });
    expect(res.status).toBe(200);
    expect(await storedCustoms()).toEqual({ duty: 300000, dutyPaid: 100000, dutyNotPaid: 200000, valuation: 15000 });
  });

  it("recalculates Not Paid when the assessed duty changes", async () => {
    const res = await agent.put(`/api/containers/${ruleContainerId}/charges`)
      .set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", csrf)
      .send({ section: "customs", customs: { duty: 80000, valuation: 15000 } });
    expect(res.status).toBe(200);
    expect(await storedCustoms()).toMatchObject({ duty: 80000, dutyPaid: 100000, dutyNotPaid: 0 });
  });

  it("does not change Duty Paid when a Customs payment is logged on Container Payments", async () => {
    const before = await storedCustoms();
    const res = await agent.post("/api/container-expense-payments/batch")
      .set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", csrf)
      .send({ items: [{ containerId: ruleContainerId, amount: 15000 }], section: "customs", paymentMethod: "cash", reference: `IDD-VAL-${suffix}` });
    expect(res.status).toBe(201);
    expect(await storedCustoms()).toEqual(before);
  });
});
