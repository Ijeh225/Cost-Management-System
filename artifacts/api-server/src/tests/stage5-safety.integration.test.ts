import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  bankFundAdditionsTable,
  bankTransfersTable,
  banksTable,
  branchesTable,
  clientDepositsTable,
  clientsTable,
  containersTable,
  customsChargesTable,
  dutyPaymentTransactionsTable,
  shipmentsTable,
  usersTable,
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { bankBalance } from "../lib/bank-balance";

// Stage 5 (owner approved 2026-12-23, answers Q8/Q9 yes):
// fix 23 repeated deposit reference, fix 18 bank below zero, fix 14 container price
// visibility, fix 32 Branch Admin Duty Payments access.

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0;
let bankA = 0;
let bankB = 0;
let clientId = 0;
let containerId = 0;
const userIds: number[] = [];
const agents: Record<string, { agent: ReturnType<typeof request.agent>; csrf: string; id: number }> = {};

async function makeUser(key: string, authorityLevel: string, jobFunction: string, workspaces: string[], extra: Record<string, unknown> = {}) {
  const email = `stage5-${key}-${suffix}@example.test`;
  const [user] = await db.insert(usersTable).values({
    name: `Stage5 ${key}`, email, passwordHash: await bcrypt.hash(password, 10), role: authorityLevel, authorityLevel, jobFunction,
    workspaceAccess: JSON.stringify(workspaces), accessProfileMigratedAt: new Date(), branchId, ...extra,
  }).returning({ id: usersTable.id });
  userIds.push(user.id);
  const agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login ${key} failed: ${login.status} ${JSON.stringify(login.body)}`);
  agents[key] = { agent, csrf: (await agent.get("/api/auth/csrf")).body.token, id: user.id };
}

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable).values({ name: `Stage5 ${suffix}`, shortCode: "IS5" }).returning({ id: branchesTable.id });
  branchId = branch.id;
  const [a] = await db.insert(banksTable).values({ name: `Stage5 Bank A ${suffix}`, branchId }).returning({ id: banksTable.id });
  const [b] = await db.insert(banksTable).values({ name: `Stage5 Bank B ${suffix}`, branchId }).returning({ id: banksTable.id });
  bankA = a.id; bankB = b.id;
  await db.insert(bankFundAdditionsTable).values({ bankId: bankA, amount: "1000.00", branchId, reference: `S5-FUND-${suffix}` });
  const [client] = await db.insert(clientsTable).values({ name: `Stage5 Client ${suffix}`, branchId }).returning({ id: clientsTable.id });
  clientId = client.id;
  const [container] = await db.insert(containersTable).values({
    branchId, containerNumber: `ISFU${suffix.slice(-7)}`, blNumber: `IS5-BL-${suffix}`, customerName: "Stage5 QA",
    status: "duty_payment", clearingCharges: "500000",
  }).returning({ id: containersTable.id });
  containerId = container.id;
  await db.insert(customsChargesTable).values({ branchId, containerId, duty: "5000", dutyPaid: "0", dutyNotPaid: "5000" });

  await makeUser("admin", "admin", "general_staff", []);
  await makeUser("branchadmin", "branch_admin", "general_staff", []);
  await makeUser("desk", "staff", "operations", ["shipping"]);
  await makeUser("deskticked", "staff", "operations", ["shipping"], { canSeeContainerPrices: true });
  await makeUser("tm", "staff", "terminal_manager", ["terminal_manager"]);
});

afterAll(async () => {
  await db.delete(dutyPaymentTransactionsTable).where(eq(dutyPaymentTransactionsTable.containerId, containerId));
  await db.delete(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
  await db.delete(containersTable).where(eq(containersTable.id, containerId));
  await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  await db.delete(clientDepositsTable).where(eq(clientDepositsTable.clientId, clientId));
  await db.delete(clientsTable).where(eq(clientsTable.id, clientId));
  await db.delete(bankTransfersTable).where(eq(bankTransfersTable.branchId, branchId));
  await db.delete(bankFundAdditionsTable).where(inArray(bankFundAdditionsTable.bankId, [bankA, bankB]));
  await db.delete(banksTable).where(inArray(banksTable.id, [bankA, bankB]));
  if (userIds.length) await db.delete(usersTable).where(inArray(usersTable.id, userIds));
  await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

const post = (key: string, url: string, body: unknown) => agents[key].agent.post(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);
const patch = (key: string, url: string, body: unknown) => agents[key].agent.patch(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);
const put = (key: string, url: string, body: unknown) => agents[key].agent.put(url).set("X-CSRF-Token", agents[key].csrf).send(body as object);

describe("5.1 fix 23: repeated client deposit reference", () => {
  it("refuses the same reference again in the branch, whatever the spaces or letter case", async () => {
    const first = await post("admin", `/api/clients/${clientId}/deposits`, { amount: 100, paymentMethod: "Cash", reference: `S5-DEP-${suffix}` });
    expect(first.status).toBe(201);
    const again = await post("admin", `/api/clients/${clientId}/deposits`, { amount: 100, paymentMethod: "Cash", reference: `  s5-dep-${suffix.toUpperCase()} ` });
    expect(again.status).toBe(409);
    expect(again.body.code).toBe("DUPLICATE_DEPOSIT_REFERENCE");
    const rows = await db.select().from(clientDepositsTable).where(eq(clientDepositsTable.clientId, clientId));
    expect(rows).toHaveLength(1);
  });

  it("two clicks at the same moment save only one deposit", async () => {
    const body = { amount: 50, paymentMethod: "Cash", reference: `S5-RACE-${suffix}` };
    const results = await Promise.all([post("admin", `/api/clients/${clientId}/deposits`, body), post("admin", `/api/clients/${clientId}/deposits`, body)]);
    expect(results.map((r) => r.status).sort()).toEqual([201, 409]);
  });

  it("deposits without a reference are still allowed", async () => {
    expect((await post("admin", `/api/clients/${clientId}/deposits`, { amount: 10, paymentMethod: "Cash" })).status).toBe(201);
    expect((await post("admin", `/api/clients/${clientId}/deposits`, { amount: 10, paymentMethod: "Cash" })).status).toBe(201);
  });
});

describe("5.2 fix 18: no payment may take a bank below zero", () => {
  it("the check uses the same balance as the Banks page", async () => {
    const banks = await agents.admin.agent.get("/api/banks");
    const shown = banks.body.find((b: { id: number }) => b.id === bankA).currentBalance;
    expect(await bankBalance(db as never, bankA)).toBeCloseTo(shown, 2);
    expect(shown).toBeCloseTo(1000, 2);
  });

  it("refuses a transfer bigger than the balance, allows one that fits exactly", async () => {
    const tooBig = await post("admin", "/api/banks/transfers", { fromBankId: bankA, toBankId: bankB, amount: 1000.01, reference: `S5-TR1-${suffix}` });
    expect(tooBig.status).toBe(409);
    expect(tooBig.body.code).toBe("INSUFFICIENT_BANK_FUNDS");
    expect(tooBig.body.error).toContain("Not enough money");
    const exact = await post("admin", "/api/banks/transfers", { fromBankId: bankA, toBankId: bankB, amount: 1000, reference: `S5-TR2-${suffix}` });
    expect(exact.status).toBe(201);
    expect(await bankBalance(db as never, bankA)).toBeCloseTo(0, 2);
  });

  it("refuses a duty payment from a bank without enough money and changes nothing", async () => {
    const res = await patch("admin", `/api/duty-payments/${containerId}`, { amount: 2000, paymentMethod: "bank", bankId: bankA, reference: `S5-DUTY-${suffix}` });
    expect(res.status).toBe(409);
    expect(res.body.error).toContain("Not enough money");
    const [customs] = await db.select().from(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
    expect(Number(customs.dutyPaid)).toBe(0);
    const tx = await db.select().from(dutyPaymentTransactionsTable).where(eq(dutyPaymentTransactionsTable.containerId, containerId));
    expect(tx).toHaveLength(0);
  });

  it("allows a duty payment the bank can cover; cash is not checked", async () => {
    const ok = await patch("admin", `/api/duty-payments/${containerId}`, { amount: 600, paymentMethod: "bank", bankId: bankB, reference: `S5-DUTY2-${suffix}` });
    expect(ok.status).toBe(200);
    const cash = await patch("admin", `/api/duty-payments/${containerId}`, { amount: 100, paymentMethod: "cash", reference: `S5-DUTY3-${suffix}` });
    expect(cash.status).toBe(200);
  });
});

describe("5.3 fix 14: container prices", () => {
  const getContainer = (key: string) => agents[key].agent.get(`/api/containers/${containerId}`);
  // Finds every "clearingCharges" value in the answer, wherever it sits.
  const prices = (value: unknown, found: unknown[] = []): unknown[] => {
    if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) { if (k === "clearingCharges") found.push(v); else prices(v, found); }
    return found;
  };
  const priceOf = (body: unknown) => { const all = prices(body); expect(all.length).toBeGreaterThan(0); return all[0]; };

  it("desk staff without the tick get no price or profit", async () => {
    const res = await getContainer("desk");
    expect(res.status).toBe(200);
    expect(priceOf(res.body)).toBeNull();
    expect(JSON.stringify(res.body)).not.toContain("500000");
    const list = await agents.desk.agent.get("/api/containers");
    expect(JSON.stringify(list.body)).not.toContain("500000");
  });

  it("Admin, Branch Admin, Terminal Manager and a ticked desk user see the price", async () => {
    for (const key of ["admin", "branchadmin", "tm", "deskticked"]) {
      const res = await getContainer(key);
      expect(res.status, key).toBe(200);
      expect(Number(priceOf(res.body)), key).toBe(500000);
    }
  });

  it("sign-in info tells the screen whether to show prices", async () => {
    expect((await agents.desk.agent.get("/api/auth/me")).body.canSeeContainerPrices).toBe(false);
    expect((await agents.deskticked.agent.get("/api/auth/me")).body.canSeeContainerPrices).toBe(true);
    expect((await agents.branchadmin.agent.get("/api/auth/me")).body.canSeeContainerPrices).toBe(true);
  });

  it("a user who cannot see the price cannot change or wipe it", async () => {
    await put("desk", `/api/containers/${containerId}`, { clearingCharges: 0 });
    await patch("desk", `/api/containers/${containerId}`, { clearingCharges: 1 });
    const [row] = await db.select({ clearingCharges: containersTable.clearingCharges }).from(containersTable).where(eq(containersTable.id, containerId));
    expect(Number(row.clearingCharges)).toBe(500000);
  });

  it("the owner's tick can be switched on and off from user management", async () => {
    const on = await put("admin", `/api/users/${agents.desk.id}`, { canSeeContainerPrices: true });
    expect(on.status).toBe(200);
    expect(on.body.canSeeContainerPrices).toBe(true);
    const off = await put("admin", `/api/users/${agents.desk.id}`, { canSeeContainerPrices: false });
    expect(off.body.canSeeContainerPrices).toBe(false);
    expect(off.body.seesContainerPricesByDefault).toBe(false);
  });
});

describe("5.4 fix 32: Branch Admin and Duty Payments", () => {
  it("a Branch Admin can open Duty Payments for their own branch; desk staff cannot", async () => {
    const ba = await agents.branchadmin.agent.get("/api/duty-payments");
    expect(ba.status).toBe(200);
    expect((await agents.desk.agent.get("/api/duty-payments")).status).toBe(403);
  });
});
