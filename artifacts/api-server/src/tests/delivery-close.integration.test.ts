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

// Fix 30: marking goods Delivered saves the delivery date.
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
    .values({ name: `Delivery Close ${suffix}`, shortCode: "IDC" })
    .returning({ id: branchesTable.id });
  branchId = branch.id;

  const passwordHash = await bcrypt.hash(password, 10);
  const users = await db.insert(usersTable).values([
    {
      name: "Delivery Close Desk", email: `delivery-close-desk-${suffix}@example.test`, passwordHash,
      role: "staff", authorityLevel: "staff", jobFunction: "delivery",
      workspaceAccess: JSON.stringify(["delivery"]), accessProfileMigratedAt: new Date(), branchId,
    },
    {
      name: "Delivery Close Admin", email: `delivery-close-admin-${suffix}@example.test`, passwordHash,
      role: "admin", authorityLevel: "admin", jobFunction: "general_staff",
      workspaceAccess: JSON.stringify([]), accessProfileMigratedAt: new Date(), branchId,
    },
  ]).returning({ id: usersTable.id });
  userIds.push(...users.map(u => u.id));

  const ready = {
    branchId, customerName: "Delivery Close QA", verifiedAt: released,
    paarNumber: `PAAR/IDC/${suffix}`, paarReleasedAt: released, transireReleasedAt: released,
    doReleasedAt: released, tdoReleasedAt: released, pulloutReleasedAt: released,
  };
  const jobs = await db.insert(containersTable).values([
    { ...ready, containerNumber: `IDCU${suffix.slice(-7)}`, blNumber: `IDC-BL-${suffix}`, status: "delivery" },
    { ...ready, containerNumber: `IDCA${suffix.slice(-7)}`, blNumber: `IDC-ADM-BL-${suffix}`, status: "final_release" },
  ]).returning({ id: containersTable.id });
  containerIds.push(...jobs.map(j => j.id));
  [deliveryJobId, adminJobId] = containerIds;

  delivery = await login(`delivery-close-desk-${suffix}@example.test`);
  admin = await login(`delivery-close-admin-${suffix}@example.test`);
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

describe("delivery date and closing only after the empty is returned to the shipping line", () => {
  it("saves today's delivery date when the goods are marked Delivered without a date", async () => {
    const res = await send(delivery, "patch", `/api/containers/${deliveryJobId}`, { deliveryStatus: "delivered", deliveredAt: null });
    expect(res.status).toBe(200);
    const row = await job(deliveryJobId);
    expect(row.deliveryStatus).toBe("delivered");
    expect(row.deliveredAt).not.toBeNull();
    expect(new Date(row.deliveredAt!).toDateString()).toBe(new Date().toDateString());
  });

  it("refuses Mark as Closed before the empty is returned to the shipping line", async () => {
    const res = await send(delivery, "patch", `/api/containers/${deliveryJobId}/status`, { status: "delivery" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("EMPTY_NOT_RETURNED_TO_SHIPPING_LINE");
    expect((await job(deliveryJobId)).status).toBe("delivery");
  });

  it("still refuses with a return date but no container card (EIR) number", async () => {
    expect((await send(delivery, "patch", `/api/containers/${deliveryJobId}`, { emptyReturnDate: "2026-12-22", emptyReturnFrom: "delivery_place" })).status).toBe(200);
    const res = await send(delivery, "patch", `/api/containers/${deliveryJobId}/status`, { status: "delivery" });
    expect(res.status).toBe(409);
  });

  it("closes once the return date and container card (EIR) number are recorded", async () => {
    expect((await send(delivery, "patch", `/api/containers/${deliveryJobId}`, { emptyReturnEir: "  EIR-IDC-001  " })).status).toBe(200);
    const row = await job(deliveryJobId);
    expect(row).toMatchObject({ emptyReturnFrom: "delivery_place", emptyReturnEir: "EIR-IDC-001" });
    const res = await send(delivery, "patch", `/api/containers/${deliveryJobId}/status`, { status: "delivery" });
    expect(res.status).toBe(200);
    expect((await job(deliveryJobId)).status).toBe("closed");
  });

  it("does not treat the empty coming back through the terminal as returned, and blocks admins too", async () => {
    for (const event of ["gate-in", "gate-out", "empty-gate-in", "empty-gate-out"]) {
      const res = await send(admin, "post", `/api/containers/${adminJobId}/${event}`);
      expect(res.status, event).toBe(200);
    }
    const row = await job(adminJobId);
    expect(row.emptyGateOutDate).not.toBeNull();
    expect(row.emptyReturnDate).toBeNull();

    const res = await send(admin, "patch", `/api/containers/${adminJobId}/status`, { status: "closed" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("EMPTY_NOT_RETURNED_TO_SHIPPING_LINE");
  });
});
