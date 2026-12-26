import { Router } from "express";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import {
  db,
  banksTable,
  branchesTable,
  expensePaymentsTable,
  overheadExpensesTable,
  paymentScheduleDocumentsTable,
  paymentScheduleEventsTable,
  paymentSchedulePaymentsTable,
  paymentSchedulesTable,
  usersTable,
  workflowNotificationsTable,
  type PaymentSchedule,
} from "@workspace/db";
import {
  AuthRequest,
  getBranchScope,
  requireAuth,
  requireFinanceAccess,
  userCanAccessBranch,
} from "../lib/auth.js";
import { hasAuthority } from "../lib/authorization.js";
import { deleteDocument, documentExists, getDocument, saveDocument } from "../lib/document-storage.js";
import { exceedsApprovedPaymentBalance, exceedsOverheadPaymentBalance, isScheduleReadyToComplete } from "../lib/payment-rules.js";
import { getPaymentScheduleBucket, startOfLocalDay } from "../lib/payment-schedule-buckets.js";
import { loadStandalonePayments, summarizeStandalonePayments, parsePaymentClassification } from "../lib/payment-classification.js";
import { assertBankHasFunds, bankFundsErrorResponse } from "../lib/bank-balance.js";

export const paymentSchedulesRouter = Router();

paymentSchedulesRouter.use("/payment-schedules", requireFinanceAccess);

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
const FINAL_STATUSES = new Set(["completed", "rejected", "cancelled"]);
// Fix 4 (owner approved 2026-12-24): "paid" means fully paid, so it is never overdue.
// Only schedules still waiting for approval or payment can be overdue (same rule as the tabs).
const OPEN_STATUSES = new Set(["pending_approval", "partially_approved", "approved"]);
const PRIORITIES = new Set(["low", "normal", "urgent"]);

function startOfDay(date: Date) {
  return startOfLocalDay(date);
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toNumber(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function parseDateInput(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function isApprover(req: AuthRequest) {
  return Boolean(req.user && hasAuthority(req.user.accessProfile, "admin"));
}

function canMarkPaid(req: AuthRequest) {
  return isApprover(req) || req.user?.accessProfile.jobFunction === "accounts";
}

function overdueDays(scheduleDate: Date, status: string, today = startOfDay(new Date())) {
  if (!OPEN_STATUSES.has(status)) return 0;
  const day = startOfDay(scheduleDate);
  if (day >= today) return 0;
  return Math.floor((today.getTime() - day.getTime()) / 86_400_000);
}

function overdueLevel(days: number) {
  if (days > 7) return "red";
  if (days > 3) return "orange";
  if (days > 1) return "yellow";
  return null;
}

// Retest batch 8 (RT-33): answers after approve/pay/etc. showed "Requested by: Unknown"
// because the updated row has no requester name; look it up.
async function withRequester<T extends { requestedById: number | null }>(row: T): Promise<T & { requesterName: string | null }> {
  if (!row.requestedById) return { ...row, requesterName: null };
  const [u] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, row.requestedById));
  return { ...row, requesterName: u?.name ?? null };
}
function formatSchedule(row: PaymentSchedule & {
  requesterName?: string | null;
  branchName?: string | null;
  overheadDescription?: string | null;
  overheadCategory?: string | null;
  eventCount?: number | null;
  documentCount?: number | null;
}) {
  const requested = toNumber(row.amountRequested);
  const approved = toNumber(row.amountApproved);
  const paid = toNumber(row.amountPaid);
  const effectiveApproved = approved > 0 ? approved : requested;
  const balance = Math.max(0, effectiveApproved - paid);
  const days = overdueDays(row.scheduleDate, row.status);
  return {
    id: row.id,
    branchId: row.branchId,
    branchName: row.branchName ?? null,
    scheduleDate: formatDate(row.scheduleDate)!,
    originalRequestDate: formatDate(row.originalRequestDate)!,
    requestedById: row.requestedById,
    requestedByName: row.requesterName ?? "Unknown",
    overheadExpenseId: row.overheadExpenseId ?? null,
    sourceType: row.overheadExpenseId ? "overhead_expense" : "manual",
    sourceLabel: row.overheadExpenseId ? "Overhead Expense" : "Manual Schedule",
    overheadDescription: row.overheadDescription ?? null,
    overheadCategory: row.overheadCategory ?? null,
    vendorBeneficiary: row.vendorBeneficiary,
    clientName: row.clientName ?? null,
    description: row.description,
    amountRequested: requested,
    amountApproved: approved,
    amountPaid: paid,
    balance,
    priority: row.priority,
    status: row.status,
    bucket: getPaymentScheduleBucket(row.scheduleDate, row.status),
    overdueDays: days,
    overdueLevel: overdueLevel(days),
    eventCount: row.eventCount ?? 0,
    documentCount: row.documentCount ?? 0,
    completedAt: formatDate(row.completedAt),
    cancelledAt: formatDate(row.cancelledAt),
    createdAt: formatDate(row.createdAt)!,
    updatedAt: formatDate(row.updatedAt)!,
  };
}

async function addEvent(data: {
  branchId: number;
  scheduleId: number;
  type: string;
  actorUserId?: number | null;
  comment?: string | null;
  amount?: number | null;
  oldStatus?: string | null;
  newStatus?: string | null;
  oldScheduleDate?: Date | null;
  newScheduleDate?: Date | null;
}) {
  await db.insert(paymentScheduleEventsTable).values({
    branchId: data.branchId,
    scheduleId: data.scheduleId,
    type: data.type,
    actorUserId: data.actorUserId ?? null,
    comment: data.comment ?? null,
    amount: data.amount != null ? String(data.amount) : null,
    oldStatus: data.oldStatus ?? null,
    newStatus: data.newStatus ?? null,
    oldScheduleDate: data.oldScheduleDate ?? null,
    newScheduleDate: data.newScheduleDate ?? null,
  });
}

async function notifyUsers(params: {
  branchId: number;
  type: string;
  message: string;
  target: "approvers" | "accounts" | "creator";
  creatorId?: number | null;
  actionUrl?: string | null;
}) {
  try {
    if (params.target !== "creator") {
      // One role-group event, with visibility resolved when history is read.
      await db.insert(workflowNotificationsTable).values({
        branchId: params.branchId,
        type: params.type,
        message: params.message,
        actionUrl: params.actionUrl ?? null,
      });
      return;
    }

    let targets: number[] = [];
    if (params.target === "creator") {
      targets = params.creatorId ? [params.creatorId] : [];
    }
    const uniqueTargets = [...new Set(targets)].filter(Boolean);
    if (uniqueTargets.length === 0) return;
    await db.insert(workflowNotificationsTable).values(uniqueTargets.map((targetUserId) => ({
      branchId: params.branchId,
      type: params.type,
      message: params.message,
      targetUserId,
      actionUrl: params.actionUrl ?? null,
    })));
  } catch (err) {
    console.warn("[payment-schedules] notification warning:", err);
  }
}

async function getScheduleForRequest(req: AuthRequest, id: number) {
  const [schedule] = await db.select().from(paymentSchedulesTable).where(eq(paymentSchedulesTable.id, id)).limit(1);
  if (!schedule || !userCanAccessBranch(req, schedule.branchId)) return null;
  return schedule;
}

async function getRows(req: AuthRequest) {
  const branchScope = getBranchScope(req);
  const query = db.select({
    id: paymentSchedulesTable.id,
    branchId: paymentSchedulesTable.branchId,
    scheduleDate: paymentSchedulesTable.scheduleDate,
    originalRequestDate: paymentSchedulesTable.originalRequestDate,
    requestedById: paymentSchedulesTable.requestedById,
    overheadExpenseId: paymentSchedulesTable.overheadExpenseId,
    vendorBeneficiary: paymentSchedulesTable.vendorBeneficiary,
    clientName: paymentSchedulesTable.clientName,
    description: paymentSchedulesTable.description,
    amountRequested: paymentSchedulesTable.amountRequested,
    amountApproved: paymentSchedulesTable.amountApproved,
    amountPaid: paymentSchedulesTable.amountPaid,
    priority: paymentSchedulesTable.priority,
    status: paymentSchedulesTable.status,
    completedAt: paymentSchedulesTable.completedAt,
    cancelledAt: paymentSchedulesTable.cancelledAt,
    createdAt: paymentSchedulesTable.createdAt,
    updatedAt: paymentSchedulesTable.updatedAt,
    requesterName: usersTable.name,
    branchName: branchesTable.name,
    overheadDescription: overheadExpensesTable.description,
    overheadCategory: overheadExpensesTable.category,
  })
    .from(paymentSchedulesTable)
    .leftJoin(usersTable, eq(paymentSchedulesTable.requestedById, usersTable.id))
    .leftJoin(branchesTable, eq(paymentSchedulesTable.branchId, branchesTable.id))
    .leftJoin(overheadExpensesTable, eq(paymentSchedulesTable.overheadExpenseId, overheadExpensesTable.id))
    .$dynamic();

  return branchScope !== null
    ? query.where(eq(paymentSchedulesTable.branchId, branchScope)).orderBy(asc(paymentSchedulesTable.scheduleDate), desc(paymentSchedulesTable.createdAt))
    : query.orderBy(asc(paymentSchedulesTable.scheduleDate), desc(paymentSchedulesTable.createdAt));
}

paymentSchedulesRouter.get("/payment-schedules", requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await getRows(req);
    const {
      bucket,
      requestedById,
      dateFrom,
      dateTo,
      status,
      vendor,
      client,
      amountMin,
      amountMax,
      branchId,
      search,
    } = req.query;

    const today = startOfDay(new Date());
    const allRows = rows.map((r) => formatSchedule(r));
    const queryBranch = branchId ? Number(branchId) : null;
    const min = amountMin ? Number(amountMin) : null;
    const max = amountMax ? Number(amountMax) : null;
    const from = dateFrom ? startOfDay(new Date(String(dateFrom))) : null;
    const to = dateTo ? addDays(startOfDay(new Date(String(dateTo))), 1) : null;
    const q = typeof search === "string" ? search.trim().toLowerCase() : "";

    const scopedSchedules = allRows.filter((s) => {
      if (requestedById && s.requestedById !== Number(requestedById)) return false;
      if (status && status !== "all" && s.status !== status) return false;
      if (vendor && !s.vendorBeneficiary.toLowerCase().includes(String(vendor).toLowerCase())) return false;
      if (client && !(s.clientName ?? "").toLowerCase().includes(String(client).toLowerCase())) return false;
      if (queryBranch && s.branchId !== queryBranch) return false;
      if (min != null && s.amountRequested < min) return false;
      if (max != null && s.amountRequested > max) return false;
      const date = new Date(s.scheduleDate);
      if (from && date < from) return false;
      if (to && date >= to) return false;
      if (q) {
        const text = [
          s.vendorBeneficiary,
          s.clientName ?? "",
          s.description,
          s.requestedByName,
          s.branchName ?? "",
          s.status,
          s.priority,
        ].join(" ").toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    // Tab counts should reflect the current filters, rather than only the tab
    // being viewed. Apply the bucket after calculating the filtered scope.
    const schedules = bucket
      ? scopedSchedules.filter((schedule) => schedule.bucket === bucket)
      : scopedSchedules;
    const bucketCounts = {
      overdue: scopedSchedules.filter((s) => s.bucket === "overdue").length,
      today: scopedSchedules.filter((s) => s.bucket === "today").length,
      tomorrow: scopedSchedules.filter((s) => s.bucket === "tomorrow").length,
      upcoming: scopedSchedules.filter((s) => s.bucket === "upcoming").length,
      completed: scopedSchedules.filter((s) => s.bucket === "completed").length,
      cancelled: scopedSchedules.filter((s) => s.bucket === "cancelled").length,
    };
    const summary = {
      totalScheduledToday: scopedSchedules.filter((s) => s.bucket === "today").length,
      totalPendingApproval: scopedSchedules.filter((s) => s.status === "pending_approval").length,
      totalApproved: scopedSchedules.filter((s) => s.status === "approved" || s.status === "partially_approved").length,
      totalPaidToday: scopedSchedules.filter((s) => {
        if (s.status !== "paid" && s.status !== "completed") return false;
        const updated = startOfDay(new Date(s.updatedAt));
        return updated.getTime() === today.getTime();
      }).length,
      overdueSchedules: scopedSchedules.filter((s) => s.bucket === "overdue").length,
      bucketCounts,
    };

    const byStaff = Object.values(scopedSchedules.reduce<Record<string, { userId: number | null; name: string; count: number; amount: number }>>((acc, s) => {
      const key = String(s.requestedById ?? "unknown");
      if (!acc[key]) acc[key] = { userId: s.requestedById, name: s.requestedByName, count: 0, amount: 0 };
      acc[key].count += 1;
      acc[key].amount += s.amountRequested;
      return acc;
    }, {})).sort((a, b) => b.count - a.count);

    const byBranch = Object.values(scopedSchedules.reduce<Record<string, { branchId: number; name: string; count: number; amount: number }>>((acc, s) => {
      const key = String(s.branchId);
      if (!acc[key]) acc[key] = { branchId: s.branchId, name: s.branchName ?? `Branch ${s.branchId}`, count: 0, amount: 0 };
      acc[key].count += 1;
      acc[key].amount += s.amountRequested;
      return acc;
    }, {})).sort((a, b) => b.count - a.count);

    return res.json({ schedules, summary, byStaff, byBranch });
  } catch (err) {
    console.error("[payment-schedules] list error:", err);
    return res.status(500).json({ error: "Failed to load payment schedules" });
  }
});

paymentSchedulesRouter.post("/payment-schedules", requireAuth, async (req: AuthRequest, res) => {
  try {
    const branchScope = getBranchScope(req);
    if (branchScope == null) return res.status(400).json({ error: "Select a specific branch to create a schedule." });
    const { scheduleDate, vendorBeneficiary, clientName, description, amountRequested, priority } = req.body;
    const parsedScheduleDate = parseDateInput(scheduleDate);
    const amount = Number(amountRequested);
    if (!parsedScheduleDate) return res.status(400).json({ error: "Valid scheduleDate is required" });
    if (!vendorBeneficiary?.trim()) return res.status(400).json({ error: "Vendor/Beneficiary is required" });
    if (!description?.trim()) return res.status(400).json({ error: "Description is required" });
    if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: "Amount requested must be greater than zero" });
    const safePriority = PRIORITIES.has(priority) ? priority : "normal";

    const [schedule] = await db.insert(paymentSchedulesTable).values({
      branchId: branchScope,
      scheduleDate: parsedScheduleDate,
      originalRequestDate: new Date(),
      requestedById: req.user!.id,
      vendorBeneficiary: vendorBeneficiary.trim(),
      clientName: clientName?.trim() || null,
      description: description.trim(),
      amountRequested: String(amount),
      amountApproved: "0",
      amountPaid: "0",
      priority: safePriority,
      status: "pending_approval",
    }).returning();

    await addEvent({
      branchId: schedule.branchId,
      scheduleId: schedule.id,
      type: "created",
      actorUserId: req.user!.id,
      comment: "Payment schedule created.",
      newStatus: schedule.status,
    });
    await notifyUsers({
      branchId: schedule.branchId,
      type: "payment_schedule_created",
      message: `${req.user!.name} requested ${amount.toLocaleString("en-NG")} for ${schedule.vendorBeneficiary}`,
      target: "approvers",
      actionUrl: `/payment-schedules?focus=${schedule.id}`,
    });

    return res.status(201).json(formatSchedule({ ...schedule, requesterName: req.user!.name, branchName: null }));
  } catch (err) {
    console.error("[payment-schedules] create error:", err);
    return res.status(500).json({ error: "Failed to create payment schedule" });
  }
});

paymentSchedulesRouter.get("/payment-schedules/accounting-review", requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = await loadStandalonePayments({ branchId: getBranchScope(req) });
    return res.json({ ...summarizeStandalonePayments(rows), payments: rows.map(({ payment, vendor, description }) => ({
      ...payment, amount: Number(payment.amount), vendor, description,
    })) });
  } catch (err) {
    console.error("[payment-schedules] accounting review error", err);
    return res.status(500).json({ error: "Failed to load accounting review" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/payments/:paymentId/classification", requireAuth, async (req: AuthRequest, res) => {
  if (!canMarkPaid(req)) return res.status(403).json({ error: "Accounts access required" });
  let classification: ReturnType<typeof parsePaymentClassification>;
  try { classification = parsePaymentClassification(req.body); }
  catch (err) { return res.status(400).json({ error: (err as Error).message }); }
  if (typeof req.body.classification !== "string" || !classification.classificationReason) return res.status(400).json({ error: "An explicit category and review reason are required, including when retaining Unclassified" });
  if (!Number.isInteger(req.body.expectedVersion) || req.body.expectedVersion < 0) return res.status(400).json({ error: "expectedVersion is required; reload the payment before reviewing" });
  const id = Number(req.params.id), paymentId = Number(req.params.paymentId);
  if (!Number.isInteger(id) || !Number.isInteger(paymentId)) return res.status(400).json({ error: "Invalid payment id" });
  try {
    const payment = await db.transaction(async tx => {
      const [previous] = await tx.select().from(paymentSchedulePaymentsTable)
        .where(and(eq(paymentSchedulePaymentsTable.id, paymentId), eq(paymentSchedulePaymentsTable.scheduleId, id))).for("update");
      const scope = getBranchScope(req);
      if (!previous || !userCanAccessBranch(req, previous.branchId) || (scope !== null && scope !== previous.branchId)) throw new Error("NOT_FOUND");
      if (previous.classificationVersion !== req.body.expectedVersion) throw new Error("STALE_REVIEW");
      const [updated] = await tx.update(paymentSchedulePaymentsTable).set({ ...classification,
        classifiedBy: req.user!.id, classifiedAt: new Date(), classificationVersion: previous.classificationVersion + 1,
      }).where(eq(paymentSchedulePaymentsTable.id, paymentId)).returning();
      await tx.insert(paymentScheduleEventsTable).values({ branchId: previous.branchId, scheduleId: id,
        type: "payment_classified", actorUserId: req.user!.id,
        comment: JSON.stringify({ paymentId, previous: { classification: previous.classification, expenseHead: previous.expenseHead,
          classificationReason: previous.classificationReason, version: previous.classificationVersion },
          next: classification, version: updated.classificationVersion }),
      });
      return updated;
    });
    return res.json({ ...payment, amount: Number(payment.amount) });
  } catch (err) {
    if ((err as Error).message === "NOT_FOUND") return res.status(404).json({ error: "Payment not found in this branch" });
    if ((err as Error).message === "STALE_REVIEW") return res.status(409).json({ error: "Payment review changed. Reload before saving again." });
    console.error("[payment-schedules] classify error", err);
    return res.status(500).json({ error: "Failed to classify payment" });
  }
});

paymentSchedulesRouter.get("/payment-schedules/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "Invalid schedule id" });
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });

    const [requester] = schedule.requestedById
      ? await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, schedule.requestedById)).limit(1)
      : [];
    const [branch] = await db.select({ name: branchesTable.name }).from(branchesTable).where(eq(branchesTable.id, schedule.branchId)).limit(1);
    const [overheadExpense] = schedule.overheadExpenseId
      ? await db.select({ description: overheadExpensesTable.description, category: overheadExpensesTable.category })
        .from(overheadExpensesTable)
        .where(eq(overheadExpensesTable.id, schedule.overheadExpenseId))
        .limit(1)
      : [];
    const events = await db.select({
      id: paymentScheduleEventsTable.id,
      type: paymentScheduleEventsTable.type,
      actorUserId: paymentScheduleEventsTable.actorUserId,
      actorName: usersTable.name,
      comment: paymentScheduleEventsTable.comment,
      amount: paymentScheduleEventsTable.amount,
      oldStatus: paymentScheduleEventsTable.oldStatus,
      newStatus: paymentScheduleEventsTable.newStatus,
      oldScheduleDate: paymentScheduleEventsTable.oldScheduleDate,
      newScheduleDate: paymentScheduleEventsTable.newScheduleDate,
      createdAt: paymentScheduleEventsTable.createdAt,
    }).from(paymentScheduleEventsTable)
      .leftJoin(usersTable, eq(paymentScheduleEventsTable.actorUserId, usersTable.id))
      .where(eq(paymentScheduleEventsTable.scheduleId, id))
      .orderBy(asc(paymentScheduleEventsTable.createdAt));
    const documents = await db.select({
      id: paymentScheduleDocumentsTable.id,
      originalName: paymentScheduleDocumentsTable.originalName,
      mimeType: paymentScheduleDocumentsTable.mimeType,
      size: paymentScheduleDocumentsTable.size,
      uploadedById: paymentScheduleDocumentsTable.uploadedById,
      createdAt: paymentScheduleDocumentsTable.createdAt,
    }).from(paymentScheduleDocumentsTable)
      .where(eq(paymentScheduleDocumentsTable.scheduleId, id))
      .orderBy(asc(paymentScheduleDocumentsTable.createdAt));

    return res.json({
      ...formatSchedule({
        ...schedule,
        requesterName: requester?.name ?? null,
        branchName: branch?.name ?? null,
        overheadDescription: overheadExpense?.description ?? null,
        overheadCategory: overheadExpense?.category ?? null,
      }),
      events: events.map((e) => ({
        ...e,
        amount: e.amount == null ? null : toNumber(e.amount),
        oldScheduleDate: formatDate(e.oldScheduleDate),
        newScheduleDate: formatDate(e.newScheduleDate),
        createdAt: formatDate(e.createdAt)!,
      })),
      documents: documents.map((d) => ({ ...d, createdAt: formatDate(d.createdAt)! })),
      payments: (await db.select().from(paymentSchedulePaymentsTable).where(eq(paymentSchedulePaymentsTable.scheduleId, id)))
        .map(payment => ({ ...payment, amount: Number(payment.amount) })),
    });
  } catch (err) {
    console.error("[payment-schedules] detail error:", err);
    return res.status(500).json({ error: "Failed to load payment schedule" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/approve", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!isApprover(req)) return res.status(403).json({ error: "MD approval access required" });
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    if (schedule.status !== "pending_approval") {
      return res.status(409).json({ error: "Only a pending payment schedule can be approved." });
    }
    const [updated] = await db.update(paymentSchedulesTable).set({
      status: "approved",
      amountApproved: schedule.amountRequested,
      updatedAt: new Date(),
    }).where(eq(paymentSchedulesTable.id, id)).returning();
    await addEvent({ branchId: updated.branchId, scheduleId: id, type: "approved", actorUserId: req.user!.id, comment: req.body.comment ?? "Approved.", amount: toNumber(updated.amountApproved), oldStatus: schedule.status, newStatus: updated.status });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_approved", message: `Payment schedule approved for ${updated.vendorBeneficiary}`, target: "accounts", actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    console.error("[payment-schedules] approve error:", err);
    return res.status(500).json({ error: "Failed to approve schedule" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/partial-approve", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!isApprover(req)) return res.status(403).json({ error: "MD approval access required" });
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    if (schedule.status !== "pending_approval") {
      return res.status(409).json({ error: "Only a pending payment schedule can be partially approved." });
    }
    const approvedAmount = Number(req.body.approvedAmount);
    if (!Number.isFinite(approvedAmount) || approvedAmount <= 0) return res.status(400).json({ error: "approvedAmount must be greater than zero" });
    if (approvedAmount > toNumber(schedule.amountRequested)) return res.status(400).json({ error: "Approved amount cannot exceed requested amount" });
    const [updated] = await db.update(paymentSchedulesTable).set({
      status: approvedAmount < toNumber(schedule.amountRequested) ? "partially_approved" : "approved",
      amountApproved: String(approvedAmount),
      updatedAt: new Date(),
    }).where(eq(paymentSchedulesTable.id, id)).returning();
    await addEvent({ branchId: updated.branchId, scheduleId: id, type: "partial_approved", actorUserId: req.user!.id, comment: req.body.comment ?? null, amount: approvedAmount, oldStatus: schedule.status, newStatus: updated.status });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_approved", message: `Payment schedule partially approved for ${updated.vendorBeneficiary}`, target: "accounts", actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    console.error("[payment-schedules] partial approve error:", err);
    return res.status(500).json({ error: "Failed to partially approve schedule" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/reject", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!isApprover(req)) return res.status(403).json({ error: "MD approval access required" });
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    if (schedule.status !== "pending_approval") {
      return res.status(409).json({ error: "Only a pending payment schedule can be rejected." });
    }
    const comment = String(req.body.comment ?? req.body.reason ?? "").trim();
    if (!comment) return res.status(400).json({ error: "Rejection reason is required" });
    const [updated] = await db.update(paymentSchedulesTable).set({ status: "rejected", updatedAt: new Date() }).where(eq(paymentSchedulesTable.id, id)).returning();
    await addEvent({ branchId: updated.branchId, scheduleId: id, type: "rejected", actorUserId: req.user!.id, comment, oldStatus: schedule.status, newStatus: updated.status });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_rejected", message: `Payment schedule rejected for ${updated.vendorBeneficiary}: ${comment}`, target: "creator", creatorId: updated.requestedById, actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    console.error("[payment-schedules] reject error:", err);
    return res.status(500).json({ error: "Failed to reject schedule" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/pay", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!canMarkPaid(req)) return res.status(403).json({ error: "Accounts access required" });
    let classification: ReturnType<typeof parsePaymentClassification>;
    try { classification = parsePaymentClassification(req.body); }
    catch (err) { return res.status(400).json({ error: (err as Error).message }); }
    const id = Number(req.params.id);
    const amount = Number(req.body.amount);
    if (!Number.isFinite(amount) || amount <= 0) return res.status(400).json({ error: "Payment amount must be greater than zero" });
    const paymentMethod = req.body.paymentMethod === "cash" ? "cash" : "bank";
    const bankId = req.body.bankId != null && req.body.bankId !== "" ? Number(req.body.bankId) : null;
    const paidAt = req.body.paidAt ? new Date(String(req.body.paidAt)) : new Date();
    if (Number.isNaN(paidAt.getTime())) return res.status(400).json({ error: "Valid paidAt date is required" });
    if (paymentMethod === "bank" && !bankId) return res.status(400).json({ error: "bankId is required for bank payments" });
    const { updated, previousStatus } = await db.transaction(async (tx) => {
      const [schedule] = await tx.select().from(paymentSchedulesTable)
        .where(eq(paymentSchedulesTable.id, id)).for("update");
      if (!schedule || !userCanAccessBranch(req, schedule.branchId)) throw new Error("PAYMENT_SCHEDULE_NOT_FOUND");
      if (!["approved", "partially_approved", "paid"].includes(schedule.status)) throw new Error("PAYMENT_SCHEDULE_NOT_APPROVED");

      if (paymentMethod === "bank" && bankId) {
        const [bank] = await tx.select({ branchId: banksTable.branchId }).from(banksTable)
          .where(eq(banksTable.id, bankId)).limit(1);
        if (!bank) throw new Error("PAYMENT_BANK_NOT_FOUND");
        if (bank.branchId !== schedule.branchId) throw new Error("PAYMENT_BANK_BRANCH_MISMATCH");
      }

      const approved = toNumber(schedule.amountApproved) > 0 ? toNumber(schedule.amountApproved) : toNumber(schedule.amountRequested);
      const currentPaid = toNumber(schedule.amountPaid);
      if (exceedsApprovedPaymentBalance(currentPaid, amount, approved)) throw new Error("PAYMENT_EXCEEDS_APPROVED");

      if (schedule.overheadExpenseId) {
        const [expense] = await tx.select().from(overheadExpensesTable)
          .where(eq(overheadExpensesTable.id, schedule.overheadExpenseId)).for("update");
        if (expense?.category === "Bad Debt") throw new Error("PAYMENT_BAD_DEBT_NON_CASH");
        if (!expense || expense.branchId !== schedule.branchId) throw new Error("PAYMENT_OVERHEAD_NOT_FOUND");
        const [paidRow] = await tx.select({ total: sql<string>`COALESCE(SUM(${expensePaymentsTable.amount}), 0)` })
          .from(expensePaymentsTable).where(eq(expensePaymentsTable.expenseId, expense.id));
        if (exceedsOverheadPaymentBalance(amount, toNumber(expense.amount), toNumber(paidRow?.total))) throw new Error("PAYMENT_EXCEEDS_OVERHEAD");
      }

      // Fix 18 (owner D3): refuse a payment that would take the bank below zero.
      if (paymentMethod === "bank" && bankId) await assertBankHasFunds(tx, Number(bankId), amount);

      const nextPaid = currentPaid + amount;
      const nextStatus = nextPaid >= approved ? "paid" : schedule.status;
      const [updatedSchedule] = await tx.update(paymentSchedulesTable).set({
        amountPaid: String(nextPaid), status: nextStatus, updatedAt: new Date(),
      }).where(eq(paymentSchedulesTable.id, id)).returning();

      if (updatedSchedule.overheadExpenseId) {
        await tx.insert(expensePaymentsTable).values({
          expenseId: updatedSchedule.overheadExpenseId, paymentScheduleId: updatedSchedule.id,
          amount: String(amount), paymentMethod, bankId: paymentMethod === "bank" ? bankId : null,
          paidAt, notes: req.body.notes || req.body.comment || `Paid via payment schedule #${updatedSchedule.id}`,
          recordedBy: req.user?.id ?? null, branchId: updatedSchedule.branchId,
        });
        await tx.update(overheadExpensesTable).set({ paidAt, updatedAt: new Date() })
          .where(and(eq(overheadExpensesTable.id, updatedSchedule.overheadExpenseId), sql`${overheadExpensesTable.paidAt} IS NULL`));
      } else {
        // Standalone schedules are still real cash movements. Keep them in a
        // dedicated immutable ledger instead of inventing an overhead expense.
        await tx.insert(paymentSchedulePaymentsTable).values({
          branchId: updatedSchedule.branchId,
          scheduleId: updatedSchedule.id,
          amount: String(amount),
          paymentMethod,
          bankId: paymentMethod === "bank" ? bankId : null,
          reference: req.body.reference?.trim() || null,
          notes: req.body.notes || req.body.comment || `Paid via payment schedule #${updatedSchedule.id}`,
          paidAt,
          recordedBy: req.user?.id ?? null,
          ...classification,
          classifiedBy: classification.classificationReason ? req.user!.id : null,
          classifiedAt: classification.classificationReason ? new Date() : null,
          classificationVersion: classification.classificationReason ? 1 : 0,
        });
      }
      await tx.insert(paymentScheduleEventsTable).values({
        branchId: updatedSchedule.branchId, scheduleId: updatedSchedule.id, type: "paid",
        actorUserId: req.user!.id, comment: req.body.comment ?? null, amount: String(amount),
        oldStatus: schedule.status, newStatus: updatedSchedule.status,
      });
      return { updated: updatedSchedule, previousStatus: schedule.status };
    });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_paid", message: `Payment recorded for ${updated.vendorBeneficiary}`, target: "creator", creatorId: updated.requestedById, actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    const funds = bankFundsErrorResponse(err);
    if (funds) return res.status(funds.status).json(funds.body);
    const code = err instanceof Error ? err.message : "";
    const errorMessages: Record<string, string> = {
      PAYMENT_SCHEDULE_NOT_FOUND: "Payment schedule not found",
      PAYMENT_SCHEDULE_NOT_APPROVED: "Schedule must be approved before payment",
      PAYMENT_BANK_NOT_FOUND: "Selected bank was not found",
      PAYMENT_BANK_BRANCH_MISMATCH: "Selected bank belongs to a different branch than this schedule",
      PAYMENT_EXCEEDS_APPROVED: "Payment exceeds approved balance",
      PAYMENT_OVERHEAD_NOT_FOUND: "Linked overhead expense was not found",
      PAYMENT_EXCEEDS_OVERHEAD: "Payment exceeds remaining overhead expense balance",
      PAYMENT_BAD_DEBT_NON_CASH: "Bad debt is a non-cash adjustment and cannot be paid",
    };
    if (errorMessages[code]) return res.status(code === "PAYMENT_SCHEDULE_NOT_FOUND" ? 404 : 400).json({ error: errorMessages[code] });
    console.error("[payment-schedules] pay error:", err);
    return res.status(500).json({ error: "Failed to record payment" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/complete", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!canMarkPaid(req)) return res.status(403).json({ error: "Accounts access required" });
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    const approved = toNumber(schedule.amountApproved) > 0 ? toNumber(schedule.amountApproved) : toNumber(schedule.amountRequested);
    if (!isScheduleReadyToComplete(toNumber(schedule.amountPaid), approved)) return res.status(400).json({ error: "Schedule cannot be completed until balance is zero" });
    const [updated] = await db.update(paymentSchedulesTable).set({ status: "completed", completedAt: new Date(), updatedAt: new Date() }).where(eq(paymentSchedulesTable.id, id)).returning();
    await addEvent({ branchId: updated.branchId, scheduleId: id, type: "completed", actorUserId: req.user!.id, comment: req.body.comment ?? "Completed.", oldStatus: schedule.status, newStatus: updated.status });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_completed", message: `Payment schedule completed for ${updated.vendorBeneficiary}`, target: "creator", creatorId: updated.requestedById, actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    console.error("[payment-schedules] complete error:", err);
    return res.status(500).json({ error: "Failed to complete schedule" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/reschedule", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (!isApprover(req)) return res.status(403).json({ error: "MD approval access required" });
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    if (FINAL_STATUSES.has(schedule.status)) return res.status(400).json({ error: "Cannot reschedule a final schedule" });
    const nextDate = parseDateInput(req.body.scheduleDate);
    if (!nextDate) return res.status(400).json({ error: "Valid scheduleDate is required" });
    const [updated] = await db.update(paymentSchedulesTable).set({ scheduleDate: nextDate, updatedAt: new Date() }).where(eq(paymentSchedulesTable.id, id)).returning();
    await addEvent({ branchId: updated.branchId, scheduleId: id, type: "rescheduled", actorUserId: req.user!.id, comment: req.body.comment ?? null, oldScheduleDate: schedule.scheduleDate, newScheduleDate: nextDate });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_rescheduled", message: `Payment schedule rescheduled for ${updated.vendorBeneficiary}`, target: "creator", creatorId: updated.requestedById, actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    console.error("[payment-schedules] reschedule error:", err);
    return res.status(500).json({ error: "Failed to reschedule" });
  }
});

paymentSchedulesRouter.patch("/payment-schedules/:id/cancel", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    const creatorCanCancel = schedule.requestedById === req.user!.id && schedule.status === "pending_approval";
    if (!isApprover(req) && !creatorCanCancel) return res.status(403).json({ error: "Only MD/admin or the creator while pending can cancel" });
    const comment = String(req.body.comment ?? req.body.reason ?? "").trim();
    const [updated] = await db.update(paymentSchedulesTable).set({ status: "cancelled", cancelledAt: new Date(), updatedAt: new Date() }).where(eq(paymentSchedulesTable.id, id)).returning();
    await addEvent({ branchId: updated.branchId, scheduleId: id, type: "cancelled", actorUserId: req.user!.id, comment: comment || null, oldStatus: schedule.status, newStatus: updated.status });
    await notifyUsers({ branchId: updated.branchId, type: "payment_schedule_cancelled", message: `Payment schedule cancelled for ${updated.vendorBeneficiary}`, target: "creator", creatorId: updated.requestedById, actionUrl: `/payment-schedules?focus=${updated.id}` });
    return res.json(formatSchedule(await withRequester(updated)));
  } catch (err) {
    console.error("[payment-schedules] cancel error:", err);
    return res.status(500).json({ error: "Failed to cancel schedule" });
  }
});

paymentSchedulesRouter.post("/payment-schedules/:id/comments", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    const comment = String(req.body.comment ?? "").trim();
    if (!comment) return res.status(400).json({ error: "Comment is required" });
    await addEvent({ branchId: schedule.branchId, scheduleId: id, type: "comment_added", actorUserId: req.user!.id, comment });
    const notifyCreator = isApprover(req) || canMarkPaid(req);
    if (notifyCreator) {
      await notifyUsers({ branchId: schedule.branchId, type: "payment_schedule_comment", message: `New comment on payment schedule for ${schedule.vendorBeneficiary}: ${comment}`, target: "creator", creatorId: schedule.requestedById, actionUrl: `/payment-schedules?focus=${schedule.id}` });
    }
    return res.status(201).json({ ok: true });
  } catch (err) {
    console.error("[payment-schedules] comment error:", err);
    return res.status(500).json({ error: "Failed to add comment" });
  }
});

paymentSchedulesRouter.post("/payment-schedules/:id/documents", requireAuth, upload.single("file"), async (req: AuthRequest, res) => {
  const id = Number(req.params.id);
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const ext = path.extname(req.file.originalname).toLowerCase();
  const objectKey = `payment-schedules/${Date.now()}-${randomUUID()}${ext}`;
  try {
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    await saveDocument(objectKey, req.file.buffer, req.file.mimetype);
    const [doc] = await db.insert(paymentScheduleDocumentsTable).values({
      branchId: schedule.branchId,
      scheduleId: id,
      filename: objectKey,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedById: req.user!.id,
    }).returning();
    await addEvent({ branchId: schedule.branchId, scheduleId: id, type: "document_uploaded", actorUserId: req.user!.id, comment: req.file.originalname });
    return res.status(201).json({ ...doc, createdAt: formatDate(doc.createdAt)! });
  } catch (err) {
    try { await deleteDocument(objectKey); } catch {}
    console.error("[payment-schedules] document upload error:", err);
    return res.status(500).json({ error: "Failed to upload document" });
  }
});

paymentSchedulesRouter.get("/payment-schedules/:id/documents/:docId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const docId = Number(req.params.docId);
    const schedule = await getScheduleForRequest(req, id);
    if (!schedule) return res.status(404).json({ error: "Payment schedule not found" });
    const [doc] = await db.select().from(paymentScheduleDocumentsTable).where(and(eq(paymentScheduleDocumentsTable.id, docId), eq(paymentScheduleDocumentsTable.scheduleId, id))).limit(1);
    if (!doc) return res.status(404).json({ error: "Document not found" });
    if (!await documentExists(doc.filename)) return res.status(404).json({ error: "File not found in storage" });
    const storedDocument = await getDocument(doc.filename);
    res.setHeader("Content-Type", storedDocument.contentType || doc.mimeType);
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(doc.originalName)}"`);
    if (storedDocument.contentLength) res.setHeader("Content-Length", String(storedDocument.contentLength));
    storedDocument.stream.on("error", (err): void => {
      console.error("[payment-schedules] document stream error:", err);
      if (!res.headersSent) res.status(500).json({ error: "Stream error" });
    }).pipe(res);
    return;
  } catch (err) {
    console.error("[payment-schedules] document serve error:", err);
    return res.status(500).json({ error: "Failed to open document" });
  }
});
