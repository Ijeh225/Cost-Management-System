import { Router } from "express";
import { containerFreeDays, freeDaysChangeError, parseFreeDays } from "../lib/free-days.js";
import { BUILT_IN_COST_SECTIONS, getSectionChargedTotals } from "../lib/section-charges.js";
import { db, containersTable, usersTable, clientsTable, shippingChargesTable, customsChargesTable, terminalChargesTable, deliveryChargesTable, operationsChargesTable, auditLogTable, sectionApprovalsTable, containerTasksTable, containerTimelineTable, containerDocumentsTable, customFieldValuesTable, invoicesTable, invoicePaymentsTable, containerExtraChargesTable, userClientAssignmentsTable, workflowNotificationsTable, containerStageNotesTable, settingsTable, expensePaymentsTable } from "@workspace/db";
import { eq, ilike, or, sql, desc, and, inArray, ne, isNotNull } from "drizzle-orm";
import { requireAuth, requireBranchAdminOrAbove, AuthRequest, getBranchScope, resolveCreateBranch, userCanAccessBranch } from "../lib/auth.js";
import { calcTotalCost } from "../lib/calculations.js";
import { isInvoiceFinanciallyActive } from "../lib/invoice-status.js";
import { getFinalWorkflowMissingStages } from "../lib/workflow-readiness.js";
import { GATE_EVENTS, gateEventError, type GateEvent } from "../lib/gate-events.js";
import { FX_TARGET_FIELD, FX_TARGET_LABEL, FX_TOLERANCE_NGN } from "../config/fxFieldMapping.js";
import { isContainerPhysicallyInTerminal, getDeliveryCounts } from "../lib/operational-definitions.js";
import { stageOwnerFieldFor, stageOwnerFor } from "../lib/department-stage-owners.js";
import { hasAuthority, hasWorkspace } from "../lib/authorization.js";
import { FINANCIAL_BASIS } from "../lib/financial-reporting.js";
import { loadStandalonePayments } from "../lib/payment-classification.js";
import { shipmentWriteError } from "../lib/shipment-schema.js";
import { canSeeContainerPrices, stripPriceFromBody } from "../lib/price-visibility.js";
import { holdMoveError } from "../lib/container-holds.js";

const router = Router();
const VERIFICATION_OFFICER_SETTING_KEY = "verificationOfficerUserId";
const BERTHING_OFFICER_SETTING_KEY = "berthingOfficerUserId";
const VERIFICATION_OFFICERS_SETTING_KEY = "verificationOfficerUserIds";
const BERTHING_OFFICERS_SETTING_KEY = "berthingOfficerUserIds";

const MODERN_WORKSPACE_STAGES: Record<string, string[]> = {
  documentation: ["registered", "documentation", "duty_assessment"],
  accounts: ["duty_payment"],
  transire: ["transire_processing"],
  shipping: ["shipping"],
  terminal: ["terminal"],
  pullout: ["pull_out"],
  terminal_manager: ["gate_in", "examination", "final_release"],
  delivery: ["delivery", "empty_return", "closed"],
  security: ["gate_in"],
};

function readablePipelineStages(req: AuthRequest): Set<string> | null {
  const profile = req.user?.accessProfile;
  if (!profile || profile.source !== "modern" || hasAuthority(profile, "admin")) return null;

  return new Set(profile.workspaces.flatMap((workspace) => MODERN_WORKSPACE_STAGES[workspace] ?? []));
}

function canPerformModernStageAction(req: AuthRequest, stage: string): boolean {
  const profile = req.user?.accessProfile;
  if (!profile || profile.source !== "modern") return false;
  if (hasAuthority(profile, "admin")) return true;

  const workspaceForStage: Record<string, "transire" | "shipping" | "terminal" | "pullout" | "terminal_manager"> = {
    transire_processing: "transire",
    shipping: "shipping",
    terminal: "terminal",
    pull_out: "pullout",
    final_release: "terminal_manager",
  };
  const workspace = workspaceForStage[stage];
  return workspace ? hasWorkspace(profile, workspace) : false;
}

function uniquePositiveIds(ids: Array<number | null | undefined>): number[] {
  return [...new Set(ids.filter((id): id is number => typeof id === "number" && Number.isFinite(id) && id > 0))];
}

function parseOfficerIds(value?: string | null): number[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) {
      return uniquePositiveIds(parsed.map((id) => Number.parseInt(String(id), 10)));
    }
  } catch {}
  const single = Number.parseInt(value, 10);
  return Number.isFinite(single) && single > 0 ? [single] : [];
}

function stringifyOfficerIds(ids: number[]): string {
  return JSON.stringify(uniquePositiveIds(ids));
}

async function getSettingValue(key: string): Promise<string | null> {
  const [setting] = await db.select({ value: settingsTable.value })
    .from(settingsTable)
    .where(eq(settingsTable.key, key));
  return setting?.value ?? null;
}

async function getConfiguredOfficerIds(multiKey: string, legacyKey: string): Promise<number[]> {
  const multiIds = parseOfficerIds(await getSettingValue(multiKey));
  if (multiIds.length > 0) return multiIds;
  return parseOfficerIds(await getSettingValue(legacyKey));
}

async function getConfiguredVerificationOfficerIds(): Promise<number[]> {
  return getConfiguredOfficerIds(VERIFICATION_OFFICERS_SETTING_KEY, VERIFICATION_OFFICER_SETTING_KEY);
}

async function getConfiguredBerthingOfficerIds(): Promise<number[]> {
  return getConfiguredOfficerIds(BERTHING_OFFICERS_SETTING_KEY, BERTHING_OFFICER_SETTING_KEY);
}

async function getUserName(userId: number | null | undefined): Promise<string | null> {
  if (!userId) return null;
  const [user] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, userId));
  return user?.name ?? null;
}

async function getUserNames(userIds: number[]): Promise<string[]> {
  const ids = uniquePositiveIds(userIds);
  if (ids.length === 0) return [];
  const rows = await db.select({ id: usersTable.id, name: usersTable.name })
    .from(usersTable)
    .where(inArray(usersTable.id, ids));
  const map = new Map(rows.map((row) => [row.id, row.name]));
  return ids.map((id) => map.get(id)).filter((name): name is string => Boolean(name));
}

function getSnapshotOfficerIds(container: { verificationOfficerIds?: string | null; verificationOfficerId?: number | null; berthingOfficerIds?: string | null; berthingOfficerId?: number | null }, kind: "verification" | "berthing"): number[] {
  const ids = kind === "verification"
    ? parseOfficerIds(container.verificationOfficerIds)
    : parseOfficerIds(container.berthingOfficerIds);
  if (ids.length > 0) return ids;
  const legacyId = kind === "verification" ? container.verificationOfficerId : container.berthingOfficerId;
  return legacyId ? [legacyId] : [];
}

async function getEffectiveVerificationOfficerIds(container: { verificationOfficerIds?: string | null; verificationOfficerId?: number | null }): Promise<number[]> {
  const snapshotIds = getSnapshotOfficerIds(container, "verification");
  return snapshotIds.length > 0 ? snapshotIds : await getConfiguredVerificationOfficerIds();
}

async function getEffectiveBerthingOfficerIds(container: { berthingOfficerIds?: string | null; berthingOfficerId?: number | null }): Promise<number[]> {
  const snapshotIds = getSnapshotOfficerIds(container, "berthing");
  return snapshotIds.length > 0 ? snapshotIds : await getConfiguredBerthingOfficerIds();
}

async function requireAssignedBerthingOfficer(req: AuthRequest, container: { berthingOfficerIds?: string | null; berthingOfficerId?: number | null }) {
  const assignedOfficerIds = await getEffectiveBerthingOfficerIds(container);
  if (assignedOfficerIds.length === 0) {
    return {
      ok: false as const,
      status: 503,
      error: "Berthing officer is not configured. Super admin must assign one in Settings.",
      officerIds: [],
    };
  }
  if (!assignedOfficerIds.includes(req.user!.id)) {
    const officerNames = await getUserNames(assignedOfficerIds);
    return {
      ok: false as const,
      status: 403,
      error: `Only an assigned Berthing Officer${officerNames.length ? ` (${officerNames.join(", ")})` : ""} can confirm or revise berthing for this container.`,
      officerIds: assignedOfficerIds,
    };
  }
  return { ok: true as const, officerIds: assignedOfficerIds };
}

function canUserEditSection(user: AuthRequest["user"], section: string): boolean {
  if (!user) return false;
  const profile = user.accessProfile;
  // Retest batch 3 (RT-26): the Branch Admin runs the branch and may enter or correct
  // any cost section there (branch scope is still checked on every request).
  if (hasAuthority(profile, "branch_admin")) return true;
  const permitted: Record<string, boolean> = {
    shipping: hasWorkspace(profile, "shipping"),
    customs: hasWorkspace(profile, "documentation") || hasWorkspace(profile, "accounts"),
    terminal: hasWorkspace(profile, "terminal"),
    delivery: hasWorkspace(profile, "delivery"),
    operations: profile.jobFunction === "operations" || hasWorkspace(profile, "terminal_manager"),
  };
  return permitted[section] === true;
}

function formatContainer(
  c: any,
  staffName?: string | null,
  clientName?: string | null,
  berthingConfirmedByName?: string | null,
  verificationOfficerName?: string | null,
  verifiedByName?: string | null,
  berthingOfficerName?: string | null,
  verificationOfficerNames?: string[],
  berthingOfficerNames?: string[],
) {
  let lockedSections: string[] = [];
  try { lockedSections = JSON.parse(c.lockedSections ?? "[]"); } catch {}
  const verificationOfficerIds = getSnapshotOfficerIds(c, "verification");
  const berthingOfficerIds = getSnapshotOfficerIds(c, "berthing");
  return {
    id: c.id,
    customerName: clientName ?? c.customerName,
    containerNumber: c.containerNumber,
    blNumber: c.blNumber,
    shipmentId: c.shipmentId ?? null,
    equipmentId: c.equipmentId ?? null,
    declaration: c.declaration ?? "",
    size: c.size ?? "",
    vessel: c.vessel ?? "",
    status: c.status,
    isLocked: c.isLocked,
    lockedSections,
    assignedStaffId: c.assignedStaffId ?? null,
    assignedStaffName: staffName ?? null,
    verificationOfficerId: c.verificationOfficerId ?? null,
    verificationOfficerName: verificationOfficerName ?? null,
    verificationOfficerIds,
    verificationOfficerNames: verificationOfficerNames ?? (verificationOfficerName ? [verificationOfficerName] : []),
    berthingOfficerId: c.berthingOfficerId ?? null,
    berthingOfficerName: berthingOfficerName ?? null,
    berthingOfficerIds,
    berthingOfficerNames: berthingOfficerNames ?? (berthingOfficerName ? [berthingOfficerName] : []),
    branchId: c.branchId ?? null,
    clientId: c.clientId ?? null,
    clientName: clientName ?? null,
    totalCost: parseFloat(c.totalCost ?? "0"),
    clearingCharges: parseFloat(c.clearingCharges ?? "0"),
    grossProfit: parseFloat(c.clearingCharges ?? "0") - parseFloat(c.totalCost ?? "0"),
    dutyNotPaid: 0,
    deliveredAt: c.deliveredAt instanceof Date ? c.deliveredAt.toISOString() : (c.deliveredAt ?? null),
    deliveredAtEstimated: c.deliveredAtEstimated ?? false,
    stageOwner: c.stageOwner ?? null,
    nextAction: c.nextAction ?? null,
    nextActionDueDate: c.nextActionDueDate instanceof Date ? c.nextActionDueDate.toISOString() : (c.nextActionDueDate ?? null),
    delayReason: c.delayReason ?? null,
    deliveryTime: c.deliveryTime ?? null,
    deliveryLocation: c.deliveryLocation ?? null,
    truckNumber: c.truckNumber ?? null,
    driverName: c.driverName ?? null,
    driverPhone: c.driverPhone ?? null,
    dispatchOfficer: c.dispatchOfficer ?? null,
    deliveryStatus: c.deliveryStatus ?? "pending",
    offloadingConfirmed: c.offloadingConfirmed ?? false,
    emptyReturnDueDate: c.emptyReturnDueDate instanceof Date ? c.emptyReturnDueDate.toISOString() : (c.emptyReturnDueDate ?? null),
    emptyReturnDate: c.emptyReturnDate instanceof Date ? c.emptyReturnDate.toISOString() : (c.emptyReturnDate ?? null),
    emptyReturnFrom: c.emptyReturnFrom ?? null,
    emptyReturnEir: c.emptyReturnEir ?? null,
    paarNumber: c.paarNumber ?? null,
    paarOfficer: c.paarOfficer ?? null,
    paarReleasedAt: c.paarReleasedAt instanceof Date ? c.paarReleasedAt.toISOString() : (c.paarReleasedAt ?? null),
    paarDelayReason: c.paarDelayReason ?? null,
    eta: c.eta instanceof Date ? c.eta.toISOString() : (c.eta ?? null),
    command: c.command ?? null,
    consignee: c.consignee ?? null,
    berthed: c.berthed ?? false,
    berthingConfirmedAt: c.berthingConfirmedAt instanceof Date ? c.berthingConfirmedAt.toISOString() : (c.berthingConfirmedAt ?? null),
    berthingConfirmedById: c.berthingConfirmedById ?? null,
    berthingConfirmedByName: berthingConfirmedByName ?? null,
    verifiedAt: c.verifiedAt instanceof Date ? c.verifiedAt.toISOString() : (c.verifiedAt ?? null),
    verifiedBy: c.verifiedBy ?? null,
    verifiedByName: verifiedByName ?? null,
    createdAt: c.createdAt instanceof Date ? c.createdAt.toISOString() : c.createdAt,
    updatedAt: c.updatedAt instanceof Date ? c.updatedAt.toISOString() : c.updatedAt,
    expectedTransireDate: c.expectedTransireDate instanceof Date ? c.expectedTransireDate.toISOString() : (c.expectedTransireDate ?? null),
    transireStageOwner: c.transireStageOwner ?? null,
    transireReleasedAt: c.transireReleasedAt instanceof Date ? c.transireReleasedAt.toISOString() : (c.transireReleasedAt ?? null),
    transireDelayReason: c.transireDelayReason ?? null,
    transireFinalDate: c.transireFinalDate instanceof Date ? c.transireFinalDate.toISOString() : (c.transireFinalDate ?? null),
    expectedDoDate: c.expectedDoDate instanceof Date ? c.expectedDoDate.toISOString() : (c.expectedDoDate ?? null),
    shippingStageOwner: c.shippingStageOwner ?? null,
    doReleasedAt: c.doReleasedAt instanceof Date ? c.doReleasedAt.toISOString() : (c.doReleasedAt ?? null),
    doDelayReason: c.doDelayReason ?? null,
    doFinalDate: c.doFinalDate instanceof Date ? c.doFinalDate.toISOString() : (c.doFinalDate ?? null),
    expectedTdoDate: c.expectedTdoDate instanceof Date ? c.expectedTdoDate.toISOString() : (c.expectedTdoDate ?? null),
    terminalStageOwner: c.terminalStageOwner ?? null,
    tdoReleasedAt: c.tdoReleasedAt instanceof Date ? c.tdoReleasedAt.toISOString() : (c.tdoReleasedAt ?? null),
    tdoDelayReason: c.tdoDelayReason ?? null,
    tdoFinalDate: c.tdoFinalDate instanceof Date ? c.tdoFinalDate.toISOString() : (c.tdoFinalDate ?? null),
    expectedPulloutDate: c.expectedPulloutDate instanceof Date ? c.expectedPulloutDate.toISOString() : (c.expectedPulloutDate ?? null),
    pulloutStageOwner: c.pulloutStageOwner ?? null,
    pulloutReleasedAt: c.pulloutReleasedAt instanceof Date ? c.pulloutReleasedAt.toISOString() : (c.pulloutReleasedAt ?? null),
    pulloutDelayReason: c.pulloutDelayReason ?? null,
    pulloutFinalDate: c.pulloutFinalDate instanceof Date ? c.pulloutFinalDate.toISOString() : (c.pulloutFinalDate ?? null),
    expectedReleaseDate: c.expectedReleaseDate instanceof Date ? c.expectedReleaseDate.toISOString() : (c.expectedReleaseDate ?? null),
    releaseConfirmedAt: c.releaseConfirmedAt instanceof Date ? c.releaseConfirmedAt.toISOString() : (c.releaseConfirmedAt ?? null),
    releaseDelayReason: c.releaseDelayReason ?? null,
    releaseFinalDate: c.releaseFinalDate instanceof Date ? c.releaseFinalDate.toISOString() : (c.releaseFinalDate ?? null),
    earlyStartAuthorized: c.earlyStartAuthorized ?? false,
    earlyStartAuthorizedById: c.earlyStartAuthorizedById ?? null,
    earlyStartAuthorizedAt: c.earlyStartAuthorizedAt instanceof Date ? c.earlyStartAuthorizedAt.toISOString() : (c.earlyStartAuthorizedAt ?? null),
    earlyStartReason: c.earlyStartReason ?? null,
    gateInDate: c.gateInDate instanceof Date ? c.gateInDate.toISOString() : (c.gateInDate ?? null),
    gateOutDate: c.gateOutDate instanceof Date ? c.gateOutDate.toISOString() : (c.gateOutDate ?? null),
    emptyGateInDate: c.emptyGateInDate instanceof Date ? c.emptyGateInDate.toISOString() : (c.emptyGateInDate ?? null),
    emptyGateOutDate: c.emptyGateOutDate instanceof Date ? c.emptyGateOutDate.toISOString() : (c.emptyGateOutDate ?? null),
    stageEnteredAt: c.stageEnteredAt instanceof Date ? c.stageEnteredAt.toISOString() : (c.stageEnteredAt ?? null),
    // Computed: total custody days from gate-in to empty return (or running if not yet returned)
    lifespanDays: (() => {
      const start = c.gateInDate instanceof Date ? c.gateInDate : (c.gateInDate ? new Date(c.gateInDate) : null);
      if (!start) return null;
      const end = c.emptyReturnDate instanceof Date ? c.emptyReturnDate : (c.emptyReturnDate ? new Date(c.emptyReturnDate) : null);
      const ref = end ?? new Date();
      return Math.max(0, Math.floor((ref.getTime() - start.getTime()) / 86_400_000));
    })(),
    lifespanClosed: !!(c.emptyReturnDate),
    // Feature Batch 3: free-days countdown
    shippingFreeDays: c.shippingFreeDays ?? null,
    terminalFreeDays: c.terminalFreeDays ?? null,
    freeDays: containerFreeDays(c),
  };
}

async function getOrCreateSectionApproval(containerId: number, section: string) {
  let [row] = await db.select().from(sectionApprovalsTable)
    .where(and(eq(sectionApprovalsTable.containerId, containerId), eq(sectionApprovalsTable.section, section)));
  if (!row) {
    // Derive branchId from the parent container so the section_approval row
    // is stamped with the correct branch (not the DB-default fallback).
    const [parent] = await db.select({ branchId: containersTable.branchId })
      .from(containersTable).where(eq(containersTable.id, containerId));
    const branchId = parent?.branchId ?? 1;
    [row] = await db.insert(sectionApprovalsTable)
      .values({ containerId, section, status: "draft", branchId })
      .returning();
  }
  return row;
}

async function formatSectionApproval(row: any) {
  const submittedBy = row.submittedById
    ? (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, row.submittedById)))[0]?.name ?? null
    : null;
  const reviewedBy = row.reviewedById
    ? (await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, row.reviewedById)))[0]?.name ?? null
    : null;
  return {
    id: row.id,
    containerId: row.containerId,
    section: row.section,
    status: row.status,
    submittedById: row.submittedById ?? null,
    submittedByName: submittedBy,
    submittedAt: row.submittedAt instanceof Date ? row.submittedAt.toISOString() : row.submittedAt ?? null,
    reviewedById: row.reviewedById ?? null,
    reviewedByName: reviewedBy,
    reviewedAt: row.reviewedAt instanceof Date ? row.reviewedAt.toISOString() : row.reviewedAt ?? null,
    rejectionReason: row.rejectionReason ?? null,
    updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
  };
}

async function getOrCreateCharges(containerId: number) {
  const [parent] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, containerId));
  const branchId = parent?.branchId ?? 1;
  let [shipping] = await db.select().from(shippingChargesTable).where(eq(shippingChargesTable.containerId, containerId));
  if (!shipping) {
    [shipping] = await db.insert(shippingChargesTable).values({ containerId, branchId }).returning();
  }
  let [customs] = await db.select().from(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
  if (!customs) {
    [customs] = await db.insert(customsChargesTable).values({ containerId, branchId }).returning();
  }
  let [terminal] = await db.select().from(terminalChargesTable).where(eq(terminalChargesTable.containerId, containerId));
  if (!terminal) {
    [terminal] = await db.insert(terminalChargesTable).values({ containerId, branchId }).returning();
  }
  let [delivery] = await db.select().from(deliveryChargesTable).where(eq(deliveryChargesTable.containerId, containerId));
  if (!delivery) {
    [delivery] = await db.insert(deliveryChargesTable).values({ containerId, branchId }).returning();
  }
  let [operations] = await db.select().from(operationsChargesTable).where(eq(operationsChargesTable.containerId, containerId));
  if (!operations) {
    [operations] = await db.insert(operationsChargesTable).values({ containerId, branchId }).returning();
  }
  return { shipping, customs, terminal, delivery, operations };
}

function numericToObj(row: any, exclude = ["id", "containerId", "branchId", "createdAt", "updatedAt"]) {
  const obj: any = {};
  for (const key of Object.keys(row)) {
    if (exclude.includes(key)) continue;
    const val = row[key];
    obj[key] = val == null ? null : parseFloat(val);
  }
  return obj;
}

const VALID_COMMANDS = ["PTML", "TinCan", "Apapa", "Lekki"] as const;
type CommandValue = typeof VALID_COMMANDS[number];

function normalizeCommand(raw: string): CommandValue | null {
  const map: Record<string, CommandValue> = {
    ptml: "PTML",
    tincan: "TinCan", "tin can": "TinCan", tinccan: "TinCan",
    apapa: "Apapa",
    lekki: "Lekki",
  };
  return map[raw.toLowerCase().trim()] ?? null;
}

router.get("/containers", requireAuth, async (req: AuthRequest, res) => {
  try {
    const search = req.query.search as string | undefined;
    const status = req.query.status as string | undefined;
    const berthedFilter = req.query.berthed as string | undefined;
    const commandFilter = req.query.command as string | undefined;
    const dutyPaymentStatus = (req.query.dutyPaymentStatus as string | undefined)?.trim();
    const page = parseInt((req.query.page as string) ?? "1");
    const limit = Math.min(parseInt((req.query.limit as string) ?? "20"), 1000);
    const offset = (page - 1) * limit;

    let query = db.select().from(containersTable).$dynamic();
    let countQuery = db.select({ count: sql<number>`count(*)` }).from(containersTable).$dynamic();

    const conditions: any[] = [];

    // Branch scoping (Task #74)
    const branchScope = getBranchScope(req);
    if (branchScope !== null) {
      conditions.push(eq(containersTable.branchId, branchScope));
    }

    // If non-admin user has client assignments, restrict to assigned clients only
    if (req.user && req.user.role !== "admin" && req.user.role !== "super_admin") {
      const assignments = await db
        .select({ clientId: userClientAssignmentsTable.clientId })
        .from(userClientAssignmentsTable)
        .where(eq(userClientAssignmentsTable.userId, req.user.id));
      if (assignments.length > 0) {
        const assignedClientIds = assignments.map(a => a.clientId);
        conditions.push(inArray(containersTable.clientId, assignedClientIds));
      }
    }
    if (search) {
      conditions.push(or(
        ilike(containersTable.customerName, `%${search}%`),
        ilike(containersTable.containerNumber, `%${search}%`),
        ilike(containersTable.blNumber, `%${search}%`),
      ));
    }
    // Non-admins never see pending_verification containers — they are pre-pipeline
    // and must be reviewed by an admin before entering operations. This gate is
    // applied unconditionally so it cannot be bypassed via the status parameter.
    const isAdmin = req.user?.role === "admin" || req.user?.role === "super_admin";
    const requestedPendingVerification = status?.split(",").map(s => s.trim()).includes("pending_verification");
    if (!isAdmin && !requestedPendingVerification) {
      conditions.push(ne(containersTable.status, "pending_verification"));
    }
    if (status && status !== "all") {
      const parts = status.split(",").map(s => s.trim()).filter(Boolean);
      if (parts.length > 1) {
        conditions.push(inArray(containersTable.status, parts));
      } else if (parts.length === 1) {
        conditions.push(eq(containersTable.status, parts[0]));
      }
    }
    if (berthedFilter === "true") {
      conditions.push(eq(containersTable.berthed, true));
    } else if (berthedFilter === "false") {
      conditions.push(eq(containersTable.berthed, false));
    }
    if (dutyPaymentStatus && dutyPaymentStatus !== "all") {
      // Push duty-payment status filter down to SQL via a correlated subquery on customs_charges.
      if (dutyPaymentStatus === "paid") {
        conditions.push(sql`EXISTS (SELECT 1 FROM customs_charges cc WHERE cc.container_id = ${containersTable.id} AND cc.duty > 0 AND cc."dutyPaid" > 0 AND (cc.duty - cc."dutyPaid") <= 0)`);
      } else if (dutyPaymentStatus === "partial") {
        conditions.push(sql`EXISTS (SELECT 1 FROM customs_charges cc WHERE cc.container_id = ${containersTable.id} AND cc."dutyPaid" > 0 AND (cc.duty - cc."dutyPaid") > 0)`);
      } else if (dutyPaymentStatus === "unpaid") {
        conditions.push(sql`EXISTS (SELECT 1 FROM customs_charges cc WHERE cc.container_id = ${containersTable.id} AND cc.duty > 0 AND COALESCE(cc."dutyPaid", 0) = 0)`);
      } else if (dutyPaymentStatus === "not_assessed") {
        conditions.push(sql`NOT EXISTS (SELECT 1 FROM customs_charges cc WHERE cc.container_id = ${containersTable.id} AND cc.duty > 0)`);
      }
    }
    if (commandFilter && commandFilter !== "all") {
      conditions.push(eq(containersTable.command, commandFilter));
    }
    if (conditions.length > 0) {
      const where = conditions.length === 1 ? conditions[0] : and(...conditions);
      query = query.where(where);
      countQuery = countQuery.where(where);
    }

    const [{ count }] = await countQuery;
    const rows = await query.orderBy(desc(containersTable.updatedAt)).limit(limit).offset(offset);

    // Fetch assigned staff / verification names
    const staffIds = [...new Set([
      ...rows.map(r => r.assignedStaffId).filter(Boolean),
      ...rows.map(r => r.verificationOfficerId).filter(Boolean),
      ...rows.map(r => r.berthingOfficerId).filter(Boolean),
      ...rows.flatMap(r => parseOfficerIds(r.verificationOfficerIds)),
      ...rows.flatMap(r => parseOfficerIds(r.berthingOfficerIds)),
      ...rows.map(r => r.verifiedBy).filter(Boolean),
      ...rows.map(r => r.berthingConfirmedById).filter(Boolean),
    ])];
    const staffMap: Record<number, string> = {};
    if (staffIds.length > 0) {
      const staffRows = await db.select({ id: usersTable.id, name: usersTable.name })
        .from(usersTable)
        .where(inArray(usersTable.id, staffIds as number[]));
      staffRows.forEach(s => { staffMap[s.id] = s.name; });
    }

    // Fetch linked client names (preferred over stored customerName)
    const clientIds = [...new Set(rows.map(r => r.clientId).filter(Boolean))];
    const clientMap: Record<number, string> = {};
    if (clientIds.length > 0) {
      const clientRows = await db.select({ id: clientsTable.id, name: clientsTable.name })
        .from(clientsTable)
        .where(inArray(clientsTable.id, clientIds as number[]));
      clientRows.forEach(cl => { clientMap[cl.id] = cl.name; });
    }

    // For each container we need total cost from charges
    const containerIds = rows.map(r => r.id);
    const totalsMap: Record<number, number> = {};
    const dutyMap: Record<number, number> = {};
    const dutyAssessedMap: Record<number, number> = {};
    const dutyPaidMap: Record<number, number> = {};
    if (containerIds.length > 0) {
      const shippingRows = await db.select().from(shippingChargesTable).where(inArray(shippingChargesTable.containerId, containerIds));
      const customsRows  = await db.select().from(customsChargesTable).where(inArray(customsChargesTable.containerId, containerIds));
      const terminalRows = await db.select().from(terminalChargesTable).where(inArray(terminalChargesTable.containerId, containerIds));
      const deliveryRows = await db.select().from(deliveryChargesTable).where(inArray(deliveryChargesTable.containerId, containerIds));
      const opsRows      = await db.select().from(operationsChargesTable).where(inArray(operationsChargesTable.containerId, containerIds));

      const indexBy = (arr: any[]) => {
        const m: Record<number, any> = {};
        arr.forEach(r => { m[r.containerId] = r; });
        return m;
      };
      const sMap = indexBy(shippingRows);
      const cMap = indexBy(customsRows);
      const tMap = indexBy(terminalRows);
      const dMap = indexBy(deliveryRows);
      const oMap = indexBy(opsRows);

      const extraRows = await db.select({ containerId: containerExtraChargesTable.containerId, amount: containerExtraChargesTable.amount })
        .from(containerExtraChargesTable).where(inArray(containerExtraChargesTable.containerId, containerIds));
      const extraTotalsMap: Record<number, number> = {};
      for (const r of extraRows) {
        extraTotalsMap[r.containerId] = (extraTotalsMap[r.containerId] ?? 0) + parseFloat(r.amount ?? "0");
      }

      for (const id of containerIds) {
        totalsMap[id] = calcTotalCost(sMap[id] ?? {}, cMap[id] ?? {}, tMap[id] ?? {}, dMap[id] ?? {}, oMap[id] ?? {}) + (extraTotalsMap[id] ?? 0);
        dutyMap[id] = parseFloat(cMap[id]?.dutyNotPaid ?? "0");
        dutyAssessedMap[id] = parseFloat(cMap[id]?.duty ?? "0");
        dutyPaidMap[id] = parseFloat(cMap[id]?.dutyPaid ?? "0");
      }
    }

    const containers = rows.map(c => ({
      ...formatContainer(
        c,
        c.assignedStaffId ? staffMap[c.assignedStaffId] ?? null : null,
        c.clientId ? clientMap[c.clientId] ?? null : null,
        null,
        c.verificationOfficerId ? staffMap[c.verificationOfficerId] ?? null : null,
        c.verifiedBy ? staffMap[c.verifiedBy] ?? null : null,
        c.berthingOfficerId ? staffMap[c.berthingOfficerId] ?? null : null,
        parseOfficerIds(c.verificationOfficerIds).map(id => staffMap[id]).filter((name): name is string => Boolean(name)),
        parseOfficerIds(c.berthingOfficerIds).map(id => staffMap[id]).filter((name): name is string => Boolean(name)),
      ),
      totalCost: totalsMap[c.id] ?? 0,
      grossProfit: parseFloat(c.clearingCharges ?? "0") - (totalsMap[c.id] ?? 0),
      dutyNotPaid: dutyMap[c.id] ?? 0,
      duty:        dutyAssessedMap[c.id] ?? 0,
      dutyPaid:    dutyPaidMap[c.id] ?? 0,
    }));

    return res.json({ containers, total: Number(count), page, limit });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers", requireAuth, async (req: AuthRequest, res) => {
  try {
    stripPriceFromBody(req, req.body); // Fix 14: only price-allowed users may set the price.
    const { customerName, containerNumber, blNumber, command, declaration, size, vessel, clearingCharges, clientId, eta, consignee } = req.body;
    const shippingFreeDays = parseFreeDays(req.body.shippingFreeDays);
    const terminalFreeDays = parseFreeDays(req.body.terminalFreeDays);
    if (shippingFreeDays === undefined || terminalFreeDays === undefined) {
      return res.status(400).json({ error: "Free days must be a whole number from 0 to 365, or left empty." });
    }
    const trimmedCustomer = typeof customerName === "string" ? customerName.trim() : "";
    const parsedClientId = clientId ? Number(clientId) : null;
    if (!containerNumber || !blNumber) {
      return res.status(400).json({ error: "containerNumber and blNumber are required" });
    }
    if (!command || !(VALID_COMMANDS as readonly string[]).includes(command)) {
      return res.status(400).json({ error: `Command is required. Must be one of: ${VALID_COMMANDS.join(", ")}` });
    }
    let resolvedCustomerName = trimmedCustomer;
    if (!resolvedCustomerName && parsedClientId) {
      const [linkedClient] = await db
        .select({ name: clientsTable.name })
        .from(clientsTable)
        .where(eq(clientsTable.id, parsedClientId));
      if (linkedClient?.name) {
        resolvedCustomerName = linkedClient.name;
      }
    }
    if (!resolvedCustomerName) {
      return res.status(400).json({ error: "customerName is required (or pick a client to auto-fill)" });
    }
    const createBranchId = resolveCreateBranch(req, res, req.body.branchId);
    if (createBranchId == null) return;
    if (parsedClientId) {
      const [linkedClient] = await db.select({ branchId: clientsTable.branchId })
        .from(clientsTable).where(eq(clientsTable.id, parsedClientId));
      if (!linkedClient || linkedClient.branchId !== createBranchId) {
        return res.status(400).json({ error: "Selected client belongs to a different branch." });
      }
    }
    const verificationOfficerIds = await getConfiguredVerificationOfficerIds();
    const berthingOfficerIds = await getConfiguredBerthingOfficerIds();
    const verificationOfficerId = verificationOfficerIds[0] ?? null;
    const berthingOfficerId = berthingOfficerIds[0] ?? null;
    const [container] = await db.insert(containersTable).values({
      customerName: resolvedCustomerName,
      containerNumber,
      blNumber,
      command,
      declaration: declaration ?? "",
      size: size ?? "",
      vessel: vessel ?? "",
      clearingCharges: String(clearingCharges ?? 0),
      clientId: parsedClientId,
      eta: eta ? new Date(eta) : null,
      consignee: consignee || null,
      shippingFreeDays,
      terminalFreeDays,
      branchId: createBranchId,
      verificationOfficerId,
      verificationOfficerIds: stringifyOfficerIds(verificationOfficerIds),
      berthingOfficerId,
      berthingOfficerIds: stringifyOfficerIds(berthingOfficerIds),
    }).returning();
    await getOrCreateCharges(container.id);
    // Notify: new job created
    await db.insert(workflowNotificationsTable).values([
      {
        type: "new_job",
        branchId: container.branchId,
        message: `New job created: ${containerNumber} (${resolvedCustomerName})`,
        containerId: container.id,
        containerNumber: container.containerNumber,
        actionUrl: `/containers/${container.id}`,
      },
      ...verificationOfficerIds.map((officerId) => ({
        type: "container_awaiting_verification",
        branchId: container.branchId,
        targetUserId: officerId,
        message: `Container awaiting verification: ${containerNumber}`,
        containerId: container.id,
        containerNumber: container.containerNumber,
        actionUrl: `/containers/${container.id}?section=verification`,
      })),
    ]);
    const verificationOfficerName = await getUserName(verificationOfficerId);
    const berthingOfficerName = await getUserName(berthingOfficerId);
    const verificationOfficerNames = await getUserNames(verificationOfficerIds);
    const berthingOfficerNames = await getUserNames(berthingOfficerIds);
    return res.status(201).json(formatContainer(container, null, null, null, verificationOfficerName, null, berthingOfficerName, verificationOfficerNames, berthingOfficerNames));
  } catch (err: any) {
    const identityError = shipmentWriteError(err);
    if (identityError) return res.status(409).json({ error: identityError });
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/check-duplicates", requireAuth, async (req: AuthRequest, res) => {
  const { containerNumbers, blNumbers } = req.body;
  if (!Array.isArray(containerNumbers) || !Array.isArray(blNumbers)) {
    return res.status(400).json({ error: "containerNumbers and blNumbers must be arrays" });
  }
  try {
    const _scope = getBranchScope(req);
    const _conFilter = _scope === null
      ? inArray(sql`upper(trim(${containersTable.containerNumber}))`, containerNumbers.map(String).map(v => v.trim().toUpperCase()))
      : and(inArray(sql`upper(trim(${containersTable.containerNumber}))`, containerNumbers.map(String).map(v => v.trim().toUpperCase())), eq(containersTable.branchId, _scope));
    const _blFilter = _scope === null
      ? inArray(containersTable.blNumber, blNumbers)
      : and(inArray(containersTable.blNumber, blNumbers), eq(containersTable.branchId, _scope));
    const [existingCons, existingBls] = await Promise.all([
      containerNumbers.length > 0
        ? db
            .select({ containerNumber: containersTable.containerNumber, blNumber: containersTable.blNumber, branchId: containersTable.branchId })
            .from(containersTable)
            .where(_conFilter)
        : Promise.resolve([]),
      blNumbers.length > 0
        ? db
            .select({ blNumber: containersTable.blNumber })
            .from(containersTable)
            .where(_blFilter)
        : Promise.resolve([]),
    ]);
    return res.json({
      existingContainerNumbers: existingCons.map((r) => r.containerNumber),
      existingBlNumbers: existingBls.map((r) => r.blNumber),
      existingVisits: existingCons,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/upload", requireAuth, async (req: AuthRequest, res) => {
  if (!req.user!.canUpload) {
    return res.status(403).json({ error: "You don't have permission to upload data." });
  }
  const uploadBranchId = resolveCreateBranch(req, res);
  if (uploadBranchId == null) return;
  try {
    const { rows, clientId } = req.body;
    if (!Array.isArray(rows)) {
      return res.status(400).json({ error: "rows must be an array" });
    }
    const linkedClientId = clientId ? parseInt(clientId) : null;
    let linkedClient: { id: number; name: string; agreedClearingRate: string | null } | null = null;
    if (linkedClientId) {
      const [found] = await db.select({ id: clientsTable.id, name: clientsTable.name, branchId: clientsTable.branchId, agreedClearingRate: clientsTable.agreedClearingRate })
        .from(clientsTable).where(eq(clientsTable.id, linkedClientId));
      if (!found || found.branchId !== uploadBranchId) {
        return res.status(400).json({ error: "Selected client belongs to a different branch." });
      }
      linkedClient = found;
    }
    // Retest batch 4 (RT-15): in General mode, link each row to the branch customer whose
    // name matches (capitals and extra spaces ignored); names with no match are listed.
    const normalName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();
    const branchClients = linkedClient ? [] : await db.select({ id: clientsTable.id, name: clientsTable.name, agreedClearingRate: clientsTable.agreedClearingRate })
      .from(clientsTable).where(eq(clientsTable.branchId, uploadBranchId));
    const clientsByName = new Map(branchClients.map((c) => [normalName(c.name), c]));
    const unmatchedCustomers = new Set<string>();
    let created = 0;
    const duplicates: string[] = [];
    const errors: string[] = [];
    const verificationOfficerIds = await getConfiguredVerificationOfficerIds();
    const berthingOfficerIds = await getConfiguredBerthingOfficerIds();
    const verificationOfficerId = verificationOfficerIds[0] ?? null;
    const berthingOfficerId = berthingOfficerIds[0] ?? null;

    // Pre-validate: reject entire upload if any row is missing a valid command
    const missingCommandRows: number[] = [];
    rows.forEach((row: any, idx: number) => {
      const normalized = row.command ? normalizeCommand(String(row.command)) : null;
      if (!normalized) missingCommandRows.push(idx + 1);
    });
    if (missingCommandRows.length > 0) {
      return res.status(400).json({
        error: `Upload rejected: The "Command" field is required for every row. ` +
          `${missingCommandRows.length} row${missingCommandRows.length === 1 ? "" : "s"} ` +
          `${missingCommandRows.length === 1 ? "is" : "are"} missing a valid Command ` +
          `(row${missingCommandRows.length === 1 ? "" : "s"} ${missingCommandRows.slice(0, 10).join(", ")}` +
          `${missingCommandRows.length > 10 ? "…" : ""}). ` +
          `Valid values: ${VALID_COMMANDS.join(", ")}. Please add the Command column and re-upload.`,
      });
    }

    for (const row of rows) {
      if (!row.containerNumber || !row.blNumber) {
        errors.push(`Missing required fields for row: ${JSON.stringify(row)}`);
        continue;
      }
      const matchedClient = linkedClient ?? (row.customerName ? clientsByName.get(normalName(String(row.customerName))) ?? null : null);
      if (!linkedClient && row.customerName && !matchedClient) unmatchedCustomers.add(String(row.customerName).trim());
      const customerName = row.customerName || matchedClient?.name || "";
      // Retest batch 4 (RT-16): same price rule as the hand form. A price in the file is used
      // when the uploader may set prices; otherwise the customer's agreed clearing rate.
      const filePrice = parseFloat(String(row.clearingCharges ?? "").replace(/[,\s₦]/g, ""));
      const price = canSeeContainerPrices(req) && filePrice > 0
        ? filePrice
        : (matchedClient?.agreedClearingRate != null ? parseFloat(matchedClient.agreedClearingRate) : 0);
      const normalizedCommand = normalizeCommand(String(row.command ?? "")) ?? row.command;
      try {
        let etaDate: Date | null = null;
        if (row.eta) {
          const parsed = new Date(row.eta);
          if (!isNaN(parsed.getTime())) etaDate = parsed;
        }
        const [container] = await db.insert(containersTable).values({
          customerName,
          containerNumber: row.containerNumber,
          blNumber: row.blNumber,
          command: normalizedCommand,
          declaration: row.declaration ?? "",
          size: row.size ?? "",
          vessel: row.vessel ?? "",
          clearingCharges: String(Number.isFinite(price) && price > 0 ? price : 0),
          clientId: matchedClient?.id ?? null,
          eta: etaDate,
          consignee: row.consignee ?? null,
          // Feature Batch 3: optional free-day columns; a bad number is left empty.
          shippingFreeDays: parseFreeDays(row.shippingFreeDays) ?? null,
          terminalFreeDays: parseFreeDays(row.terminalFreeDays) ?? null,
          branchId: uploadBranchId,
          verificationOfficerId,
          verificationOfficerIds: stringifyOfficerIds(verificationOfficerIds),
          berthingOfficerId,
          berthingOfficerIds: stringifyOfficerIds(berthingOfficerIds),
        }).returning();
        await getOrCreateCharges(container.id);
        if (verificationOfficerIds.length > 0) {
          await db.insert(workflowNotificationsTable).values(verificationOfficerIds.map((officerId) => ({
            type: "container_awaiting_verification",
            branchId: container.branchId,
            targetUserId: officerId,
            message: `Container awaiting verification: ${container.containerNumber}`,
            containerId: container.id,
            containerNumber: container.containerNumber,
            actionUrl: `/containers/${container.id}?section=verification`,
          })));
        }
        created++;
      } catch (err: any) {
        if (err.code === "23505" || err.cause?.code === "23505") {
          duplicates.push(row.containerNumber || row.blNumber);
        } else {
          errors.push(`Error for ${row.containerNumber}: ${shipmentWriteError(err) ?? "Unable to import this row"}`);
        }
      }
    }

    try {
      const summary = `${created} container${created === 1 ? "" : "s"} imported` +
        (duplicates.length ? `, ${duplicates.length} duplicate${duplicates.length === 1 ? "" : "s"} skipped` : "") +
        (errors.length ? `, ${errors.length} error${errors.length === 1 ? "" : "s"}` : "");
      await db.insert(workflowNotificationsTable).values({
        type: "bulk_import", branchId: uploadBranchId,
        message: `Bulk import complete — ${summary}`,
        containerId: null, containerNumber: null,
        actionUrl: "/containers",
      });
    } catch {}
    return res.json({ created, duplicates, errors, unmatchedCustomers: [...unmatchedCustomers] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/paar-status", requireAuth, async (req: AuthRequest, res) => {
  try {
    const _scope = getBranchScope(req);
    const rows = await db
      .select({
        id: containersTable.id,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        customerName: containersTable.customerName,
        status: containersTable.status,
        paarOfficer: containersTable.paarOfficer,
        paarReleasedAt: containersTable.paarReleasedAt,
        paarDelayReason: containersTable.paarDelayReason,
        createdAt: containersTable.createdAt,
      })
      .from(containersTable)
      .where(_scope === null
        ? isNotNull(containersTable.verifiedAt)
        : and(isNotNull(containersTable.verifiedAt), eq(containersTable.branchId, _scope)))
      .orderBy(desc(containersTable.createdAt));

    const items = rows.map(r => ({
      id: r.id,
      containerNumber: r.containerNumber,
      blNumber: r.blNumber,
      customerName: r.customerName,
      status: r.status,
      paarOfficer: r.paarOfficer ?? null,
      paarReleasedAt: r.paarReleasedAt instanceof Date ? r.paarReleasedAt.toISOString() : (r.paarReleasedAt ?? null),
      paarDelayReason: r.paarDelayReason ?? null,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    }));

    return res.json({ containers: items, total: items.length });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/pipeline", requireAuth, async (req: AuthRequest, res) => {
  try {
    const _scope = getBranchScope(req);
    const now = new Date();
    const rows = await db.select({
      id: containersTable.id,
      containerNumber: containersTable.containerNumber,
      blNumber: containersTable.blNumber,
      customerName: containersTable.customerName,
      status: containersTable.status,
      updatedAt: containersTable.updatedAt,
      stageEnteredAt: containersTable.stageEnteredAt,
      assignedStaffName: usersTable.name,
      stageOwner: containersTable.stageOwner,
      transireStageOwner: containersTable.transireStageOwner,
      shippingStageOwner: containersTable.shippingStageOwner,
      terminalStageOwner: containersTable.terminalStageOwner,
      pulloutStageOwner: containersTable.pulloutStageOwner,
      nextAction: containersTable.nextAction,
      nextActionDueDate: containersTable.nextActionDueDate,
      delayReason: containersTable.delayReason,
      paarNumber: containersTable.paarNumber,
      paarReleasedAt: containersTable.paarReleasedAt,
      paarDelayReason: containersTable.paarDelayReason,
      duty:        customsChargesTable.duty,
      dutyPaid:    customsChargesTable.dutyPaid,
      dutyNotPaid: customsChargesTable.dutyNotPaid,
      earlyStartAuthorized: containersTable.earlyStartAuthorized,
      earlyStartReason: containersTable.earlyStartReason,
      earlyStartAuthorizedAt: containersTable.earlyStartAuthorizedAt,
      expectedReleaseDate: containersTable.expectedReleaseDate,
      releaseConfirmedAt: containersTable.releaseConfirmedAt,
      releaseDelayReason: containersTable.releaseDelayReason,
      releaseFinalDate: containersTable.releaseFinalDate,
      expectedTransireDate: containersTable.expectedTransireDate,
      transireReleasedAt: containersTable.transireReleasedAt,
      transireDelayReason: containersTable.transireDelayReason,
      transireFinalDate: containersTable.transireFinalDate,
      expectedDoDate: containersTable.expectedDoDate,
      doReleasedAt: containersTable.doReleasedAt,
      doDelayReason: containersTable.doDelayReason,
      doFinalDate: containersTable.doFinalDate,
      expectedTdoDate: containersTable.expectedTdoDate,
      tdoReleasedAt: containersTable.tdoReleasedAt,
      tdoDelayReason: containersTable.tdoDelayReason,
      tdoFinalDate: containersTable.tdoFinalDate,
      expectedPulloutDate: containersTable.expectedPulloutDate,
      pulloutReleasedAt: containersTable.pulloutReleasedAt,
      pulloutDelayReason: containersTable.pulloutDelayReason,
      pulloutFinalDate: containersTable.pulloutFinalDate,
      gateInDate: containersTable.gateInDate,
      gateOutDate: containersTable.gateOutDate,
      eta: containersTable.eta,
      berthingConfirmedAt: containersTable.berthingConfirmedAt,
      shippingFreeDays: containersTable.shippingFreeDays,
      terminalFreeDays: containersTable.terminalFreeDays,
      emptyReturnDate: containersTable.emptyReturnDate,
      emptyReturnEir: containersTable.emptyReturnEir,
      emptyReturnDueDate: containersTable.emptyReturnDueDate,
      branchId: containersTable.branchId,
    })
      .from(containersTable)
      .leftJoin(usersTable, eq(containersTable.assignedStaffId, usersTable.id))
      .leftJoin(customsChargesTable, eq(customsChargesTable.containerId, containersTable.id))
      .where(_scope === null
        ? isNotNull(containersTable.verifiedAt)
        : and(isNotNull(containersTable.verifiedAt), eq(containersTable.branchId, _scope)));

    // The three field-ops stages run in parallel — a container in any one of them
    // appears in all three tabs of the ops workspace simultaneously.
    const PARALLEL_OPS_STAGES = ["transire_processing", "shipping", "terminal"] as const;
    const PARALLEL_OPS_SET   = new Set<string>(PARALLEL_OPS_STAGES);

    // Once verified, early operational departments can start independently.
    // Pullout is intentionally excluded here; it starts after Terminal/TDO is submitted.
    const VERIFIED_PARALLEL_START_STAGES = new Set([
      "registered", "documentation", "duty_assessment", "duty_payment",
      "transire_processing", "shipping", "terminal",
    ]);

    const stages: Record<string, Array<{
      id: number;
      containerNumber: string;
      blNumber: string;
      customerName: string;
      status: string;
      updatedAt: string;
      daysInStage: number;
      assignedStaffName: string | null;
      stageOwnerName: string | null;
      nextAction: string | null;
      nextActionDueAt: string | null;
      delayReason: string | null;
      paarNumber: string | null;
      paarReleasedAt: string | null;
      paarDelayReason: string | null;
      duty: number;
      dutyPaid: number;
      dutyNotPaid: number;
      isEarlyStart?: boolean;
      earlyStartReason?: string | null;
      earlyStartAuthorizedAt?: string | null;
      expectedReleaseDate?: string | null;
      releaseConfirmedAt?: string | null;
      releaseDelayReason?: string | null;
      releaseFinalDate?: string | null;
      expectedTransireDate?: string | null;
      transireReleasedAt?: string | null;
      transireDelayReason?: string | null;
      transireFinalDate?: string | null;
      expectedDoDate?: string | null;
      doReleasedAt?: string | null;
      doDelayReason?: string | null;
      doFinalDate?: string | null;
      expectedTdoDate?: string | null;
      tdoReleasedAt?: string | null;
      tdoDelayReason?: string | null;
      tdoFinalDate?: string | null;
      expectedPulloutDate?: string | null;
      pulloutReleasedAt?: string | null;
      pulloutDelayReason?: string | null;
      pulloutFinalDate?: string | null;
      branchId?: number | null;
    }>> = {};

    for (const c of rows) {
      // Use stageEnteredAt for accuracy — falls back to updatedAt for legacy rows
      const stageStart = c.stageEnteredAt ?? c.updatedAt;
      const daysInStage = Math.floor(
        (now.getTime() - new Date(stageStart).getTime()) / (1000 * 60 * 60 * 24)
      );
      // Compute lifespan: gate-in → empty return (or running)
      const gateIn = c.gateInDate instanceof Date ? c.gateInDate : (c.gateInDate ? new Date(c.gateInDate) : null);
      const emptyReturn = c.emptyReturnDate instanceof Date ? c.emptyReturnDate : (c.emptyReturnDate ? new Date(c.emptyReturnDate) : null);
      const lifespanDays = gateIn ? Math.max(0, Math.floor(((emptyReturn ?? now).getTime() - gateIn.getTime()) / 86_400_000)) : null;
      if (!stages[c.status]) stages[c.status] = [];
      const duty = parseFloat(c.duty ?? "0") || 0;
      const dutyPaid = parseFloat(c.dutyPaid ?? "0") || 0;
      const dutyNotPaid = c.dutyNotPaid != null ? (parseFloat(c.dutyNotPaid) || 0) : Math.max(duty - dutyPaid, 0);
      const entry = {
        id: c.id,
        containerNumber: c.containerNumber,
        blNumber: c.blNumber,
        customerName: c.customerName,
        status: c.status,
        // Desk groups below copy entries and relabel `status` with the group;
        // `actualStatus` always keeps the container's real stage (fix 17).
        actualStatus: c.status,
        updatedAt: c.updatedAt instanceof Date ? c.updatedAt.toISOString() : String(c.updatedAt),
        daysInStage,
        assignedStaffName: c.assignedStaffName ?? null,
        stageOwnerName: stageOwnerFor(c.status, c),
        nextAction: c.nextAction ?? null,
        nextActionDueAt: c.nextActionDueDate instanceof Date ? c.nextActionDueDate.toISOString() : (c.nextActionDueDate ?? null),
        delayReason: c.delayReason ?? null,
        paarNumber: c.paarNumber ?? null,
        paarReleasedAt: c.paarReleasedAt instanceof Date ? c.paarReleasedAt.toISOString() : (c.paarReleasedAt ?? null),
        paarDelayReason: c.paarDelayReason ?? null,
        duty,
        dutyPaid,
        dutyNotPaid,
        expectedReleaseDate: c.expectedReleaseDate instanceof Date ? c.expectedReleaseDate.toISOString() : (c.expectedReleaseDate ?? null),
        releaseConfirmedAt: c.releaseConfirmedAt instanceof Date ? c.releaseConfirmedAt.toISOString() : (c.releaseConfirmedAt ?? null),
        releaseDelayReason: c.releaseDelayReason ?? null,
        releaseFinalDate: c.releaseFinalDate instanceof Date ? c.releaseFinalDate.toISOString() : (c.releaseFinalDate ?? null),
        expectedTransireDate: c.expectedTransireDate instanceof Date ? c.expectedTransireDate.toISOString() : (c.expectedTransireDate ?? null),
        transireReleasedAt: c.transireReleasedAt instanceof Date ? c.transireReleasedAt.toISOString() : (c.transireReleasedAt ?? null),
        transireDelayReason: c.transireDelayReason ?? null,
        transireFinalDate: c.transireFinalDate instanceof Date ? c.transireFinalDate.toISOString() : (c.transireFinalDate ?? null),
        expectedDoDate: c.expectedDoDate instanceof Date ? c.expectedDoDate.toISOString() : (c.expectedDoDate ?? null),
        doReleasedAt: c.doReleasedAt instanceof Date ? c.doReleasedAt.toISOString() : (c.doReleasedAt ?? null),
        doDelayReason: c.doDelayReason ?? null,
        doFinalDate: c.doFinalDate instanceof Date ? c.doFinalDate.toISOString() : (c.doFinalDate ?? null),
        expectedTdoDate: c.expectedTdoDate instanceof Date ? c.expectedTdoDate.toISOString() : (c.expectedTdoDate ?? null),
        tdoReleasedAt: c.tdoReleasedAt instanceof Date ? c.tdoReleasedAt.toISOString() : (c.tdoReleasedAt ?? null),
        tdoDelayReason: c.tdoDelayReason ?? null,
        tdoFinalDate: c.tdoFinalDate instanceof Date ? c.tdoFinalDate.toISOString() : (c.tdoFinalDate ?? null),
        expectedPulloutDate: c.expectedPulloutDate instanceof Date ? c.expectedPulloutDate.toISOString() : (c.expectedPulloutDate ?? null),
        pulloutReleasedAt: c.pulloutReleasedAt instanceof Date ? c.pulloutReleasedAt.toISOString() : (c.pulloutReleasedAt ?? null),
        pulloutDelayReason: c.pulloutDelayReason ?? null,
        pulloutFinalDate: c.pulloutFinalDate instanceof Date ? c.pulloutFinalDate.toISOString() : (c.pulloutFinalDate ?? null),
        gateInDate: c.gateInDate instanceof Date ? c.gateInDate.toISOString() : (c.gateInDate ?? null),
        emptyReturnDate: c.emptyReturnDate instanceof Date ? c.emptyReturnDate.toISOString() : (c.emptyReturnDate ?? null),
        emptyReturnEir: c.emptyReturnEir ?? null,
        emptyReturnDueDate: c.emptyReturnDueDate instanceof Date ? c.emptyReturnDueDate.toISOString() : (c.emptyReturnDueDate ?? null),
        lifespanDays,
        lifespanClosed: !!(c.emptyReturnDate),
        freeDays: containerFreeDays(c),
        branchId: c.branchId ?? null,
      };
      stages[c.status].push(entry);

      if (VERIFIED_PARALLEL_START_STAGES.has(c.status)) {
        for (const opsStage of PARALLEL_OPS_STAGES) {
          if (opsStage === c.status && PARALLEL_OPS_SET.has(c.status)) continue;
          if (!stages[opsStage]) stages[opsStage] = [];
          stages[opsStage].push({
            ...entry,
            status: opsStage,
            stageOwnerName: stageOwnerFor(opsStage, c),
            isEarlyStart: c.earlyStartAuthorized,
            earlyStartReason: c.earlyStartReason ?? null,
            earlyStartAuthorizedAt: c.earlyStartAuthorizedAt instanceof Date
              ? c.earlyStartAuthorizedAt.toISOString()
              : (c.earlyStartAuthorizedAt ?? null),
          });
        }
      }

      // Pull-Out needs its own submitted history even after the job has moved on.
      if (c.tdoReleasedAt) {
        if (!stages.pull_out) stages.pull_out = [];
        stages.pull_out.push({
          ...entry,
          status: "pull_out",
          stageOwnerName: stageOwnerFor("pull_out", c),
        });
      }

      // A pull-out-released job waits in the Gate-In group until it really
      // reaches Gate-In; once its real stage is Gate-In or later it is already
      // listed under that stage, so copying it again would show it twice.
      const realStageIdx = PIPELINE_STAGE_ORDER.indexOf(c.status);
      const beforeGateIn = realStageIdx !== -1 && realStageIdx < PIPELINE_STAGE_ORDER.indexOf("gate_in");
      if (c.pulloutReleasedAt && !c.gateInDate && beforeGateIn) {
        if (!stages.gate_in) stages.gate_in = [];
        stages.gate_in.push({ ...entry, status: "gate_in" });
      }
    }

    for (const status of Object.keys(stages)) {
      stages[status].sort((a, b) => b.daysInStage - a.daysInStage);
    }

    const allowedStages = readablePipelineStages(req);
    const visibleStages = allowedStages
      ? Object.fromEntries(Object.entries(stages).filter(([stage]) => allowedStages.has(stage)))
      : stages;
    const visibleContainerIds = new Set(Object.values(visibleStages).flat().map((container) => container.id));
    return res.json({ stages: visibleStages, total: allowedStages ? visibleContainerIds.size : rows.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// POST /containers/:id/early-start — authorize early start (admin only)
router.post("/containers/:id/early-start", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const reason: string | undefined = req.body?.reason?.trim();
    if (!reason) {
      return res.status(400).json({ error: "A reason is required to authorize Early Start." });
    }
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    const [updated] = await db.update(containersTable)
      .set({
        earlyStartAuthorized: true,
        earlyStartAuthorizedById: req.user!.id,
        earlyStartAuthorizedAt: new Date(),
        earlyStartReason: reason,
        updatedAt: new Date(),
      })
      .where(eq(containersTable.id, id))
      .returning();
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "early_start_authorized",
      section: "basic_info",
    });
    return res.json(formatContainer(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// DELETE /containers/:id/early-start — revoke early start (admin only)
router.delete("/containers/:id/early-start", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    const [updated] = await db.update(containersTable)
      .set({
        earlyStartAuthorized: false,
        earlyStartAuthorizedById: null,
        earlyStartAuthorizedAt: null,
        earlyStartReason: null,
        updatedAt: new Date(),
      })
      .where(eq(containersTable.id, id))
      .returning();
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "early_start_revoked",
      section: "basic_info",
    });
    return res.json(formatContainer(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

const PIPELINE_STAGE_ORDER = [
  "registered",
  "documentation",
  "duty_assessment",
  "duty_payment",
  "transire_processing",
  "shipping",
  "terminal",
  "pull_out",
  "gate_in",
  "examination",
  "final_release",
  "delivery",
  "closed",
];

// Roles permitted to perform status ADVANCEMENT (moving the container to the next stage).
// transire_user and operations_user are data-entry only — they may NOT advance pipeline status.
function canAdvanceFromStage(req: AuthRequest, stage: string): boolean {
  const profile = req.user?.accessProfile;
  if (!profile || profile.source !== "modern") return false;
  if (hasAuthority(profile, "admin")) return true;
  if (["registered", "documentation", "duty_assessment"].includes(stage)) return hasWorkspace(profile, "documentation");
  if (stage === "duty_payment") return hasWorkspace(profile, "accounts");
  if (stage === "shipping") return hasWorkspace(profile, "shipping");
  if (stage === "terminal") return hasWorkspace(profile, "terminal");
  if (stage === "pull_out") return hasWorkspace(profile, "pullout");
  if (["gate_in", "examination", "final_release"].includes(stage)) return hasWorkspace(profile, "terminal_manager");
  if (stage === "delivery") return hasWorkspace(profile, "delivery");
  return false;
}

// Fixes 39 and 40 (owner 2026-12-22): when a job moves to another stage, its
// follow-up note starts fresh. Next action, due date, delay reason and the shared
// stage owner belong to the stage being left; the old values are kept in the audit
// history. Department stages (Transire, Shipping, Terminal, Pull-out) keep their
// own owner fields.
function freshStageFollowUp(now = new Date()) {
  return { stageEnteredAt: now, nextAction: null, nextActionDueDate: null, delayReason: null, stageOwner: null };
}

type FollowUpExecutor = { insert: typeof db.insert };
async function recordClearedFollowUp(
  executor: FollowUpExecutor,
  existing: { id: number; branchId: number; status: string; delayReason: string | null; stageOwner: string | null; nextAction: string | null },
  userId: number,
  nextStatus: string,
) {
  const parts = [
    existing.delayReason?.trim() && `delay reason "${existing.delayReason.trim()}"`,
    existing.stageOwner?.trim() && `stage owner "${existing.stageOwner.trim()}"`,
    existing.nextAction?.trim() && `next action "${existing.nextAction.trim()}"`,
  ].filter(Boolean);
  if (!parts.length) return;
  await executor.insert(auditLogTable).values({
    containerId: existing.id,
    branchId: existing.branchId,
    userId,
    action: "stage_followup_cleared",
    section: "basic_info",
    reason: `Moved from ${existing.status} to ${nextStatus}; cleared ${parts.join(", ")}`,
  });
}

// Owner rule (2026-12-22, fix 33): a job is closed only when its empty is returned
// to the shipping line, proven by the date and the container card (EIR) number.
// An empty brought back to the terminal does not count. Applies to everyone.
function closeJobError(container: { emptyReturnDate: Date | string | null; emptyReturnEir: string | null }) {
  if (container.emptyReturnDate && container.emptyReturnEir?.trim()) return null;
  return {
    error: "This job cannot be closed yet. Record the date the empty container was returned to the shipping line and its container card (EIR) number in Delivery Execution first.",
    code: "EMPTY_NOT_RETURNED_TO_SHIPPING_LINE",
  };
}

function finalWorkflowReadinessError(container: Parameters<typeof getFinalWorkflowMissingStages>[0]) {
  const missingStages = getFinalWorkflowMissingStages(container);
  if (missingStages.length === 0) return null;
  return {
    error: `Cannot continue to Terminal Manager work. Complete: ${missingStages.join(", ")}.`,
    missingStages,
  };
}

router.patch("/containers/:id/status", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const isAdmin = hasAuthority(req.user!.accessProfile, "admin");
    const requestedStatus: string | undefined = req.body?.status;

    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }

    const currentIdx = PIPELINE_STAGE_ORDER.indexOf(existing.status);
    if (currentIdx === -1) {
      return res.status(400).json({ error: `Unknown current status: ${existing.status}` });
    }

    if (requestedStatus === "gate_in" && existing.pulloutReleasedAt) {
      const canStartGateIn = isAdmin
        || hasWorkspace(req.user!.accessProfile, "terminal_manager")
        || hasWorkspace(req.user!.accessProfile, "security");
      if (!canStartGateIn) {
        return res.status(403).json({ error: "Only terminal managers, security users, or administrators can move a pull-out released job to Gate-In." });
      }
      const readinessError = finalWorkflowReadinessError(existing);
      if (readinessError) return res.status(409).json(readinessError);

      const [updated] = await db.update(containersTable)
        .set({ status: "gate_in", updatedAt: new Date(), ...freshStageFollowUp() })
        .where(eq(containersTable.id, id))
        .returning();
      await recordClearedFollowUp(db, existing, req.user!.id, "gate_in");

      await db.insert(auditLogTable).values({
        containerId: id,
        branchId: existing.branchId,
        userId: req.user!.id,
        action: "status_advanced",
        section: "basic_info",
        reason: "Pull-Out released job moved to Gate-In",
      });
      await db.insert(workflowNotificationsTable).values({
        type: "stage_change",
        message: `Container moved to Gate-In: ${existing.containerNumber}`,
        containerId: id,
        branchId: existing.branchId,
        containerNumber: existing.containerNumber,
        actionUrl: `/containers/${id}`,
      });

      return res.json(formatContainer(updated));
    }

    // Determine whether this is a navigation (jump to a specific stage) or a forward advance.
    // If the requested status is the natural next stage, treat it as a forward advance so that
    // the "Submit" / "Advance" buttons still work with the usual permission checks.
    const naturalNext = PIPELINE_STAGE_ORDER[currentIdx + 1];
    const isNavigation = !!(
      requestedStatus &&
      PIPELINE_STAGE_ORDER.includes(requestedStatus) &&
      requestedStatus !== existing.status &&
      requestedStatus !== naturalNext
    );
    const nextStatus = isNavigation ? requestedStatus : naturalNext;

    if (!nextStatus) {
      return res.status(400).json({ error: "Container is already at the final stage" });
    }

    if (["gate_in", "examination", "final_release", "delivery", "closed"].includes(nextStatus)) {
      const readinessError = finalWorkflowReadinessError(existing);
      if (readinessError) return res.status(409).json(readinessError);
    }
    if (nextStatus === "closed") {
      const closeError = closeJobError(existing);
      if (closeError) return res.status(409).json(closeError);
    }
    // Hold button (RT-22): a held container cannot move on until the hold is lifted.
    const holdError = await holdMoveError(db, id, nextStatus);
    if (holdError) return res.status(409).json(holdError);

    if (!isAdmin) {
      // Non-admin dept users: arbitrary stage navigation is not permitted.
      // Only the natural forward advance from a stage the user is allowed to advance is permitted.
      if (isNavigation) {
        return res.status(403).json({ error: "Stage navigation is restricted to administrators." });
      }
      if (!canAdvanceFromStage(req, existing.status)) {
        return res.status(403).json({ error: "You don't have permission to advance this container from its current stage" });
      }
    }
    const [updated] = await db.update(containersTable)
      .set({ status: nextStatus, updatedAt: new Date(), ...freshStageFollowUp() })
      .where(eq(containersTable.id, id))
      .returning();
    await recordClearedFollowUp(db, existing, req.user!.id, nextStatus);
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "status_advanced",
      section: "basic_info",
      // Retest batch 5 (RT-23): keep the stage names so the Timeline can say what moved.
      fieldChanged: "status",
      oldValue: existing.status,
      newValue: nextStatus,
    });
    // Notify: stage completed — replace any previous stage_complete for this container
    try {
      const STAGE_LABELS: Record<string, string> = {
        registered: "Registered", documentation: "Documentation", duty_assessment: "Duty Assessment",
        duty_payment: "Duty Payment", transire_processing: "Transire", shipping: "Shipping",
        terminal: "Terminal", pull_out: "Pull-Out", gate_in: "Gate In", examination: "Examination",
        final_release: "Final Release", delivery: "Delivery", closed: "Closed",
      };
      const fromLabel = STAGE_LABELS[existing.status] ?? existing.status;
      const toLabel = STAGE_LABELS[nextStatus] ?? nextStatus;
      await db.delete(workflowNotificationsTable)
        .where(eq(workflowNotificationsTable.containerId, id));
      await db.insert(workflowNotificationsTable).values({
        type: "stage_complete",
        message: `${existing.containerNumber} advanced from ${fromLabel} → ${toLabel}`,
        containerId: id,
        branchId: existing.branchId,
        containerNumber: existing.containerNumber,
        actionUrl: `/operations/${id}`,
      });
    } catch {}
    return res.json(formatContainer(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/verify", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    if (existing.status !== "pending_verification") {
      return res.status(400).json({ error: "Container is not in pending verification state" });
    }
    const assignedOfficerIds = await getEffectiveVerificationOfficerIds(existing);
    if (assignedOfficerIds.length === 0) {
      return res.status(503).json({ error: "Verification officer is not configured. Super admin must assign one in Settings." });
    }
    if (!assignedOfficerIds.includes(req.user!.id)) {
      const officerNames = await getUserNames(assignedOfficerIds);
      return res.status(403).json({ error: `Only an assigned Verification Officer${officerNames.length ? ` (${officerNames.join(", ")})` : ""} can verify this container.` });
    }
    const [updated] = await db.update(containersTable)
      .set({
        status: "registered",
        verificationOfficerId: assignedOfficerIds[0] ?? null,
        verificationOfficerIds: stringifyOfficerIds(assignedOfficerIds),
        verifiedAt: new Date(),
        verifiedBy: req.user!.id,
        updatedAt: new Date(),
        // Fix 44: verifying moves the job to Registered, so start that stage fresh.
        ...freshStageFollowUp(),
      })
      .where(eq(containersTable.id, id))
      .returning();
    await recordClearedFollowUp(db, existing, req.user!.id, "registered");
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "container_verified",
      section: "basic_info",
      reason: "Container verified and moved to Registered stage",
    });
    try {
      await db.insert(workflowNotificationsTable).values({
        type: "container_verified", branchId: existing.branchId,
        message: `Container verified and moved to pipeline: ${existing.containerNumber}`,
        containerId: id, containerNumber: existing.containerNumber,
        actionUrl: `/containers/${id}`,
      });
    } catch {}
    const verifierName = await getUserName(req.user!.id);
    const verificationOfficerNames = await getUserNames(assignedOfficerIds);
    return res.json(formatContainer(updated, null, null, null, verificationOfficerNames[0] ?? verifierName, verifierName, null, verificationOfficerNames));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/confirm-berthing", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const officerCheck = await requireAssignedBerthingOfficer(req, existing);
    if (!officerCheck.ok) {
      return res.status(officerCheck.status).json({ error: officerCheck.error });
    }
    const confirmedByUserId = req.user!.id;
    const confirmedByName = req.user!.name ?? req.user!.email ?? "Unknown";
    const now = new Date();
    const [updated] = await db.update(containersTable)
      .set({
        berthed: true,
        berthingOfficerId: officerCheck.officerIds[0] ?? null,
        berthingOfficerIds: stringifyOfficerIds(officerCheck.officerIds),
        berthingConfirmedAt: now,
        berthingConfirmedById: confirmedByUserId,
        updatedAt: now,
      })
      .where(eq(containersTable.id, id))
      .returning();
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "berthing_confirmed",
      section: "basic_info",
      reason: `Vessel berthing confirmed by ${confirmedByName}`,
    });
    try {
      await db.insert(workflowNotificationsTable).values({
        type: "berthing_confirmed", branchId: existing.branchId,
        message: `Vessel berthed — clearing underway: ${existing.containerNumber}`,
        containerId: id, containerNumber: existing.containerNumber,
        actionUrl: `/containers/${id}?section=berthing`,
      });
    } catch {}
    const { sendWhatsApp } = req.body;
    let whatsappResult: { success: boolean; provider?: "meta"; providerMessageId?: string; error?: string } | null = null;
    if (sendWhatsApp && existing.clientId) {
      const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, existing.clientId));
      if (client?.contactPhone) {
        const { toE164Nigerian, sendWhatsAppTemplate, assertBranchWhatsAppSenderSupported } = await import("../lib/whatsapp.js");
        const phone = toE164Nigerian(client.contactPhone);
        const vesselInfo = existing.vessel ? ` (Vessel: ${existing.vessel})` : "";
        const message = `Hello! We're pleased to inform you that the vessel carrying your container ${existing.containerNumber}${vesselInfo} has berthed at the port. Clearing is now underway. - Cost Analysis Team`;
        const branchSender = await assertBranchWhatsAppSenderSupported(existing.branchId);
        whatsappResult = branchSender.error
          ? { success: false, error: branchSender.error }
          : await sendWhatsAppTemplate(phone, "berthing", message);
      }
    }
    const berthingOfficerNames = await getUserNames(officerCheck.officerIds);
    return res.json({ container: formatContainer(updated, null, null, confirmedByName, null, null, berthingOfficerNames[0] ?? null, undefined, berthingOfficerNames), whatsappResult });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/containers/:id/berthing-eta", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const { eta, note } = req.body ?? {};
    if (typeof eta !== "string" || !eta.trim() || isNaN(new Date(eta).getTime())) {
      return res.status(400).json({ error: "A valid revised ETA is required." });
    }
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const officerCheck = await requireAssignedBerthingOfficer(req, existing);
    if (!officerCheck.ok) {
      return res.status(officerCheck.status).json({ error: officerCheck.error });
    }
    if (existing.status === "closed") {
      return res.status(400).json({ error: "Closed containers cannot have berthing ETA revised." });
    }
    if (existing.berthed) {
      return res.status(400).json({ error: "This vessel has already been marked as berthed." });
    }

    const revisedEta = new Date(eta);
    const previousEta = existing.eta instanceof Date
      ? existing.eta.toISOString().slice(0, 10)
      : existing.eta
        ? new Date(existing.eta).toISOString().slice(0, 10)
        : "not set";
    const revisedEtaLabel = revisedEta.toISOString().slice(0, 10);
    const cleanNote = typeof note === "string" ? note.trim() : "";
    const [updated] = await db.update(containersTable)
      .set({
        eta: revisedEta,
        berthingOfficerId: officerCheck.officerIds[0] ?? null,
        berthingOfficerIds: stringifyOfficerIds(officerCheck.officerIds),
        updatedAt: new Date(),
      })
      .where(eq(containersTable.id, id))
      .returning();

    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "berthing_eta_revised",
      section: "basic_info",
      reason: `Berthing ETA revised from ${previousEta} to ${revisedEtaLabel}${cleanNote ? ` - ${cleanNote}` : ""}`,
    });

    const berthingOfficerNames = await getUserNames(officerCheck.officerIds);
    return res.json({ container: formatContainer(updated, null, null, null, null, null, berthingOfficerNames[0] ?? null, undefined, berthingOfficerNames) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/stage-action", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const {
      action, expectedDate, delayReason, finalDate, stage,
    } = req.body;
    if (!action) {
      return res.status(400).json({ error: "action is required" });
    }
    const status = typeof stage === "string" && stage.trim() ? stage.trim() : existing.status;
    const STAGE_ACTION_FIELDS: Record<string, { expected: string; releasedAt: string; delayReason: string; finalDate: string; label: string }> = {
      transire_processing: { expected: "expectedTransireDate", releasedAt: "transireReleasedAt", delayReason: "transireDelayReason", finalDate: "transireFinalDate", label: "Transire" },
      shipping:            { expected: "expectedDoDate",       releasedAt: "doReleasedAt",       delayReason: "doDelayReason",       finalDate: "doFinalDate",       label: "Delivery Order (DO)" },
      terminal:            { expected: "expectedTdoDate",      releasedAt: "tdoReleasedAt",      delayReason: "tdoDelayReason",      finalDate: "tdoFinalDate",      label: "TDO" },
      pull_out:            { expected: "expectedPulloutDate",  releasedAt: "pulloutReleasedAt",  delayReason: "pulloutDelayReason",  finalDate: "pulloutFinalDate",  label: "Pullout" },
      final_release:       { expected: "expectedReleaseDate",  releasedAt: "releaseConfirmedAt", delayReason: "releaseDelayReason",  finalDate: "releaseFinalDate",  label: "Final Release" },
    };
    const fields = STAGE_ACTION_FIELDS[status];
    if (!fields) {
      return res.status(400).json({ error: `Stage action not supported for status: ${status}` });
    }
    if (status === "pull_out" && !existing.tdoReleasedAt) {
      return res.status(409).json({ error: "Pull-Out cannot be submitted until Terminal/TDO is submitted." });
    }

    if (!canPerformModernStageAction(req, status)) {
      return res.status(403).json({ error: "You do not have access to this operational workspace." });
    }

    const updates: Record<string, unknown> = { updatedAt: new Date() };
    let notifMsg: string | null = null;
    if (action === "set_expected_date") {
      if (!expectedDate) { res.status(400).json({ error: "expectedDate required" }); return; }
      updates[fields.expected] = new Date(expectedDate);
    } else if (action === "mark_released") {
      if (existing[fields.releasedAt as keyof typeof existing]) {
        return res.status(409).json({ error: `${fields.label} has already been released.` });
      }
      updates[fields.releasedAt] = finalDate ? new Date(finalDate) : new Date();
      notifMsg = `${fields.label} released for ${existing.containerNumber}`;
    } else if (action === "record_delay") {
      if (!delayReason) { res.status(400).json({ error: "delayReason required" }); return; }
      updates[fields.delayReason] = delayReason;
      if (finalDate) updates[fields.finalDate] = new Date(finalDate);
      notifMsg = `Delay recorded for ${existing.containerNumber} at ${fields.label}: ${delayReason}`;
    } else if (action === "update_stage_owner") {
      updates[stageOwnerFieldFor(status)] = req.body.stageOwner || null;
    } else {
      return res.status(400).json({ error: `Unknown action: ${action}` });
    }
    const [updated] = await db.update(containersTable).set(updates).where(eq(containersTable.id, id)).returning();
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "stage_control",
      section: "basic_info",
      reason: `Stage action: ${action} for ${fields.label}${delayReason ? ` — ${delayReason}` : ""}`,
    });
    if (notifMsg) {
      await db.insert(workflowNotificationsTable).values({
        type: action === "mark_released" ? "stage_complete" : "delay_recorded",
        message: notifMsg,
        containerId: id,
        branchId: existing.branchId,
        containerNumber: existing.containerNumber,
        actionUrl: `/containers/${id}`,
      });
    }
    return res.json(formatContainer(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// GET /containers/gate-log — gate events log (security + admin)
// Feature Batch 3 (owner approved 2026-12-31): containers whose free days are 3 or fewer, or over.
router.get("/containers/free-days-watch", requireAuth, async (req: AuthRequest, res) => {
  try {
    const _scope = getBranchScope(req);
    const conds = [or(isNotNull(containersTable.shippingFreeDays), isNotNull(containersTable.terminalFreeDays))!, ne(containersTable.status, "closed")];
    if (_scope !== null) conds.push(eq(containersTable.branchId, _scope));
    const rows = await db.select({
      id: containersTable.id, containerNumber: containersTable.containerNumber, customerName: containersTable.customerName,
      status: containersTable.status, branchId: containersTable.branchId,
      shippingFreeDays: containersTable.shippingFreeDays, terminalFreeDays: containersTable.terminalFreeDays,
      eta: containersTable.eta, berthingConfirmedAt: containersTable.berthingConfirmedAt, emptyReturnDate: containersTable.emptyReturnDate,
      gateInDate: containersTable.gateInDate, gateOutDate: containersTable.gateOutDate,
    }).from(containersTable).where(and(...conds));
    const items = rows.map(r => ({ id: r.id, containerNumber: r.containerNumber, customerName: r.customerName, status: r.status, branchId: r.branchId, freeDays: containerFreeDays(r) }))
      .filter(r => [r.freeDays.shipping, r.freeDays.terminal].some(c => c && (c.status === "urgent" || c.status === "over")));
    return res.json({ items, overCount: items.filter(r => [r.freeDays.shipping, r.freeDays.terminal].some(c => c?.status === "over")).length });
  } catch (err) {
    console.error("[free-days-watch]", err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/gate-log", requireAuth, async (req: AuthRequest, res) => {
  try {
    const isAdmin = hasAuthority(req.user!.accessProfile, "admin");
    const isSecurityUser = hasWorkspace(req.user!.accessProfile, "security");
    if (!isAdmin && !isSecurityUser) {
      return res.status(403).json({ error: "Access denied" });
    }
    const fromStr = req.query.from as string | undefined;
    const toStr = req.query.to as string | undefined;
    const csv = req.query.csv === "1";

    const _scope = getBranchScope(req);
    const _gateLogFilter = or(
      isNotNull(containersTable.gateInDate),
      isNotNull(containersTable.gateOutDate),
      inArray(containersTable.status, ["gate_in", "examination", "final_release"]),
      eq(containersTable.earlyStartAuthorized, true),
    );
    let rows = await db.select().from(containersTable)
      .where(_scope === null ? _gateLogFilter : and(_gateLogFilter, eq(containersTable.branchId, _scope)))
      .orderBy(desc(containersTable.gateInDate));

    if (fromStr) {
      const from = new Date(fromStr);
      if (!isNaN(from.getTime())) {
        rows = rows.filter(r =>
          r.earlyStartAuthorized ||
          (r.gateInDate && new Date(r.gateInDate) >= from) ||
          (r.gateOutDate && new Date(r.gateOutDate) >= from)
        );
      }
    }
    if (toStr) {
      const to = new Date(toStr);
      if (!isNaN(to.getTime())) {
        to.setHours(23, 59, 59, 999);
        rows = rows.filter(r => r.earlyStartAuthorized || !r.gateInDate || new Date(r.gateInDate) <= to);
      }
    }

    const data = rows.map(c => ({
      id: c.id,
      containerNumber: c.containerNumber,
      blNumber: c.blNumber,
      customerName: c.customerName,
      size: c.size ?? "",
      command: c.command ?? "",
      status: c.status,
      gateInDate: c.gateInDate instanceof Date ? c.gateInDate.toISOString() : (c.gateInDate ?? null),
      gateOutDate: c.gateOutDate instanceof Date ? c.gateOutDate.toISOString() : (c.gateOutDate ?? null),
      emptyGateInDate: c.emptyGateInDate instanceof Date ? c.emptyGateInDate.toISOString() : (c.emptyGateInDate ?? null),
      emptyGateOutDate: c.emptyGateOutDate instanceof Date ? c.emptyGateOutDate.toISOString() : (c.emptyGateOutDate ?? null),
      emptyReturnDate: c.emptyReturnDate instanceof Date ? c.emptyReturnDate.toISOString() : (c.emptyReturnDate ?? null),
      earlyStartAuthorized: c.earlyStartAuthorized ?? false,
      earlyStartReason: c.earlyStartReason ?? null,
    }));

    if (csv) {
      const header = "Container No,B/L No,Customer,Size,Command,Status,Gate-In Date,Gate-Out Date,Empty Gate-In Date,Empty Gate-Out Date\r\n";
      const rowsCsv = data.map(r =>
        [r.containerNumber, r.blNumber, r.customerName, r.size, r.command, r.status,
          r.gateInDate ?? "", r.gateOutDate ?? "", r.emptyGateInDate ?? "", r.emptyGateOutDate ?? ""]
          .map(v => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ).join("\r\n");
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="gate-log-${Date.now()}.csv"`);
      return res.send(header + rowsCsv);
    }

    return res.json({ entries: data, total: data.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Lock validation, event write, audit and notification together so retries cannot overwrite history.
for (const event of Object.keys(GATE_EVENTS) as GateEvent[]) {
  router.post(`/containers/:id/${event}`, requireAuth, async (req: AuthRequest, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid container id" });
      const config = GATE_EVENTS[event];
      if (!hasAuthority(req.user!.accessProfile, "admin") && !hasWorkspace(req.user!.accessProfile, "security")) {
        return res.status(403).json({ error: `Only security personnel or administrators can record ${config.label}` });
      }

      const result = await db.transaction(async (tx) => {
        const [existing] = await tx.select().from(containersTable)
          .where(eq(containersTable.id, id)).for("update");
        if (!existing || !userCanAccessBranch(req, existing.branchId)) {
          return { status: 404, body: { error: "Container not found" } };
        }
        const error = gateEventError(existing, event);
        if (error) return { status: 409, body: error };

        const now = new Date();
        const updates: Partial<typeof containersTable.$inferInsert> = {
          [config.field]: now,
          updatedAt: now,
        };
        if (event === "gate-in" && !["gate_in", "examination", "final_release"].includes(existing.status)) {
          updates.status = "gate_in";
          Object.assign(updates, freshStageFollowUp(now));
          await recordClearedFollowUp(tx, existing, req.user!.id, "gate_in");
        }
        // Empty Gate-Out only records the empty leaving the terminal. It is not the
        // return to the shipping line, which Delivery records with the container
        // card (EIR) number (owner rule 2026-12-22, fix 33).
        const [updated] = await tx.update(containersTable).set(updates)
          .where(eq(containersTable.id, id)).returning();
        await tx.insert(auditLogTable).values({
          containerId: id,
          branchId: existing.branchId,
          userId: req.user!.id,
          action: `${config.type}_recorded`,
          section: "basic_info",
          reason: `${config.label} recorded at ${now.toISOString()} by security`,
        });
        await tx.insert(workflowNotificationsTable).values({
          type: config.type,
          branchId: existing.branchId,
          message: `${config.label} recorded: ${existing.containerNumber}`,
          containerId: id,
          containerNumber: existing.containerNumber,
        });
        return { status: 200, body: formatContainer(updated) };
      });
      return res.status(result.status).json(result.body);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: "Server error" });
    }
  });
}

router.get("/containers/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [c] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!c) {
      return res.status(404).json({ error: "Container not found" });
    }
    // Branch scoping (Task #74) — return 404, not 403, on cross-branch reads
    const branchScope = getBranchScope(req);
    if (branchScope !== null && c.branchId !== branchScope) {
      return res.status(404).json({ error: "Container not found" });
    }
    let staffName: string | null = null;
    if (c.assignedStaffId) {
      const [staff] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, c.assignedStaffId));
      staffName = staff?.name ?? null;
    }
    let clientName: string | null = null;
    if (c.clientId) {
      const [client] = await db.select({ name: clientsTable.name }).from(clientsTable).where(eq(clientsTable.id, c.clientId));
      clientName = client?.name ?? null;
    }
    let berthingConfirmedByName: string | null = null;
    if (c.berthingConfirmedById) {
      const [bcu] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, c.berthingConfirmedById));
      berthingConfirmedByName = bcu?.name ?? null;
    }
    let verificationOfficerName: string | null = null;
    const effectiveVerificationOfficerIds = await getEffectiveVerificationOfficerIds(c);
    const verificationOfficerNames = await getUserNames(effectiveVerificationOfficerIds);
    const effectiveVerificationOfficerId = effectiveVerificationOfficerIds[0] ?? null;
    verificationOfficerName = verificationOfficerNames[0] ?? null;
    let berthingOfficerName: string | null = null;
    const effectiveBerthingOfficerIds = await getEffectiveBerthingOfficerIds(c);
    const berthingOfficerNames = await getUserNames(effectiveBerthingOfficerIds);
    const effectiveBerthingOfficerId = effectiveBerthingOfficerIds[0] ?? null;
    berthingOfficerName = berthingOfficerNames[0] ?? null;
    const verifiedByName = await getUserName(c.verifiedBy);
    const charges = await getOrCreateCharges(id);
    const extraChargeRows = await db.select().from(containerExtraChargesTable)
      .where(eq(containerExtraChargesTable.containerId, id))
      .orderBy(containerExtraChargesTable.sortOrder, containerExtraChargesTable.createdAt);
    const extraTotal = extraChargeRows.reduce((s, r) => s + parseFloat(r.amount ?? "0"), 0);
    const totalCost = calcTotalCost(charges.shipping, charges.customs, charges.terminal, charges.delivery, charges.operations) + extraTotal;
    const dutyNotPaid = parseFloat(charges.customs.dutyNotPaid ?? "0");

    const containerFormatted = {
      ...formatContainer(
        {
          ...c,
          verificationOfficerId: effectiveVerificationOfficerId,
          verificationOfficerIds: stringifyOfficerIds(effectiveVerificationOfficerIds),
          berthingOfficerId: effectiveBerthingOfficerId,
          berthingOfficerIds: stringifyOfficerIds(effectiveBerthingOfficerIds),
        },
        staffName,
        clientName,
        berthingConfirmedByName,
        verificationOfficerName,
        verifiedByName,
        berthingOfficerName,
        verificationOfficerNames,
        berthingOfficerNames,
      ),
      totalCost,
      grossProfit: parseFloat(c.clearingCharges ?? "0") - totalCost,
      dutyNotPaid,
    };

    const sectionApprovalRows = await db.select().from(sectionApprovalsTable)
      .where(eq(sectionApprovalsTable.containerId, id));
    const sectionApprovals = await Promise.all(sectionApprovalRows.map(formatSectionApproval));

    const extraCharges = extraChargeRows.map(r => ({
      id: r.id,
      containerId: r.containerId,
      section: r.section,
      label: r.label,
      amount: parseFloat(r.amount ?? "0"),
      sortOrder: r.sortOrder,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    }));

    return res.json({
      container: containerFormatted,
      charges: {
        containerId: id,
        shipping: numericToObj(charges.shipping),
        customs: numericToObj(charges.customs),
        terminal: numericToObj(charges.terminal),
        delivery: numericToObj(charges.delivery),
        operations: numericToObj(charges.operations),
        totalCost,
        clearingCharges: parseFloat(c.clearingCharges ?? "0"),
        grossProfit: parseFloat(c.clearingCharges ?? "0") - totalCost,
        extraCharges,
      },
      sectionApprovals,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/:id/shipment", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid container ID" });
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    const scope = getBranchScope(req);
    if (!container || !userCanAccessBranch(req, container.branchId) || (scope !== null && scope !== container.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    if (!hasAuthority(req.user!.accessProfile, "admin")) {
      const assignments = await db.select().from(userClientAssignmentsTable).where(eq(userClientAssignmentsTable.userId, req.user!.id));
      if (assignments.length && !assignments.some(a => a.clientId === container.clientId)) {
        return res.status(404).json({ error: "Container not found" });
      }
    }
    if (!container.shipmentId) return res.status(503).json({ error: "Shipment migration is not ready" });
    const rows = await db.select({
      id: containersTable.id, containerNumber: containersTable.containerNumber, blNumber: containersTable.blNumber,
      status: containersTable.status, size: containersTable.size, deliveredAt: containersTable.deliveredAt,
      transireStageOwner: containersTable.transireStageOwner, shippingStageOwner: containersTable.shippingStageOwner,
      terminalStageOwner: containersTable.terminalStageOwner, pulloutStageOwner: containersTable.pulloutStageOwner,
    }).from(containersTable).where(and(eq(containersTable.shipmentId, container.shipmentId), eq(containersTable.branchId, container.branchId)))
      .orderBy(containersTable.id);
    // Operational metadata only: no financial totals or unrelated equipment visits.
    return res.json({ shipmentId: container.shipmentId, blNumber: container.blNumber, branchId: container.branchId,
      total: rows.length, delivered: rows.filter(row => row.deliveredAt !== null).length,
      completed: rows.filter(row => row.status === "closed").length, containers: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Unable to load shipment" });
  }
});

router.put("/containers/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    if (existing.isLocked) {
      return res.status(403).json({ error: "Container is locked" });
    }
    const isAdmin = hasAuthority(req.user!.accessProfile, "admin");
    stripPriceFromBody(req, req.body); // Fix 14: a user who cannot see the price cannot change or wipe it.
    const { customerName, containerNumber, blNumber, declaration, size, vessel, status, assignedStaffId, clearingCharges, deliveredAt, eta, consignee } = req.body;
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (customerName !== undefined) updates.customerName = customerName;
    if (containerNumber !== undefined) updates.containerNumber = containerNumber;
    if (blNumber !== undefined) updates.blNumber = blNumber;
    if (declaration !== undefined) updates.declaration = declaration;
    if (size !== undefined) updates.size = size;
    if (vessel !== undefined) updates.vessel = vessel;
    // Administrator navigation still requires submitted department milestones.
    // Non-admin dept users may only perform the natural forward advance from stages they're allowed to advance.
    if (status !== undefined) {
      if (status !== existing.status && ["gate_in", "examination", "final_release", "delivery", "closed"].includes(status)) {
        const readinessError = finalWorkflowReadinessError(existing);
        if (readinessError) return res.status(409).json(readinessError);
      }
      if (status === "closed" && existing.status !== "closed") {
        const closeError = closeJobError(existing);
        if (closeError) return res.status(409).json(closeError);
      }
      if (status !== existing.status) {
        const holdError = await holdMoveError(db, existing.id, status);
        if (holdError) return res.status(409).json(holdError);
      }
      if (!isAdmin) {
        const currentIdx = PIPELINE_STAGE_ORDER.indexOf(existing.status);
        const naturalNext = currentIdx !== -1 ? PIPELINE_STAGE_ORDER[currentIdx + 1] : undefined;
        // Allow only if: current stage is in advancement-allowed set AND requested status is the natural next stage
        if (!canAdvanceFromStage(req, existing.status) || status !== naturalNext) {
          return res.status(403).json({ error: "You can only advance this container from its current stage to the next stage." });
        }
      }
      updates.status = status;
      if (status !== existing.status) {
        Object.assign(updates, freshStageFollowUp());
        await recordClearedFollowUp(db, existing, req.user!.id, status);
      }
    }
    if (assignedStaffId !== undefined) updates.assignedStaffId = assignedStaffId;
    if (clearingCharges !== undefined) updates.clearingCharges = String(clearingCharges);
    if (deliveredAt !== undefined) {
      updates.deliveredAt = deliveredAt ? new Date(deliveredAt) : null;
      updates.deliveredAtEstimated = false;
    }
    if (eta !== undefined) updates.eta = eta ? new Date(eta) : null;
    if (consignee !== undefined) updates.consignee = consignee || null;
    // Feature Batch 3: free days. Anyone who can edit may fill an empty box; changing a number
    // already set is for Admins only (owner rule), and every change goes in the audit trail.
    const freeDayChanges: { field: string; oldValue: number | null; newValue: number | null }[] = [];
    for (const field of ["shippingFreeDays", "terminalFreeDays"] as const) {
      if (req.body[field] === undefined) continue;
      const prev = (existing as any)[field] ?? null;
      const refusal = freeDaysChangeError(prev, req.body[field], isAdmin);
      if (refusal) return res.status(refusal.status).json({ error: refusal.error });
      const next = parseFreeDays(req.body[field]) ?? null;
      if (next === prev) continue;
      updates[field] = next;
      freeDayChanges.push({ field, oldValue: prev, newValue: next });
    }

    const [updated] = await db.update(containersTable).set(updates).where(eq(containersTable.id, id)).returning();
    for (const ch of freeDayChanges) {
      await db.insert(auditLogTable).values({
        containerId: id, branchId: existing.branchId, userId: req.user!.id,
        action: "update_free_days", section: "basic_info", fieldChanged: ch.field,
        oldValue: ch.oldValue === null ? null : String(ch.oldValue), newValue: ch.newValue === null ? null : String(ch.newValue),
      });
    }

    // Audit log
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "update_container",
      section: "basic_info",
    });

    return res.json(formatContainer(updated));
  } catch (err) {
    const identityError = shipmentWriteError(err);
    if (identityError) return res.status(409).json({ error: identityError });
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.patch("/containers/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [existing] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!existing || !userCanAccessBranch(req, existing.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const {
      deliveredAt, stageOwner, nextAction, nextActionDueDate, delayReason,
      deliveryTime, deliveryLocation, truckNumber, driverName, driverPhone,
      dispatchOfficer, deliveryStatus, offloadingConfirmed, emptyReturnDueDate, emptyReturnDate,
      emptyReturnFrom, emptyReturnEir,
      paarNumber, paarOfficer, paarReleasedAt, paarDelayReason,
      eta, consignee, tdoReleasedAt,
    } = req.body;
    if (deliveredAt !== undefined && deliveredAt !== null) {
      if (typeof deliveredAt !== "string" || !/^\d{4}-\d{2}-\d{2}(T.*)?$/.test(deliveredAt) || isNaN(new Date(deliveredAt).getTime())) {
        return res.status(400).json({ error: "Invalid deliveredAt — expected YYYY-MM-DD format" });
      }
    }
    const VALID_DELIVERY_STATUSES = ["pending", "in_transit", "delivered"];
    if (deliveryStatus !== undefined && !VALID_DELIVERY_STATUSES.includes(deliveryStatus)) {
      return res.status(400).json({ error: `Invalid deliveryStatus — must be one of: ${VALID_DELIVERY_STATUSES.join(", ")}` });
    }
    for (const [field, val] of [["emptyReturnDueDate", emptyReturnDueDate], ["emptyReturnDate", emptyReturnDate]] as [string, unknown][]) {
      if (val !== undefined && val !== null && val !== "") {
        if (typeof val !== "string" || isNaN(new Date(val as string).getTime())) {
          return res.status(400).json({ error: `Invalid ${field} — expected ISO 8601 date format` });
        }
      }
    }
    // Fix 38: a closed job has no next stage, so its follow-up note cannot change.
    if (existing.status === "closed" && [stageOwner, nextAction, nextActionDueDate, delayReason].some(v => v !== undefined)) {
      return res.status(409).json({ error: "This job is closed. Stage owner, next action, due date and delay reason can no longer be changed.", code: "JOB_CLOSED" });
    }
    const VALID_EMPTY_RETURN_FROM = ["terminal", "delivery_place"];
    if (emptyReturnFrom !== undefined && emptyReturnFrom !== null && emptyReturnFrom !== "" && !VALID_EMPTY_RETURN_FROM.includes(emptyReturnFrom)) {
      return res.status(400).json({ error: `Invalid emptyReturnFrom — must be one of: ${VALID_EMPTY_RETURN_FROM.join(", ")}` });
    }
    if (emptyReturnEir !== undefined && emptyReturnEir !== null && (typeof emptyReturnEir !== "string" || emptyReturnEir.length > 100)) {
      return res.status(400).json({ error: "Invalid container card (EIR) number" });
    }
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (deliveredAt !== undefined) {
      updates.deliveredAt = deliveredAt ? new Date(deliveredAt as string) : null;
      updates.deliveredAtEstimated = false;
      // A recorded actual delivery is the authoritative completion signal used
      // by delivery analytics and the Dashboard. Keep both delivery fields in sync.
      if (deliveredAt) updates.deliveryStatus = "delivered";
    }
    if (deliveryTime !== undefined) updates.deliveryTime = deliveryTime || null;
    if (deliveryLocation !== undefined) updates.deliveryLocation = deliveryLocation || null;
    if (truckNumber !== undefined) updates.truckNumber = truckNumber || null;
    if (driverName !== undefined) updates.driverName = driverName || null;
    if (driverPhone !== undefined) updates.driverPhone = driverPhone || null;
    if (dispatchOfficer !== undefined) updates.dispatchOfficer = dispatchOfficer || null;
    if (deliveryStatus !== undefined) updates.deliveryStatus = deliveryStatus;
    if (offloadingConfirmed !== undefined) updates.offloadingConfirmed = !!offloadingConfirmed;
    if (emptyReturnDueDate !== undefined) updates.emptyReturnDueDate = emptyReturnDueDate ? new Date(emptyReturnDueDate as string) : null;
    if (emptyReturnDate !== undefined) updates.emptyReturnDate = emptyReturnDate ? new Date(emptyReturnDate as string) : null;
    if (emptyReturnFrom !== undefined) updates.emptyReturnFrom = emptyReturnFrom || null;
    if (emptyReturnEir !== undefined) updates.emptyReturnEir = typeof emptyReturnEir === "string" && emptyReturnEir.trim() ? emptyReturnEir.trim() : null;
    // Fix 30: marking the goods Delivered saves the delivery date. Keep a date
    // that was entered or already saved; otherwise use today.
    if (deliveryStatus === "delivered" && !updates.deliveredAt && !(deliveredAt === undefined && existing.deliveredAt)) {
      updates.deliveredAt = existing.deliveredAt ?? new Date();
      updates.deliveredAtEstimated = false;
    }
    const changed: string[] = [];
    if (stageOwner !== undefined) {
      const prev = existing.stageOwner ?? null;
      updates.stageOwner = stageOwner || null;
      if (prev !== (stageOwner || null)) changed.push(`Stage Owner: "${prev ?? "—"}" → "${stageOwner || "—"}"`);
    }
    if (nextAction !== undefined) {
      const prev = existing.nextAction ?? null;
      updates.nextAction = nextAction || null;
      if (prev !== (nextAction || null)) changed.push(`Next Action: "${prev ?? "—"}" → "${nextAction || "—"}"`);
    }
    if (nextActionDueDate !== undefined) {
      if (nextActionDueDate !== null && nextActionDueDate !== "") {
        if (typeof nextActionDueDate !== "string" || isNaN(new Date(nextActionDueDate as string).getTime())) {
          return res.status(400).json({ error: "Invalid nextActionDueDate — expected ISO 8601 date format" });
        }
      }
      updates.nextActionDueDate = nextActionDueDate ? new Date(nextActionDueDate as string) : null;
      changed.push("Next Action Due Date updated");
    }
    if (delayReason !== undefined) {
      const prev = existing.delayReason ?? null;
      updates.delayReason = delayReason || null;
      if (prev !== (delayReason || null)) changed.push(`Delay Reason: "${prev ?? "—"}" → "${delayReason || "—"}"`);
    }
    if (paarNumber !== undefined) {
      const prev = existing.paarNumber ?? null;
      updates.paarNumber = paarNumber || null;
      if (prev !== (paarNumber || null)) changed.push(`PAAR Number: "${prev ?? "—"}" → "${paarNumber || "—"}"`);
    }
    if (paarOfficer !== undefined) {
      updates.paarOfficer = paarOfficer || null;
      changed.push(`PAAR Officer: "${paarOfficer || "—"}"`);
    }
    if (paarReleasedAt !== undefined) {
      if (paarReleasedAt !== null && paarReleasedAt !== "") {
        if (typeof paarReleasedAt !== "string" || isNaN(new Date(paarReleasedAt as string).getTime())) {
          return res.status(400).json({ error: "Invalid paarReleasedAt — expected ISO 8601 date format" });
        }
        updates.paarReleasedAt = new Date(paarReleasedAt as string);
        changed.push(`PAAR Released: ${paarReleasedAt}`);
      } else {
        updates.paarReleasedAt = null;
      }
    }
    if (paarDelayReason !== undefined) {
      updates.paarDelayReason = paarDelayReason || null;
      if (paarDelayReason) changed.push(`PAAR Delay: "${paarDelayReason}"`);
    }
    if (eta !== undefined) {
      updates.eta = eta ? new Date(eta as string) : null;
      changed.push("ETA updated");
    }
    if (consignee !== undefined) {
      updates.consignee = consignee || null;
      changed.push(`Consignee: "${consignee || "cleared"}"`);
    }
    if (tdoReleasedAt !== undefined) {
      if (tdoReleasedAt !== null && tdoReleasedAt !== "") {
        if (typeof tdoReleasedAt !== "string" || isNaN(new Date(tdoReleasedAt as string).getTime())) {
          return res.status(400).json({ error: "Invalid tdoReleasedAt — expected ISO 8601 date format" });
        }
        updates.tdoReleasedAt = new Date(tdoReleasedAt as string);
        changed.push(`TDO Released: ${tdoReleasedAt}`);
      } else {
        updates.tdoReleasedAt = null;
      }
    }
    if (Object.keys(updates).length === 1) {
      return res.status(400).json({ error: "No valid fields to update" });
    }
    const finalDueDate = "nextActionDueDate" in updates
      ? (updates.nextActionDueDate as Date | null)
      : existing.nextActionDueDate;
    const finalDelayReason = "delayReason" in updates
      ? (updates.delayReason as string | null)
      : existing.delayReason;
    const isActiveStatus = existing.status !== "closed";
    const startOfToday = new Date(); startOfToday.setUTCHours(0, 0, 0, 0);
    if (isActiveStatus && finalDueDate instanceof Date && finalDueDate.getTime() < startOfToday.getTime() && !finalDelayReason) {
      return res.status(400).json({ error: "Delay Reason is required when the Next Action Due Date is overdue" });
    }
    const [updated] = await db.update(containersTable).set(updates).where(eq(containersTable.id, id)).returning();
    if (deliveredAt && !updated.deliveredAt) {
      return res.status(500).json({ error: "Delivery date could not be persisted. No completion status was changed." });
    }
    const reasons: string[] = [];
    if (deliveredAt !== undefined) reasons.push(deliveredAt ? `Delivery date set to ${deliveredAt}` : "Delivery date cleared");
    if (truckNumber !== undefined && (existing.truckNumber ?? null) !== (truckNumber || null)) reasons.push(`Truck: ${truckNumber || "cleared"}`);
    if (driverName !== undefined && (existing.driverName ?? null) !== (driverName || null)) reasons.push(`Driver: ${driverName || "cleared"}`);
    if (dispatchOfficer !== undefined && (existing.dispatchOfficer ?? null) !== (dispatchOfficer || null)) reasons.push(`Dispatch Officer: ${dispatchOfficer || "cleared"}`);
    if (deliveryStatus !== undefined && existing.deliveryStatus !== deliveryStatus) reasons.push(`Delivery status changed to "${deliveryStatus}"`);
    reasons.push(...changed);
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: existing.branchId,
      userId: req.user!.id,
      action: "update_container",
      section: "basic_info",
      reason: reasons.join("; ") || "Container updated",
    });
    const timelineEntries = [];
    if (deliveryStatus !== undefined && existing.deliveryStatus !== deliveryStatus) {
      const statusLabel: Record<string, string> = { pending: "Pending", in_transit: "In Transit", delivered: "Delivered" };
      timelineEntries.push({
        containerId: id,
        branchId: existing.branchId,
        userId: req.user!.id,
        title: `Delivery status changed to "${statusLabel[deliveryStatus] ?? deliveryStatus}"`,
        eventType: "delivery",
        description: `Delivery execution status updated from "${statusLabel[existing.deliveryStatus] ?? existing.deliveryStatus}" to "${statusLabel[deliveryStatus] ?? deliveryStatus}"`,
        status: "completed" as const,
      });
    }
    if (changed.length > 0) {
      if (stageOwner !== undefined && (existing.stageOwner ?? null) !== (stageOwner || null)) {
        timelineEntries.push({
          containerId: id,
          branchId: existing.branchId,
          userId: req.user!.id,
          title: stageOwner ? `Stage owner set to "${stageOwner}"` : "Stage owner cleared",
          eventType: "stage_control",
          description: stageOwner ? `Responsibility assigned to ${stageOwner}` : "Stage owner removed",
          status: "completed" as const,
        });
      }
      if (nextAction !== undefined && (existing.nextAction ?? null) !== (nextAction || null)) {
        timelineEntries.push({
          containerId: id,
          branchId: existing.branchId,
          userId: req.user!.id,
          title: nextAction ? `Next action set: "${nextAction}"` : "Next action cleared",
          eventType: "stage_control",
          description: nextAction || "Next action removed",
          status: "completed" as const,
        });
      }
      if (delayReason !== undefined && (existing.delayReason ?? null) !== (delayReason || null)) {
        timelineEntries.push({
          containerId: id,
          branchId: existing.branchId,
          userId: req.user!.id,
          title: delayReason ? `Delay reason recorded` : "Delay reason cleared",
          eventType: "stage_control",
          description: delayReason || "Delay reason removed",
          status: "completed" as const,
        });
      }
    }
    if (timelineEntries.length > 0) {
      await db.insert(containerTimelineTable).values(timelineEntries);
    }
    return res.json(formatContainer(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});


router.post("/containers/:id/lock", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const { locked, reason } = req.body;
    const [pre] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!pre || !userCanAccessBranch(req, pre.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const [updated] = await db.update(containersTable)
      .set({ isLocked: locked, updatedAt: new Date() })
      .where(eq(containersTable.id, id))
      .returning();
    if (!updated) {
      return res.status(404).json({ error: "Container not found" });
    }
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: updated.branchId,
      userId: req.user!.id,
      action: locked ? "locked" : "unlocked",
      reason: reason ?? null,
    });
    return res.json(formatContainer(updated));
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/:id/extra-charges", requireAuth, async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [container] = await db.select({ id: containersTable.id, branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req as AuthRequest, container.branchId)) return res.status(404).json({ error: "Container not found" });
    const rows = await db.select().from(containerExtraChargesTable)
      .where(eq(containerExtraChargesTable.containerId, id))
      .orderBy(containerExtraChargesTable.sortOrder, containerExtraChargesTable.createdAt);
    return res.json(rows.map(r => ({
      id: r.id, containerId: r.containerId, section: r.section, label: r.label,
      amount: parseFloat(r.amount ?? "0"), sortOrder: r.sortOrder,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

const VALID_SECTIONS = new Set(["shipping", "customs", "terminal", "delivery", "operations"]);

router.post("/containers/:id/extra-charges", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    if (container.isLocked) return res.status(403).json({ error: "Container is locked" });
    const { section, label, amount } = req.body;
    if (!section || !VALID_SECTIONS.has(section)) return res.status(400).json({ error: "Invalid section" });
    if (!canUserEditSection(req.user!, section)) return res.status(403).json({ error: "You do not have permission to edit this section" });
    // Enforce section-level lock (same rule as PUT /charges — covers manual locks and approvals)
    let lockedSections: string[] = [];
    try { lockedSections = JSON.parse(container.lockedSections ?? "[]"); } catch {}
    if (lockedSections.includes(section)) return res.status(403).json({ error: `The ${section} section is locked.` });
    if (!label || typeof label !== "string" || !label.trim()) return res.status(400).json({ error: "Label is required" });
    const parsedAmount = parseFloat(String(amount ?? 0)) || 0;
    const [row] = await db.insert(containerExtraChargesTable)
      .values({ containerId: id, branchId: container.branchId, section, label: label.trim(), amount: parsedAmount.toFixed(2) })
      .returning();
    return res.status(201).json({
      id: row.id, containerId: row.containerId, section: row.section, label: row.label,
      amount: parseFloat(row.amount ?? "0"), sortOrder: row.sortOrder,
      createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.put("/containers/:id/extra-charges/:rowId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const rowId = parseInt(String(req.params.rowId));
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    if (container.isLocked) return res.status(403).json({ error: "Container is locked" });
    const [existing] = await db.select().from(containerExtraChargesTable)
      .where(and(eq(containerExtraChargesTable.id, rowId), eq(containerExtraChargesTable.containerId, id)));
    if (!existing) return res.status(404).json({ error: "Extra charge not found" });
    if (!canUserEditSection(req.user!, existing.section)) return res.status(403).json({ error: "You do not have permission to edit this section" });
    // Enforce section-level lock (covers manual locks and approvals)
    let lockedSections: string[] = [];
    try { lockedSections = JSON.parse(container.lockedSections ?? "[]"); } catch {}
    if (lockedSections.includes(existing.section)) return res.status(403).json({ error: `The ${existing.section} section is locked.` });
    const updates: { label?: string; amount?: string; sortOrder?: number } = {};
    if (req.body.label !== undefined) {
      const trimmed = String(req.body.label).trim();
      if (!trimmed) return res.status(400).json({ error: "Label cannot be empty" });
      updates.label = trimmed;
    }
    if (req.body.amount !== undefined) updates.amount = (parseFloat(String(req.body.amount ?? 0)) || 0).toFixed(2);
    if (req.body.sortOrder !== undefined) updates.sortOrder = parseInt(String(req.body.sortOrder));
    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "Nothing to update" });
    const [row] = await db.update(containerExtraChargesTable).set(updates)
      .where(eq(containerExtraChargesTable.id, rowId)).returning();
    return res.json({
      id: row.id, containerId: row.containerId, section: row.section, label: row.label,
      amount: parseFloat(row.amount ?? "0"), sortOrder: row.sortOrder,
      createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/containers/:id/extra-charges/:rowId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const rowId = parseInt(String(req.params.rowId));
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    if (container.isLocked) return res.status(403).json({ error: "Container is locked" });
    // Fetch the row to know its section for lock check
    const [existing] = await db.select().from(containerExtraChargesTable)
      .where(and(eq(containerExtraChargesTable.id, rowId), eq(containerExtraChargesTable.containerId, id)));
    if (!existing) return res.status(404).json({ error: "Extra charge not found" });
    if (!canUserEditSection(req.user!, existing.section)) return res.status(403).json({ error: "You do not have permission to edit this section" });
    // Enforce section-level lock (covers manual locks and approvals)
    let lockedSections: string[] = [];
    try { lockedSections = JSON.parse(container.lockedSections ?? "[]"); } catch {}
    if (lockedSections.includes(existing.section)) return res.status(403).json({ error: `The ${existing.section} section is locked.` });
    await db.delete(containerExtraChargesTable)
      .where(and(eq(containerExtraChargesTable.id, rowId), eq(containerExtraChargesTable.containerId, id)));
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/:id/charges", requireAuth, async (req, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [c] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!c || !userCanAccessBranch(req as AuthRequest, c.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const charges = await getOrCreateCharges(id);
    const extraRows = await db.select().from(containerExtraChargesTable)
      .where(eq(containerExtraChargesTable.containerId, id));
    const extraTotal = extraRows.reduce((s, r) => s + parseFloat(r.amount ?? "0"), 0);
    const baseTotal = calcTotalCost(charges.shipping, charges.customs, charges.terminal, charges.delivery, charges.operations);
    const totalCost = baseTotal + extraTotal;
    return res.json({
      containerId: id,
      shipping: numericToObj(charges.shipping),
      customs: numericToObj(charges.customs),
      terminal: numericToObj(charges.terminal),
      delivery: numericToObj(charges.delivery),
      operations: numericToObj(charges.operations),
      totalCost,
      clearingCharges: parseFloat(c.clearingCharges ?? "0"),
      grossProfit: parseFloat(c.clearingCharges ?? "0") - totalCost,
    });
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

router.put("/containers/:id/charges", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [c] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!c || !userCanAccessBranch(req, c.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    if (c.isLocked) {
      return res.status(403).json({ error: "Container is locked" });
    }
    stripPriceFromBody(req, req.body); // Fix 14
    const { section, clearingCharges, reason } = req.body;
    let { shipping, customs, terminal, delivery, operations } = req.body;

    // Check section-level lock
    if (section) {
      let lockedSections: string[] = [];
      try { lockedSections = JSON.parse(c.lockedSections ?? "[]"); } catch {}
      if (lockedSections.includes(section)) {
        return res.status(403).json({ error: `The ${section} section is locked.` });
      }
    }

    // Check section-level permissions (mirrors extra-charges endpoint)
    if (section && !canUserEditSection(req.user!, section)) {
      return res.status(403).json({ error: "You do not have permission to edit this section" });
    }

    const strNums = (obj: any) => {
      if (!obj) return undefined;
      const out: any = {};
      for (const k of Object.keys(obj)) {
        const v = obj[k];
        out[k] = (v === null || v === undefined) ? null : String(v);
      }
      return out;
    };

    const validateFx = (obj: any, sectionName: string): string | null => {
      if (!obj) return null;
      const hasUsd = obj.usdAmount != null && obj.usdAmount !== "" && !isNaN(parseFloat(obj.usdAmount)) && parseFloat(obj.usdAmount) > 0;
      const hasRate = obj.exchangeRate != null && obj.exchangeRate !== "" && !isNaN(parseFloat(obj.exchangeRate)) && parseFloat(obj.exchangeRate) > 0;
      if (!hasUsd && !hasRate) return null;
      if (hasUsd && !hasRate) return `${sectionName}: Exchange rate is required when a USD amount is entered`;
      if (!hasUsd && hasRate) return `${sectionName}: USD amount is required when an exchange rate is entered`;
      const usd = parseFloat(obj.usdAmount);
      const rate = parseFloat(obj.exchangeRate);
      const expectedNgn = usd * rate;
      const target = FX_TARGET_FIELD[sectionName.toLowerCase()];
      if (target) {
        const actualNgn = parseFloat(obj[target] ?? "");
        if (isNaN(actualNgn)) {
          return `${sectionName}: ${FX_TARGET_LABEL[sectionName.toLowerCase()]} must be provided when using USD denomination`;
        }
        if (Math.abs(expectedNgn - actualNgn) > FX_TOLERANCE_NGN) {
          return `${sectionName}: USD ${usd} \u00d7 \u20a6${rate.toLocaleString()} = \u20a6${expectedNgn.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} does not match ${FX_TARGET_LABEL[sectionName.toLowerCase()]} \u20a6${actualNgn.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (tolerance \u20a6${FX_TOLERANCE_NGN})`;
        }
      }
      return null;
    };

    const fxErrors: string[] = [];
    if (section === "shipping" && shipping) { const e = validateFx(shipping, "Shipping"); if (e) fxErrors.push(e); }
    if (section === "customs" && customs)   { const e = validateFx(customs, "Customs");  if (e) fxErrors.push(e); }
    if (section === "terminal" && terminal) { const e = validateFx(terminal, "Terminal"); if (e) fxErrors.push(e); }
    if (section === "delivery" && delivery) { const e = validateFx(delivery, "Delivery"); if (e) fxErrors.push(e); }
    if (section === "operations" && operations) { const e = validateFx(operations, "Operations"); if (e) fxErrors.push(e); }
    if (fxErrors.length > 0) {
      return res.status(422).json({ error: fxErrors.join("; ") });
    }

    if (section === "shipping" && shipping) {
      await db.insert(shippingChargesTable)
        .values({ containerId: id, branchId: c.branchId, ...strNums(shipping) })
        .onConflictDoUpdate({ target: shippingChargesTable.containerId, set: { ...strNums(shipping), updatedAt: new Date() } });
    }
    if (section === "customs" && customs) {
      // Duty paid changes only through the Duty Payments page (its immutable
      // ledger). Ignore any typed Duty Paid / Duty Not Paid, keep the stored paid
      // amount, and always derive Not Paid from the assessed duty (fixes 21, 34).
      const { dutyPaid: _ignoredDutyPaid, dutyNotPaid: _ignoredDutyNotPaid, ...customsCharges } = customs;
      await db.insert(customsChargesTable)
        .values({ containerId: id, branchId: c.branchId, ...strNums(customsCharges) })
        .onConflictDoUpdate({ target: customsChargesTable.containerId, set: { ...strNums(customsCharges), updatedAt: new Date() } });
      await db.update(customsChargesTable)
        .set({ dutyNotPaid: sql`GREATEST(${customsChargesTable.duty} - ${customsChargesTable.dutyPaid}, 0)` })
        .where(eq(customsChargesTable.containerId, id));
    }
    if (section === "terminal" && terminal) {
      await db.insert(terminalChargesTable)
        .values({ containerId: id, branchId: c.branchId, ...strNums(terminal) })
        .onConflictDoUpdate({ target: terminalChargesTable.containerId, set: { ...strNums(terminal), updatedAt: new Date() } });
    }
    if (section === "delivery" && delivery) {
      await db.insert(deliveryChargesTable)
        .values({ containerId: id, branchId: c.branchId, ...strNums(delivery) })
        .onConflictDoUpdate({ target: deliveryChargesTable.containerId, set: { ...strNums(delivery), updatedAt: new Date() } });
    }
    if (section === "operations" && operations) {
      await db.insert(operationsChargesTable)
        .values({ containerId: id, branchId: c.branchId, ...strNums(operations) })
        .onConflictDoUpdate({ target: operationsChargesTable.containerId, set: { ...strNums(operations), updatedAt: new Date() } });
    }

    if (clearingCharges !== undefined) {
      await db.update(containersTable).set({ clearingCharges: String(clearingCharges), updatedAt: new Date() }).where(eq(containersTable.id, id));
    }

    // Audit log
    await db.insert(auditLogTable).values({
      containerId: id,
      branchId: c.branchId,
      userId: req.user!.id,
      action: "update_charges",
      section: section,
      reason: reason ?? null,
    });

    // Recalculate and return
    const charges = await getOrCreateCharges(id);
    const [updated] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    const extraRows = await db.select().from(containerExtraChargesTable).where(eq(containerExtraChargesTable.containerId, id));
    const extraTotal = extraRows.reduce((s, r) => s + parseFloat(r.amount ?? "0"), 0);
    const totalCost = calcTotalCost(charges.shipping, charges.customs, charges.terminal, charges.delivery, charges.operations) + extraTotal;
    return res.json({
      containerId: id,
      shipping: numericToObj(charges.shipping),
      customs: numericToObj(charges.customs),
      terminal: numericToObj(charges.terminal),
      delivery: numericToObj(charges.delivery),
      operations: numericToObj(charges.operations),
      totalCost,
      clearingCharges: parseFloat(updated.clearingCharges ?? "0"),
      grossProfit: parseFloat(updated.clearingCharges ?? "0") - totalCost,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/sections/:section/submit", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const section = String(req.params.section);
    const user = req.user!;
    const [_branchCheck] = await db.select({ branchId: containersTable.branchId, containerNumber: containersTable.containerNumber }).from(containersTable).where(eq(containersTable.id, id));
    if (!_branchCheck || !userCanAccessBranch(req, _branchCheck.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    const approval = await getOrCreateSectionApproval(id, section);
    if (approval.status === "submitted") {
      return res.status(400).json({ error: "Section already submitted" });
    }
    // Retest batch 5 (RT-27): an empty cost section cannot be sent for approval, because
    // approving it locks the section before the real costs are entered.
    if ((BUILT_IN_COST_SECTIONS as readonly string[]).includes(section)) {
      const totals = await getSectionChargedTotals(id);
      if (!((totals[section] ?? 0) > 0)) {
        return res.status(400).json({ error: "Enter at least one amount in this section before submitting it for approval." });
      }
    }
    const [updated] = await db.update(sectionApprovalsTable)
      .set({ status: "submitted", submittedById: user.id, submittedAt: new Date(), reviewedById: null, reviewedAt: null, rejectionReason: null, updatedAt: new Date() })
      .where(eq(sectionApprovalsTable.id, approval.id))
      .returning();
    await db.insert(auditLogTable).values({ containerId: id, branchId: approval.branchId, userId: user.id, action: "section_submitted", section });
    try {
      const SECTION_LABELS: Record<string, string> = { shipping: "Shipping", customs: "Customs", terminal: "Terminal", delivery: "Delivery", operations: "Operations" };
      const sLabel = SECTION_LABELS[section] ?? section;
      await db.insert(workflowNotificationsTable).values({
        type: "section_submitted", branchId: approval.branchId,
        message: `${sLabel} section submitted for review — ${_branchCheck.containerNumber}`,
        containerId: id, containerNumber: _branchCheck.containerNumber,
      });
    } catch {}
    return res.json(await formatSectionApproval(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/sections/:section/approve", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const section = String(req.params.section);
    const user = req.user!;
    const [_branchCheck] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!_branchCheck || !userCanAccessBranch(req, _branchCheck.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    const approval = await getOrCreateSectionApproval(id, section);
    if (approval.status !== "submitted") {
      return res.status(400).json({ error: "Section must be submitted before approval" });
    }
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (section === "container_review" && container && container.status !== "closed") {
      const readinessError = finalWorkflowReadinessError(container);
      if (readinessError) return res.status(409).json(readinessError);
      const holdError = await holdMoveError(db, id, "closed");
      if (holdError) return res.status(409).json(holdError);
      const closeError = closeJobError(container);
      if (closeError) return res.status(409).json(closeError);
    }
    const [updated] = await db.update(sectionApprovalsTable)
      .set({ status: "approved", reviewedById: user.id, reviewedAt: new Date(), updatedAt: new Date() })
      .where(eq(sectionApprovalsTable.id, approval.id))
      .returning();
    if (section === "container_review") {
      // Full container review approval — advance status to closed
      if (container && container.status !== "closed") {
        await db.update(containersTable).set({ status: "closed", updatedAt: new Date(), ...freshStageFollowUp() }).where(eq(containersTable.id, id));
        await recordClearedFollowUp(db, container, user.id, "closed");
      }
    } else {
      // Auto-lock the section after approval
      if (container) {
        let lockedSections: string[] = [];
        try { lockedSections = JSON.parse(container.lockedSections ?? "[]"); } catch {}
        if (!lockedSections.includes(section)) {
          lockedSections.push(section);
          await db.update(containersTable).set({ lockedSections: JSON.stringify(lockedSections), updatedAt: new Date() }).where(eq(containersTable.id, id));
        }
      }
    }
    await db.insert(auditLogTable).values({ containerId: id, branchId: approval.branchId, userId: user.id, action: "section_approved", section });
    return res.json(await formatSectionApproval(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/sections/:section/reject", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const section = String(req.params.section);
    const user = req.user!;
    const { reason } = req.body;
    if (!reason) {
      return res.status(400).json({ error: "Rejection reason is required" });
    }
    const [_branchCheck] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!_branchCheck || !userCanAccessBranch(req, _branchCheck.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    const approval = await getOrCreateSectionApproval(id, section);
    if (approval.status !== "submitted") {
      return res.status(400).json({ error: "Section must be submitted before rejection" });
    }
    const [updated] = await db.update(sectionApprovalsTable)
      .set({ status: "rejected", reviewedById: user.id, reviewedAt: new Date(), rejectionReason: reason, updatedAt: new Date() })
      .where(eq(sectionApprovalsTable.id, approval.id))
      .returning();
    await db.insert(auditLogTable).values({ containerId: id, branchId: approval.branchId, userId: user.id, action: "section_rejected", section, reason });

    const CHARGE_SECTION_NAME: Record<string, string> = {
      shipping: "Shipping", customs: "Customs", terminal: "Terminal",
      delivery: "Delivery", operations: "Operations",
    };
    const sectionLabel = CHARGE_SECTION_NAME[section];
    if (approval.submittedById && sectionLabel) {
      const dueDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      await db.insert(containerTasksTable).values({
        containerId: id,
        branchId: approval.branchId,
        title: `Resubmit ${sectionLabel} — correction needed`,
        assignedStaffId: approval.submittedById,
        createdById: user.id,
        priority: "high",
        status: "pending",
        notes: reason,
        dueDate,
      });
    }

    return res.json(await formatSectionApproval(updated));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/sections/:section/lock", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const section = String(req.params.section);
    const user = req.user!;
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    let lockedSections: string[] = [];
    try { lockedSections = JSON.parse(container.lockedSections ?? "[]"); } catch {}
    if (!lockedSections.includes(section)) {
      lockedSections.push(section);
      await db.update(containersTable).set({ lockedSections: JSON.stringify(lockedSections), updatedAt: new Date() }).where(eq(containersTable.id, id));
    }
    await db.insert(auditLogTable).values({ containerId: id, branchId: container.branchId, userId: user.id, action: "section_locked", section });
    return res.json({ message: `Section "${section}" locked` });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/sections/:section/unlock", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const section = String(req.params.section);
    const user = req.user!;
    const [container] = await db.select().from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    // Owner answer Q5 (RT-28): costs that were approved can only be unlocked by the Owner.
    const [approvalRow] = await db.select({ status: sectionApprovalsTable.status }).from(sectionApprovalsTable)
      .where(and(eq(sectionApprovalsTable.containerId, id), eq(sectionApprovalsTable.section, section)));
    if (approvalRow?.status === "approved" && !hasAuthority(user.accessProfile, "super_admin")) {
      return res.status(403).json({ error: "Only the Owner can unlock costs that were already approved." });
    }
    let lockedSections: string[] = [];
    try { lockedSections = JSON.parse(container.lockedSections ?? "[]"); } catch {}
    lockedSections = lockedSections.filter(s => s !== section);
    await db.update(containersTable).set({ lockedSections: JSON.stringify(lockedSections), updatedAt: new Date() }).where(eq(containersTable.id, id));
    await db.insert(auditLogTable).values({ containerId: id, branchId: container.branchId, userId: user.id, action: "section_unlocked", section });
    return res.json({ message: `Section "${section}" unlocked` });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/:id/audit", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    const [_c] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!_c || !userCanAccessBranch(req, _c.branchId)) { res.status(404).json({ error: "Container not found" }); return; }
    const logs = await db.select({
      id: auditLogTable.id,
      containerId: auditLogTable.containerId,
      userId: auditLogTable.userId,
      userName: usersTable.name,
      action: auditLogTable.action,
      section: auditLogTable.section,
      fieldChanged: auditLogTable.fieldChanged,
      oldValue: auditLogTable.oldValue,
      newValue: auditLogTable.newValue,
      reason: auditLogTable.reason,
      createdAt: auditLogTable.createdAt,
    }).from(auditLogTable)
      .leftJoin(usersTable, eq(auditLogTable.userId, usersTable.id))
      .where(eq(auditLogTable.containerId, id))
      .orderBy(desc(auditLogTable.createdAt))
      .limit(100);
    return res.json(logs.map(l => ({ ...l, userName: l.userName ?? "Unknown", createdAt: l.createdAt.toISOString() })));
  } catch {
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/dashboard/stats", requireAuth, async (req: AuthRequest, res) => {
  try {
    const _scope = getBranchScope(req);
    const allContainers = _scope === null
      ? await db.select().from(containersTable)
      : await db.select().from(containersTable).where(eq(containersTable.branchId, _scope));
    const totalContainers = allContainers.length;
    // Delivery partitions the cards; workflow closure remains a separate count.
    const { inProgress, completed } = getDeliveryCounts(allContainers);
    const closed = allContainers.filter(c => c.status === "closed").length;
    const containersInTerminalList = allContainers
      .filter(isContainerPhysicallyInTerminal)
      .map(c => ({
        id: c.id,
        containerNumber: c.containerNumber,
        blNumber: c.blNumber,
        customerName: c.customerName,
        size: c.size ?? "",
        command: c.command ?? null,
        status: c.status,
        gateInDate: c.gateInDate instanceof Date ? c.gateInDate.toISOString() : (c.gateInDate ?? null),
      }));
    const containersInTerminal = containersInTerminalList.length;

    const containerIds = allContainers.map(c => c.id);
    let totalCost = 0;
    let totalClearingCharges = 0;
    let totalDutyNotPaid = 0;
    let lowProfitContainers = 0;

    const customsByContainer: Record<number, any> = {};
    let sMap: Record<number, any> = {};
    let cMap: Record<number, any> = {};
    let tMap: Record<number, any> = {};
    let dMap: Record<number, any> = {};
    let oMap: Record<number, any> = {};

    if (containerIds.length > 0) {
      const allShipping = await db.select().from(shippingChargesTable).where(inArray(shippingChargesTable.containerId, containerIds));
      const allCustoms = await db.select().from(customsChargesTable).where(inArray(customsChargesTable.containerId, containerIds));
      const allTerminal = await db.select().from(terminalChargesTable).where(inArray(terminalChargesTable.containerId, containerIds));
      const allDelivery = await db.select().from(deliveryChargesTable).where(inArray(deliveryChargesTable.containerId, containerIds));
      const allOps = await db.select().from(operationsChargesTable).where(inArray(operationsChargesTable.containerId, containerIds));

      const indexBy = (arr: any[]) => { const m: Record<number, any> = {}; arr.forEach(r => { m[r.containerId] = r; }); return m; };
      sMap = indexBy(allShipping);
      cMap = indexBy(allCustoms);
      tMap = indexBy(allTerminal);
      dMap = indexBy(allDelivery);
      oMap = indexBy(allOps);

      for (const c of allContainers) {
        const cost = calcTotalCost(sMap[c.id] ?? {}, cMap[c.id] ?? {}, tMap[c.id] ?? {}, dMap[c.id] ?? {}, oMap[c.id] ?? {});
        const clearing = parseFloat(c.clearingCharges ?? "0");
        totalCost += cost;
        totalClearingCharges += clearing;
        totalDutyNotPaid += parseFloat(cMap[c.id]?.dutyNotPaid ?? "0");
        if (clearing - cost < 0) lowProfitContainers++;
        customsByContainer[c.id] = cMap[c.id];
      }
    }

    const totalGrossProfit = totalClearingCharges - totalCost;
    const overheadPayments = _scope === null
      ? await db.select({ amount: expensePaymentsTable.amount }).from(expensePaymentsTable)
      : await db.select({ amount: expensePaymentsTable.amount }).from(expensePaymentsTable).where(eq(expensePaymentsTable.branchId, _scope));
    const standalonePayments = await loadStandalonePayments({ branchId: _scope });
    const totalOverheadPaid = overheadPayments.reduce((sum, payment) => sum + Number(payment.amount ?? 0), 0)
      + standalonePayments.filter(row => row.payment.classification === "operating_expense").reduce((sum, row) => sum + Number(row.payment.amount), 0);
    const totalNetProfitAfterOverhead = totalGrossProfit - totalOverheadPaid;

    // Containers by status
    const statusCounts: Record<string, number> = {};
    allContainers.forEach(c => { statusCounts[c.status] = (statusCounts[c.status] ?? 0) + 1; });
    const containersByStatus = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

    // Profit by customer (top 10)
    const customerProfit: Record<string, number> = {};
    allContainers.forEach(c => {
      const clearing = parseFloat(c.clearingCharges ?? "0");
      customerProfit[c.customerName] = (customerProfit[c.customerName] ?? 0) + clearing;
    });
    const profitByCustomer = Object.entries(customerProfit)
      .map(([customer, profit]) => ({ customer, profit }))
      .sort((a, b) => b.profit - a.profit)
      .slice(0, 10);

    // Cost by vessel (top 10) — fixed: reuse already-fetched maps (no N+1)
    const vesselCost: Record<string, number> = {};
    for (const c of allContainers) {
      if (!c.vessel) continue;
      const cost = calcTotalCost(sMap[c.id] ?? {}, cMap[c.id] ?? {}, tMap[c.id] ?? {}, dMap[c.id] ?? {}, oMap[c.id] ?? {});
      vesselCost[c.vessel] = (vesselCost[c.vessel] ?? 0) + cost;
    }
    const costByVessel = Object.entries(vesselCost)
      .map(([vessel, cost]) => ({ vessel, cost }))
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 10);

    // Invoice AR metrics
    const allInvoices = _scope === null
      ? await db.select().from(invoicesTable)
      : await db.select().from(invoicesTable).where(eq(invoicesTable.branchId, _scope));
    const _invoiceIds = allInvoices.map(i => i.id);
    const allPayments = _invoiceIds.length > 0
      ? await db.select().from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, _invoiceIds))
      : [];
    const paymentsByInvoice = new Map<number, typeof allPayments>();
    for (const p of allPayments) {
      if (!paymentsByInvoice.has(p.invoiceId)) paymentsByInvoice.set(p.invoiceId, []);
      paymentsByInvoice.get(p.invoiceId)!.push(p);
    }
    let totalInvoiced = 0;
    let totalCollected = 0;
    for (const inv of allInvoices) {
      if (!isInvoiceFinanciallyActive(inv.status)) continue;
      const total = parseFloat(inv.total ?? "0");
      const paid = (paymentsByInvoice.get(inv.id) ?? []).reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      totalInvoiced += total;
      totalCollected += paid;
    }
    const totalOutstanding = Math.max(0, totalInvoiced - totalCollected);

    // Monthly revenue vs cost trend (last 6 months, using container data)
    const now = new Date();
    const monthlyTrend: { month: string; label: string; revenue: number; cost: number; grossProfit: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const monthKey = `${yyyy}-${mm}`;
      const label = d.toLocaleString("default", { month: "short", year: "2-digit" });
      let mRevenue = 0;
      let mCost = 0;
      for (const c of allContainers) {
        const created = new Date(c.createdAt);
        const cy = created.getFullYear();
        const cm = String(created.getMonth() + 1).padStart(2, "0");
        if (`${cy}-${cm}` === monthKey) {
          mRevenue += parseFloat(c.clearingCharges ?? "0");
          mCost += calcTotalCost(sMap[c.id] ?? {}, cMap[c.id] ?? {}, tMap[c.id] ?? {}, dMap[c.id] ?? {}, oMap[c.id] ?? {});
        }
      }
      monthlyTrend.push({ month: monthKey, label, revenue: mRevenue, cost: mCost, grossProfit: mRevenue - mCost });
    }

    // Recent activity (branch-scoped)
    const recentLogsBase = db.select({
      id: auditLogTable.id,
      containerId: auditLogTable.containerId,
      userId: auditLogTable.userId,
      userName: usersTable.name,
      action: auditLogTable.action,
      section: auditLogTable.section,
      fieldChanged: auditLogTable.fieldChanged,
      oldValue: auditLogTable.oldValue,
      newValue: auditLogTable.newValue,
      reason: auditLogTable.reason,
      createdAt: auditLogTable.createdAt,
    }).from(auditLogTable)
      .leftJoin(usersTable, eq(auditLogTable.userId, usersTable.id));
    const recentLogs = _scope === null
      ? await recentLogsBase.orderBy(desc(auditLogTable.createdAt)).limit(10)
      : await recentLogsBase.where(eq(auditLogTable.branchId, _scope)).orderBy(desc(auditLogTable.createdAt)).limit(10);

    // Access-profile-aware pending approvals and personal work.
    const user = (req as AuthRequest).user!;
    let pendingApprovals = 0;
    let myPendingSections = 0;
    let mySections: string[] = [];

    const _approvalsContainerIds = containerIds;
    const allApprovals = _approvalsContainerIds.length > 0
      ? await db.select().from(sectionApprovalsTable).where(inArray(sectionApprovalsTable.containerId, _approvalsContainerIds))
      : [];
    pendingApprovals = allApprovals.filter(a => a.status === "submitted").length;

    if (!hasAuthority(user.accessProfile, "admin")) {
      mySections = [
        ...(hasWorkspace(user.accessProfile, "shipping") ? ["shipping"] : []),
        ...(hasWorkspace(user.accessProfile, "documentation") || hasWorkspace(user.accessProfile, "accounts") ? ["customs"] : []),
        ...(hasWorkspace(user.accessProfile, "terminal") ? ["terminal"] : []),
        ...(hasWorkspace(user.accessProfile, "delivery") ? ["delivery"] : []),
        ...(user.accessProfile.jobFunction === "operations" || hasWorkspace(user.accessProfile, "terminal_manager") ? ["operations"] : []),
      ];

      const myContainerIds = allContainers
        .filter(c => c.assignedStaffId === user.id)
        .map(c => c.id);
      myPendingSections = allApprovals.filter(a =>
        myContainerIds.includes(a.containerId) &&
        mySections.includes(a.section) &&
        a.status === "draft"
      ).length;
    }

    return res.json({
      totalContainers,
      inProgress,
      completed,
      closed,
      totalCost,
      totalClearingCharges,
      totalGrossProfit,
      totalOverheadPaid,
      totalNetProfitAfterOverhead,
      financialBasis: {
        revenue: FINANCIAL_BASIS.budgeted,
        containerCosts: FINANCIAL_BASIS.budgeted,
        overheads: FINANCIAL_BASIS.actual_paid,
        summary: "Dashboard gross profit is a budgeted operational estimate. Net profit after overhead deducts actual paid overhead and classified standalone operating expenses.",
      },
      totalDutyNotPaid,
      totalInvoiced,
      totalCollected,
      totalOutstanding,
      monthlyTrend,
      containersInTerminal,
      containersInTerminalList,
      containersByStatus,
      profitByCustomer,
      costByVessel,
      recentActivity: recentLogs.map(l => ({ ...l, userName: l.userName ?? "Unknown", createdAt: l.createdAt.toISOString() })),
      alerts: {
        lowProfitContainers,
        outstandingDuty: allContainers.filter(c => parseFloat(customsByContainer[c.id]?.dutyNotPaid ?? "0") > 0).length,
        delayedContainers: 0,
      },
      pendingApprovals,
      myPendingSections,
      mySections,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.delete("/containers/bulk", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  const { ids } = req.body as { ids?: unknown };
  if (!Array.isArray(ids) || ids.length === 0) {
    return res.status(400).json({ error: "ids must be a non-empty array" });
  }
  let numIds = ids.map(Number).filter(n => Number.isFinite(n) && n > 0);
  if (numIds.length === 0) return res.status(400).json({ error: "No valid ids provided" });

  try {
    // Branch isolation: filter ids to those within the user's branch scope
    const _scope = getBranchScope(req);
    if (_scope !== null) {
      const accessible = await db.select({ id: containersTable.id })
        .from(containersTable)
        .where(and(inArray(containersTable.id, numIds), eq(containersTable.branchId, _scope)));
      numIds = accessible.map(r => r.id);
      if (numIds.length === 0) return res.status(404).json({ error: "No containers found" });
    }
    const [retained] = await db.select({ id: containerDocumentsTable.id }).from(containerDocumentsTable)
      .where(and(inArray(containerDocumentsTable.containerId, numIds), eq(containerDocumentsTable.retained, 1))).limit(1);
    if (retained) return res.status(409).json({ error: "A selected container has retained document history and cannot be deleted." });
    // A database retention/FK rejection must not leave a partially deleted job.
    await db.transaction(async tx => {
      await tx.delete(customFieldValuesTable).where(inArray(customFieldValuesTable.containerId, numIds));
      await tx.delete(containerDocumentsTable).where(inArray(containerDocumentsTable.containerId, numIds));
      await tx.delete(containerTimelineTable).where(inArray(containerTimelineTable.containerId, numIds));
      await tx.delete(containerTasksTable).where(inArray(containerTasksTable.containerId, numIds));
      await tx.delete(auditLogTable).where(inArray(auditLogTable.containerId, numIds));
      await tx.delete(sectionApprovalsTable).where(inArray(sectionApprovalsTable.containerId, numIds));
      await tx.delete(shippingChargesTable).where(inArray(shippingChargesTable.containerId, numIds));
      await tx.delete(customsChargesTable).where(inArray(customsChargesTable.containerId, numIds));
      await tx.delete(terminalChargesTable).where(inArray(terminalChargesTable.containerId, numIds));
      await tx.delete(deliveryChargesTable).where(inArray(deliveryChargesTable.containerId, numIds));
      await tx.delete(operationsChargesTable).where(inArray(operationsChargesTable.containerId, numIds));
      await tx.delete(containersTable).where(inArray(containersTable.id, numIds));
    });
    return res.json({ deleted: numIds.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.get("/containers/:id/stage-notes", requireAuth, async (req: AuthRequest, res) => {
  try {
    const containerId = parseInt(String(req.params.id), 10);
    if (isNaN(containerId)) return res.status(400).json({ error: "Invalid container id" });
    const [container] = await db
      .select({ branchId: containersTable.branchId })
      .from(containersTable)
      .where(eq(containersTable.id, containerId));
    if (!container || !userCanAccessBranch(req, container.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const notes = await db
      .select()
      .from(containerStageNotesTable)
      .where(and(
        eq(containerStageNotesTable.containerId, containerId),
        eq(containerStageNotesTable.branchId, container.branchId)
      ))
      .orderBy(desc(containerStageNotesTable.createdAt));
    return res.json(notes.map(n => ({ ...n, createdAt: n.createdAt instanceof Date ? n.createdAt.toISOString() : n.createdAt })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

router.post("/containers/:id/stage-notes", requireAuth, async (req: AuthRequest, res) => {
  try {
    const containerId = parseInt(String(req.params.id), 10);
    if (isNaN(containerId)) return res.status(400).json({ error: "Invalid container id" });
    const { stage, note } = req.body;
    if (!stage || !note?.trim()) return res.status(400).json({ error: "stage and note are required" });
    const [container] = await db
      .select({ branchId: containersTable.branchId })
      .from(containersTable)
      .where(eq(containersTable.id, containerId));
    if (!container || !userCanAccessBranch(req, container.branchId)) {
      return res.status(404).json({ error: "Container not found" });
    }
    const authorId = req.user!.id;
    const authorName = req.user!.name;
    const branchId = container.branchId;
    const [row] = await db.insert(containerStageNotesTable).values({
      containerId, stage, note: note.trim(), authorId, authorName, branchId,
    }).returning();
    await db.insert(containerTimelineTable).values({
      containerId, title: `Stage note added (${stage})`, description: note.trim(),
      eventType: "note", userId: authorId, userName: authorName, branchId,
    } as any);
    return res.json({ ...row, createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

export { router as containersRouter };
