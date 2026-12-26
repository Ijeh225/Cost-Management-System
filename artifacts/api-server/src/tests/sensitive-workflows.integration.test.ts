import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import {
  db,
  banksTable,
  bankFundAdditionsTable,
  bankTransfersTable,
  branchesTable,
  containersTable,
  clientsTable,
  customsChargesTable,
  shipmentsTable,
  expensePaymentsTable,
  invoiceAuditLogTable,
  invoicePaymentsTable,
  invoicesTable,
  overheadExpensesTable,
  paymentSchedulePaymentsTable,
  paymentSchedulesTable,
  shippingChargesTable,
  usersTable,
  workflowNotificationsTable,
  auditLogTable,
  clientDepositsTable,
  dutyPaymentTransactionsTable,
} from "@workspace/db";
import { and, eq, inArray, or } from "drizzle-orm";

type Session = { agent: ReturnType<typeof request.agent>; csrf: string };

const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchAId = 0;
let branchBId = 0;
let adminId = 0;
let branchAdminId = 0;
let officerId = 0;
let otherBranchUserId = 0;
let admin: Session;
let branchAdmin: Session;
let officer: Session;
let otherBranchUser: Session;
let protectedContainerId = 0;
let paymentExpenseId = 0;
let paymentScheduleId = 0;
let standaloneScheduleId = 0;
let collectionBankId = 0;
let transferBankId = 0;
let collectionInvoiceId = 0;
let collectionClientId = 0;
let createdStaffUserId = 0;
const gateFixtureIds: number[] = [];
const pricingInvoiceIds: number[] = [];
const pricingClientIds: number[] = [];

async function gateFixture(overrides: Partial<typeof containersTable.$inferInsert> = {}) {
  const [row] = await db.insert(containersTable).values({
    branchId: branchAId, customerName: "Isolated gate QA",
    containerNumber: `GATE-${suffix}-${gateFixtureIds.length}`,
    blNumber: `GATE-BL-${suffix}-${gateFixtureIds.length}`,
    status: "shipping", ...overrides,
  }).returning();
  gateFixtureIds.push(row.id);
  return row;
}

async function login(email: string): Promise<Session> {
  const agent = request.agent(app);
  const result = await agent.post("/api/auth/login").send({ email, password });
  if (result.status !== 200) throw new Error(`Test login failed: ${result.status} ${JSON.stringify(result.body)}`);
  const csrf = await agent.get("/api/auth/csrf");
  if (csrf.status !== 200 || typeof csrf.body.token !== "string") throw new Error("Unable to obtain CSRF token for test session");
  return { agent, csrf: csrf.body.token };
}

beforeAll(async () => {
  const passwordHash = await bcrypt.hash(password, 10);
  const [branchA, branchB] = await db.insert(branchesTable).values([
    { name: `Integration A ${suffix}`, shortCode: "ITA" },
    { name: `Integration B ${suffix}`, shortCode: "ITB" },
  ]).returning({ id: branchesTable.id });
  branchAId = branchA.id;
  branchBId = branchB.id;

  const [adminUser, branchAdminUser, officerUser, otherUser] = await db.insert(usersTable).values([
    {
      name: "Integration Admin",
      email: `integration-admin-${suffix}@example.test`,
      passwordHash,
      role: "admin",
      authorityLevel: "admin",
      jobFunction: "general_staff",
      workspaceAccess: JSON.stringify([]),
      accessProfileMigratedAt: new Date(),
      branchId: branchAId,
    },
    {
      name: "Integration Branch Admin",
      email: `integration-branch-admin-${suffix}@example.test`,
      passwordHash,
      role: "branch_admin",
      authorityLevel: "branch_admin",
      jobFunction: "general_staff",
      workspaceAccess: JSON.stringify([]),
      accessProfileMigratedAt: new Date(),
      branchId: branchAId,
    },
    {
      name: "Integration Officer",
      email: `integration-officer-${suffix}@example.test`,
      passwordHash,
      role: "staff",
      authorityLevel: "staff",
      jobFunction: "general_staff",
      workspaceAccess: JSON.stringify([]),
      accessProfileMigratedAt: new Date(),
      branchId: branchAId,
    },
    {
      name: "Integration Other Branch",
      email: `integration-other-${suffix}@example.test`,
      passwordHash,
      role: "staff",
      authorityLevel: "staff",
      jobFunction: "general_staff",
      workspaceAccess: JSON.stringify([]),
      accessProfileMigratedAt: new Date(),
      branchId: branchBId,
    },
  ]).returning({ id: usersTable.id });
  adminId = adminUser.id;
  branchAdminId = branchAdminUser.id;
  officerId = officerUser.id;
  otherBranchUserId = otherUser.id;

  admin = await login(`integration-admin-${suffix}@example.test`);
  branchAdmin = await login(`integration-branch-admin-${suffix}@example.test`);
  officer = await login(`integration-officer-${suffix}@example.test`);
  otherBranchUser = await login(`integration-other-${suffix}@example.test`);

  const [container] = await db.insert(containersTable).values({
    branchId: branchAId,
    customerName: "Integration Test Customer",
    containerNumber: `INT-${suffix}`,
    blNumber: `BL-INT-${suffix}`,
    status: "pending_verification",
    verificationOfficerId: officerId,
    verificationOfficerIds: JSON.stringify([officerId]),
    berthingOfficerId: officerId,
    berthingOfficerIds: JSON.stringify([officerId]),
  }).returning({ id: containersTable.id });
  protectedContainerId = container.id;

  await db.insert(shippingChargesTable).values({
    branchId: branchAId,
    containerId: protectedContainerId,
    shippingCompany: "100",
  }).onConflictDoUpdate({
    target: shippingChargesTable.containerId,
    set: { branchId: branchAId, shippingCompany: "100", updatedAt: new Date() },
  });

  const [bank] = await db.insert(banksTable).values({
    name: `Integration Collection Bank ${suffix}`,
    branchId: branchAId,
  }).returning({ id: banksTable.id });
  collectionBankId = bank.id;
  const [transferBank] = await db.insert(banksTable).values({
    name: `Integration Transfer Bank ${suffix}`,
    branchId: branchAId,
  }).returning({ id: banksTable.id });
  transferBankId = transferBank.id;
  const [invoice] = await db.insert(invoicesTable).values({
    branchId: branchAId,
    containerId: protectedContainerId,
    invoiceNumber: `INT-COLLECTION-${suffix}`,
    status: "sent",
    subtotal: "250",
    total: "250",
  }).returning({ id: invoicesTable.id });
  collectionInvoiceId = invoice.id;

  const [expense] = await db.insert(overheadExpensesTable).values({
    branchId: branchAId,
    category: "Other",
    description: `Integration payment ${suffix}`,
    amount: "100000",
    recordedBy: adminId,
  }).returning({ id: overheadExpensesTable.id });
  paymentExpenseId = expense.id;
  const [schedule] = await db.insert(paymentSchedulesTable).values({
    branchId: branchAId,
    scheduleDate: new Date(),
    requestedById: adminId,
    overheadExpenseId: paymentExpenseId,
    vendorBeneficiary: "Integration vendor",
    description: `Integration schedule ${suffix}`,
    amountRequested: "100000",
    amountApproved: "40000",
    amountPaid: "0",
    status: "partially_approved",
  }).returning({ id: paymentSchedulesTable.id });
  paymentScheduleId = schedule.id;
  const [standaloneSchedule] = await db.insert(paymentSchedulesTable).values({
    branchId: branchAId,
    scheduleDate: new Date(),
    requestedById: adminId,
    vendorBeneficiary: "Integration standalone vendor",
    description: `Standalone schedule ${suffix}`,
    amountRequested: "500",
    amountApproved: "500",
    amountPaid: "0",
    status: "approved",
  }).returning({ id: paymentSchedulesTable.id });
  standaloneScheduleId = standaloneSchedule.id;
});

afterAll(async () => {
  if (pricingInvoiceIds.length) await db.delete(invoicesTable).where(inArray(invoicesTable.id, pricingInvoiceIds));
  if (gateFixtureIds.length) await db.delete(containersTable).where(inArray(containersTable.id, gateFixtureIds));
  // Shipment rows made for the fixture containers point at the client; remove them first.
  if (pricingClientIds.length) await db.delete(shipmentsTable).where(inArray(shipmentsTable.clientId, pricingClientIds));
  if (pricingClientIds.length) await db.delete(clientsTable).where(inArray(clientsTable.id, pricingClientIds));
  if (collectionBankId || transferBankId) {
    await db.delete(bankTransfersTable).where(or(
      eq(bankTransfersTable.fromBankId, collectionBankId),
      eq(bankTransfersTable.toBankId, collectionBankId),
      eq(bankTransfersTable.fromBankId, transferBankId),
      eq(bankTransfersTable.toBankId, transferBankId),
    ));
  }
  if (collectionBankId) await db.delete(bankFundAdditionsTable).where(eq(bankFundAdditionsTable.bankId, collectionBankId));
  if (collectionInvoiceId) await db.delete(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, collectionInvoiceId));
  if (collectionInvoiceId) await db.delete(invoicesTable).where(eq(invoicesTable.id, collectionInvoiceId));
  if (collectionClientId) await db.delete(clientsTable).where(eq(clientsTable.id, collectionClientId));
  if (transferBankId) await db.delete(banksTable).where(eq(banksTable.id, transferBankId));
  if (collectionBankId) await db.delete(banksTable).where(eq(banksTable.id, collectionBankId));
  if (paymentExpenseId) await db.delete(expensePaymentsTable).where(eq(expensePaymentsTable.expenseId, paymentExpenseId));
  if (standaloneScheduleId) await db.delete(paymentSchedulePaymentsTable).where(eq(paymentSchedulePaymentsTable.scheduleId, standaloneScheduleId));
  if (standaloneScheduleId) await db.delete(paymentSchedulesTable).where(eq(paymentSchedulesTable.id, standaloneScheduleId));
  if (paymentScheduleId) await db.delete(paymentSchedulesTable).where(eq(paymentSchedulesTable.id, paymentScheduleId));
  if (paymentExpenseId) await db.delete(overheadExpensesTable).where(eq(overheadExpensesTable.id, paymentExpenseId));
  if (protectedContainerId) await db.delete(containersTable).where(eq(containersTable.id, protectedContainerId));
  if (adminId || branchAdminId || officerId || otherBranchUserId || createdStaffUserId) {
    const testUserIds = [adminId, branchAdminId, officerId, otherBranchUserId, createdStaffUserId].filter(Boolean);
    await db.delete(workflowNotificationsTable).where(inArray(workflowNotificationsTable.targetUserId, testUserIds));
    await db.delete(usersTable).where(inArray(usersTable.id, testUserIds));
  }
  if (branchAId || branchBId) {
    const testBranchIds = [branchAId, branchBId].filter(Boolean);
    // Broadcast invoice notifications have no target user or container to cascade.
    await db.delete(workflowNotificationsTable).where(inArray(workflowNotificationsTable.branchId, testBranchIds));
    await db.delete(shipmentsTable).where(inArray(shipmentsTable.branchId, testBranchIds));
    await db.delete(branchesTable).where(inArray(branchesTable.id, testBranchIds));
  }
});

describe("sensitive workflow integration", () => {
  it("rejects gate writes with missing readiness and missing prior events without side effects", async () => {
    const row = await gateFixture();
    for (const event of ["gate-in", "gate-out", "empty-gate-in", "empty-gate-out"]) {
      const response = await admin.agent.post(`/api/containers/${row.id}/${event}`)
        .set("X-CSRF-Token", admin.csrf).send({});
      expect(response.status, event).toBe(409);
    }
    const [unchanged] = await db.select().from(containersTable).where(eq(containersTable.id, row.id));
    expect(unchanged).toMatchObject({ status: "shipping", gateInDate: null, gateOutDate: null, emptyGateInDate: null, emptyGateOutDate: null });
    expect(await db.select().from(auditLogTable).where(eq(auditLogTable.containerId, row.id))).toHaveLength(0);
    expect(await db.select().from(workflowNotificationsTable).where(eq(workflowNotificationsTable.containerId, row.id))).toHaveLength(0);
  });

  it("records one gate entry under concurrent requests, keeps prior notifications, and completes the valid sequence", async () => {
    const release = new Date("2026-09-01T00:00:00Z");
    const row = await gateFixture({
      paarNumber: "INT-PAAR", paarReleasedAt: release, transireReleasedAt: release,
      doReleasedAt: release, tdoReleasedAt: release, pulloutReleasedAt: release,
    });
    await db.insert(workflowNotificationsTable).values({
      type: "new_job", containerId: row.id, branchId: branchAId,
      containerNumber: row.containerNumber, message: "Prior workflow event must survive Gate-In",
    });
    const post = (event: string) => admin.agent.post(`/api/containers/${row.id}/${event}`)
      .set("X-CSRF-Token", admin.csrf).send({});
    const entries = await Promise.all([post("gate-in"), post("gate-in")]);
    expect(entries.map(r => r.status).sort()).toEqual([200, 409]);
    const original = entries.find(r => r.status === 200)!.body.gateInDate;
    expect((await post("gate-in")).status).toBe(409);
    for (const event of ["gate-out", "empty-gate-in", "empty-gate-out"]) {
      const results = await Promise.all([post(event), post(event)]);
      expect(results.map(r => r.status).sort(), event).toEqual([200, 409]);
    }
    const [saved] = await db.select().from(containersTable).where(eq(containersTable.id, row.id));
    expect(saved.gateInDate!.toISOString()).toBe(original);
    // Owner rule 2026-12-22 (fix 33): Empty Gate-Out at the terminal is not the
    // return to the shipping line, so it must not fill the empty return date.
    expect(saved.emptyGateOutDate).not.toBeNull();
    expect(saved.emptyReturnDate).toBeNull();
    expect(saved.emptyGateInDate!.getTime()).toBeGreaterThanOrEqual(saved.gateOutDate!.getTime());
    expect(await db.select().from(auditLogTable).where(eq(auditLogTable.containerId, row.id))).toHaveLength(4);
    expect(await db.select().from(workflowNotificationsTable).where(eq(workflowNotificationsTable.containerId, row.id))).toHaveLength(5);
  });

  it("keeps gate authorization and branch boundaries intact", async () => {
    const local = await gateFixture();
    const remote = await gateFixture({ branchId: branchBId });
    expect((await officer.agent.post(`/api/containers/${local.id}/gate-in`)
      .set("X-CSRF-Token", officer.csrf).send({})).status).toBe(403);
    expect((await admin.agent.post(`/api/containers/${remote.id}/gate-in`)
      .set("X-CSRF-Token", admin.csrf).send({})).status).toBe(404);
  });

  // Owner decision Q2 (retest batch 1, 2026-12-25): the container's own price goes on the
  // invoice; the client's agreed rate is used only for a container that has no price.
  it.each([
    { rate: "90", prices: ["100", "200"], amounts: [100, 200], subtotal: 300, vat: 22.5, total: 322.5 },
    { rate: "0", prices: ["100", "200"], amounts: [100, 200], subtotal: 300, vat: 22.5, total: 322.5 },
    { rate: null, prices: ["100", "200"], amounts: [100, 200], subtotal: 300, vat: 22.5, total: 322.5 },
    { rate: "90", prices: ["0", "200"], amounts: [90, 200], subtotal: 290, vat: 21.75, total: 311.75 },
  ])("persists the container-price-first pricing rule used by the preview: $rate $prices", async ({ rate, prices, amounts, subtotal, vat, total }) => {
    const [client] = await db.insert(clientsTable).values({
      name: `Pricing QA ${suffix} ${rate} ${prices.join("-")}`, branchId: branchAId, agreedClearingRate: rate,
    }).returning();
    pricingClientIds.push(client.id);
    const a = await gateFixture({ clientId: client.id, clearingCharges: prices[0] });
    const b = await gateFixture({ clientId: client.id, clearingCharges: prices[1] });
    const response = await admin.agent.post("/api/invoices")
      .set("X-CSRF-Token", admin.csrf)
      .send({ containerIds: [a.id, b.id], vatRate: 7.5 });
    if (response.status === 201) pricingInvoiceIds.push(response.body.id);
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ status: "draft", subtotal, vatAmount: vat, total });
    expect(response.body.items.map((item: { amount: number }) => item.amount).sort((x: number, y: number) => x - y))
      .toEqual(amounts);
  });

  // Owner decision Q1 (retest batch 1): customs duty already paid is added as a separate
  // reimbursable line with no VAT; VAT is charged on the fees only (retest steps 125/126).
  it("adds paid customs duty as a no-VAT line and charges VAT on fees only", async () => {
    const [client] = await db.insert(clientsTable).values({ name: `Duty QA ${suffix}`, branchId: branchAId }).returning();
    pricingClientIds.push(client.id);
    const a = await gateFixture({ clientId: client.id, clearingCharges: "450000" });
    await db.insert(customsChargesTable).values({ containerId: a.id, branchId: branchAId, duty: "1200000", dutyPaid: "1200000" });
    const withDuty = await admin.agent.post("/api/invoices").set("X-CSRF-Token", admin.csrf)
      .send({ containerIds: [a.id], vatRate: 7.5 });
    if (withDuty.status === 201) pricingInvoiceIds.push(withDuty.body.id);
    expect(withDuty.status).toBe(201);
    expect(withDuty.body).toMatchObject({ subtotal: 1650000, taxableSubtotal: 450000, exemptSubtotal: 1200000, vatAmount: 33750, total: 1683750, vatRate: 7.5 });
    expect(withDuty.body.items.map((i: { amount: number; vatExempt: boolean }) => [i.amount, i.vatExempt])).toEqual([[450000, false], [1200000, true]]);

    // Adding a taxable line keeps VAT at 7.5% of the fees only.
    const added = await admin.agent.post(`/api/invoices/${withDuty.body.id}/items`).set("X-CSRF-Token", admin.csrf)
      .send({ description: "Extra handling", amount: 100000 });
    expect(added.status).toBe(201);
    expect(added.body).toMatchObject({ subtotal: 1750000, vatAmount: 41250, total: 1791250, vatRate: 7.5 });

    const without = await admin.agent.post("/api/invoices").set("X-CSRF-Token", admin.csrf)
      .send({ containerIds: [a.id], vatRate: 7.5, includeDuty: false });
    if (without.status === 201) pricingInvoiceIds.push(without.body.id);
    expect(without.status).toBe(201);
    expect(without.body).toMatchObject({ subtotal: 450000, vatAmount: 33750, total: 483750 });
  });

  it("keeps finance routes denied without blocking unrelated staff routes", async () => {
    const financePaths = ["/clients", "/client-deposits/1/allocate", "/invoices", "/credit-notes", "/banks", "/reports/pl", "/payment-schedules", "/overhead-expenses", "/container-expense-categories", "/container-expense-payments/recent", `/containers/${protectedContainerId}/expense-payments`, `/containers/${protectedContainerId}/reconciliation`, `/containers/${protectedContainerId}/unlink-client`];
    for (const path of financePaths) {
      const response = await officer.agent.get(`/api${path}`);
      expect(response.status, path).toBe(403);
    }
    const tasks = await officer.agent.get(`/api/containers/${protectedContainerId}/tasks`);
    expect(tasks.status).toBe(200);
  });

  it("enforces branch-admin user management boundaries", async () => {
    const visibleUsers = await branchAdmin.agent.get("/api/users");
    expect(visibleUsers.status).toBe(200);
    expect(visibleUsers.body.some((user: { id: number }) => user.id === otherBranchUserId)).toBe(false);

    const created = await branchAdmin.agent
      .post("/api/users")
      .set("X-CSRF-Token", branchAdmin.csrf)
      .send({
        name: "Integration Shipping Staff",
        email: `integration-shipping-${suffix}@example.test`,
        password,
        authorityLevel: "staff",
        jobFunction: "operations",
        workspaceAccess: ["shipping"],
        branchId: branchAId,
      });
    expect(created.status).toBe(201);
    expect(created.body.authorityLevel).toBe("staff");
    expect(created.body.jobFunction).toBe("operations");
    expect(created.body.workspaceAccess).toBe(JSON.stringify(["shipping"]));
    createdStaffUserId = created.body.id;

    const elevated = await branchAdmin.agent
      .post("/api/users")
      .set("X-CSRF-Token", branchAdmin.csrf)
      .send({
        name: "Unauthorized Admin",
        email: `integration-elevated-${suffix}@example.test`,
        password,
        authorityLevel: "admin",
        jobFunction: "general_staff",
        workspaceAccess: [],
        branchId: branchAId,
      });
    expect(elevated.status).toBe(403);

    const crossBranchRead = await branchAdmin.agent.get(`/api/users/${otherBranchUserId}`);
    expect(crossBranchRead.status).toBe(403);

    const staffDenied = await officer.agent.get("/api/users");
    expect(staffDenied.status).toBe(403);
  });

  it("blocks cross-branch task reads and writes", async () => {
    const read = await otherBranchUser.agent.get(`/api/containers/${protectedContainerId}/tasks`);
    expect(read.status).toBe(404);

    const write = await otherBranchUser.agent
      .post(`/api/containers/${protectedContainerId}/tasks`)
      .set("X-CSRF-Token", otherBranchUser.csrf)
      .send({ title: "Unauthorized cross-branch task" });
    expect(write.status).toBe(404);
  });

  it("allows only assigned verification and berthing officers to act", async () => {
    const denied = await admin.agent
      .post(`/api/containers/${protectedContainerId}/verify`)
      .set("X-CSRF-Token", admin.csrf);
    expect(denied.status).toBe(403);

    const verified = await officer.agent
      .post(`/api/containers/${protectedContainerId}/verify`)
      .set("X-CSRF-Token", officer.csrf);
    expect(verified.status, JSON.stringify(verified.body)).toBe(200);
    expect(verified.body.verifiedBy).toBe(officerId);

    const deniedBerthing = await admin.agent
      .post(`/api/containers/${protectedContainerId}/confirm-berthing`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ sendWhatsApp: false });
    expect(deniedBerthing.status).toBe(403);

    const confirmedBerthing = await officer.agent
      .post(`/api/containers/${protectedContainerId}/confirm-berthing`)
      .set("X-CSRF-Token", officer.csrf)
      .send({ sendWhatsApp: false });
    expect(confirmedBerthing.status).toBe(200);
    expect(confirmedBerthing.body.container.berthingConfirmedById).toBe(officerId);
  });

  it("stores targeted notifications when a task is assigned", async () => {
    const created = await admin.agent
      .post(`/api/containers/${protectedContainerId}/tasks`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ title: "Integration notification task", assignedStaffId: officerId });
    expect(created.status).toBe(201);

    const [notification] = await db.select().from(workflowNotificationsTable).where(and(
      eq(workflowNotificationsTable.targetUserId, officerId),
      eq(workflowNotificationsTable.containerId, protectedContainerId),
      eq(workflowNotificationsTable.type, "task_assigned"),
    ));
    expect(notification).toBeDefined();
    expect(notification.message).toContain("Integration notification task");
  });

  it("records an approved overhead schedule payment atomically and rejects an overpayment", async () => {
    const paid = await admin.agent
      .patch(`/api/payment-schedules/${paymentScheduleId}/pay`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 40000, paymentMethod: "cash", notes: "integration payment" });
    expect(paid.status).toBe(200);
    expect(paid.body.amountPaid).toBe(40000);
    expect(paid.body.status).toBe("paid");

    const payments = await db.select().from(expensePaymentsTable).where(and(
      eq(expensePaymentsTable.expenseId, paymentExpenseId),
      eq(expensePaymentsTable.paymentScheduleId, paymentScheduleId),
    ));
    expect(payments).toHaveLength(1);
    expect(Number(payments[0].amount)).toBe(40000);

    const overpayment = await admin.agent
      .patch(`/api/payment-schedules/${paymentScheduleId}/pay`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 1, paymentMethod: "cash" });
    expect(overpayment.status).toBe(400);

    const paymentsAfter = await db.select().from(expensePaymentsTable).where(eq(expensePaymentsTable.expenseId, paymentExpenseId));
    expect(paymentsAfter).toHaveLength(1);
  });

  it("does not treat metadata IDs as container charge amounts", async () => {
    const reconciliation = await admin.agent.get(`/api/containers/${protectedContainerId}/reconciliation`);
    expect(reconciliation.status).toBe(200);
    expect(reconciliation.body.totals.budgeted).toBe(100);
    expect(reconciliation.body.sections.find((section: { section: string }) => section.section === "shipping")?.budgeted).toBe(100);
    expect(reconciliation.body.sections.find((section: { section: string }) => section.section === "customs")?.budgeted).toBe(0);
  });

  it("requires a bank for non-cash invoice collections and includes valid collections in the bank ledger", async () => {
    const missingBank = await admin.agent
      .post(`/api/invoices/${collectionInvoiceId}/payments`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 250, paymentMethod: "transfer" });
    expect(missingBank.status).toBe(400);

    const exceedsOutstanding = await admin.agent
      .post(`/api/invoices/${collectionInvoiceId}/payments`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 251, paymentMethod: "transfer", bankId: collectionBankId });
    expect(exceedsOutstanding.status).toBe(400);
    expect(exceedsOutstanding.body.error).toMatch(/exceeds.*outstanding/i);

    const posted = await admin.agent
      .post(`/api/invoices/${collectionInvoiceId}/payments`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 250, paymentMethod: "transfer", bankId: collectionBankId, reference: "integration-bank-posting" });
    expect(posted.status).toBe(201);
    expect(posted.body.status).toBe("paid");
    expect(posted.body.totalPaid).toBe(250);

    const [storedPayment] = await db.select().from(invoicePaymentsTable)
      .where(eq(invoicePaymentsTable.invoiceId, collectionInvoiceId));
    expect(storedPayment.bankId).toBe(collectionBankId);

    const repeatPayment = await admin.agent
      .post(`/api/invoices/${collectionInvoiceId}/payments`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 1, paymentMethod: "transfer", bankId: collectionBankId, reference: "must-not-post" });
    expect(repeatPayment.status).toBe(400);
    expect(repeatPayment.body.error).toMatch(/already fully paid/i);

    const paymentsAfterRepeat = await db.select().from(invoicePaymentsTable)
      .where(eq(invoicePaymentsTable.invoiceId, collectionInvoiceId));
    expect(paymentsAfterRepeat).toHaveLength(1);

    const banks = await admin.agent.get("/api/banks");
    expect(banks.status).toBe(200);
    expect(banks.body.find((bank: { id: number }) => bank.id === collectionBankId)?.currentBalance).toBe(250);
  });

  it("allows exactly one concurrent reversal for a historic invoice overpayment", async () => {
    const [reversalClient] = await db.insert(clientsTable).values({
      branchId: branchAId,
      name: `Integration reversal client ${suffix}`,
      creditBalance: "1",
    }).returning({ id: clientsTable.id });
    collectionClientId = reversalClient.id;

    await db.update(invoicesTable)
      .set({ clientId: collectionClientId })
      .where(eq(invoicesTable.id, collectionInvoiceId));

    const [historicOverpayment] = await db.insert(invoicePaymentsTable).values({
      branchId: branchAId,
      invoiceId: collectionInvoiceId,
      amount: "1",
      paymentMethod: "transfer",
      bankId: collectionBankId,
      reference: `integration-historic-overpayment-${suffix}`,
      notes: "Historic overpayment state for concurrent reversal regression coverage",
    }).returning({ id: invoicePaymentsTable.id });

    const reversalDate = new Date().toISOString().slice(0, 10);
    const responses = await Promise.all([
      admin.agent
        .post(`/api/invoices/${collectionInvoiceId}/payments/${historicOverpayment.id}/reverse`)
        .set("X-CSRF-Token", admin.csrf)
        .send({
          reversalDate,
          reference: `integration-reversal-a-${suffix}`,
          reason: "Concurrent reversal regression test A",
        }),
      branchAdmin.agent
        .post(`/api/invoices/${collectionInvoiceId}/payments/${historicOverpayment.id}/reverse`)
        .set("X-CSRF-Token", branchAdmin.csrf)
        .send({
          reversalDate,
          reference: `integration-reversal-b-${suffix}`,
          reason: "Concurrent reversal regression test B",
        }),
    ]);

    expect(responses.map(response => response.status).sort()).toEqual([200, 409]);
    expect(responses.find(response => response.status === 409)?.body.error).toMatch(/already been reversed/i);

    const payments = await db.select().from(invoicePaymentsTable)
      .where(eq(invoicePaymentsTable.invoiceId, collectionInvoiceId));
    const reversals = payments.filter(payment => payment.entryType === "reversal" && payment.reversalOfPaymentId === historicOverpayment.id);
    expect(reversals).toHaveLength(1);
    expect(Number(reversals[0].amount)).toBe(-1);
    expect(payments.reduce((total, payment) => total + Number(payment.amount), 0)).toBe(250);

    const [invoice] = await db.select({ status: invoicesTable.status })
      .from(invoicesTable)
      .where(eq(invoicesTable.id, collectionInvoiceId));
    expect(invoice.status).toBe("paid");

    const [storedClient] = await db.select({ creditBalance: clientsTable.creditBalance })
      .from(clientsTable)
      .where(eq(clientsTable.id, collectionClientId));
    expect(Number(storedClient.creditBalance)).toBe(0);

    const auditRows = await db.select().from(invoiceAuditLogTable)
      .where(and(
        eq(invoiceAuditLogTable.invoiceId, collectionInvoiceId),
        eq(invoiceAuditLogTable.action, "payment_reversed"),
      ));
    expect(auditRows).toHaveLength(1);
  });

  it("prevents duplicate references across bank fund additions and transfers", async () => {
    const reference = `integration-bank-reference-${suffix}`;
    const addition = await admin.agent
      .post(`/api/banks/${collectionBankId}/fund-additions`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 100, narration: "Integration bank reference guard", reference });
    expect(addition.status).toBe(201);

    const repeatedAddition = await admin.agent
      .post(`/api/banks/${collectionBankId}/fund-additions`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 100, narration: "Duplicate reference", reference: ` ${reference.toUpperCase()} ` });
    expect(repeatedAddition.status).toBe(409);

    const crossTypeDuplicate = await admin.agent
      .post("/api/banks/transfers")
      .set("X-CSRF-Token", admin.csrf)
      .send({ fromBankId: collectionBankId, toBankId: transferBankId, amount: 20, reference });
    expect(crossTypeDuplicate.status).toBe(409);

    const transfers = await db.select().from(bankTransfersTable)
      .where(or(eq(bankTransfersTable.fromBankId, collectionBankId), eq(bankTransfersTable.toBankId, transferBankId)));
    const additions = await db.select().from(bankFundAdditionsTable)
      .where(eq(bankFundAdditionsTable.bankId, collectionBankId));
    expect(transfers).toHaveLength(0);
    expect(additions).toHaveLength(1);
  });

  it("records a standalone schedule payment in the bank, financial ledger, and cash flow", async () => {
    // Fix 18 (Stage 5): a bank payment may not take the bank below zero, so put the money in first.
    await db.insert(bankFundAdditionsTable).values({ bankId: collectionBankId, branchId: branchAId, amount: "500.00", reference: `integration-schedule-funding-${suffix}` });
    const paid = await admin.agent
      .patch(`/api/payment-schedules/${standaloneScheduleId}/pay`)
      .set("X-CSRF-Token", admin.csrf)
      .send({ amount: 500, paymentMethod: "bank", bankId: collectionBankId, reference: "integration-standalone-schedule" });
    expect(paid.status).toBe(200);
    expect(paid.body.status).toBe("paid");
    expect(paid.body.amountPaid).toBe(500);

    const [payment] = await db.select().from(paymentSchedulePaymentsTable)
      .where(eq(paymentSchedulePaymentsTable.scheduleId, standaloneScheduleId));
    expect(payment).toBeDefined();
    expect(Number(payment.amount)).toBe(500);
    expect(payment.bankId).toBe(collectionBankId);

    const statement = await admin.agent.get(`/api/banks/${collectionBankId}/transactions?type=payment_schedule`);
    expect(statement.status).toBe(200);
    expect(statement.body.transactions).toHaveLength(1);
    expect(statement.body.transactions[0]).toMatchObject({ type: "payment_schedule", debit: 500, reference: "integration-standalone-schedule" });

    const ledger = await admin.agent.get("/api/reports/financial-ledger");
    expect(ledger.status).toBe(200);
    expect(ledger.body.entries).toEqual(expect.arrayContaining([
      expect.objectContaining({ source: "Payment schedule", amount: 500, reference: "integration-standalone-schedule" }),
    ]));

    const cashFlow = await admin.agent.get("/api/reports/cashflow");
    expect(cashFlow.status).toBe(200);
    expect(cashFlow.body.outflows).toEqual(expect.arrayContaining([
      expect.objectContaining({ type: "payment_schedule", amount: 500, reference: "integration-standalone-schedule" }),
    ]));
  });

  // Retest batch 9 (RT-53, owner Q6): duty billed back to the customer is neither income nor cost.
  it("leaves customs duty billed back to the customer out of P&L revenue and cost", async () => {
    const [client] = await db.insert(clientsTable).values({ name: `PL Duty QA ${suffix}`, branchId: branchAId }).returning();
    pricingClientIds.push(client.id);
    const c = await gateFixture({ clientId: client.id, clearingCharges: "450000" });
    await db.insert(customsChargesTable).values({ containerId: c.id, branchId: branchAId, duty: "1200000", dutyPaid: "1200000" });
    await db.insert(dutyPaymentTransactionsTable).values({ branchId: branchAId, containerId: c.id, amount: "1200000", paymentMethod: "bank", reference: `PL-DUTY-${suffix}` });
    const inv = await admin.agent.post("/api/invoices").set("X-CSRF-Token", admin.csrf).send({ containerIds: [c.id], vatRate: 7.5 });
    expect(inv.status).toBe(201);
    pricingInvoiceIds.push(inv.body.id);
    await db.update(invoicesTable).set({ status: "sent" }).where(eq(invoicesTable.id, inv.body.id));
    for (const costBasis of ["actual_paid", "budgeted"]) {
      const pl = await admin.agent.get(`/api/reports/pl?clientId=${client.id}&costBasis=${costBasis}`);
      expect(pl.status).toBe(200);
      expect(pl.body.revenue).toMatchObject({ totalRevenue: 450000, dutyBilledExcluded: 1200000 });
      expect(pl.body.costOfSales).toMatchObject({ customs: 0, dutyPassThroughExcluded: 1200000, dutyNotBilled: 0, dutyBilledNotYetPaid: 0 });
      expect(pl.body.grossProfit).toBe(450000);
    }
    await db.delete(dutyPaymentTransactionsTable).where(eq(dutyPaymentTransactionsTable.containerId, c.id));
  });

  // Retest batch 9 (RT-42): extra money can be kept as customer credit, only when asked.
  it("keeps money above the invoice balance as customer credit only when asked", async () => {
    const [client] = await db.insert(clientsTable).values({ name: `Overpay QA ${suffix}`, branchId: branchAId }).returning();
    pricingClientIds.push(client.id);
    const [inv] = await db.insert(invoicesTable).values({ branchId: branchAId, clientId: client.id, invoiceNumber: `INT-OVERPAY-${suffix}`, status: "sent", subtotal: "1000", total: "1000" }).returning();
    pricingInvoiceIds.push(inv.id);
    const pay = (body: Record<string, unknown>) => admin.agent.post(`/api/invoices/${inv.id}/payments`).set("X-CSRF-Token", admin.csrf)
      .send({ amount: 1100, paymentMethod: "transfer", bankId: collectionBankId, reference: `OVERPAY-${suffix}`, ...body });
    const refused = await pay({});
    expect(refused.status).toBe(400);
    expect(refused.body.error).toMatch(/Keep the extra as customer credit/);
    const kept = await pay({ keepExtraAsCredit: true });
    expect(kept.status).toBe(201);
    expect(kept.body).toMatchObject({ status: "paid", totalPaid: 1000, appliedAmount: 1000, extraCredit: 100 });
    const payments = await db.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, inv.id));
    expect(payments.map(p => Number(p.amount))).toEqual([1000]);
    const deposits = await db.select().from(clientDepositsTable).where(eq(clientDepositsTable.clientId, client.id));
    expect(deposits).toHaveLength(1);
    expect(deposits[0]).toMatchObject({ amount: "100.00", reference: `OVERPAY-${suffix}-CREDIT`, bankId: collectionBankId, branchId: branchAId });
    await db.delete(clientDepositsTable).where(eq(clientDepositsTable.clientId, client.id));
  });
});
