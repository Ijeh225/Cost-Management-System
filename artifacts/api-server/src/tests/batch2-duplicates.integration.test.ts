import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  bankFundAdditionsTable,
  banksTable,
  branchesTable,
  clientsTable,
  containerExpensePaymentsTable,
  containersTable,
  customsChargesTable,
  dutyPaymentTransactionsTable,
  expenseCategoriesTable,
  invoicesTable,
  shipmentsTable,
  usersTable,
  workflowNotificationsTable,
} from "@workspace/db";
import { eq, inArray, like } from "drizzle-orm";

// Retest batch 2 (owner standing yes 2026-12-25): repeated references and names are
// refused with clear messages instead of being accepted or giving "Server error".

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0;
let bankId = 0;
let clientId = 0;
const containerIds: number[] = [];
const userIds: number[] = [];
const extraBranchIds: number[] = [];
const agents: Record<string, { agent: ReturnType<typeof request.agent>; csrf: string }> = {};

async function makeUser(key: string, authorityLevel: string) {
  const email = `b2-${key}-${suffix}@example.test`;
  const [user] = await db.insert(usersTable).values({
    name: `B2 ${key}`, email, passwordHash: await bcrypt.hash(password, 10), role: authorityLevel, authorityLevel,
    jobFunction: "general_staff", workspaceAccess: "[]", accessProfileMigratedAt: new Date(), branchId,
  }).returning({ id: usersTable.id });
  userIds.push(user.id);
  const agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login ${key} failed: ${login.status}`);
  agents[key] = { agent, csrf: (await agent.get("/api/auth/csrf")).body.token };
}

async function makeContainer(n: number) {
  const [c] = await db.insert(containersTable).values({
    branchId, clientId, containerNumber: `BTWO${suffix.slice(-6)}${n}`, blNumber: `B2-BL-${suffix}-${n}`,
    customerName: "B2 QA", status: "duty_payment", clearingCharges: "100000",
  }).returning({ id: containersTable.id });
  containerIds.push(c.id);
  await db.insert(customsChargesTable).values({ branchId, containerId: c.id, duty: "5000", dutyPaid: "0", dutyNotPaid: "5000" });
  return c.id;
}

const post = (key: string, url: string, body: unknown) => agents[key].agent.post(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);
const patch = (key: string, url: string, body: unknown) => agents[key].agent.patch(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable).values({ name: `B2 ${suffix}`, shortCode: `B2${suffix.slice(-5)}` }).returning({ id: branchesTable.id });
  branchId = branch.id;
  const [bank] = await db.insert(banksTable).values({ name: `B2 Bank ${suffix}`, branchId }).returning({ id: banksTable.id });
  bankId = bank.id;
  await db.insert(bankFundAdditionsTable).values({ bankId, amount: "10000000.00", branchId, reference: `B2-FUND-${suffix}` });
  const [client] = await db.insert(clientsTable).values({ name: `B2 Steady   Importers ${suffix} Ltd`, branchId }).returning({ id: clientsTable.id });
  clientId = client.id;
  await makeUser("owner", "super_admin");
  await makeUser("admin", "admin");
});

afterAll(async () => {
  await db.delete(invoicesTable).where(eq(invoicesTable.branchId, branchId));
  if (containerIds.length) {
    await db.delete(containerExpensePaymentsTable).where(inArray(containerExpensePaymentsTable.containerId, containerIds));
    await db.delete(dutyPaymentTransactionsTable).where(inArray(dutyPaymentTransactionsTable.containerId, containerIds));
    await db.delete(customsChargesTable).where(inArray(customsChargesTable.containerId, containerIds));
    await db.delete(containersTable).where(inArray(containersTable.id, containerIds));
  }
  await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  await db.delete(workflowNotificationsTable).where(eq(workflowNotificationsTable.branchId, branchId));
  await db.delete(clientsTable).where(eq(clientsTable.branchId, branchId));
  await db.delete(expenseCategoriesTable).where(like(expenseCategoriesTable.name, `%${suffix}%`));
  await db.delete(bankFundAdditionsTable).where(eq(bankFundAdditionsTable.bankId, bankId));
  await db.delete(banksTable).where(eq(banksTable.id, bankId));
  await db.delete(usersTable).where(like(usersTable.email, `%${suffix}%`));
  await db.delete(branchesTable).where(inArray(branchesTable.id, [branchId, ...extraBranchIds]));
});

describe("RT-18: duty payment reference", () => {
  it("refuses a reference already used on another container, and frees it once that payment is reversed", async () => {
    const a = await makeContainer(1);
    const b = await makeContainer(2);
    const ref = `B2-DUTY-${suffix}`;
    const first = await patch("admin", `/api/duty-payments/${a}`, { amount: 5000, paymentMethod: "bank", bankId, reference: ref });
    expect(first.status).toBe(200);
    const repeat = await patch("admin", `/api/duty-payments/${b}`, { amount: 5000, paymentMethod: "bank", bankId, reference: ` ${ref.toLowerCase()} ` });
    expect(repeat.status).toBe(409);
    expect(repeat.body.error).toContain("already used");

    const txs = await agents.admin.agent.get(`/api/duty-payments/${a}/transactions`);
    const paymentId = txs.body.transactions.find((t: { entryType: string }) => t.entryType === "payment").id;
    const reversal = await post("admin", `/api/duty-payments/transactions/${paymentId}/reverse`, { reference: `B2-REV-${suffix}`, reason: "Recorded on the wrong container" });
    expect(reversal.status).toBeLessThan(300);
    const afterReversal = await patch("admin", `/api/duty-payments/${b}`, { amount: 5000, paymentMethod: "bank", bankId, reference: ref });
    expect(afterReversal.status).toBe(200);
  });
});

describe("RT-30: container cost payment reference", () => {
  it("lets one payment cover several containers but refuses the same reference later", async () => {
    const a = await makeContainer(3);
    const b = await makeContainer(4);
    const ref = `B2-COST-${suffix}`;
    const first = await post("admin", "/api/container-expense-payments/batch", {
      items: [{ containerId: a, amount: 1000 }, { containerId: b, amount: 2000 }], section: "shipping", bankId, paymentMethod: "bank", reference: ref,
    });
    expect(first.status).toBeLessThan(300);
    const repeat = await post("admin", "/api/container-expense-payments/batch", {
      items: [{ containerId: a, amount: 500 }], section: "terminal", bankId, paymentMethod: "bank", reference: ref,
    });
    expect(repeat.status).toBe(409);
    expect(repeat.body.code).toBe("DUPLICATE_PAYMENT_REFERENCE");
  });
});

describe("RT-41: invoice payment reference", () => {
  it("refuses a customer payment reference already used, unless that payment was reversed", async () => {
    const a = await makeContainer(5);
    const b = await makeContainer(6);
    const invA = await post("admin", "/api/invoices", { containerIds: [a], includeDuty: false });
    const invB = await post("admin", "/api/invoices", { containerIds: [b], includeDuty: false });
    expect(invA.status).toBe(201);
    expect(invB.status).toBe(201);
    expect((await patch("admin", `/api/invoices/${invA.body.id}`, { status: "sent" })).status).toBe(200);
    expect((await patch("admin", `/api/invoices/${invB.body.id}`, { status: "sent" })).status).toBe(200);
    const ref = `B2-RCPT-${suffix}`;
    const first = await post("admin", `/api/invoices/${invA.body.id}/payments`, { amount: 40000, paymentMethod: "transfer", bankId, reference: ref });
    expect(first.status).toBe(201);
    const repeat = await post("admin", `/api/invoices/${invB.body.id}/payments`, { amount: 40000, paymentMethod: "transfer", bankId, reference: ref.toLowerCase() });
    expect(repeat.status).toBe(409);

    const detail = await agents.admin.agent.get(`/api/invoices/${invA.body.id}`);
    const paymentId = detail.body.payments.find((p: { entryType: string }) => p.entryType === "payment").id;
    const reversed = await post("admin", `/api/invoices/${invA.body.id}/payments/${paymentId}/reverse`, { reason: "Cheque bounced", reference: `B2-RCPT-REV-${suffix}` });
    expect(reversed.status).toBeLessThan(300);
    const reuse = await post("admin", `/api/invoices/${invB.body.id}/payments`, { amount: 40000, paymentMethod: "transfer", bankId, reference: ref });
    expect(reuse.status).toBe(201);
  });
});

describe("RT-5, RT-34, RT-9/10, RT-2: repeated names get clear answers", () => {
  it("refuses a repeated user email (any capitals) with 409, not Server error", async () => {
    const email = `b2-new-${suffix}@example.test`;
    const body = { name: "B2 New", password, authorityLevel: "staff", jobFunction: "operations", workspaceAccess: ["shipping"], branchId };
    expect((await post("admin", "/api/users", { ...body, email })).status).toBe(201);
    const repeat = await post("admin", "/api/users", { ...body, email: email.toUpperCase() });
    expect(repeat.status).toBe(409);
    expect(repeat.body.error).toContain("already used");
  });

  it("refuses a repeated overhead category with 409, not Server error", async () => {
    const name = `B2 Fuel ${suffix}`;
    expect((await post("admin", "/api/overhead-expenses/categories", { name })).status).toBeLessThan(300);
    const repeat = await post("admin", "/api/overhead-expenses/categories", { name });
    expect(repeat.status).toBe(409);
  });

  it("refuses a repeated customer name in the branch, by hand and in a bulk upload", async () => {
    const repeat = await post("admin", "/api/clients", { name: `  b2 STEADY importers   ${suffix}  ltd `, branchId });
    expect(repeat.status).toBe(409);
    expect(repeat.body.code).toBe("DUPLICATE_CLIENT_NAME");
    const bulk = await post("admin", "/api/clients/bulk", { branchId, rows: [
      { name: `B2 Bulk Ones ${suffix}` }, { name: `b2 bulk  ONES ${suffix}` }, { name: `B2 Steady Importers ${suffix} Ltd` }, { name: "" },
    ] });
    expect(bulk.status).toBe(200);
    expect(bulk.body.created).toBe(1);
    expect(bulk.body.duplicates).toHaveLength(2);
    expect(bulk.body.errors).toHaveLength(1);
  });

  it("refuses a repeated branch short code", async () => {
    const code = `Q${suffix.slice(-6)}`;
    const first = await post("owner", "/api/branches", { name: `B2 Code One ${suffix}`, shortCode: code });
    expect(first.status).toBe(201);
    extraBranchIds.push(first.body.id);
    const repeat = await post("owner", "/api/branches", { name: `B2 Code Two ${suffix}`, shortCode: code.toLowerCase() });
    if (repeat.status === 201) extraBranchIds.push(repeat.body.id);
    expect(repeat.status).toBe(409);
  });
});
