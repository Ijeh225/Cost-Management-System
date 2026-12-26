import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  branchesTable,
  clientsTable,
  containersTable,
  customsChargesTable,
  deliveryChargesTable,
  operationsChargesTable,
  shippingChargesTable,
  terminalChargesTable,
  shipmentsTable,
  usersTable,
  workflowNotificationsTable,
} from "@workspace/db";
import { eq, inArray, like } from "drizzle-orm";

// Retest batch 4 (owner standing yes 2026-12-25): container and customer uploads.

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const tag = suffix.replace(/\D/g, "").slice(-6);
const password = "IntegrationPass123!";
let branchId = 0;
let rateClientId = 0;
let agent: ReturnType<typeof request.agent>;
let csrf = "";

const post = (url: string, body: unknown) => agent.post(url).set("X-CSRF-Token", csrf).send(body as object);
const row = (n: number, extra: Record<string, unknown> = {}) => ({
  containerNumber: `BFOU${tag}${n}`, blNumber: `B4-BL-${suffix}-${n}`, command: "Apapa", ...extra,
});
async function containerByNumber(num: string) {
  const [c] = await db.select().from(containersTable).where(eq(containersTable.containerNumber, num));
  return c;
}

beforeAll(async () => {
  const [branch] = await db.insert(branchesTable).values({ name: `B4 ${suffix}`, shortCode: `B4${suffix.slice(-5)}` }).returning({ id: branchesTable.id });
  branchId = branch.id;
  const [rc] = await db.insert(clientsTable).values({ name: `B4 Steady Importers ${suffix} Ltd`, branchId, agreedClearingRate: "250000" }).returning({ id: clientsTable.id });
  rateClientId = rc.id;
  const email = `b4-admin-${suffix}@example.test`;
  await db.insert(usersTable).values({
    name: "B4 admin", email, passwordHash: await bcrypt.hash(password, 10), role: "admin", authorityLevel: "admin",
    jobFunction: "general_staff", workspaceAccess: "[]", accessProfileMigratedAt: new Date(), branchId,
  });
  agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login failed ${login.status}`);
  csrf = (await agent.get("/api/auth/csrf")).body.token;
});

afterAll(async () => {
  const ids = (await db.select({ id: containersTable.id }).from(containersTable).where(eq(containersTable.branchId, branchId))).map((r) => r.id);
  if (ids.length) {
    for (const t of [shippingChargesTable, customsChargesTable, terminalChargesTable, deliveryChargesTable, operationsChargesTable]) {
      await db.delete(t).where(inArray(t.containerId, ids));
    }
    await db.delete(containersTable).where(inArray(containersTable.id, ids));
  }
  await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId));
  await db.delete(workflowNotificationsTable).where(eq(workflowNotificationsTable.branchId, branchId));
  await db.delete(clientsTable).where(eq(clientsTable.branchId, branchId));
  await db.delete(usersTable).where(like(usersTable.email, `%${suffix}%`));
  await db.delete(branchesTable).where(eq(branchesTable.id, branchId));
});

describe("RT-16 and RT-14: Customer-Linked upload", () => {
  it("uses the customer's agreed rate, keeps a price given in the file, and keeps the first copy of a repeated row", async () => {
    const res = await post("/api/containers/upload", { branchId, clientId: rateClientId, rows: [row(1), row(2, { clearingCharges: "300,000" }), row(1)] });
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body.created).toBe(2);
    expect(res.body.duplicates).toHaveLength(1);
    const first = await containerByNumber(`BFOU${tag}1`);
    expect(Number(first.clearingCharges)).toBe(250000);
    expect(first.clientId).toBe(rateClientId);
    expect(first.customerName).toBe(`B4 Steady Importers ${suffix} Ltd`);
    expect(Number((await containerByNumber(`BFOU${tag}2`)).clearingCharges)).toBe(300000);
  });
});

describe("RT-15: General upload links customers by name", () => {
  it("matches names ignoring capitals and spaces, and lists names with no customer", async () => {
    const res = await post("/api/containers/upload", { branchId, rows: [
      row(3, { customerName: `  b4 steady   IMPORTERS ${suffix} ltd ` }),
      row(4, { customerName: `B4 Nobody ${suffix}` }),
    ] });
    expect(res.status).toBe(200);
    expect(res.body.created).toBe(2);
    expect(res.body.unmatchedCustomers).toEqual([`B4 Nobody ${suffix}`]);
    const matched = await containerByNumber(`BFOU${tag}3`);
    expect(matched.clientId).toBe(rateClientId);
    expect(Number(matched.clearingCharges)).toBe(250000);
    const unmatched = await containerByNumber(`BFOU${tag}4`);
    expect(unmatched.clientId).toBeNull();
    expect(Number(unmatched.clearingCharges)).toBe(0);
  });
});

describe("RT-11: customer upload carries the agreed clearing rate", () => {
  it("saves the rate and refuses a rate that is not a number", async () => {
    const res = await post("/api/clients/bulk", { branchId, rows: [
      { name: `B4 Rate One ${suffix}`, agreedClearingRate: "₦180,000" },
      { name: `B4 Rate Two ${suffix}`, agreedClearingRate: "" },
      { name: `B4 Rate Bad ${suffix}`, agreedClearingRate: "lots" },
    ] });
    expect(res.status).toBe(200);
    expect(res.body.created).toBe(2);
    expect(res.body.errors).toHaveLength(1);
    const [one] = await db.select().from(clientsTable).where(eq(clientsTable.name, `B4 Rate One ${suffix}`));
    expect(Number(one.agreedClearingRate)).toBe(180000);
    const [two] = await db.select().from(clientsTable).where(eq(clientsTable.name, `B4 Rate Two ${suffix}`));
    expect(two.agreedClearingRate).toBeNull();
  });
});
