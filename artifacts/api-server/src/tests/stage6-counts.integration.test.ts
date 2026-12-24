import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import { db, pool, branchesTable, usersTable, clientsTable, invoicesTable, invoicePaymentsTable, clientDepositsTable, banksTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

// Stage 6 (owner approved 2026-12-24): fix 4 overdue card, fix 24 client wallet balance.
const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0, userId = 0, clientId = 0, bankId = 0;
let agent: ReturnType<typeof request.agent>;

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable).values({ name: `Stage6 ${suffix}`, shortCode: "IS6" }).returning({ id: branchesTable.id });
  branchId = branch.id;
  const email = `stage6-admin-${suffix}@example.test`;
  const [user] = await db.insert(usersTable).values({ name: "Stage6 Admin", email, passwordHash: await bcrypt.hash(password, 10), role: "admin",
    authorityLevel: "admin", jobFunction: "general_staff", workspaceAccess: "[]", accessProfileMigratedAt: new Date(), branchId }).returning({ id: usersTable.id });
  userId = user.id;
  const [client] = await db.insert(clientsTable).values({ name: `Stage6 Client ${suffix}`, branchId }).returning({ id: clientsTable.id });
  clientId = client.id;
  const [bank] = await db.insert(banksTable).values({ name: `Stage6 Bank ${suffix}`, branchId }).returning({ id: banksTable.id });
  bankId = bank.id;
  agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login failed ${login.status}`);
});

afterAll(async () => {
  await pool.query("DELETE FROM payment_schedules WHERE branch_id=$1", [branchId]);
  const invoices = await db.select({ id: invoicesTable.id }).from(invoicesTable).where(eq(invoicesTable.clientId, clientId));
  if (invoices.length) await db.delete(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, invoices.map((i) => i.id)));
  await db.delete(invoicesTable).where(eq(invoicesTable.clientId, clientId));
  await db.delete(clientDepositsTable).where(eq(clientDepositsTable.clientId, clientId));
  await db.delete(clientsTable).where(eq(clientsTable.id, clientId));
  await db.delete(banksTable).where(eq(banksTable.id, bankId));
  await db.delete(usersTable).where(eq(usersTable.id, userId));
  await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

describe("6.1 fix 4: overdue card matches the overdue tab", () => {
  it("a fully paid schedule with a past date is not overdue; an unpaid one is", async () => {
    const insert = (status: string) => pool.query(`INSERT INTO payment_schedules(branch_id,schedule_date,vendor_beneficiary,description,amount_requested,amount_approved,amount_paid,status)
      VALUES($1, now() - interval '10 days','Stage6 vendor','Stage6 test',100,100,$2,$3)`, [branchId, status === "paid" ? 100 : 0, status]);
    await insert("paid"); await insert("paid"); await insert("approved");
    const res = await agent.get("/api/payment-schedules").set("X-Branch-Id", String(branchId));
    expect(res.status).toBe(200);
    expect(res.body.summary.overdueSchedules).toBe(1);
    expect(res.body.summary.bucketCounts.overdue).toBe(1);
    const paidRows = (res.body.schedules ?? res.body.data ?? []).filter((s: { status: string }) => s.status === "paid");
    expect(paidRows.every((s: { overdueDays: number }) => s.overdueDays === 0)).toBe(true);
  });
});

describe("6.3 fix 24: client wallet balance", () => {
  it("a client who paid an invoice directly by bank is not shown as owing", async () => {
    await db.insert(clientDepositsTable).values({ clientId, branchId, amount: "100000.00", allocatedAmount: "0", paymentMethod: "Bank Transfer", reference: `S6-DEP-${suffix}` });
    const [inv] = await db.insert(invoicesTable).values({ branchId, clientId, invoiceNumber: `S6-${suffix}`, status: "paid", subtotal: "161250", total: "161250" }).returning({ id: invoicesTable.id });
    await db.insert(invoicePaymentsTable).values({ invoiceId: inv.id, branchId, bankId, amount: "161250", paymentMethod: "bank" });
    const res = await agent.get(`/api/clients/${clientId}/wallet-summary`).set("X-Branch-Id", String(branchId));
    expect(res.status).toBe(200);
    expect(res.body.stillOwed).toBe(0);
    expect(res.body.balance).toBe(100000); // unused deposit, nothing owed
  });

  it("an unpaid part of an invoice shows as owed and reduces the balance", async () => {
    const [inv] = await db.insert(invoicesTable).values({ branchId, clientId, invoiceNumber: `S6B-${suffix}`, status: "sent", subtotal: "150000", total: "150000" }).returning({ id: invoicesTable.id });
    await db.insert(invoicePaymentsTable).values({ invoiceId: inv.id, branchId, bankId, amount: "20000", paymentMethod: "bank" });
    const res = await agent.get(`/api/clients/${clientId}/wallet-summary`).set("X-Branch-Id", String(branchId));
    expect(res.body.stillOwed).toBe(130000);
    expect(res.body.balance).toBe(-30000);
  });
});
