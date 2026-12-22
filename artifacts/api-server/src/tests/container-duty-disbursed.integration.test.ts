import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  branchesTable,
  containersTable,
  customsChargesTable,
  dutyPaymentTransactionsTable,
  shipmentsTable,
  usersTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

// Fix 26 (2026-12-22 live test): duty paid on the Duty Payments page must count
// as money paid out for the container's Customs section, net of reversals.
// Fix 29: the disbursement reconciliation report budget must count only real cost
// fields, not branchId or the duty paid / not paid split.

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0;
let adminId = 0;
let containerId = 0;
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
});

afterAll(async () => {
  if (containerId) {
    await db.delete(dutyPaymentTransactionsTable).where(eq(dutyPaymentTransactionsTable.containerId, containerId));
    await db.delete(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
    await db.delete(containersTable).where(eq(containersTable.id, containerId));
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
