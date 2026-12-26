import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  bankFundAdditionsTable,
  banksTable,
  branchesTable,
  clientDepositsTable,
  clientsTable,
  containerExpensePaymentsTable,
  containerExtraChargesTable,
  containersTable,
  customsChargesTable,
  invoicesTable,
  shipmentsTable,
  usersTable,
  workflowNotificationsTable,
} from "@workspace/db";
import { eq, inArray, like } from "drizzle-orm";

// Retest batch 3 (owner standing yes 2026-12-25, owner answer Q4): who can do what.

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0;
let bankId = 0;
let clientId = 0;
let containerId = 0;
const agents: Record<string, { agent: ReturnType<typeof request.agent>; csrf: string }> = {};

async function makeUser(key: string, authorityLevel: string, jobFunction: string, workspaces: string[]) {
  const email = `b3-${key}-${suffix}@example.test`;
  await db.insert(usersTable).values({
    name: `B3 ${key}`, email, passwordHash: await bcrypt.hash(password, 10), role: authorityLevel, authorityLevel,
    jobFunction, workspaceAccess: JSON.stringify(workspaces), accessProfileMigratedAt: new Date(), branchId,
  });
  const agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login ${key} failed: ${login.status}`);
  agents[key] = { agent, csrf: (await agent.get("/api/auth/csrf")).body.token };
}

const post = (key: string, url: string, body: unknown) => agents[key].agent.post(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);
const patch = (key: string, url: string, body: unknown) => agents[key].agent.patch(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);
const get = (key: string, url: string) => agents[key].agent.get(url);

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable).values({ name: `B3 ${suffix}`, shortCode: `B3${suffix.slice(-5)}` }).returning({ id: branchesTable.id });
  branchId = branch.id;
  const [bank] = await db.insert(banksTable).values({ name: `B3 Bank ${suffix}`, branchId }).returning({ id: banksTable.id });
  bankId = bank.id;
  await db.insert(bankFundAdditionsTable).values({ bankId, amount: "5000000.00", branchId, reference: `B3-FUND-${suffix}` });
  const [client] = await db.insert(clientsTable).values({ name: `B3 Client ${suffix}`, branchId }).returning({ id: clientsTable.id });
  clientId = client.id;
  const [c] = await db.insert(containersTable).values({
    branchId, clientId, containerNumber: `BTHR${suffix.slice(-7)}`, blNumber: `B3-BL-${suffix}`, customerName: "B3 QA",
    status: "delivered", clearingCharges: "300000", deliveredAt: new Date(), verifiedAt: new Date(),
  }).returning({ id: containersTable.id });
  containerId = c.id;
  await db.insert(customsChargesTable).values({ branchId, containerId, duty: "0", dutyPaid: "0", dutyNotPaid: "0" });
  await makeUser("admin", "admin", "general_staff", []);
  await makeUser("branchadmin", "branch_admin", "general_staff", []);
  await makeUser("accounts", "staff", "accounts", ["accounts"]);
  await makeUser("delivery", "staff", "delivery", ["delivery"]);
});

afterAll(async () => {
  await db.delete(invoicesTable).where(eq(invoicesTable.branchId, branchId));
  await db.delete(containerExpensePaymentsTable).where(eq(containerExpensePaymentsTable.containerId, containerId));
  await db.delete(containerExtraChargesTable).where(eq(containerExtraChargesTable.containerId, containerId));
  await db.delete(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
  await db.delete(containersTable).where(eq(containersTable.id, containerId));
  await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  await db.delete(workflowNotificationsTable).where(eq(workflowNotificationsTable.branchId, branchId));
  await db.delete(clientDepositsTable).where(eq(clientDepositsTable.clientId, clientId));
  await db.delete(clientsTable).where(inArray(clientsTable.id, [clientId]));
  await db.delete(bankFundAdditionsTable).where(eq(bankFundAdditionsTable.bankId, bankId));
  await db.delete(banksTable).where(eq(banksTable.id, bankId));
  await db.delete(usersTable).where(like(usersTable.email, `%${suffix}%`));
  await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

describe("RT-26: Branch Admin enters costs", () => {
  it("lets the Branch Admin add shipping and terminal costs; a delivery user still cannot add shipping costs", async () => {
    for (const section of ["shipping", "terminal"]) {
      const res = await post("branchadmin", `/api/containers/${containerId}/extra-charges`, { section, label: `B3 ${section} fee`, amount: 1000 });
      expect(res.status, `${section}: ${JSON.stringify(res.body)}`).toBe(201);
    }
    const refused = await post("delivery", `/api/containers/${containerId}/extra-charges`, { section: "shipping", label: "Not mine", amount: 1 });
    expect(refused.status).toBe(403);
  });
});

describe("Owner Q4 (RT-29, RT-40): Accounts Officer", () => {
  it("may pay container costs and open the payment screens; the delivery user may not", async () => {
    const pay = await post("accounts", "/api/container-expense-payments/batch", {
      items: [{ containerId, amount: 2500 }], section: "shipping", bankId, paymentMethod: "bank", reference: `B3-CP-${suffix}`,
    });
    expect(pay.status, JSON.stringify(pay.body)).toBeLessThan(300);
    expect((await get("accounts", "/api/container-expense-payments/recent")).status).toBe(200);
    expect((await get("accounts", `/api/containers/${containerId}/expense-payments/by-section`)).status).toBe(200);
    expect((await get("accounts", `/api/containers/${containerId}/reconciliation`)).status).toBe(200);
    const refused = await post("delivery", "/api/container-expense-payments/batch", {
      items: [{ containerId, amount: 1 }], section: "shipping", bankId, paymentMethod: "bank", reference: `B3-CP-NO-${suffix}`,
    });
    expect(refused.status).toBe(403);
  });

  it("may record a customer deposit but may not remove it or reverse an invoice payment", async () => {
    const dep = await post("accounts", `/api/clients/${clientId}/deposits`, { amount: 10000, paymentMethod: "Bank Transfer", bankId, reference: `B3-DEP-${suffix}` });
    expect(dep.status, JSON.stringify(dep.body)).toBe(201);
    const removed = await agents.accounts.agent.delete(`/api/clients/${clientId}/deposits/${dep.body.id}`).set("X-CSRF-Token", agents.accounts.csrf);
    expect(removed.status).toBe(403);

    const inv = await post("admin", "/api/invoices", { containerIds: [containerId], includeDuty: false });
    expect(inv.status).toBe(201);
    expect((await patch("admin", `/api/invoices/${inv.body.id}`, { status: "sent" })).status).toBe(200);
    const paid = await post("accounts", `/api/invoices/${inv.body.id}/payments`, { amount: 5000, paymentMethod: "transfer", bankId, reference: `B3-RCPT-${suffix}` });
    expect(paid.status).toBe(201);
    const detail = await get("admin", `/api/invoices/${inv.body.id}`);
    const paymentId = detail.body.payments.find((p: { entryType: string }) => p.entryType === "payment").id;
    const reverse = await post("accounts", `/api/invoices/${inv.body.id}/payments/${paymentId}/reverse`, { reason: "Not allowed", reference: `B3-REV-${suffix}` });
    expect(reverse.status).toBe(403);
  });
});

describe("RT-56: delivery figures without money for desk users", () => {
  it("hides the clearing fee and total revenue from a desk user, but shows them to the admin", async () => {
    const desk = await get("delivery", "/api/analytics/deliveries");
    expect(desk.status).toBe(200);
    const mine = desk.body.items.find((i: { id: number }) => i.id === containerId);
    expect(mine).toBeTruthy();
    expect(mine.clearingCharges).toBeNull();
    expect(desk.body.totalRevenue).toBeNull();
    expect(desk.body.pricesHidden).toBe(true);

    const admin = await get("admin", "/api/analytics/deliveries");
    const adminRow = admin.body.items.find((i: { id: number }) => i.id === containerId);
    expect(adminRow.clearingCharges).toBe(300000);
    expect(typeof admin.body.totalRevenue).toBe("number");
  });
});
