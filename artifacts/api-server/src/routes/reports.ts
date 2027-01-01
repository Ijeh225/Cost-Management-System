import { Router } from "express";
import { lagosMonth, monthlyPackJobs } from "../lib/monthly-pack.js";
import { groupByClient } from "../lib/plan-vs-paid.js";
import { invoiceCashCondition } from "../lib/invoice-cash.js";
import { loadInvoiceAdjustments } from "../lib/invoice-adjustments.js";
import { loadStandalonePayments, summarizeStandalonePayments } from "../lib/payment-classification.js";
import { invoiceAging } from "../lib/financial-reporting.js";
import { db, containersTable, usersTable, shippingChargesTable, customsChargesTable, terminalChargesTable, deliveryChargesTable, operationsChargesTable, containerExtraChargesTable, invoicesTable, invoiceItemsTable, invoicePaymentsTable, clientsTable, clientDepositsTable, overheadExpensesTable, expensePaymentsTable, banksTable, containerExpensePaymentsTable, bankFundAdditionsTable, bankTransfersTable, creditNotesTable, branchesTable, dutyPaymentTransactionsTable, paymentSchedulePaymentsTable, paymentSchedulesTable, reportSubscriptionsTable, reportDeliveryLogsTable, type ShippingCharges, type CustomsCharges, type TerminalCharges, type DeliveryCharges, type OperationsCharges } from "@workspace/db";
import { eq, gte, lte, lt, and, inArray, gt, ne, isNotNull, isNull, sql, desc, type SQL, type SQLWrapper } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { requireAuth, requireBranchAdminOrAbove, requireBranchMemberOrAbove, requireFinanceAccess, requireSuperAdmin, getBranchScope, AuthRequest } from "../lib/auth.js";
import { calcTotalCost, sumShipping, sumCustoms, sumTerminal, sumDelivery, sumOperations } from "../lib/calculations.js";
import { deliverReportSubscription } from "../lib/report-delivery.js";
import { normalizeReportRecipients, normalizeReportSendAt, normalizeReportSendDayOfWeek, SCHEDULED_REPORT_FREQUENCIES, SCHEDULED_REPORT_KINDS } from "../lib/report-delivery-rules.js";
import { FINANCIAL_BASIS, normalizeContainerCostBasis, profitLossBasis, roundMoney, financialDateBoundary, financialDateKey } from "../lib/financial-reporting.js";
import { getInvoiceFinancialEffect, isInvoiceFinanciallyActive } from "../lib/invoice-status.js";
import { DUTY_LINE_DESCRIPTION } from "../lib/invoice-vat.js";

export const reportsRouter = Router();

reportsRouter.use("/reports", requireFinanceAccess);

// ─── Branch scope helper ────────────────────────────────────────────────────
// Resolves the active branch scope for a report request. Returns:
//   { id: null, name: "All Branches — Consolidated" } when super-admin in All mode
//   { id: <n>,  name: <branch name> }                  otherwise.
async function resolveBranchScopeInfo(req: AuthRequest): Promise<{ id: number | null; name: string }> {
  const id = getBranchScope(req);
  if (id === null) return { id: null, name: "All Branches — Consolidated" };
  const [b] = await db.select({ name: branchesTable.name }).from(branchesTable).where(eq(branchesTable.id, id)).limit(1);
  return { id, name: b?.name ?? `Branch ${id}` };
}

// Cached lookup of branch id → name (used for itemised report rows in All mode).
async function loadBranchNameMap(): Promise<Map<number, string>> {
  const rows = await db.select({ id: branchesTable.id, name: branchesTable.name }).from(branchesTable);
  return new Map(rows.map(r => [r.id, r.name]));
}

function reportDateRange(query: Record<string, string>) {
  const from = query.from ? new Date(query.from) : null;
  const to = query.to ? new Date(`${query.to}T23:59:59.999`) : null;
  if ((from && Number.isNaN(from.getTime())) || (to && Number.isNaN(to.getTime())) || (from && to && from > to)) {
    return { error: "Use a valid date range where From is on or before To." } as const;
  }
  return { from, to } as const;
}

// Report Centre: immutable actual duty-payment history. This deliberately does
// not use the customs-charge snapshot as a payment date/source would be guessed.
reportsRouter.get("/reports/duty-payment-ledger", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const range = reportDateRange(req.query as Record<string, string>);
    if ("error" in range) return res.status(400).json(range);
    const branchScope = await resolveBranchScopeInfo(req);
    const conditions: SQL[] = [];
    if (range.from) conditions.push(gte(dutyPaymentTransactionsTable.paidAt, range.from));
    if (range.to) conditions.push(lte(dutyPaymentTransactionsTable.paidAt, range.to));
    if (branchScope.id !== null) conditions.push(eq(dutyPaymentTransactionsTable.branchId, branchScope.id));

    const rows = await db.select({
      id: dutyPaymentTransactionsTable.id,
      amount: dutyPaymentTransactionsTable.amount,
      entryType: dutyPaymentTransactionsTable.entryType,
      reversalOfTransactionId: dutyPaymentTransactionsTable.reversalOfTransactionId,
      reversalReason: dutyPaymentTransactionsTable.reversalReason,
      paymentMethod: dutyPaymentTransactionsTable.paymentMethod,
      paidAt: dutyPaymentTransactionsTable.paidAt,
      reference: dutyPaymentTransactionsTable.reference,
      notes: dutyPaymentTransactionsTable.notes,
      containerId: containersTable.id,
      containerNumber: containersTable.containerNumber,
      customerName: containersTable.customerName,
      branchId: dutyPaymentTransactionsTable.branchId,
      bankName: banksTable.name,
      recordedByName: usersTable.name,
    })
      .from(dutyPaymentTransactionsTable)
      .leftJoin(containersTable, eq(dutyPaymentTransactionsTable.containerId, containersTable.id))
      .leftJoin(banksTable, eq(dutyPaymentTransactionsTable.bankId, banksTable.id))
      .leftJoin(usersTable, eq(dutyPaymentTransactionsTable.recordedBy, usersTable.id))
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(dutyPaymentTransactionsTable.paidAt), desc(dutyPaymentTransactionsTable.id));

    const totalPaid = rows.reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
    const bankPaid = rows.filter(row => row.paymentMethod === "bank").reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
    const cashPaid = totalPaid - bankPaid;
    return res.json({
      branchScope,
      period: { from: range.from?.toISOString() ?? null, to: range.to?.toISOString() ?? null },
      summary: { transactionCount: rows.length, totalPaid, bankPaid, cashPaid },
      financialBasis: {
        payments: FINANCIAL_BASIS.actual_paid,
        summary: "Actual paid duty only. Each total comes from a dated duty-payment ledger transaction.",
      },
      transactions: rows.map(row => ({
        ...row,
        amount: Number(row.amount ?? 0),
        paidAt: row.paidAt?.toISOString() ?? null,
        entryType: row.entryType,
        reversalOfTransactionId: row.reversalOfTransactionId,
        reversalReason: row.reversalReason,
        sourceLink: row.containerId ? `/containers/${row.containerId}?section=payment-history` : null,
      })),
      evidenceNote: "Only dated duty-payment ledger entries are included. Older snapshot balances without a ledger entry remain visible in reconciliation as historical/unledgered amounts.",
    });
  } catch (err) {
    console.error("Duty payment ledger report failed", err);
    return res.status(500).json({ error: "Unable to build duty payment ledger." });
  }
});

// Operational evidence by independent department. A planned date keeps a job
// active; only its actual release date makes that department released.
reportsRouter.get("/reports/workflow-stage-ledger", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const branchScope = await resolveBranchScopeInfo(req);
    const conditions: SQL[] = [];
    if (branchScope.id !== null) conditions.push(eq(containersTable.branchId, branchScope.id));
    const rows = await db.select({
      id: containersTable.id, containerNumber: containersTable.containerNumber, customerName: containersTable.customerName,
      branchId: containersTable.branchId, status: containersTable.status,
      expectedTransireDate: containersTable.expectedTransireDate, transireReleasedAt: containersTable.transireReleasedAt,
      expectedDoDate: containersTable.expectedDoDate, doReleasedAt: containersTable.doReleasedAt,
      expectedTdoDate: containersTable.expectedTdoDate, tdoReleasedAt: containersTable.tdoReleasedAt,
      expectedPulloutDate: containersTable.expectedPulloutDate, pulloutReleasedAt: containersTable.pulloutReleasedAt,
    }).from(containersTable).where(conditions.length ? and(...conditions) : undefined);
    const now = new Date();
    const definitions = [
      { id: "transire", label: "Transire", expected: "expectedTransireDate", actual: "transireReleasedAt" },
      { id: "shipping", label: "Shipping / DO", expected: "expectedDoDate", actual: "doReleasedAt" },
      { id: "terminal", label: "Terminal / TDO", expected: "expectedTdoDate", actual: "tdoReleasedAt" },
      { id: "pullout", label: "Pullout", expected: "expectedPulloutDate", actual: "pulloutReleasedAt" },
    ] as const;
    const stages = definitions.map(stage => {
      const items = rows.map(row => ({ ...row, expected: row[stage.expected], actual: row[stage.actual] }));
      const active = items.filter(item => !item.actual);
      return {
        id: stage.id, label: stage.label, total: items.length,
        active: active.length, released: items.length - active.length,
        overdue: active.filter(item => item.expected && item.expected < now).length,
        rows: items.filter(item => item.expected || item.actual).map(item => ({
          id: item.id, containerNumber: item.containerNumber, customerName: item.customerName, status: item.status,
          expectedDate: item.expected?.toISOString() ?? null, actualDate: item.actual?.toISOString() ?? null,
          state: item.actual ? "released" : "active", sourceLink: `/containers/${item.id}`,
        })),
      };
    });
    return res.json({ branchScope, generatedAt: now.toISOString(), stages, evidenceNote: "Each department is measured independently. Saving an expected date does not release its stage." });
  } catch (err) {
    console.error("Workflow stage ledger report failed", err);
    return res.status(500).json({ error: "Unable to build workflow stage report." });
  }
});

// Reconciliation compares the running Customs-duty snapshot with immutable
// ledger entries. A positive historical amount is labelled, not guessed.
reportsRouter.get("/reports/reconciliation", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const branchScope = await resolveBranchScopeInfo(req);
    const containerConditions: SQL[] = [];
    if (branchScope.id !== null) containerConditions.push(eq(containersTable.branchId, branchScope.id));
    const containers = await db.select({ id: containersTable.id, containerNumber: containersTable.containerNumber, customerName: containersTable.customerName, branchId: containersTable.branchId })
      .from(containersTable).where(containerConditions.length ? and(...containerConditions) : undefined);
    const ids = containers.map(row => row.id);
    if (!ids.length) return res.json({ branchScope, summary: { matched: 0, historicalUnledgered: 0, attention: 0 }, rows: [], evidenceNote: "No containers in the selected branch scope." });
    const [snapshots, ledger] = await Promise.all([
      db.select({ containerId: customsChargesTable.containerId, dutyPaid: customsChargesTable.dutyPaid }).from(customsChargesTable).where(inArray(customsChargesTable.containerId, ids)),
      db.select({ containerId: dutyPaymentTransactionsTable.containerId, amount: dutyPaymentTransactionsTable.amount }).from(dutyPaymentTransactionsTable).where(inArray(dutyPaymentTransactionsTable.containerId, ids)),
    ]);
    const snapshotMap = new Map(snapshots.map(row => [row.containerId, Number(row.dutyPaid ?? 0)]));
    const ledgerMap = new Map<number, number>();
    ledger.forEach(row => ledgerMap.set(row.containerId, (ledgerMap.get(row.containerId) ?? 0) + Number(row.amount ?? 0)));
    const rows = containers.map(container => {
      const snapshotPaid = snapshotMap.get(container.id) ?? 0;
      const ledgerPaid = ledgerMap.get(container.id) ?? 0;
      const difference = Number((snapshotPaid - ledgerPaid).toFixed(2));
      const state = difference < 0 ? "attention" : difference > 0 ? "historical_unledgered" : "matched";
      return { ...container, snapshotPaid, ledgerPaid, historicalUnledgeredAmount: Math.max(0, difference), difference, state, sourceLink: `/containers/${container.id}?section=payment-history` };
    }).filter(row => row.snapshotPaid !== 0 || row.ledgerPaid !== 0);
    return res.json({
      branchScope,
      summary: { matched: rows.filter(row => row.state === "matched").length, historicalUnledgered: rows.filter(row => row.state === "historical_unledgered").length, attention: rows.filter(row => row.state === "attention").length },
      rows,
      evidenceNote: "Historical/unledgered means a pre-ledger running balance exists without dated source transactions. It is not automatically an error. Attention means ledger entries exceed the running snapshot and should be reviewed.",
    });
  } catch (err) {
    console.error("Reconciliation report failed", err);
    return res.status(500).json({ error: "Unable to build reconciliation report." });
  }
});

type FinancialLedgerEntry = {
  id: string;
  date: string;
  direction: "in" | "out";
  source: string;
  description: string;
  amount: number;
  method: string;
  bankName: string | null;
  reference: string | null;
  sourceLink: string;
};

/**
 * A read-only union of the application's dated money movements. This does not
 * invent an accounting entry from a charge, approval, or running balance.
 */
reportsRouter.get("/reports/financial-ledger", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const range = reportDateRange(req.query as Record<string, string>);
    if ("error" in range) return res.status(400).json(range);
    const branchScope = await resolveBranchScopeInfo(req);
    const byDateAndBranch = (date: SQLWrapper, branch: SQLWrapper): SQL[] => {
      const conditions: SQL[] = [];
      if (range.from) conditions.push(gte(date, range.from));
      if (range.to) conditions.push(lte(date, range.to));
      if (branchScope.id !== null) conditions.push(eq(branch, branchScope.id));
      return conditions;
    };

    const fromBank = alias(banksTable, "financial_ledger_from_bank");
    const toBank = alias(banksTable, "financial_ledger_to_bank");
    const [invoiceRows, depositRows, dutyRows, overheadRows, containerRows, scheduleRows, fundingRows, transferRows] = await Promise.all([
      db.select({ id: invoicePaymentsTable.id, date: invoicePaymentsTable.paidAt, amount: invoicePaymentsTable.amount, entryType: invoicePaymentsTable.entryType, reversalReason: invoicePaymentsTable.reversalReason, method: invoicePaymentsTable.paymentMethod, reference: invoicePaymentsTable.reference, notes: invoicePaymentsTable.notes, invoiceNumber: invoicesTable.invoiceNumber, bankName: banksTable.name })
        .from(invoicePaymentsTable).leftJoin(invoicesTable, eq(invoicePaymentsTable.invoiceId, invoicesTable.id)).leftJoin(banksTable, eq(invoicePaymentsTable.bankId, banksTable.id)).where(and(invoiceCashCondition(invoicePaymentsTable), ...byDateAndBranch(invoicePaymentsTable.paidAt, invoicePaymentsTable.branchId))),
      db.select({ id: clientDepositsTable.id, clientId: clientDepositsTable.clientId, date: clientDepositsTable.createdAt, amount: clientDepositsTable.amount, method: clientDepositsTable.paymentMethod, reference: clientDepositsTable.reference, notes: clientDepositsTable.notes, clientName: clientsTable.name, bankName: banksTable.name })
        .from(clientDepositsTable).leftJoin(clientsTable, eq(clientDepositsTable.clientId, clientsTable.id)).leftJoin(banksTable, eq(clientDepositsTable.bankId, banksTable.id)).where(and(...byDateAndBranch(clientDepositsTable.createdAt, clientDepositsTable.branchId))),
      db.select({ id: dutyPaymentTransactionsTable.id, date: dutyPaymentTransactionsTable.paidAt, amount: dutyPaymentTransactionsTable.amount, entryType: dutyPaymentTransactionsTable.entryType, reversalReason: dutyPaymentTransactionsTable.reversalReason, method: dutyPaymentTransactionsTable.paymentMethod, reference: dutyPaymentTransactionsTable.reference, notes: dutyPaymentTransactionsTable.notes, containerId: containersTable.id, containerNumber: containersTable.containerNumber, bankName: banksTable.name })
        .from(dutyPaymentTransactionsTable).leftJoin(containersTable, eq(dutyPaymentTransactionsTable.containerId, containersTable.id)).leftJoin(banksTable, eq(dutyPaymentTransactionsTable.bankId, banksTable.id)).where(and(...byDateAndBranch(dutyPaymentTransactionsTable.paidAt, dutyPaymentTransactionsTable.branchId))),
      db.select({ id: expensePaymentsTable.id, date: expensePaymentsTable.paidAt, amount: expensePaymentsTable.amount, method: expensePaymentsTable.paymentMethod, notes: expensePaymentsTable.notes, expenseId: overheadExpensesTable.id, description: overheadExpensesTable.description, category: overheadExpensesTable.category, bankName: banksTable.name })
        .from(expensePaymentsTable).leftJoin(overheadExpensesTable, eq(expensePaymentsTable.expenseId, overheadExpensesTable.id)).leftJoin(banksTable, eq(expensePaymentsTable.bankId, banksTable.id)).where(and(...byDateAndBranch(expensePaymentsTable.paidAt, expensePaymentsTable.branchId))),
      db.select({ id: containerExpensePaymentsTable.id, date: containerExpensePaymentsTable.paidAt, amount: containerExpensePaymentsTable.amount, method: containerExpensePaymentsTable.paymentMethod, reference: containerExpensePaymentsTable.reference, narration: containerExpensePaymentsTable.narration, section: containerExpensePaymentsTable.section, containerId: containersTable.id, containerNumber: containersTable.containerNumber, bankName: banksTable.name })
        .from(containerExpensePaymentsTable).leftJoin(containersTable, eq(containerExpensePaymentsTable.containerId, containersTable.id)).leftJoin(banksTable, eq(containerExpensePaymentsTable.bankId, banksTable.id)).where(and(...byDateAndBranch(containerExpensePaymentsTable.paidAt, containerExpensePaymentsTable.branchId))),
      db.select({ id: paymentSchedulePaymentsTable.id, date: paymentSchedulePaymentsTable.paidAt, amount: paymentSchedulePaymentsTable.amount, method: paymentSchedulePaymentsTable.paymentMethod, reference: paymentSchedulePaymentsTable.reference, notes: paymentSchedulePaymentsTable.notes, vendor: paymentSchedulesTable.vendorBeneficiary, description: paymentSchedulesTable.description, bankName: banksTable.name })
        .from(paymentSchedulePaymentsTable).leftJoin(paymentSchedulesTable, eq(paymentSchedulePaymentsTable.scheduleId, paymentSchedulesTable.id)).leftJoin(banksTable, eq(paymentSchedulePaymentsTable.bankId, banksTable.id)).where(and(...byDateAndBranch(paymentSchedulePaymentsTable.paidAt, paymentSchedulePaymentsTable.branchId))),
      db.select({ id: bankFundAdditionsTable.id, date: bankFundAdditionsTable.createdAt, amount: bankFundAdditionsTable.amount, reference: bankFundAdditionsTable.reference, narration: bankFundAdditionsTable.narration, writeoffAuditId: bankFundAdditionsTable.writeoffAuditId, bankName: banksTable.name })
        .from(bankFundAdditionsTable).leftJoin(banksTable, eq(bankFundAdditionsTable.bankId, banksTable.id)).where(and(...byDateAndBranch(bankFundAdditionsTable.createdAt, bankFundAdditionsTable.branchId))),
      db.select({ id: bankTransfersTable.id, date: bankTransfersTable.createdAt, amount: bankTransfersTable.amount, reference: bankTransfersTable.reference, narration: bankTransfersTable.narration, fromBank: fromBank.name, toBank: toBank.name })
        .from(bankTransfersTable)
        .leftJoin(fromBank, eq(bankTransfersTable.fromBankId, fromBank.id))
        .leftJoin(toBank, eq(bankTransfersTable.toBankId, toBank.id))
        .where(and(...byDateAndBranch(bankTransfersTable.createdAt, bankTransfersTable.branchId))),
    ]);

    const entries: FinancialLedgerEntry[] = [
      ...depositRows.map(row => ({ id: `deposit-${row.id}`, date: row.date.toISOString(), direction: "in" as const, source: "Client deposit", description: row.clientName ? `Deposit from ${row.clientName}` : "Client deposit", amount: Number(row.amount), method: row.method, bankName: row.bankName, reference: row.reference || row.notes || null, sourceLink: `/clients/${row.clientId}` })),
      ...invoiceRows.map(row => {
        const amount = Number(row.amount ?? 0);
        const isReversal = row.entryType === "reversal" || amount < 0;
        return { id: `invoice-${row.id}`, date: row.date.toISOString(), direction: isReversal ? "out" as const : "in" as const, source: isReversal ? "Invoice payment reversal" : "Invoice collection", description: isReversal ? `Reversal for ${row.invoiceNumber ?? "invoice"}${row.reversalReason ? `: ${row.reversalReason}` : ""}` : (row.invoiceNumber ? `Collection for ${row.invoiceNumber}` : "Invoice collection"), amount: Math.abs(amount), method: row.method, bankName: row.bankName, reference: row.reference || row.notes || null, sourceLink: "/invoices" };
      }),
      ...dutyRows.map(row => {
        const amount = Number(row.amount ?? 0);
        const isReversal = row.entryType === "reversal" || amount < 0;
        return {
          id: `duty-${row.id}`,
          date: row.date.toISOString(),
          direction: isReversal ? "in" as const : "out" as const,
          source: isReversal ? "Customs duty reversal" : "Customs duty payment",
          description: isReversal
            ? `Duty reversal${row.containerNumber ? ` for ${row.containerNumber}` : ""}${row.reversalReason ? `: ${row.reversalReason}` : ""}`
            : (row.containerNumber ? `Duty payment for ${row.containerNumber}` : "Customs duty payment"),
          amount: Math.abs(amount),
          method: row.method,
          bankName: row.bankName,
          reference: row.reference || row.notes || null,
          sourceLink: row.containerId ? `/containers/${row.containerId}?section=payment-history` : "/containers",
        };
      }),
      ...overheadRows.map(row => ({ id: `overhead-${row.id}`, date: row.date.toISOString(), direction: "out" as const, source: "Overhead payment", description: row.description ? `${row.category ?? "Overhead"}: ${row.description}` : "Overhead payment", amount: Number(row.amount ?? 0), method: row.method, bankName: row.bankName, reference: row.notes || null, sourceLink: "/overhead-expenses" })),
      ...containerRows.map(row => ({ id: `container-expense-${row.id}`, date: row.date.toISOString(), direction: "out" as const, source: "Container disbursement", description: row.containerNumber ? `${row.section ?? "Operations"} for ${row.containerNumber}` : "Container disbursement", amount: Number(row.amount ?? 0), method: row.method, bankName: row.bankName, reference: row.reference || row.narration || null, sourceLink: row.containerId ? `/containers/${row.containerId}?section=payment-history` : "/containers" })),
      ...scheduleRows.map(row => ({ id: `payment-schedule-${row.id}`, date: row.date.toISOString(), direction: "out" as const, source: "Payment schedule", description: row.vendor ? `${row.vendor}${row.description ? `: ${row.description}` : ""}` : "Payment schedule", amount: Number(row.amount ?? 0), method: row.method, bankName: row.bankName, reference: row.reference || row.notes || null, sourceLink: "/payment-schedules" })),
      ...fundingRows.map(row => ({ id: `funding-${row.id}`, date: row.date.toISOString(), direction: Number(row.amount)<0 ? "out" as const : "in" as const, source: row.writeoffAuditId ? Number(row.amount)<0?'Debt recovery reversal':'Bad debt recovery' : "Bank funding", description: row.narration || "Bank fund addition", amount: Math.abs(Number(row.amount ?? 0)), method: "bank", bankName: row.bankName, reference: row.reference || null, sourceLink: row.writeoffAuditId?'/invoices':"/bank-management" })),
      ...transferRows.flatMap(row => [
        { id: `transfer-out-${row.id}`, date: row.date.toISOString(), direction: "out" as const, source: "Bank transfer", description: `Transfer to ${row.toBank ?? "unassigned bank"}${row.narration ? `: ${row.narration}` : ""}`, amount: Number(row.amount ?? 0), method: "bank transfer", bankName: row.fromBank ?? null, reference: row.reference || null, sourceLink: "/bank-management" },
        { id: `transfer-in-${row.id}`, date: row.date.toISOString(), direction: "in" as const, source: "Bank transfer", description: `Transfer from ${row.fromBank ?? "unassigned bank"}${row.narration ? `: ${row.narration}` : ""}`, amount: Number(row.amount ?? 0), method: "bank transfer", bankName: row.toBank ?? null, reference: row.reference || null, sourceLink: "/bank-management" },
      ]),
    ].sort((a, b) => b.date.localeCompare(a.date));
    const totalIn = entries.filter(entry => entry.direction === "in").reduce((sum, entry) => sum + entry.amount, 0);
    const totalOut = entries.filter(entry => entry.direction === "out").reduce((sum, entry) => sum + entry.amount, 0);
    return res.json({ branchScope, period: { from: range.from?.toISOString() ?? null, to: range.to?.toISOString() ?? null }, summary: { entries: entries.length, totalIn, totalOut, net: totalIn - totalOut }, entries, evidenceNote: "This cash-movement ledger includes original deposits once, dated cash receipts/payments, and both sides of bank transfers. Deposit applications, client credit, credit-note adjustments, charge estimates and approved-but-unpaid schedules are not new cash. It is not a double-entry General Ledger." });
  } catch (err) {
    console.error("Financial ledger report failed", err);
    return res.status(500).json({ error: "Unable to build financial ledger." });
  }
});

/** Specific data-quality controls, deliberately labelled for review rather than treated as accounting facts. */
reportsRouter.get("/reports/financial-control-exceptions", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const range = reportDateRange(req.query as Record<string, string>);
    if ("error" in range) return res.status(400).json(range);
    const branchScope = await resolveBranchScopeInfo(req);
    const bankMethodWithoutBank = (date: SQLWrapper, branch: SQLWrapper, method: SQLWrapper, bankId: SQLWrapper): SQL[] => {
      const conditions: SQL[] = [eq(method, "bank"), isNull(bankId)];
      if (range.from) conditions.push(gte(date, range.from));
      if (range.to) conditions.push(lte(date, range.to));
      if (branchScope.id !== null) conditions.push(eq(branch, branchScope.id));
      return conditions;
    };
    const [invoiceRows, dutyRows, overheadRows, containerRows, scheduleRows] = await Promise.all([
      db.select({ id: invoicePaymentsTable.id, amount: invoicePaymentsTable.amount, paidAt: invoicePaymentsTable.paidAt, invoiceNumber: invoicesTable.invoiceNumber }).from(invoicePaymentsTable).leftJoin(invoicesTable, eq(invoicePaymentsTable.invoiceId, invoicesTable.id)).where(and(...bankMethodWithoutBank(invoicePaymentsTable.paidAt, invoicePaymentsTable.branchId, invoicePaymentsTable.paymentMethod, invoicePaymentsTable.bankId))),
      db.select({ id: dutyPaymentTransactionsTable.id, amount: dutyPaymentTransactionsTable.amount, paidAt: dutyPaymentTransactionsTable.paidAt, containerId: containersTable.id, containerNumber: containersTable.containerNumber }).from(dutyPaymentTransactionsTable).leftJoin(containersTable, eq(dutyPaymentTransactionsTable.containerId, containersTable.id)).where(and(...bankMethodWithoutBank(dutyPaymentTransactionsTable.paidAt, dutyPaymentTransactionsTable.branchId, dutyPaymentTransactionsTable.paymentMethod, dutyPaymentTransactionsTable.bankId))),
      db.select({ id: expensePaymentsTable.id, amount: expensePaymentsTable.amount, paidAt: expensePaymentsTable.paidAt, description: overheadExpensesTable.description }).from(expensePaymentsTable).leftJoin(overheadExpensesTable, eq(expensePaymentsTable.expenseId, overheadExpensesTable.id)).where(and(...bankMethodWithoutBank(expensePaymentsTable.paidAt, expensePaymentsTable.branchId, expensePaymentsTable.paymentMethod, expensePaymentsTable.bankId))),
      db.select({ id: containerExpensePaymentsTable.id, amount: containerExpensePaymentsTable.amount, paidAt: containerExpensePaymentsTable.paidAt, containerId: containersTable.id, containerNumber: containersTable.containerNumber }).from(containerExpensePaymentsTable).leftJoin(containersTable, eq(containerExpensePaymentsTable.containerId, containersTable.id)).where(and(...bankMethodWithoutBank(containerExpensePaymentsTable.paidAt, containerExpensePaymentsTable.branchId, containerExpensePaymentsTable.paymentMethod, containerExpensePaymentsTable.bankId))),
      db.select({ id: paymentSchedulePaymentsTable.id, amount: paymentSchedulePaymentsTable.amount, paidAt: paymentSchedulePaymentsTable.paidAt, vendor: paymentSchedulesTable.vendorBeneficiary }).from(paymentSchedulePaymentsTable).leftJoin(paymentSchedulesTable, eq(paymentSchedulePaymentsTable.scheduleId, paymentSchedulesTable.id)).where(and(...bankMethodWithoutBank(paymentSchedulePaymentsTable.paidAt, paymentSchedulePaymentsTable.branchId, paymentSchedulePaymentsTable.paymentMethod, paymentSchedulePaymentsTable.bankId))),
    ]);
    const exceptions = [
      ...invoiceRows.map(row => ({ id: `invoice-${row.id}`, date: row.paidAt.toISOString(), source: "Invoice collection", description: row.invoiceNumber ? `Bank collection for ${row.invoiceNumber} has no bank account.` : "Bank collection has no bank account.", amount: Number(row.amount ?? 0), sourceLink: "/invoices" })),
      ...dutyRows.map(row => ({ id: `duty-${row.id}`, date: row.paidAt.toISOString(), source: "Customs duty payment", description: `Bank duty payment for ${row.containerNumber ?? "a container"} has no bank account.`, amount: Number(row.amount ?? 0), sourceLink: row.containerId ? `/containers/${row.containerId}?section=payment-history` : "/containers" })),
      ...overheadRows.map(row => ({ id: `overhead-${row.id}`, date: row.paidAt.toISOString(), source: "Overhead payment", description: `Bank overhead payment${row.description ? ` for ${row.description}` : ""} has no bank account.`, amount: Number(row.amount ?? 0), sourceLink: "/overhead-expenses" })),
      ...containerRows.map(row => ({ id: `container-${row.id}`, date: row.paidAt.toISOString(), source: "Container disbursement", description: `Bank disbursement for ${row.containerNumber ?? "a container"} has no bank account.`, amount: Number(row.amount ?? 0), sourceLink: row.containerId ? `/containers/${row.containerId}?section=payment-history` : "/containers" })),
      ...scheduleRows.map(row => ({ id: `payment-schedule-${row.id}`, date: row.paidAt.toISOString(), source: "Payment schedule", description: `Bank payment schedule for ${row.vendor ?? "a vendor"} has no bank account.`, amount: Number(row.amount ?? 0), sourceLink: "/payment-schedules" })),
    ].sort((a, b) => b.date.localeCompare(a.date));
    return res.json({ branchScope, period: { from: range.from?.toISOString() ?? null, to: range.to?.toISOString() ?? null }, summary: { needsReview: exceptions.length, missingBankAccount: exceptions.length }, exceptions, evidenceNote: "These are data-quality exceptions: a payment was marked as bank but has no bank account recorded. They are not assumed fraud, debt, or a duplicated payment." });
  } catch (err) {
    console.error("Financial control exceptions report failed", err);
    return res.status(500).json({ error: "Unable to build financial control exceptions." });
  }
});

function subscriptionResponse(row: typeof reportSubscriptionsTable.$inferSelect) {
  let recipients: string[] = [];
  let filters: Record<string, unknown> = {};
  try { recipients = JSON.parse(row.recipients); } catch {}
  try { filters = JSON.parse(row.filters); } catch {}
  return { ...row, recipients, filters };
}

function normalizeSubscriptionFilters(value: unknown): Record<string, string> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const raw = value as Record<string, unknown>;
  const from = typeof raw.from === "string" ? raw.from.trim() : "";
  const to = typeof raw.to === "string" ? raw.to.trim() : "";
  const valid = (date: string) => {
    if (!date) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };
  if (!valid(from) || !valid(to) || (from && to && from > to)) return null;
  return { from, to };
}

reportsRouter.get("/reports/subscriptions", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const scope = getBranchScope(req);
    const rows = await db.select().from(reportSubscriptionsTable)
      .where(scope === null ? undefined : eq(reportSubscriptionsTable.branchId, scope))
      .orderBy(desc(reportSubscriptionsTable.createdAt));
    return res.json({ subscriptions: rows.map(subscriptionResponse) });
  } catch (err) {
    console.error("Report subscription list failed", err);
    return res.status(500).json({ error: "Unable to load report subscriptions." });
  }
});

reportsRouter.get("/reports/subscriptions/:id/logs", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid subscription id." });
    const [subscription] = await db.select().from(reportSubscriptionsTable).where(eq(reportSubscriptionsTable.id, id));
    const scope = getBranchScope(req);
    if (!subscription || (scope !== null && subscription.branchId !== scope)) return res.status(404).json({ error: "Report subscription not found." });
    const rows = await db.select().from(reportDeliveryLogsTable).where(eq(reportDeliveryLogsTable.subscriptionId, id)).orderBy(desc(reportDeliveryLogsTable.deliveredAt)).limit(50);
    return res.json({ logs: rows.map(row => ({ ...row, recipients: JSON.parse(row.recipients || "[]") })) });
  } catch (err) {
    console.error("Report delivery log failed", err);
    return res.status(500).json({ error: "Unable to load report delivery history." });
  }
});

reportsRouter.post("/reports/subscriptions", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const { reportKind, frequency, recipients, filters = {}, sendAt = "08:00", sendDayOfWeek = 1 } = req.body ?? {};
    if (!SCHEDULED_REPORT_KINDS.has(reportKind) || !SCHEDULED_REPORT_FREQUENCIES.has(frequency)) return res.status(400).json({ error: "Choose a supported report and frequency." });
    const safeRecipients = normalizeReportRecipients(recipients);
    if (!safeRecipients) return res.status(400).json({ error: "Provide 1 to 20 valid recipient email addresses." });
    const safeFilters = normalizeSubscriptionFilters(filters);
    if (!safeFilters) return res.status(400).json({ error: "Use a valid optional date range where From is on or before To." });
    const safeSendAt = normalizeReportSendAt(sendAt);
    const safeSendDayOfWeek = normalizeReportSendDayOfWeek(sendDayOfWeek);
    if (!safeSendAt || safeSendDayOfWeek === null) return res.status(400).json({ error: "Use a valid Lagos send time and weekly day." });
    const branchId = getBranchScope(req);
    const [row] = await db.insert(reportSubscriptionsTable).values({ branchId, reportKind, frequency, recipients: JSON.stringify(safeRecipients), filters: JSON.stringify(safeFilters), sendAt: safeSendAt, timezone: "Africa/Lagos", sendDayOfWeek: safeSendDayOfWeek, createdById: req.user!.id }).returning();
    return res.status(201).json({ subscription: subscriptionResponse(row) });
  } catch (err) {
    console.error("Report subscription create failed", err);
    return res.status(500).json({ error: "Unable to create report subscription." });
  }
});

reportsRouter.patch("/reports/subscriptions/:id", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid subscription id." });
    const [existing] = await db.select().from(reportSubscriptionsTable).where(eq(reportSubscriptionsTable.id, id));
    const scope = getBranchScope(req);
    if (!existing || (scope !== null && existing.branchId !== scope)) return res.status(404).json({ error: "Report subscription not found." });
    if (existing.archivedAt) {
      if (req.body?.restore !== true) return res.status(409).json({ error: "Archived schedules are read-only. Restore it before editing." });
      const [restored] = await db.update(reportSubscriptionsTable).set({ archivedAt: null, archivedById: null, isActive: false, updatedAt: new Date() }).where(eq(reportSubscriptionsTable.id, id)).returning();
      return res.json({ subscription: subscriptionResponse(restored) });
    }
    const update: Partial<typeof reportSubscriptionsTable.$inferInsert> = { updatedAt: new Date() };
    if (typeof req.body?.isActive === "boolean") update.isActive = req.body.isActive;
    if (req.body?.frequency !== undefined) { if (!SCHEDULED_REPORT_FREQUENCIES.has(req.body.frequency)) return res.status(400).json({ error: "Unsupported frequency." }); update.frequency = req.body.frequency; }
    if (req.body?.recipients !== undefined) { const parsed = normalizeReportRecipients(req.body.recipients); if (!parsed) return res.status(400).json({ error: "Provide valid recipient email addresses." }); update.recipients = JSON.stringify(parsed); }
    if (req.body?.filters !== undefined) { const filters = normalizeSubscriptionFilters(req.body.filters); if (!filters) return res.status(400).json({ error: "Use a valid optional date range where From is on or before To." }); update.filters = JSON.stringify(filters); }
    if (req.body?.sendAt !== undefined) { const sendAt = normalizeReportSendAt(req.body.sendAt); if (!sendAt) return res.status(400).json({ error: "Use a valid Lagos send time." }); update.sendAt = sendAt; }
    if (req.body?.sendDayOfWeek !== undefined) { const day = normalizeReportSendDayOfWeek(req.body.sendDayOfWeek); if (day === null) return res.status(400).json({ error: "Use a valid weekly day." }); update.sendDayOfWeek = day; }
    const [row] = await db.update(reportSubscriptionsTable).set(update).where(eq(reportSubscriptionsTable.id, id)).returning();
    return res.json({ subscription: subscriptionResponse(row) });
  } catch (err) {
    console.error("Report subscription update failed", err);
    return res.status(500).json({ error: "Unable to update report subscription." });
  }
});

reportsRouter.post("/reports/subscriptions/:id/send-test", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid subscription id." });
    const [subscription] = await db.select().from(reportSubscriptionsTable).where(eq(reportSubscriptionsTable.id, id));
    const scope = getBranchScope(req);
    if (!subscription || (scope !== null && subscription.branchId !== scope)) return res.status(404).json({ error: "Report subscription not found." });
    if (subscription.archivedAt) return res.status(409).json({ error: "Archived schedules cannot send reports. Restore the schedule first." });
    const result = await deliverReportSubscription(subscription, new Date(), { test: true });
    return result.status === "sent" ? res.json(result) : res.status(502).json(result);
  } catch (err) {
    console.error("Report test delivery failed", err);
    return res.status(500).json({ error: "Unable to send the report test." });
  }
});

reportsRouter.delete("/reports/subscriptions/:id", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    const [existing] = await db.select().from(reportSubscriptionsTable).where(eq(reportSubscriptionsTable.id, id));
    const scope = getBranchScope(req);
    if (!existing || (scope !== null && existing.branchId !== scope)) return res.status(404).json({ error: "Report subscription not found." });
    if (existing.archivedAt) return res.json({ success: true, archived: true });
    const [archived] = await db.update(reportSubscriptionsTable)
      .set({ isActive: false, archivedAt: new Date(), archivedById: req.user!.id, updatedAt: new Date() })
      .where(eq(reportSubscriptionsTable.id, id))
      .returning();
    return res.json({ success: true, archived: true, subscription: subscriptionResponse(archived) });
  } catch (err) {
    console.error("Report subscription delete failed", err);
    return res.status(500).json({ error: "Unable to delete report subscription." });
  }
});

reportsRouter.get("/reports/containers", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { status, from, to } = req.query as Record<string, string>;
    const branchScope = await resolveBranchScopeInfo(req);

    const conditions: SQL[] = [];
    if (status) conditions.push(eq(containersTable.status, status));
    if (from)   conditions.push(gte(containersTable.createdAt, new Date(from)));
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      conditions.push(lte(containersTable.createdAt, toDate));
    }
    if (branchScope.id !== null) conditions.push(eq(containersTable.branchId, branchScope.id));

    const containers = await db.select({
      id: containersTable.id,
      containerNumber: containersTable.containerNumber,
      blNumber: containersTable.blNumber,
      customerName: containersTable.customerName,
      vessel: containersTable.vessel,
      size: containersTable.size,
      status: containersTable.status,
      clearingCharges: containersTable.clearingCharges,
      assignedStaffId: containersTable.assignedStaffId,
      isLocked: containersTable.isLocked,
      branchId: containersTable.branchId,
      createdAt: containersTable.createdAt,
    }).from(containersTable).where(conditions.length > 0 ? and(...conditions) : undefined);

    if (containers.length === 0) return res.json({ containers: [], branchScope });
    const branchNameMap = branchScope.id === null ? await loadBranchNameMap() : null;

    const ids = containers.map(c => c.id);

    const [allS, allC, allT, allD, allO, allUsers] = await Promise.all([
      db.select().from(shippingChargesTable),
      db.select().from(customsChargesTable),
      db.select().from(terminalChargesTable),
      db.select().from(deliveryChargesTable),
      db.select().from(operationsChargesTable),
      db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable),
    ]);

    const idx = (arr: any[]) => { const m: Record<number, any> = {}; arr.forEach(r => { m[r.containerId] = r; }); return m; };
    const sMap = idx(allS); const cMap = idx(allC); const tMap = idx(allT); const dMap = idx(allD); const oMap = idx(allO);
    const userMap: Record<number, string> = {};
    allUsers.forEach(u => { userMap[u.id] = u.name; });

    const rows = containers.map(c => {
      const cost = calcTotalCost(sMap[c.id] ?? {}, cMap[c.id] ?? {}, tMap[c.id] ?? {}, dMap[c.id] ?? {}, oMap[c.id] ?? {});
      const revenue = parseFloat(c.clearingCharges as string ?? "0");
      return {
        id: c.id,
        containerNumber: c.containerNumber,
        blNumber: c.blNumber,
        customerName: c.customerName,
        vessel: c.vessel ?? "",
        size: c.size ?? "",
        status: c.status,
        assignedTo: c.assignedStaffId ? (userMap[c.assignedStaffId] ?? "") : "",
        isLocked: c.isLocked,
        clearingCharges: revenue,
        totalCost: cost,
        grossProfit: revenue - cost,
        shippingCost: calcTotalCost(sMap[c.id] ?? {}, {}, {}, {}, {}),
        customsCost:  calcTotalCost({}, cMap[c.id] ?? {}, {}, {}, {}),
        terminalCost: calcTotalCost({}, {}, tMap[c.id] ?? {}, {}, {}),
        deliveryCost: calcTotalCost({}, {}, {}, dMap[c.id] ?? {}, {}),
        operationsCost: calcTotalCost({}, {}, {}, {}, oMap[c.id] ?? {}),
        dutyNotPaid: parseFloat(cMap[c.id]?.dutyNotPaid ?? "0"),
        branchId: c.branchId,
        branchName: branchNameMap ? (branchNameMap.get(c.branchId) ?? null) : branchScope.name,
        createdAt: c.createdAt.toISOString().slice(0, 10),
      };
    });

    return res.json({ containers: rows, branchScope });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/export", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { status, from, to } = req.query as Record<string, string>;
    const branchScope = await resolveBranchScopeInfo(req);

    const conditions: SQL[] = [];
    if (status) conditions.push(eq(containersTable.status, status));
    if (from)   conditions.push(gte(containersTable.createdAt, new Date(from)));
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      conditions.push(lte(containersTable.createdAt, toDate));
    }
    if (branchScope.id !== null) conditions.push(eq(containersTable.branchId, branchScope.id));

    const containers = await db.select().from(containersTable)
      .where(conditions.length > 0 ? and(...conditions) : undefined);

    const [allS, allC, allT, allD, allO, allUsers] = await Promise.all([
      db.select().from(shippingChargesTable),
      db.select().from(customsChargesTable),
      db.select().from(terminalChargesTable),
      db.select().from(deliveryChargesTable),
      db.select().from(operationsChargesTable),
      db.select({ id: usersTable.id, name: usersTable.name }).from(usersTable),
    ]);

    const idx = (arr: any[]) => { const m: Record<number, any> = {}; arr.forEach(r => { m[r.containerId] = r; }); return m; };
    const sMap = idx(allS); const cMap = idx(allC); const tMap = idx(allT); const dMap = idx(allD); const oMap = idx(allO);
    const userMap: Record<number, string> = {};
    allUsers.forEach(u => { userMap[u.id] = u.name; });

    const headers = [
      "Container No.", "BL Number", "Customer", "Vessel", "Size", "Status",
      "Assigned To", "Clearing Charges (₦)", "Total Cost (₦)", "Gross Profit (₦)",
      "Shipping (₦)", "Customs (₦)", "Terminal (₦)", "Delivery (₦)", "Operations (₦)",
      "Unpaid Duty (₦)", "Date Created",
      "Shipping USD ($)", "Shipping FX Rate (₦/$)",
      "Customs USD ($)", "Customs FX Rate (₦/$)",
      "Terminal USD ($)", "Terminal FX Rate (₦/$)",
      "Delivery USD ($)", "Delivery FX Rate (₦/$)",
      "Operations USD ($)", "Operations FX Rate (₦/$)",
    ];

    const csvRows = [headers.join(",")];

    const fxCol = (row: any) => {
      const usd = row?.usdAmount ? parseFloat(row.usdAmount) : null;
      const rate = row?.exchangeRate ? parseFloat(row.exchangeRate) : null;
      return [usd != null ? usd.toFixed(2) : "", rate != null ? rate.toFixed(6) : ""];
    };

    for (const c of containers) {
      const cost = calcTotalCost(sMap[c.id] ?? {}, cMap[c.id] ?? {}, tMap[c.id] ?? {}, dMap[c.id] ?? {}, oMap[c.id] ?? {});
      const revenue = parseFloat(c.clearingCharges ?? "0");
      const esc = (v: any) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const fmt = (n: number) => n.toFixed(2);
      const [sUsd, sRate] = fxCol(sMap[c.id]);
      const [cUsd, cRate] = fxCol(cMap[c.id]);
      const [tUsd, tRate] = fxCol(tMap[c.id]);
      const [dUsd, dRate] = fxCol(dMap[c.id]);
      const [oUsd, oRate] = fxCol(oMap[c.id]);
      csvRows.push([
        esc(c.containerNumber), esc(c.blNumber), esc(c.customerName), esc(c.vessel ?? ""),
        esc(c.size ?? ""), esc(c.status),
        esc(c.assignedStaffId ? (userMap[c.assignedStaffId] ?? "") : ""),
        fmt(revenue), fmt(cost), fmt(revenue - cost),
        fmt(calcTotalCost(sMap[c.id] ?? {}, {}, {}, {}, {})),
        fmt(calcTotalCost({}, cMap[c.id] ?? {}, {}, {}, {})),
        fmt(calcTotalCost({}, {}, tMap[c.id] ?? {}, {}, {})),
        fmt(calcTotalCost({}, {}, {}, dMap[c.id] ?? {}, {})),
        fmt(calcTotalCost({}, {}, {}, {}, oMap[c.id] ?? {})),
        fmt(parseFloat(cMap[c.id]?.dutyNotPaid ?? "0")),
        esc(c.createdAt.toISOString().slice(0, 10)),
        sUsd, sRate, cUsd, cRate, tUsd, tRate, dUsd, dRate, oUsd, oRate,
      ].join(","));
    }

    const filename = `containers_report_${new Date().toISOString().slice(0, 10)}.csv`;
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return res.send(csvRows.join("\n"));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/client-statement", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { clientId, from, to } = req.query as Record<string, string>;
    if (!clientId) return res.status(400).json({ error: "clientId is required" });

    const id = parseInt(clientId, 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid clientId" });

    const branchScope = await resolveBranchScopeInfo(req);

    // Branch-scope the client lookup so non-super-admins cannot read client
    // metadata for clients in other branches.
    const clientConds: SQL[] = [eq(clientsTable.id, id)];
    if (branchScope.id !== null) clientConds.push(eq(clientsTable.branchId, branchScope.id));
    const [client] = await db
      .select({ id: clientsTable.id, name: clientsTable.name, contactName: clientsTable.contactName, contactPhone: clientsTable.contactPhone, contactEmail: clientsTable.contactEmail, address: clientsTable.address })
      .from(clientsTable)
      .where(and(...clientConds));

    if (!client) return res.status(404).json({ error: "Client not found" });
    const conditions: SQL[] = [eq(invoicesTable.clientId, id)];
    if (from) conditions.push(gte(invoicesTable.createdAt, new Date(from)));
    if (to) {
      const toDate = new Date(to + "T23:59:59");
      conditions.push(lte(invoicesTable.createdAt, toDate));
    }
    if (branchScope.id !== null) conditions.push(eq(invoicesTable.branchId, branchScope.id));

    const invoices = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .where(and(...conditions))
      .orderBy(invoicesTable.createdAt);

    const invoiceIds = invoices.map(i => i.id);
    const [payments, allStatementItems] = await Promise.all([
      invoiceIds.length > 0
        ? db.select().from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, invoiceIds)).orderBy(invoicePaymentsTable.paidAt)
        : Promise.resolve([] as Array<{ id: number; invoiceId: number; amount: string; paidAt: Date; paymentMethod: string; reference: string; notes: string; bankId: number | null; createdAt: Date }>),
      invoiceIds.length > 0
        ? db.select({
            id: invoiceItemsTable.id,
            invoiceId: invoiceItemsTable.invoiceId,
            containerId: invoiceItemsTable.containerId,
            containerNumber: containersTable.containerNumber,
            blNumber: containersTable.blNumber,
            description: invoiceItemsTable.description,
            amount: invoiceItemsTable.amount,
            sortOrder: invoiceItemsTable.sortOrder,
          })
          .from(invoiceItemsTable)
          .leftJoin(containersTable, eq(invoiceItemsTable.containerId, containersTable.id))
          .where(inArray(invoiceItemsTable.invoiceId, invoiceIds))
          .orderBy(invoiceItemsTable.sortOrder)
        : Promise.resolve([] as Array<{ id: number; invoiceId: number; containerId: number | null; containerNumber: string | null; blNumber: string | null; description: string; amount: string; sortOrder: number }>),
    ]);

    const paymentsByInvoice = new Map<number, typeof payments>();
    for (const p of payments) {
      if (!paymentsByInvoice.has(p.invoiceId)) paymentsByInvoice.set(p.invoiceId, []);
      paymentsByInvoice.get(p.invoiceId)!.push(p);
    }

    const statementItemsByInvoice = new Map<number, typeof allStatementItems>();
    for (const item of allStatementItems) {
      if (!statementItemsByInvoice.has(item.invoiceId)) statementItemsByInvoice.set(item.invoiceId, []);
      statementItemsByInvoice.get(item.invoiceId)!.push(item);
    }

    let totalInvoiced = 0;
    let totalPaid = 0;

    const formattedInvoices = invoices.map(inv => {
      const invPayments = paymentsByInvoice.get(inv.id) ?? [];
      const paid = invPayments.reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      const total = parseFloat(inv.total ?? "0");
      const financialEffect = getInvoiceFinancialEffect(inv.status, total, paid);
      totalInvoiced += financialEffect.total;
      totalPaid += financialEffect.paid;

      const items = (statementItemsByInvoice.get(inv.id) ?? []).map(it => ({
        id: it.id,
        containerId: it.containerId ?? null,
        containerNumber: it.containerNumber ?? null,
        blNumber: it.blNumber ?? null,
        description: it.description,
        amount: parseFloat(it.amount ?? "0"),
        sortOrder: it.sortOrder,
      }));

      return {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        status: inv.status,
        subtotal: parseFloat(inv.subtotal ?? "0"),
        vatAmount: parseFloat(inv.vatAmount ?? "0"),
        total,
        totalPaid: financialEffect.paid,
        outstanding: financialEffect.outstanding,
        dueDate: inv.dueDate ?? null,
        notes: inv.notes,
        createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : String(inv.createdAt),
        payments: invPayments.map(p => ({
          id: p.id,
          amount: parseFloat(p.amount ?? "0"),
          paidAt: p.paidAt instanceof Date ? p.paidAt.toISOString() : String(p.paidAt),
          paymentMethod: p.paymentMethod,
          reference: p.reference,
          notes: p.notes,
        })),
        items,
      };
    });

    // Include credit balance and unallocated deposits in the statement closing balance
    const [clientRow] = await db.select({ creditBalance: clientsTable.creditBalance }).from(clientsTable).where(eq(clientsTable.id, id));
    const creditBalance = parseFloat(clientRow?.creditBalance ?? "0");

    const allDeposits = await db
      .select({ amount: clientDepositsTable.amount, allocatedAmount: clientDepositsTable.allocatedAmount })
      .from(clientDepositsTable)
      .where(eq(clientDepositsTable.clientId, id));
    const unallocatedDeposits = allDeposits.reduce((s, d) => {
      return s + Math.max(0, parseFloat(d.amount ?? "0") - parseFloat(d.allocatedAmount ?? "0"));
    }, 0);

    // Audit-only invoices remain in the history, but their formatted outstanding
    // is zero so they cannot affect the receivable balance.
    const grossOutstanding = formattedInvoices.reduce((s, inv) => s + inv.outstanding, 0);
    const effectiveClosingBalance = Math.max(0, grossOutstanding - creditBalance - unallocatedDeposits);

    // Split totalPaid into cash collections vs credit-note adjustments for transparent reporting
    const totalCreditNoteAdjustments = formattedInvoices.reduce((s, inv) => {
      if (!isInvoiceFinanciallyActive(inv.status)) return s;
      return s + inv.payments
        .filter(p => p.paymentMethod === "credit_note")
        .reduce((ps, p) => ps + p.amount, 0);
    }, 0);
    const totalCashCollected = totalPaid - totalCreditNoteAdjustments;

    return res.json({
      client,
      period: { from: from ?? null, to: to ?? null },
      branchScope,
      invoices: formattedInvoices,
      totals: {
        totalInvoiced,
        totalPaid,
        totalCashCollected,
        totalCreditNoteAdjustments,
        closingBalance: grossOutstanding,
        creditBalance,
        unallocatedDeposits,
        effectiveClosingBalance,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Retest batch 1: reimbursable "no VAT" invoice lines (e.g. customs duty paid for the
// client) are outside VAT, so they are kept out of taxable turnover.
async function exemptAmountsByInvoice(invoiceIds: number[]): Promise<Map<number, number>> {
  const map = new Map<number, number>();
  if (invoiceIds.length === 0) return map;
  const rows = await db
    .select({ invoiceId: invoiceItemsTable.invoiceId, amount: sql<string>`COALESCE(SUM(${invoiceItemsTable.amount}), 0)` })
    .from(invoiceItemsTable)
    .where(and(inArray(invoiceItemsTable.invoiceId, invoiceIds), eq(invoiceItemsTable.vatExempt, true)))
    .groupBy(invoiceItemsTable.invoiceId);
  for (const row of rows) map.set(row.invoiceId, Number(row.amount ?? 0));
  return map;
}

reportsRouter.get("/reports/vat-summary", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const branchScope = await resolveBranchScopeInfo(req);
    const fromDate = from ? financialDateBoundary(from) : null;
    const toDate = to ? financialDateBoundary(to, true) : null;
    if ((fromDate && isNaN(fromDate.getTime())) || (toDate && isNaN(toDate.getTime())) || (fromDate && toDate && fromDate > toDate)) return res.status(400).json({ error: "Invalid report date range" });

    const conditions: SQL[] = [];
    if (fromDate) conditions.push(gte(invoicesTable.createdAt, fromDate));
    if (toDate) conditions.push(lte(invoicesTable.createdAt, toDate));
    if (branchScope.id !== null) conditions.push(eq(invoicesTable.branchId, branchScope.id));

    const invoices = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        clientName: clientsTable.name,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(invoicesTable.createdAt);

    let totalSubtotal = 0;
    let totalVat = 0;
    let totalInvoiced = 0;
    let totalExempt = 0;

    const issued = invoices.filter((inv) => !["draft", "cancelled"].includes(inv.status));
    const exemptMap = await exemptAmountsByInvoice(issued.map(inv => inv.id));
    const rows = issued.map(inv => {
      const subtotal = parseFloat(inv.subtotal ?? "0");
      const vat = parseFloat(inv.vatAmount ?? "0");
      const total = parseFloat(inv.total ?? "0");
      const exemptAmount = roundMoney(Math.min(subtotal, exemptMap.get(inv.id) ?? 0));
      totalSubtotal += subtotal;
      totalVat += vat;
      totalInvoiced += total;
      totalExempt += exemptAmount;
      return {
        exemptAmount,
        taxableAmount: roundMoney(subtotal - exemptAmount),
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        status: inv.status,
        clientName: inv.clientName ?? "Unknown",
        subtotal,
        vatAmount: vat,
        total,
        createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : String(inv.createdAt),
      };
    });

    const adjustments = await loadInvoiceAdjustments({ branchId: branchScope.id, from: fromDate, to: toDate });
    for (const note of adjustments.creditNotes) {
      totalSubtotal -= note.netAmount;
      totalVat -= note.vatAmount;
      totalInvoiced -= note.amount;
    }
    return res.json({
      period: { from: from ?? null, to: to ?? null },
      branchScope,
      invoices: rows,
      creditNotes: adjustments.creditNotes,
      adjustmentPolicy: adjustments.policy,
      totals: {
        totalSubtotal: roundMoney(totalSubtotal), totalVat: roundMoney(totalVat), totalInvoiced: roundMoney(totalInvoiced),
        // Retest batch 1: taxable turnover excludes reimbursable "no VAT" lines.
        totalExempt: roundMoney(totalExempt),
        totalTaxable: roundMoney(totalSubtotal - totalExempt),
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/vat-liability", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const branchScope = await resolveBranchScopeInfo(req);
    const now = new Date(Date.now() + 3600000);
    const currentYear = now.getUTCFullYear();
    const currentMonth = now.getUTCMonth();
    const currentQuarterNum = Math.floor(currentMonth / 3) + 1;

    const quarterDefs: Array<{ label: string; year: number; quarter: number; from: Date; to: Date }> = [];
    for (let i = 0; i < 5; i++) {
      let q = currentQuarterNum - i;
      let y = currentYear;
      while (q <= 0) { q += 4; y--; }
      const qStartMonth = (q - 1) * 3;
      const from = new Date(Date.UTC(y, qStartMonth, 1) - 3600000);
      const to = new Date(Date.UTC(y, qStartMonth + 3, 1) - 3600000 - 1);
      quarterDefs.push({ label: `Q${q} ${y}`, year: y, quarter: q, from, to });
    }

    const earliestFrom = quarterDefs[quarterDefs.length - 1].from;

    // Fetch non-draft, non-cancelled invoices in the window
    const invoices = await db.select({
      id: invoicesTable.id,
      subtotal: invoicesTable.subtotal,
      vatAmount: invoicesTable.vatAmount,
      total: invoicesTable.total,
      status: invoicesTable.status,
      createdAt: invoicesTable.createdAt,
    })
      .from(invoicesTable)
      .where(
        and(
          gte(invoicesTable.createdAt, earliestFrom),
          ne(invoicesTable.status, "draft"),
          ne(invoicesTable.status, "cancelled"),
          ...(branchScope.id !== null ? [eq(invoicesTable.branchId, branchScope.id)] : []),
        )
      );

    const adjustments = await loadInvoiceAdjustments({ branchId: branchScope.id, from: earliestFrom });
    const creditNoteRows = adjustments.creditNotes;
    const liabilityExempt = await exemptAmountsByInvoice(invoices.map(inv => inv.id));
    const taxableOf = (inv: { id: number; subtotal: string | null }) => {
      const subtotal = parseFloat(inv.subtotal ?? "0");
      return subtotal - Math.min(subtotal, liabilityExempt.get(inv.id) ?? 0);
    };

    // Helper: get quarter index for a date
    const getQuarterIdx = (d: Date): number => {
      for (let i = 0; i < quarterDefs.length; i++) {
        if (d >= quarterDefs[i].from && d <= quarterDefs[i].to) return i;
      }
      return -1;
    };

    // Build per-quarter accumulators
    type QAcc = { grossVat: number; creditVat: number; taxable: number; count: number };
    const qAccs: QAcc[] = quarterDefs.map(() => ({ grossVat: 0, creditVat: 0, taxable: 0, count: 0 }));

    for (const inv of invoices) {
      const d = inv.createdAt instanceof Date ? inv.createdAt : new Date(inv.createdAt!);
      const qi = getQuarterIdx(d);
      if (qi < 0) continue;
      qAccs[qi].grossVat += parseFloat(inv.vatAmount ?? "0");
      qAccs[qi].taxable += taxableOf(inv);
      qAccs[qi].count++;
    }

    for (const cn of creditNoteRows) {
      const qi = getQuarterIdx(cn.createdAt);
      if (qi < 0) continue;
      qAccs[qi].creditVat += cn.vatAmount;
      qAccs[qi].taxable -= cn.netAmount;
    }

    // Build monthly breakdown for the current quarter
    const cqDef = quarterDefs[0];
    const cqStartMonth = (cqDef.quarter - 1) * 3;
    const months = [0, 1, 2].map(offset => {
      const mNum = cqStartMonth + offset;
      const mFrom = new Date(Date.UTC(cqDef.year, mNum, 1) - 3600000);
      const mTo = new Date(Date.UTC(cqDef.year, mNum + 1, 1) - 3600000 - 1);
      const mLabel = mFrom.toLocaleString("en-NG", { month: "short", timeZone: "Africa/Lagos" });
      const mInvs = invoices.filter(inv => {
        const d = inv.createdAt instanceof Date ? inv.createdAt : new Date(inv.createdAt!);
        return d >= mFrom && d <= mTo;
      });
      const mGrossVat = mInvs.reduce((s, inv) => s + parseFloat(inv.vatAmount ?? "0"), 0);
      const mTaxable = mInvs.reduce((s, inv) => s + taxableOf(inv), 0);
      const mNotes = creditNoteRows.filter(cn => cn.createdAt >= mFrom && cn.createdAt <= mTo);
      const mCreditVat = mNotes.reduce((s, cn) => s + cn.vatAmount, 0);
      return {
        label: mLabel,
        month: mNum + 1,
        year: cqDef.year,
        vatCollected: roundMoney(mGrossVat - mCreditVat),
        taxableAmount: roundMoney(mTaxable - mNotes.reduce((s, cn) => s + cn.netAmount, 0)),
        invoiceCount: mInvs.length,
      };
    });

    const quarterData = quarterDefs.map((q, i) => ({
      label: q.label,
      year: q.year,
      quarter: q.quarter,
      from: financialDateKey(q.from),
      to: financialDateKey(q.to),
      vatCollected: roundMoney(qAccs[i].grossVat - qAccs[i].creditVat),
      taxableAmount: roundMoney(qAccs[i].taxable),
      invoiceCount: qAccs[i].count,
      creditNoteVatDeduction: qAccs[i].creditVat,
      ...(i === 0 ? { months } : {}),
    }));

    const currentQuarter = quarterData[0];
    const currentYearQuarters = quarterData.filter(q => q.year === currentYear);
    const currentYearTotal = {
      vatCollected: currentYearQuarters.reduce((s, q) => s + q.vatCollected, 0),
      taxableAmount: currentYearQuarters.reduce((s, q) => s + q.taxableAmount, 0),
      invoiceCount: currentYearQuarters.reduce((s, q) => s + q.invoiceCount, 0),
    };

    return res.json({ currentQuarter, quarters: quarterData, currentYearTotal, branchScope, adjustmentPolicy: adjustments.policy });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/pl", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { from, to, clientId, costBasis } = req.query as Record<string, string>;
    const normalizedCostBasis = normalizeContainerCostBasis(costBasis);
    const branchScope = await resolveBranchScopeInfo(req);

    let fromDate: Date | null = null;
    let toDate: Date | null = null;
    if (from) {
      fromDate = financialDateBoundary(from);
      if (isNaN(fromDate.getTime())) return res.status(400).json({ error: "Invalid 'from' date" });
    }
    if (to) {
      toDate = financialDateBoundary(to, true);
      if (isNaN(toDate.getTime())) return res.status(400).json({ error: "Invalid 'to' date" });
    }
    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({ error: "'from' must be on or before 'to'" });
    }

    let clientIdNum: number | null = null;
    if (clientId && clientId !== "all") {
      if (!/^\d+$/.test(clientId)) return res.status(400).json({ error: "Invalid clientId" });
      clientIdNum = parseInt(clientId, 10);
      if (!Number.isFinite(clientIdNum) || clientIdNum <= 0) return res.status(400).json({ error: "Invalid clientId" });
    }

    // ===== REVENUE: issued invoices in period (excludes drafts; uses ex-VAT net sales) =====
    const invConds: SQL[] = [ne(invoicesTable.status, "draft"), ne(invoicesTable.status, "cancelled")];
    if (fromDate) invConds.push(gte(invoicesTable.createdAt, fromDate));
    if (toDate)   invConds.push(lte(invoicesTable.createdAt, toDate));
    if (clientIdNum !== null) invConds.push(eq(invoicesTable.clientId, clientIdNum));
    if (branchScope.id !== null) invConds.push(eq(invoicesTable.branchId, branchScope.id));

    const invoiceRows = await db
      .select({
        id: invoicesTable.id,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(and(...invConds));

    // Retest batch 9 (RT-53, owner Q6): customs duty paid for the customer and billed back
    // to them is not the company's income or cost. Duty lines are left out of revenue here,
    // and the matching duty is left out of cost of sales below.
    const isDutyLine = and(eq(invoiceItemsTable.vatExempt, true), eq(invoiceItemsTable.description, DUTY_LINE_DESCRIPTION));
    const dutyByInvoice = new Map<number, number>();
    if (invoiceRows.length > 0) {
      const dutyLineRows = await db.select({ invoiceId: invoiceItemsTable.invoiceId, total: sql<string>`sum(${invoiceItemsTable.amount})` })
        .from(invoiceItemsTable)
        .where(and(inArray(invoiceItemsTable.invoiceId, invoiceRows.map(r => r.id)), isDutyLine))
        .groupBy(invoiceItemsTable.invoiceId);
      for (const r of dutyLineRows) dutyByInvoice.set(r.invoiceId, parseFloat(r.total ?? "0"));
    }
    let dutyBilledExcluded = 0;

    let totalRevenue = 0;          // ex-VAT net sales (recognised revenue)
    let totalInvoicedInclVat = 0;  // gross invoiced (for reference)
    let totalVatCollected = 0;
    const revenueByClient: Record<string, { clientId: number; clientName: string; revenue: number; invoiceCount: number }> = {};
    for (const inv of invoiceRows) {
      const duty = dutyByInvoice.get(inv.id) ?? 0;
      dutyBilledExcluded += duty;
      const subtotal = parseFloat(inv.subtotal ?? "0") - duty;
      const vat = parseFloat(inv.vatAmount ?? "0");
      const total = parseFloat(inv.total ?? "0");
      totalRevenue += subtotal;
      totalInvoicedInclVat += total;
      totalVatCollected += vat;
      const key = String(inv.clientId);
      if (!revenueByClient[key]) revenueByClient[key] = {
        clientId: inv.clientId ?? 0, clientName: inv.clientName ?? "Unknown", revenue: 0, invoiceCount: 0,
      };
      revenueByClient[key].revenue += subtotal;
      revenueByClient[key].invoiceCount += 1;
    }

    const adjustments = await loadInvoiceAdjustments({ branchId: branchScope.id, clientId: clientIdNum, from: fromDate, to: toDate });
    for (const note of adjustments.creditNotes) {
      totalRevenue -= note.netAmount;
      totalInvoicedInclVat -= note.amount;
      totalVatCollected -= note.vatAmount;
      const key = String(note.clientId);
      revenueByClient[key] ??= { clientId: note.clientId ?? 0, clientName: note.clientName ?? "Unknown", revenue: 0, invoiceCount: 0 };
      revenueByClient[key].revenue -= note.netAmount;
    }
    totalRevenue = roundMoney(totalRevenue);
    totalInvoicedInclVat = roundMoney(totalInvoicedInclVat);
    totalVatCollected = roundMoney(totalVatCollected);
    for (const client of Object.values(revenueByClient)) client.revenue = roundMoney(client.revenue);
    const totalBadDebts = roundMoney(adjustments.badDebts.reduce((sum, row) => sum + row.amount, 0));
    const totalRecoveries = roundMoney(adjustments.recoveries.reduce((sum, row) => sum + row.amount, 0));

    // ===== COST OF SALES: attributed to each container's first-ever invoice date =====
    // We query ALL non-draft invoice items globally (optionally filtered by client) to find
    // the earliest-ever invoice date per container. COGS is recognised exactly ONCE — in the
    // period that first-ever date falls in. This prevents double-counting when a container
    // appears on multiple invoices across different periods.
    const allInvoiceItemConds: SQL[] = [
      isNotNull(invoiceItemsTable.containerId),
      ne(invoicesTable.status, "draft"),
      ne(invoicesTable.status, "cancelled"),
    ];
    if (clientIdNum !== null) allInvoiceItemConds.push(eq(invoicesTable.clientId, clientIdNum));
    if (branchScope.id !== null) allInvoiceItemConds.push(eq(invoicesTable.branchId, branchScope.id));

    const allNonDraftInvoiceItemRows = await db
      .select({
        containerId: invoiceItemsTable.containerId,
        invoiceCreatedAt: invoicesTable.createdAt,
      })
      .from(invoiceItemsTable)
      .innerJoin(invoicesTable, eq(invoiceItemsTable.invoiceId, invoicesTable.id))
      .where(and(...allInvoiceItemConds));

    // Build: containerId -> earliest-ever non-draft invoice date (all time)
    const containerFirstInvoiceDate = new Map<number, Date>();
    for (const row of allNonDraftInvoiceItemRows) {
      if (row.containerId === null) continue;
      const d = row.invoiceCreatedAt instanceof Date ? row.invoiceCreatedAt : new Date(row.invoiceCreatedAt);
      const existing = containerFirstInvoiceDate.get(row.containerId);
      if (!existing || d < existing) containerFirstInvoiceDate.set(row.containerId, d);
    }

    // Only include containers whose first-ever invoice date falls within the requested period.
    // This ensures each container's COGS is recognised in exactly one period.
    const containerToInvoiceDate = new Map<number, Date>();
    for (const [containerId, firstDate] of containerFirstInvoiceDate) {
      const afterFrom = !fromDate || firstDate >= fromDate;
      const beforeTo  = !toDate   || firstDate <= toDate;
      if (afterFrom && beforeTo) containerToInvoiceDate.set(containerId, firstDate);
    }
    const invoicedIds = [...containerToInvoiceDate.keys()];

    // Duty billed back per container (all non-draft, non-cancelled invoices). The duty cost of
    // a container is left out of cost of sales up to this amount; any duty never billed back
    // stays as a real cost.
    const dutyBilledByContainer = new Map<number, number>();
    {
      const rows = await db.select({ containerId: invoiceItemsTable.containerId, total: sql<string>`sum(${invoiceItemsTable.amount})` })
        .from(invoiceItemsTable)
        .innerJoin(invoicesTable, eq(invoiceItemsTable.invoiceId, invoicesTable.id))
        .where(and(...allInvoiceItemConds, isDutyLine))
        .groupBy(invoiceItemsTable.containerId);
      for (const r of rows) if (r.containerId !== null) dutyBilledByContainer.set(r.containerId, parseFloat(r.total ?? "0"));
    }
    let dutyPassThroughExcluded = 0;
    let dutyNotBilled = 0;
    let dutyBilledNotYetPaid = 0;
    const passThroughDuty = (id: number, dutyCost: number) => {
      const billed = dutyBilledByContainer.get(id) ?? 0;
      const excluded = Math.min(Math.max(dutyCost, 0), billed);
      if (invoicedIdSet.has(id)) {
        dutyPassThroughExcluded += excluded;
        dutyNotBilled += Math.max(dutyCost - excluded, 0);
        dutyBilledNotYetPaid += Math.max(billed - Math.max(dutyCost, 0), 0);
      }
      return excluded;
    };

    // allInvoicedContainerIds: ALL containers ever on a non-draft invoice (for uninvoiced detection)
    const allInvoicedContainerIds = new Set(containerFirstInvoiceDate.keys());

    // Step 3: Uninvoiced containers created in the period (no non-draft invoice ever raised)
    const uninvConds: SQL[] = [];
    if (fromDate) uninvConds.push(gte(containersTable.createdAt, fromDate));
    if (toDate)   uninvConds.push(lte(containersTable.createdAt, toDate));
    if (clientIdNum !== null) uninvConds.push(eq(containersTable.clientId, clientIdNum));
    if (branchScope.id !== null) uninvConds.push(eq(containersTable.branchId, branchScope.id));

    const allPeriodContainers = await db
      .select({ id: containersTable.id, createdAt: containersTable.createdAt })
      .from(containersTable)
      .where(uninvConds.length > 0 ? and(...uninvConds) : undefined);
    const uninvoicedContainers = allPeriodContainers.filter(c => !allInvoicedContainerIds.has(c.id));
    const uninvoicedIds = uninvoicedContainers.map(c => c.id);
    const uninvoicedCreatedAt = new Map(
      uninvoicedContainers.map(c => [c.id, c.createdAt instanceof Date ? c.createdAt : new Date(c.createdAt)])
    );

    // All container IDs we need charges for (invoiced + uninvoiced)
    const allCostIds = [...new Set([...invoicedIds, ...uninvoicedIds])];
    // Revenue and recognised COGS only cover invoiced containers. Uninvoiced
    // cost is reported separately, so it must not dilute recognised profit.
    const containerCount = invoicedIds.length;
    const invoicedIdSet = new Set(invoicedIds);

    // Section cost accumulators — only for INVOICED containers (recognized COGS matching revenue)
    let costShipping = 0, costCustoms = 0, costTerminal = 0, costDelivery = 0, costOperations = 0, costExtras = 0;
    // Uninvoiced COGS is informational — not included in totalCostOfSales / grossProfit
    let uninvoicedCogs = 0;
    const extrasByContainer: Map<number, number> = new Map();
    const totalCostByContainer: Map<number, number> = new Map();

    if (allCostIds.length > 0) {
      if (normalizedCostBasis === "actual_paid") {
        // Actual paid COGS is the union of container disbursements and the
        // immutable customs-duty payment ledger. Duty belongs in Customs.
        const [disbPayments, dutyPayments] = await Promise.all([
          db.select({
            containerId: containerExpensePaymentsTable.containerId,
            section: containerExpensePaymentsTable.section,
            total: sql<string>`sum(${containerExpensePaymentsTable.amount})`,
          })
            .from(containerExpensePaymentsTable)
            .where(inArray(containerExpensePaymentsTable.containerId, allCostIds))
            .groupBy(containerExpensePaymentsTable.containerId, containerExpensePaymentsTable.section),
          db.select({
            containerId: dutyPaymentTransactionsTable.containerId,
            total: sql<string>`sum(${dutyPaymentTransactionsTable.amount})`,
          })
            .from(dutyPaymentTransactionsTable)
            .where(inArray(dutyPaymentTransactionsTable.containerId, allCostIds))
            .groupBy(dutyPaymentTransactionsTable.containerId),
        ]);

        const disbMap = new Map<number, Map<string, number>>();
        for (const r of disbPayments) {
          if (!disbMap.has(r.containerId)) disbMap.set(r.containerId, new Map());
          disbMap.get(r.containerId)!.set(r.section ?? "other", parseFloat(r.total ?? "0"));
        }
        const dutyMap = new Map(dutyPayments.map(row => [row.containerId, parseFloat(row.total ?? "0")]));

        for (const id of allCostIds) {
          const secMap = disbMap.get(id) ?? new Map<string, number>();
          const dutyExcluded = passThroughDuty(id, dutyMap.get(id) ?? 0);
          const s = secMap.get("shipping")   ?? 0;
          const c = (secMap.get("customs") ?? 0) + (dutyMap.get(id) ?? 0) - dutyExcluded;
          const t = secMap.get("terminal")   ?? 0;
          const d = secMap.get("delivery")   ?? 0;
          const o = secMap.get("operations") ?? 0;
          // Sum ALL section entries (including null-section → "other") so no payment is dropped
          const total = [...secMap.values()].reduce((sum, v) => sum + v, 0) + (dutyMap.get(id) ?? 0) - dutyExcluded;
          const unallocated = total - (s + c + t + d + o);
          if (invoicedIdSet.has(id)) {
            costShipping   += s;
            costCustoms    += c;
            costTerminal   += t;
            costDelivery   += d;
            costOperations += o;
            costExtras     += unallocated; // unallocated payments go into extras bucket
          }
          totalCostByContainer.set(id, total);
          if (uninvoicedCreatedAt.has(id)) uninvoicedCogs += total;
        }
        // costExtras captures unallocated (null/other-section) payments when using disbursements
      } else {
        const [allS, allC, allT, allD, allO, allE] = await Promise.all([
          db.select().from(shippingChargesTable).where(inArray(shippingChargesTable.containerId, allCostIds)),
          db.select().from(customsChargesTable).where(inArray(customsChargesTable.containerId, allCostIds)),
          db.select().from(terminalChargesTable).where(inArray(terminalChargesTable.containerId, allCostIds)),
          db.select().from(deliveryChargesTable).where(inArray(deliveryChargesTable.containerId, allCostIds)),
          db.select().from(operationsChargesTable).where(inArray(operationsChargesTable.containerId, allCostIds)),
          db.select({ containerId: containerExtraChargesTable.containerId, amount: containerExtraChargesTable.amount })
            .from(containerExtraChargesTable).where(inArray(containerExtraChargesTable.containerId, allCostIds)),
        ]);
        const sMap2 = new Map<number, any>(allS.map(r => [r.containerId, r]));
        const cMap2 = new Map<number, any>(allC.map(r => [r.containerId, r]));
        const tMap2 = new Map<number, any>(allT.map(r => [r.containerId, r]));
        const dMap2 = new Map<number, any>(allD.map(r => [r.containerId, r]));
        const oMap2 = new Map<number, any>(allO.map(r => [r.containerId, r]));

        for (const r of allS) { if (invoicedIdSet.has(r.containerId)) costShipping   += sumShipping(r as any); }
        for (const r of allC) { if (invoicedIdSet.has(r.containerId)) costCustoms    += sumCustoms(r as any); }
        for (const r of allT) { if (invoicedIdSet.has(r.containerId)) costTerminal   += sumTerminal(r as any); }
        for (const r of allD) { if (invoicedIdSet.has(r.containerId)) costDelivery   += sumDelivery(r as any); }
        for (const r of allO) { if (invoicedIdSet.has(r.containerId)) costOperations += sumOperations(r as any); }
        for (const r of allE) {
          const amt = parseFloat(r.amount as string ?? "0");
          extrasByContainer.set(r.containerId, (extrasByContainer.get(r.containerId) ?? 0) + amt);
          if (invoicedIdSet.has(r.containerId)) costExtras += amt;
        }
        for (const id of allCostIds) {
          const dutyExcluded = passThroughDuty(id, parseFloat(String(cMap2.get(id)?.duty ?? "0")) || 0);
          if (invoicedIdSet.has(id)) costCustoms -= dutyExcluded;
          const base = calcTotalCost(sMap2.get(id) ?? {}, cMap2.get(id) ?? {}, tMap2.get(id) ?? {}, dMap2.get(id) ?? {}, oMap2.get(id) ?? {}) - dutyExcluded;
          const extras = extrasByContainer.get(id) ?? 0;
          totalCostByContainer.set(id, base + extras);
          if (uninvoicedCreatedAt.has(id)) uninvoicedCogs += base + extras;
        }
      }
    }

    // totalCostOfSales = only invoiced containers' costs (aligned with recognized revenue)
    const totalCostOfSales = costShipping + costCustoms + costTerminal + costDelivery + costOperations + costExtras;
    const grossProfit = totalRevenue - totalCostOfSales;
    const grossMarginPct = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;

    // ===== OVERHEAD EXPENSES =====
    // Note: overheads are organisation-wide; when a client filter is set we still show
    // company overheads (a client filter on overheads would be meaningless).
    const ohConds: SQL[] = [];
    if (fromDate) ohConds.push(gte(expensePaymentsTable.paidAt, fromDate));
    if (toDate)   ohConds.push(lte(expensePaymentsTable.paidAt, toDate));
    if (branchScope.id !== null) ohConds.push(eq(expensePaymentsTable.branchId, branchScope.id));

    const overheadRows = await db
      .select({
        id: expensePaymentsTable.id,
        amount: expensePaymentsTable.amount,
        paidAt: expensePaymentsTable.paidAt,
        category: overheadExpensesTable.category,
      })
      .from(expensePaymentsTable)
      .leftJoin(overheadExpensesTable, eq(expensePaymentsTable.expenseId, overheadExpensesTable.id))
      .where(ohConds.length > 0 ? and(...ohConds) : undefined);

    let totalOverheads = 0;
    const overheadByCategory: Record<string, number> = {};
    const legacyBadDebtPayments = overheadRows.filter(row => row.category === "Bad Debt");
    const standalonePayments = await loadStandalonePayments({ branchId: branchScope.id, from: fromDate, to: toDate });
    const paymentClassification = summarizeStandalonePayments(standalonePayments);
    const cashOverheadRows = [...overheadRows.filter(row => row.category !== "Bad Debt"),
      ...standalonePayments.filter(row => row.payment.classification === "operating_expense").map(({ payment }) => ({
        id: payment.id, amount: payment.amount, paidAt: payment.paidAt, category: `Standalone: ${payment.expenseHead}`,
      }))];
    for (const r of cashOverheadRows) {
      const amt = parseFloat(r.amount as string ?? "0");
      totalOverheads += amt;
      const cat = r.category?.trim() || "Unclassified overhead (missing source)";
      overheadByCategory[cat] = (overheadByCategory[cat] ?? 0) + amt;
    }

    // When a client filter is applied, do NOT subtract company-wide overheads from that
    // client's gross profit — Net Profit only makes sense at the company level.
    const netProfit = roundMoney(grossProfit + totalRecoveries - totalBadDebts - (clientIdNum !== null ? 0 : totalOverheads));
    const netMarginPct = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    const avgProfitPerContainer = containerCount > 0 ? grossProfit / containerCount : 0;

    // ===== MONTHLY BREAKDOWN =====
    const monthKey = (d: Date) => financialDateKey(d).slice(0, 7);
    const months: Record<string, {
      month: string; revenue: number; costOfSales: number; grossProfit: number; overheads: number; badDebts: number; recoveries: number; netProfit: number; containerCount: number;
    }> = {};
    const ensureMonth = (k: string) => {
      if (!months[k]) months[k] = { month: k, revenue: 0, costOfSales: 0, grossProfit: 0, overheads: 0, badDebts: 0, recoveries: 0, netProfit: 0, containerCount: 0 };
      return months[k];
    };

    for (const inv of invoiceRows) {
      const d = inv.createdAt instanceof Date ? inv.createdAt : new Date(inv.createdAt);
      ensureMonth(monthKey(d)).revenue += parseFloat(inv.subtotal ?? "0") - (dutyByInvoice.get(inv.id) ?? 0);
    }
    for (const note of adjustments.creditNotes) ensureMonth(monthKey(note.createdAt)).revenue -= note.netAmount;
    for (const loss of adjustments.badDebts) ensureMonth(monthKey(loss.createdAt)).badDebts += loss.amount;
    for (const recovery of adjustments.recoveries) ensureMonth(monthKey(recovery.createdAt)).recoveries += recovery.amount;

    // Monthly COGS: invoiced containers attributed to their invoice month
    // Uninvoiced containers are excluded from the monthly breakdown (captured in costOfSales.uninvoicedCogs)
    for (const [containerId, invoiceDate] of containerToInvoiceDate) {
      const cost = totalCostByContainer.get(containerId) ?? 0;
      const m = ensureMonth(monthKey(invoiceDate));
      m.costOfSales += cost;
      m.containerCount += 1;
    }

    for (const r of cashOverheadRows) {
      const d = r.paidAt instanceof Date ? r.paidAt : new Date(r.paidAt as any);
      ensureMonth(monthKey(d)).overheads += parseFloat(r.amount as string ?? "0");
    }

    for (const m of Object.values(months)) {
      m.revenue = roundMoney(m.revenue);
      m.badDebts = roundMoney(m.badDebts);
      m.grossProfit = m.revenue - m.costOfSales;
      m.netProfit = roundMoney(m.grossProfit + m.recoveries - m.badDebts - (clientIdNum !== null ? 0 : m.overheads));
    }
    const monthly = Object.values(months).sort((a, b) => a.month.localeCompare(b.month));

    // Per-client gross profit (only when no specific client filter is applied)
    const clientsList = await db.select({ id: clientsTable.id, name: clientsTable.name }).from(clientsTable);

    return res.json({
      period: { from: from ?? null, to: to ?? null },
      branchScope,
      filters: { clientId: clientIdNum },
      costBasis: normalizedCostBasis,
      financialBasis: profitLossBasis(normalizedCostBasis),
      paymentClassification: { ...paymentClassification, missingOverheadSourceCount: overheadRows.filter(row => !row.category?.trim()).length },
      adjustments: { policy: adjustments.policy, creditNotes: adjustments.creditNotes, badDebts: adjustments.badDebts,
        totalCreditNoteNet: roundMoney(adjustments.creditNotes.reduce((sum, note) => sum + note.netAmount, 0)),
        totalCreditNoteVat: roundMoney(adjustments.creditNotes.reduce((sum, note) => sum + note.vatAmount, 0)),
        totalBadDebts, totalRecoveries, recoveries: adjustments.recoveries, undatedBadDebts: adjustments.undatedBadDebts,
        legacyBadDebtPayments: legacyBadDebtPayments.map(row => ({ paymentId: row.id, amount: Number(row.amount) })) },
      revenue: {
        totalRevenue,                 // ex-VAT (recognised revenue)
        totalInvoicedInclVat,         // gross invoiced (informational)
        totalVatCollected,            // VAT liability (not revenue)
        invoiceCount: invoiceRows.length,
        dutyBilledExcluded: roundMoney(dutyBilledExcluded), // duty billed back to customers, not income
        byClient: Object.values(revenueByClient).sort((a, b) => b.revenue - a.revenue),
        excludesDrafts: true,
      },
      costOfSales: {
        total: totalCostOfSales,
        shipping: costShipping,
        customs: costCustoms,
        terminal: costTerminal,
        delivery: costDelivery,
        operations: costOperations,
        extras: costExtras,
        uninvoicedCogs,
        dutyPassThroughExcluded: roundMoney(dutyPassThroughExcluded), // duty paid for customers and billed back, not a cost
        dutyNotBilled: roundMoney(dutyNotBilled),                     // duty paid but never billed back: stays in Customs cost
        dutyBilledNotYetPaid: roundMoney(dutyBilledNotYetPaid),       // duty billed to customers but not yet paid to Customs
        invoicedContainerCount: invoicedIds.length,
        uninvoicedContainerCount: uninvoicedIds.length,
      },
      grossProfit,
      grossMarginPct,
      overheads: {
        total: totalOverheads,
        byCategory: overheadByCategory,
        appliedToNet: clientIdNum === null,
      },
      netProfit,
      netMarginPct,
      containerCount,
      avgProfitPerContainer,
      monthly,
      clients: clientsList,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/cashflow", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { from, to, bankId } = req.query as Record<string, string>;
    const branchScope = await resolveBranchScopeInfo(req);

    let fromDate: Date | null = null;
    let toDate: Date | null = null;
    if (from) {
      fromDate = new Date(from);
      if (isNaN(fromDate.getTime())) return res.status(400).json({ error: "Invalid 'from' date" });
    }
    if (to) {
      toDate = new Date(to + "T23:59:59");
      if (isNaN(toDate.getTime())) return res.status(400).json({ error: "Invalid 'to' date" });
    }
    if (fromDate && toDate && fromDate > toDate) {
      return res.status(400).json({ error: "'from' must be on or before 'to'" });
    }

    let bankIdNum: number | null = null;
    if (bankId && bankId !== "all") {
      if (!/^\d+$/.test(bankId)) return res.status(400).json({ error: "Invalid bankId" });
      bankIdNum = parseInt(bankId, 10);
      if (!Number.isFinite(bankIdNum) || bankIdNum <= 0) return res.status(400).json({ error: "Invalid bankId" });
    }

    // INFLOWS — invoice_payments
    const invPayConds: SQL[] = [invoiceCashCondition(invoicePaymentsTable)];
    if (fromDate) invPayConds.push(gte(invoicePaymentsTable.paidAt, fromDate));
    if (toDate)   invPayConds.push(lte(invoicePaymentsTable.paidAt, toDate));
    if (bankIdNum !== null) invPayConds.push(eq(invoicePaymentsTable.bankId, bankIdNum));
    if (branchScope.id !== null) invPayConds.push(eq(invoicePaymentsTable.branchId, branchScope.id));

    const invoicePaymentRows = await db
      .select({
        id: invoicePaymentsTable.id,
        amount: invoicePaymentsTable.amount,
        entryType: invoicePaymentsTable.entryType,
        reversalReason: invoicePaymentsTable.reversalReason,
        paidAt: invoicePaymentsTable.paidAt,
        paymentMethod: invoicePaymentsTable.paymentMethod,
        reference: invoicePaymentsTable.reference,
        notes: invoicePaymentsTable.notes,
        bankId: invoicePaymentsTable.bankId,
        bankName: banksTable.name,
        invoiceNumber: invoicesTable.invoiceNumber,
        clientName: clientsTable.name,
      })
      .from(invoicePaymentsTable)
      .leftJoin(banksTable, eq(invoicePaymentsTable.bankId, banksTable.id))
      .leftJoin(invoicesTable, eq(invoicePaymentsTable.invoiceId, invoicesTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(invPayConds.length > 0 ? and(...invPayConds) : undefined)
      .orderBy(invoicePaymentsTable.paidAt);

    // INFLOWS — client_deposits
    const depConds: SQL[] = [];
    if (fromDate) depConds.push(gte(clientDepositsTable.createdAt, fromDate));
    if (toDate)   depConds.push(lte(clientDepositsTable.createdAt, toDate));
    if (bankIdNum !== null) depConds.push(eq(clientDepositsTable.bankId, bankIdNum));
    if (branchScope.id !== null) depConds.push(eq(clientDepositsTable.branchId, branchScope.id));

    const depositRows = await db
      .select({
        id: clientDepositsTable.id,
        amount: clientDepositsTable.amount,
        createdAt: clientDepositsTable.createdAt,
        paymentMethod: clientDepositsTable.paymentMethod,
        reference: clientDepositsTable.reference,
        notes: clientDepositsTable.notes,
        bankId: clientDepositsTable.bankId,
        bankName: banksTable.name,
        clientName: clientsTable.name,
      })
      .from(clientDepositsTable)
      .leftJoin(banksTable, eq(clientDepositsTable.bankId, banksTable.id))
      .leftJoin(clientsTable, eq(clientDepositsTable.clientId, clientsTable.id))
      .where(depConds.length > 0 ? and(...depConds) : undefined)
      .orderBy(clientDepositsTable.createdAt);

    // OUTFLOWS — overhead expense payments (actual bank cash movements, not expense records)
    const ohConds: SQL[] = [];
    if (fromDate) ohConds.push(gte(expensePaymentsTable.paidAt, fromDate));
    if (toDate)   ohConds.push(lte(expensePaymentsTable.paidAt, toDate));
    if (bankIdNum !== null) ohConds.push(eq(expensePaymentsTable.bankId, bankIdNum));
    if (branchScope.id !== null) ohConds.push(eq(expensePaymentsTable.branchId, branchScope.id));

    const overheadRows = await db
      .select({
        id: expensePaymentsTable.id,
        amount: expensePaymentsTable.amount,
        paidAt: expensePaymentsTable.paidAt,
        category: overheadExpensesTable.category,
        description: overheadExpensesTable.description,
        reference: sql<string | null>`null`,
        bankId: expensePaymentsTable.bankId,
        bankName: banksTable.name,
      })
      .from(expensePaymentsTable)
      .leftJoin(overheadExpensesTable, eq(expensePaymentsTable.expenseId, overheadExpensesTable.id))
      .leftJoin(banksTable, eq(expensePaymentsTable.bankId, banksTable.id))
      .where(ohConds.length > 0 ? and(...ohConds) : undefined)
      .orderBy(expensePaymentsTable.paidAt);

    // OUTFLOWS - standalone payment schedules. Overhead-linked schedules are
    // already represented by expense_payments and are intentionally excluded.
    const schedulePayConds: SQL[] = [];
    if (fromDate) schedulePayConds.push(gte(paymentSchedulePaymentsTable.paidAt, fromDate));
    if (toDate)   schedulePayConds.push(lte(paymentSchedulePaymentsTable.paidAt, toDate));
    if (bankIdNum !== null) schedulePayConds.push(eq(paymentSchedulePaymentsTable.bankId, bankIdNum));
    if (branchScope.id !== null) schedulePayConds.push(eq(paymentSchedulePaymentsTable.branchId, branchScope.id));

    const schedulePaymentRows = await db
      .select({
        id: paymentSchedulePaymentsTable.id,
        amount: paymentSchedulePaymentsTable.amount,
        paidAt: paymentSchedulePaymentsTable.paidAt,
        reference: paymentSchedulePaymentsTable.reference,
        notes: paymentSchedulePaymentsTable.notes,
        bankId: paymentSchedulePaymentsTable.bankId,
        bankName: banksTable.name,
        vendorBeneficiary: paymentSchedulesTable.vendorBeneficiary,
        description: paymentSchedulesTable.description,
      })
      .from(paymentSchedulePaymentsTable)
      .leftJoin(paymentSchedulesTable, eq(paymentSchedulePaymentsTable.scheduleId, paymentSchedulesTable.id))
      .leftJoin(banksTable, eq(paymentSchedulePaymentsTable.bankId, banksTable.id))
      .where(schedulePayConds.length > 0 ? and(...schedulePayConds) : undefined)
      .orderBy(paymentSchedulePaymentsTable.paidAt);

    // INFLOWS — bank fund additions
    const fundAddConds: SQL[] = [];
    if (fromDate) fundAddConds.push(gte(bankFundAdditionsTable.createdAt, fromDate));
    if (toDate)   fundAddConds.push(lte(bankFundAdditionsTable.createdAt, toDate));
    if (bankIdNum !== null) fundAddConds.push(eq(bankFundAdditionsTable.bankId, bankIdNum));
    if (branchScope.id !== null) fundAddConds.push(eq(bankFundAdditionsTable.branchId, branchScope.id));

    const fundAddRows = await db
      .select({
        id: bankFundAdditionsTable.id,
        writeoffAuditId: bankFundAdditionsTable.writeoffAuditId,
        amount: bankFundAdditionsTable.amount,
        createdAt: bankFundAdditionsTable.createdAt,
        narration: bankFundAdditionsTable.narration,
        reference: bankFundAdditionsTable.reference,
        bankId: bankFundAdditionsTable.bankId,
        bankName: banksTable.name,
      })
      .from(bankFundAdditionsTable)
      .leftJoin(banksTable, eq(bankFundAdditionsTable.bankId, banksTable.id))
      .where(fundAddConds.length > 0 ? and(...fundAddConds) : undefined)
      .orderBy(bankFundAdditionsTable.createdAt);

    // OUTFLOWS — container expense disbursements
    const cepConds: SQL[] = [];
    if (fromDate) cepConds.push(gte(containerExpensePaymentsTable.paidAt, fromDate));
    if (toDate)   cepConds.push(lte(containerExpensePaymentsTable.paidAt, toDate));
    if (bankIdNum !== null) cepConds.push(eq(containerExpensePaymentsTable.bankId, bankIdNum));
    if (branchScope.id !== null) cepConds.push(eq(containerExpensePaymentsTable.branchId, branchScope.id));

    const cepRows = await db
      .select({
        id: containerExpensePaymentsTable.id,
        amount: containerExpensePaymentsTable.amount,
        paidAt: containerExpensePaymentsTable.paidAt,
        section: containerExpensePaymentsTable.section,
        narration: containerExpensePaymentsTable.narration,
        reference: containerExpensePaymentsTable.reference,
        bankId: containerExpensePaymentsTable.bankId,
        bankName: banksTable.name,
        containerNumber: containersTable.containerNumber,
      })
      .from(containerExpensePaymentsTable)
      .leftJoin(banksTable, eq(containerExpensePaymentsTable.bankId, banksTable.id))
      .leftJoin(containersTable, eq(containerExpensePaymentsTable.containerId, containersTable.id))
      .where(cepConds.length > 0 ? and(...cepConds) : undefined)
      .orderBy(containerExpensePaymentsTable.paidAt);

    // Actual Customs duty ledger entries. Payments are outflows; linked
    // reversals are inflows to the original payment source.
    const dutyConds: SQL[] = [];
    if (fromDate) dutyConds.push(gte(dutyPaymentTransactionsTable.paidAt, fromDate));
    if (toDate) dutyConds.push(lte(dutyPaymentTransactionsTable.paidAt, toDate));
    if (bankIdNum !== null) dutyConds.push(eq(dutyPaymentTransactionsTable.bankId, bankIdNum));
    if (branchScope.id !== null) dutyConds.push(eq(dutyPaymentTransactionsTable.branchId, branchScope.id));

    const dutyRows = await db
      .select({
        id: dutyPaymentTransactionsTable.id,
        amount: dutyPaymentTransactionsTable.amount,
        entryType: dutyPaymentTransactionsTable.entryType,
        reversalReason: dutyPaymentTransactionsTable.reversalReason,
        paidAt: dutyPaymentTransactionsTable.paidAt,
        paymentMethod: dutyPaymentTransactionsTable.paymentMethod,
        notes: dutyPaymentTransactionsTable.notes,
        reference: dutyPaymentTransactionsTable.reference,
        bankId: dutyPaymentTransactionsTable.bankId,
        bankName: banksTable.name,
        containerNumber: containersTable.containerNumber,
      })
      .from(dutyPaymentTransactionsTable)
      .leftJoin(banksTable, eq(dutyPaymentTransactionsTable.bankId, banksTable.id))
      .leftJoin(containersTable, eq(dutyPaymentTransactionsTable.containerId, containersTable.id))
      .where(dutyConds.length > 0 ? and(...dutyConds) : undefined)
      .orderBy(dutyPaymentTransactionsTable.paidAt);

    // List of banks — queried early so builders can look up names by id
    const allBanks = await db.select({ id: banksTable.id, name: banksTable.name }).from(banksTable);
    const bankNameById = (id: number | null) => allBanks.find(b => b.id === id)?.name ?? null;

    type Txn = {
      id: string;
      date: string;
      type: "invoice_payment" | "client_deposit" | "overhead_expense" | "payment_schedule" | "fund_addition" | "container_expense" | "duty_payment" | "bank_transfer";
      direction: "in" | "out";
      description: string;
      category: string | null;
      bankId: number | null;
      bankName: string | null;
      reference: string | null;
      amount: number;
    };

    const inflows: Txn[] = [];
    const outflows: Txn[] = [];

    for (const r of invoicePaymentRows) {
      const amount = parseFloat(r.amount as string ?? "0");
      const isReversal = r.entryType === "reversal" || amount < 0;
      (isReversal ? outflows : inflows).push({
        id: `ip-${r.id}`,
        date: r.paidAt instanceof Date ? r.paidAt.toISOString() : String(r.paidAt),
        type: "invoice_payment",
        direction: isReversal ? "out" : "in",
        description: isReversal
          ? `Invoice ${r.invoiceNumber ?? ""} payment reversal${r.reversalReason ? ` — ${r.reversalReason}` : ""}`
          : `Invoice ${r.invoiceNumber ?? ""} payment${r.clientName ? ` — ${r.clientName}` : ""}`,
        // Retest batch 8 (RT-52): a reversed customer payment is money sent back, not a "transfer".
        category: isReversal ? "Payment reversal" : r.paymentMethod ?? null,
        bankId: r.bankId,
        bankName: r.bankName,
        reference: r.reference ?? null,
        amount: Math.abs(amount),
      });
    }

    for (const r of depositRows) {
      inflows.push({
        id: `cd-${r.id}`,
        date: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
        type: "client_deposit",
        direction: "in",
        description: `Wallet deposit${r.clientName ? ` — ${r.clientName}` : ""}`,
        category: r.paymentMethod ?? null,
        bankId: r.bankId,
        bankName: r.bankName,
        reference: r.reference ?? null,
        amount: parseFloat(r.amount as string ?? "0"),
      });
    }

    for (const r of overheadRows) {
      outflows.push({
        id: `oh-${r.id}`,
        date: r.paidAt instanceof Date ? r.paidAt.toISOString() : String(r.paidAt),
        type: "overhead_expense",
        direction: "out",
        description: r.description ?? "",
        category: r.category ?? null,
        bankId: r.bankId,
        bankName: r.bankName,
        reference: r.reference ?? null,
        amount: parseFloat(r.amount as string ?? "0"),
      });
    }

    for (const r of fundAddRows) {
      const signedAmount=Number(r.amount);
      (signedAmount<0?outflows:inflows).push({
        id: `fa-${r.id}`,
        date: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
        type: "fund_addition",
        direction: signedAmount<0?'out':'in',
        description: r.narration || "Bank fund addition",
        category: r.writeoffAuditId?'Debt Recovery':'Fund Addition',
        bankId: r.bankId ?? null,
        bankName: r.bankName ?? null,
        reference: r.reference ?? null,
        amount: Math.abs(signedAmount),
      });
    }

    for (const r of cepRows) {
      const sectionLabel = r.section
        ? r.section.charAt(0).toUpperCase() + r.section.slice(1)
        : "Container Expense";
      outflows.push({
        id: `cep-${r.id}`,
        date: r.paidAt instanceof Date ? r.paidAt.toISOString() : String(r.paidAt),
        type: "container_expense",
        direction: "out",
        description: `${sectionLabel} disbursement${r.containerNumber ? ` — ${r.containerNumber}` : ""}${r.narration ? ` (${r.narration})` : ""}`,
        category: sectionLabel,
        bankId: r.bankId ?? null,
        bankName: r.bankName ?? null,
        reference: r.reference ?? null,
        amount: parseFloat(r.amount as string ?? "0"),
      });
    }

    for (const r of schedulePaymentRows) {
      outflows.push({
        id: `schedule-${r.id}`,
        date: r.paidAt instanceof Date ? r.paidAt.toISOString() : String(r.paidAt),
        type: "payment_schedule",
        direction: "out",
        description: `Payment schedule${r.vendorBeneficiary ? ` - ${r.vendorBeneficiary}` : ""}${r.description ? ` (${r.description})` : ""}`,
        category: "Payment Schedule",
        bankId: r.bankId ?? null,
        bankName: r.bankName ?? null,
        reference: r.reference ?? r.notes ?? null,
        amount: parseFloat(r.amount as string ?? "0"),
      });
    }

    for (const r of dutyRows) {
      const amount = parseFloat(r.amount as string ?? "0");
      const isReversal = r.entryType === "reversal" || amount < 0;
      const target = isReversal ? inflows : outflows;
      target.push({
        id: `duty-${r.id}`,
        date: r.paidAt instanceof Date ? r.paidAt.toISOString() : String(r.paidAt),
        type: "duty_payment",
        direction: isReversal ? "in" : "out",
        description: isReversal
          ? `Customs duty reversal${r.containerNumber ? ` - ${r.containerNumber}` : ""}${r.reversalReason ? ` (${r.reversalReason})` : ""}`
          : `Customs duty payment${r.containerNumber ? ` - ${r.containerNumber}` : ""}${r.notes ? ` (${r.notes})` : ""}`,
        category: "Customs Duty",
        bankId: r.bankId ?? null,
        bankName: r.bankName ?? null,
        reference: r.reference ?? null,
        amount: Math.abs(amount),
      });
    }

    // Bank transfers — only for specific-bank view (inter-bank transfers net to zero across all banks)
    if (bankIdNum !== null) {
      const xferTimeConds = (primary: SQL): SQL[] => {
        const c: SQL[] = [primary];
        if (fromDate) c.push(gte(bankTransfersTable.createdAt, fromDate));
        if (toDate)   c.push(lte(bankTransfersTable.createdAt, toDate));
        if (branchScope.id !== null) c.push(eq(bankTransfersTable.branchId, branchScope.id));
        return c;
      };
      const fromBankAlias = alias(banksTable, "from_bank");
      const toBankAlias = alias(banksTable, "to_bank");
      const [xferIn, xferOut] = await Promise.all([
        db.select({
            id: bankTransfersTable.id,
            amount: bankTransfersTable.amount,
            createdAt: bankTransfersTable.createdAt,
            narration: bankTransfersTable.narration,
            reference: bankTransfersTable.reference,
            counterpartName: fromBankAlias.name,
          })
          .from(bankTransfersTable)
          .leftJoin(fromBankAlias, eq(bankTransfersTable.fromBankId, fromBankAlias.id))
          .where(and(...xferTimeConds(eq(bankTransfersTable.toBankId, bankIdNum))))
          .orderBy(bankTransfersTable.createdAt),
        db.select({
            id: bankTransfersTable.id,
            amount: bankTransfersTable.amount,
            createdAt: bankTransfersTable.createdAt,
            narration: bankTransfersTable.narration,
            reference: bankTransfersTable.reference,
            counterpartName: toBankAlias.name,
          })
          .from(bankTransfersTable)
          .leftJoin(toBankAlias, eq(bankTransfersTable.toBankId, toBankAlias.id))
          .where(and(...xferTimeConds(eq(bankTransfersTable.fromBankId, bankIdNum))))
          .orderBy(bankTransfersTable.createdAt),
      ]);
      for (const r of xferIn) {
        inflows.push({
          id: `xfi-${r.id}`,
          date: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
          type: "bank_transfer",
          direction: "in",
          description: `Transfer in${r.counterpartName ? ` from ${r.counterpartName}` : ""}${r.narration ? ` — ${r.narration}` : ""}`,
          category: "Bank Transfer",
          bankId: bankIdNum,
          bankName: bankNameById(bankIdNum),
          reference: r.reference ?? null,
          amount: parseFloat(r.amount as string ?? "0"),
        });
      }
      for (const r of xferOut) {
        outflows.push({
          id: `xfo-${r.id}`,
          date: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
          type: "bank_transfer",
          direction: "out",
          description: `Transfer out${r.counterpartName ? ` to ${r.counterpartName}` : ""}${r.narration ? ` — ${r.narration}` : ""}`,
          category: "Bank Transfer",
          bankId: bankIdNum,
          bankName: bankNameById(bankIdNum),
          reference: r.reference ?? null,
          amount: parseFloat(r.amount as string ?? "0"),
        });
      }
    }

    inflows.sort((a, b) => a.date.localeCompare(b.date));
    outflows.sort((a, b) => a.date.localeCompare(b.date));

    const totalIn = inflows.reduce((s, t) => s + t.amount, 0);
    const totalOut = outflows.reduce((s, t) => s + t.amount, 0);

    // Opening balance — sum of all matched transaction types BEFORE the period start
    let openingBalance = 0;
    if (fromDate) {
      const prevInvPayConds: SQL[] = [lt(invoicePaymentsTable.paidAt, fromDate), invoiceCashCondition(invoicePaymentsTable)];
      if (bankIdNum !== null) prevInvPayConds.push(eq(invoicePaymentsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevInvPayConds.push(eq(invoicePaymentsTable.branchId, branchScope.id));
      const prevDepConds: SQL[] = [lt(clientDepositsTable.createdAt, fromDate)];
      if (bankIdNum !== null) prevDepConds.push(eq(clientDepositsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevDepConds.push(eq(clientDepositsTable.branchId, branchScope.id));
      const prevOhConds: SQL[] = [lt(expensePaymentsTable.paidAt, fromDate)];
      if (bankIdNum !== null) prevOhConds.push(eq(expensePaymentsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevOhConds.push(eq(expensePaymentsTable.branchId, branchScope.id));
      const prevFundAddConds: SQL[] = [lt(bankFundAdditionsTable.createdAt, fromDate)];
      if (bankIdNum !== null) prevFundAddConds.push(eq(bankFundAdditionsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevFundAddConds.push(eq(bankFundAdditionsTable.branchId, branchScope.id));
      const prevCepConds: SQL[] = [lt(containerExpensePaymentsTable.paidAt, fromDate)];
      if (bankIdNum !== null) prevCepConds.push(eq(containerExpensePaymentsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevCepConds.push(eq(containerExpensePaymentsTable.branchId, branchScope.id));
      const prevScheduleConds: SQL[] = [lt(paymentSchedulePaymentsTable.paidAt, fromDate)];
      if (bankIdNum !== null) prevScheduleConds.push(eq(paymentSchedulePaymentsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevScheduleConds.push(eq(paymentSchedulePaymentsTable.branchId, branchScope.id));
      const prevDutyConds: SQL[] = [lt(dutyPaymentTransactionsTable.paidAt, fromDate)];
      if (bankIdNum !== null) prevDutyConds.push(eq(dutyPaymentTransactionsTable.bankId, bankIdNum));
      if (branchScope.id !== null) prevDutyConds.push(eq(dutyPaymentTransactionsTable.branchId, branchScope.id));

      const promises: Promise<Array<{ s: string }>>[] = [
        db.select({ s: sql<string>`coalesce(sum(${invoicePaymentsTable.amount}), 0)` })
          .from(invoicePaymentsTable).where(and(...prevInvPayConds)),
        db.select({ s: sql<string>`coalesce(sum(${clientDepositsTable.amount}), 0)` })
          .from(clientDepositsTable).where(and(...prevDepConds)),
        db.select({ s: sql<string>`coalesce(sum(${expensePaymentsTable.amount}), 0)` })
          .from(expensePaymentsTable).where(and(...prevOhConds)),
        db.select({ s: sql<string>`coalesce(sum(${bankFundAdditionsTable.amount}), 0)` })
          .from(bankFundAdditionsTable).where(and(...prevFundAddConds)),
        db.select({ s: sql<string>`coalesce(sum(${containerExpensePaymentsTable.amount}), 0)` })
          .from(containerExpensePaymentsTable).where(and(...prevCepConds)),
        db.select({ s: sql<string>`coalesce(sum(${paymentSchedulePaymentsTable.amount}), 0)` })
          .from(paymentSchedulePaymentsTable).where(and(...prevScheduleConds)),
        db.select({ s: sql<string>`coalesce(sum(${dutyPaymentTransactionsTable.amount}), 0)` })
          .from(dutyPaymentTransactionsTable).where(and(...prevDutyConds)),
      ];
      const [prevInvPay, prevDep, prevOh, prevFundAdd, prevCep, prevSchedule, prevDuty] = await Promise.all(promises);
      openingBalance += parseFloat(prevInvPay[0]?.s ?? "0");
      openingBalance += parseFloat(prevDep[0]?.s ?? "0");
      openingBalance -= parseFloat(prevOh[0]?.s ?? "0");
      openingBalance += parseFloat(prevFundAdd[0]?.s ?? "0");
      openingBalance -= parseFloat(prevCep[0]?.s ?? "0");
      openingBalance -= parseFloat(prevSchedule[0]?.s ?? "0");
      openingBalance -= parseFloat(prevDuty[0]?.s ?? "0");

      // Bank transfers (specific-bank view only)
      if (bankIdNum !== null) {
        const xferBranchCond = branchScope.id !== null ? [eq(bankTransfersTable.branchId, branchScope.id)] : [];
        const [prevXferIn, prevXferOut] = await Promise.all([
          db.select({ s: sql<string>`coalesce(sum(${bankTransfersTable.amount}), 0)` })
            .from(bankTransfersTable).where(and(eq(bankTransfersTable.toBankId, bankIdNum), lt(bankTransfersTable.createdAt, fromDate), ...xferBranchCond)),
          db.select({ s: sql<string>`coalesce(sum(${bankTransfersTable.amount}), 0)` })
            .from(bankTransfersTable).where(and(eq(bankTransfersTable.fromBankId, bankIdNum), lt(bankTransfersTable.createdAt, fromDate), ...xferBranchCond)),
        ]);
        openingBalance += parseFloat(prevXferIn[0]?.s ?? "0");
        openingBalance -= parseFloat(prevXferOut[0]?.s ?? "0");
      }
    }
    const closingBalance = openingBalance + totalIn - totalOut;

    // Per-bank breakdown
    const bankBreakdown: Record<string, { bankId: number | null; bankName: string; totalIn: number; totalOut: number }> = {};
    const bumpBank = (bankId: number | null, bankName: string | null, amount: number, dir: "in" | "out") => {
      const key = bankId === null ? "unassigned" : String(bankId);
      const label = bankName ?? "Unassigned";
      if (!bankBreakdown[key]) bankBreakdown[key] = { bankId, bankName: label, totalIn: 0, totalOut: 0 };
      if (dir === "in") bankBreakdown[key].totalIn += amount;
      else bankBreakdown[key].totalOut += amount;
    };
    inflows.forEach(t => bumpBank(t.bankId, t.bankName, t.amount, "in"));
    outflows.forEach(t => bumpBank(t.bankId, t.bankName, t.amount, "out"));

    // Per-category outflow breakdown
    const outflowByCategory: Record<string, number> = {};
    for (const t of outflows) {
      const cat = t.category ?? "Other";
      outflowByCategory[cat] = (outflowByCategory[cat] ?? 0) + t.amount;
    }

    // Per-type inflow breakdown
    const inflowByType: Record<string, number> = {
      invoice_payment: 0,
      client_deposit: 0,
      fund_addition: 0,
      bank_transfer: 0,
    };
    for (const t of inflows) inflowByType[t.type] = (inflowByType[t.type] ?? 0) + t.amount;

    return res.json({
      period: { from: from ?? null, to: to ?? null },
      branchScope,
      filters: { bankId: bankIdNum },
      inflows,
      outflows,
      totals: {
        openingBalance,
        totalIn,
        totalOut,
        netCashFlow: totalIn - totalOut,
        closingBalance,
      },
      breakdown: {
        byBank: Object.values(bankBreakdown),
        outflowByCategory,
        inflowByType,
      },
      banks: allBanks,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ─── GET /reports/disbursement-reconciliation ────────────────────────────────

reportsRouter.get("/reports/disbursement-reconciliation", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { from, to, status } = req.query as Record<string, string>;
    const branchScope = await resolveBranchScopeInfo(req);

    let fromDate: Date | null = null;
    let toDate: Date | null = null;
    if (from) {
      fromDate = new Date(from);
      if (isNaN(fromDate.getTime())) return res.status(400).json({ error: "Invalid 'from' date" });
    }
    if (to) {
      toDate = new Date(to + "T23:59:59");
      if (isNaN(toDate.getTime())) return res.status(400).json({ error: "Invalid 'to' date" });
    }

    const emptyResponse = {
      period: { from: from ?? null, to: to ?? null, status: status ?? null },
      financialBasis: {
        budgeted: FINANCIAL_BASIS.budgeted,
        actualPaid: FINANCIAL_BASIS.actual_paid,
        summary: "Budgeted charge amounts are compared with actual dated container disbursements and customs-duty payments.",
      },
      rows: [] as ReturnType<typeof buildRow>[],
      aggregate: {
        sections: {
          shipping:   { budgeted: 0, disbursed: 0, variance: 0 },
          customs:    { budgeted: 0, disbursed: 0, variance: 0 },
          terminal:   { budgeted: 0, disbursed: 0, variance: 0 },
          delivery:   { budgeted: 0, disbursed: 0, variance: 0 },
          operations: { budgeted: 0, disbursed: 0, variance: 0 },
        },
        totals: { budgeted: 0, disbursed: 0, variance: 0 },
      },
    };

    // Fetch containers, filtered by status if provided
    const containerConds: SQL[] = [];
    if (status) containerConds.push(eq(containersTable.status, status));
    if (branchScope.id !== null) containerConds.push(eq(containersTable.branchId, branchScope.id));
    const allContainers = await db
      .select({
        id: containersTable.id,
        containerNumber: containersTable.containerNumber,
        customerName: containersTable.customerName,
        clientId: containersTable.clientId,
        blNumber: containersTable.blNumber,
        status: containersTable.status,
        branchId: containersTable.branchId,
        branchName: branchesTable.name,
      })
      .from(containersTable)
      .leftJoin(branchesTable, eq(containersTable.branchId, branchesTable.id))
      .where(containerConds.length > 0 ? and(...containerConds) : undefined)
      .orderBy(containersTable.id);

    if (allContainers.length === 0) {
      return res.json({ ...emptyResponse, branchScope });
    }

    const allIds = allContainers.map(c => c.id);
    const SECTIONS = ["shipping", "customs", "terminal", "delivery", "operations"] as const;

    // Payment conditions — filter by paidAt date if provided
    const payConds: SQL[] = [inArray(containerExpensePaymentsTable.containerId, allIds)];
    if (fromDate) payConds.push(gte(containerExpensePaymentsTable.paidAt, fromDate));
    if (toDate)   payConds.push(lte(containerExpensePaymentsTable.paidAt, toDate));

    const dutyConds: SQL[] = [inArray(dutyPaymentTransactionsTable.containerId, allIds)];
    if (fromDate) dutyConds.push(gte(dutyPaymentTransactionsTable.paidAt, fromDate));
    if (toDate)   dutyConds.push(lte(dutyPaymentTransactionsTable.paidAt, toDate));

    // Fetch actual cash movements. Customs duty is separate from container
    // disbursements, but it is still a Customs cost for the same container.
    const [disbPayments, dutyPayments] = await Promise.all([
      db.select({
        containerId: containerExpensePaymentsTable.containerId,
        section: containerExpensePaymentsTable.section,
        total: sql<string>`sum(${containerExpensePaymentsTable.amount})`,
      })
        .from(containerExpensePaymentsTable)
        .where(and(...payConds))
        .groupBy(containerExpensePaymentsTable.containerId, containerExpensePaymentsTable.section),
      db.select({
        containerId: dutyPaymentTransactionsTable.containerId,
        total: sql<string>`sum(${dutyPaymentTransactionsTable.amount})`,
      })
        .from(dutyPaymentTransactionsTable)
        .where(and(...dutyConds))
        .groupBy(dutyPaymentTransactionsTable.containerId),
    ]);

    // Feature Batch 4 (owner approved 2026-12-31): money paid out per month (Lagos time, by
    // payment date). Planned cost belongs to the job, not a month, so this view is paid-only.
    const lagosMonth = (col: unknown) => sql<string>`to_char(${col} + interval '1 hour', 'YYYY-MM')`;
    const [disbByMonth, dutyByMonth] = await Promise.all([
      db.select({
        month: lagosMonth(containerExpensePaymentsTable.paidAt),
        section: containerExpensePaymentsTable.section,
        total: sql<string>`sum(${containerExpensePaymentsTable.amount})`,
        containers: sql<string>`count(distinct ${containerExpensePaymentsTable.containerId})`,
      }).from(containerExpensePaymentsTable).where(and(...payConds))
        .groupBy(lagosMonth(containerExpensePaymentsTable.paidAt), containerExpensePaymentsTable.section),
      db.select({
        month: lagosMonth(dutyPaymentTransactionsTable.paidAt),
        total: sql<string>`sum(${dutyPaymentTransactionsTable.amount})`,
      }).from(dutyPaymentTransactionsTable).where(and(...dutyConds))
        .groupBy(lagosMonth(dutyPaymentTransactionsTable.paidAt)),
    ]);
    const monthMap = new Map<string, { month: string; sections: Record<string, number>; total: number }>();
    const monthRow = (m: string | null) => {
      const key = m ?? "unknown";
      if (!monthMap.has(key)) monthMap.set(key, { month: key, sections: { shipping: 0, customs: 0, terminal: 0, delivery: 0, operations: 0, other: 0 }, total: 0 });
      return monthMap.get(key)!;
    };
    for (const r of disbByMonth) {
      const row = monthRow(r.month); const amt = parseFloat(r.total ?? "0");
      const sec = (SECTIONS as readonly string[]).includes(r.section ?? "") ? r.section! : "other";
      row.sections[sec] += amt; row.total += amt;
    }
    for (const r of dutyByMonth) { const row = monthRow(r.month); const amt = parseFloat(r.total ?? "0"); row.sections.customs += amt; row.total += amt; }
    const byMonth = [...monthMap.values()].sort((a, b) => b.month.localeCompare(a.month));

    // Build disbursements map: containerId -> section -> amount (only for payments within the date range)
    const disbMap = new Map<number, Map<string, number>>();
    for (const r of disbPayments) {
      if (!disbMap.has(r.containerId)) disbMap.set(r.containerId, new Map());
      disbMap.get(r.containerId)!.set(r.section ?? "other", parseFloat(r.total ?? "0"));
    }
    const dutyMap = new Map(dutyPayments.map(row => [row.containerId, parseFloat(row.total ?? "0")]));

    // Always include ALL containers matching the status filter.
    // Date filters only affect which disbursements are counted — not which containers appear.
    // This ensures containers with budget but zero disbursements in the period still show up
    // with disbursed=0, correctly surfacing unexpended budget as variance.
    const [allS, allC, allT, allD, allO, allE] = await Promise.all([
      db.select().from(shippingChargesTable).where(inArray(shippingChargesTable.containerId, allIds)),
      db.select().from(customsChargesTable).where(inArray(customsChargesTable.containerId, allIds)),
      db.select().from(terminalChargesTable).where(inArray(terminalChargesTable.containerId, allIds)),
      db.select().from(deliveryChargesTable).where(inArray(deliveryChargesTable.containerId, allIds)),
      db.select().from(operationsChargesTable).where(inArray(operationsChargesTable.containerId, allIds)),
      db.select({ containerId: containerExtraChargesTable.containerId, section: containerExtraChargesTable.section, amount: containerExtraChargesTable.amount })
        .from(containerExtraChargesTable).where(inArray(containerExtraChargesTable.containerId, allIds)),
    ]);

    // Budget = only the real cost fields (shared BUDGET_CHARGE_FIELDS). Summing every
    // numeric column also added branchId and the duty paid/not paid split (fix 29).
    function buildRow(id: number, c: typeof allContainers[number] | undefined) {
      const extras = extraMap.get(id) ?? {};
      const budgeted: Record<string, number> = {
        shipping:   (sMap.get(id) ? sumShipping(sMap.get(id)!) : 0) + (extras.shipping   ?? 0),
        customs:    (cMap.get(id) ? sumCustoms(cMap.get(id)!) : 0) + (extras.customs    ?? 0),
        terminal:   (tMap.get(id) ? sumTerminal(tMap.get(id)!) : 0) + (extras.terminal   ?? 0),
        delivery:   (dMap.get(id) ? sumDelivery(dMap.get(id)!) : 0) + (extras.delivery   ?? 0),
        operations: (oMap.get(id) ? sumOperations(oMap.get(id)!) : 0) + (extras.operations ?? 0),
      };
      const secDisb = disbMap.get(id) ?? new Map<string, number>();
      const disbursed: Record<string, number> = {
        shipping:   secDisb.get("shipping")   ?? 0,
        customs:    (secDisb.get("customs") ?? 0) + (dutyMap.get(id) ?? 0),
        terminal:   secDisb.get("terminal")   ?? 0,
        delivery:   secDisb.get("delivery")   ?? 0,
        operations: secDisb.get("operations") ?? 0,
      };
      const sections: Record<string, { budgeted: number; disbursed: number; variance: number }> = {};
      for (const sec of SECTIONS) {
        sections[sec] = { budgeted: budgeted[sec], disbursed: disbursed[sec], variance: disbursed[sec] - budgeted[sec] };
        aggBudgeted[sec]  += budgeted[sec];
        aggDisbursed[sec] += disbursed[sec];
      }
      const totalBudgeted = SECTIONS.reduce((s, sec) => s + budgeted[sec], 0);
      // Sum ALL entries in secDisb (including null-section → "other") so no payment is dropped
      const totalDisbursed = [...secDisb.values()].reduce((s, v) => s + v, 0) + (dutyMap.get(id) ?? 0);
      return {
        containerId: id,
        containerNumber: c?.containerNumber ?? "",
        customerName: c?.customerName ?? "",
        clientId: c?.clientId ?? null,
        blNumber: c?.blNumber ?? null,
        status: c?.status ?? "",
        branchId: c?.branchId ?? null,
        branchName: c?.branchName ?? null,
        sections,
        totals: { budgeted: totalBudgeted, disbursed: totalDisbursed, variance: totalDisbursed - totalBudgeted },
      };
    }

    const sMap = new Map<number, ShippingCharges>(allS.map(r => [r.containerId, r]));
    const cMap = new Map<number, CustomsCharges>(allC.map(r => [r.containerId, r]));
    const tMap = new Map<number, TerminalCharges>(allT.map(r => [r.containerId, r]));
    const dMap = new Map<number, DeliveryCharges>(allD.map(r => [r.containerId, r]));
    const oMap = new Map<number, OperationsCharges>(allO.map(r => [r.containerId, r]));
    const extraMap = new Map<number, Record<string, number>>();
    for (const r of allE) {
      if (!extraMap.has(r.containerId)) extraMap.set(r.containerId, {});
      const sec = r.section ?? "other";
      extraMap.get(r.containerId)![sec] = (extraMap.get(r.containerId)![sec] ?? 0) + parseFloat(r.amount ?? "0");
    }

    const containerMap = new Map(allContainers.map(c => [c.id, c]));

    // Aggregate totals — mutated by buildRow
    const aggBudgeted: Record<string, number> = { shipping: 0, customs: 0, terminal: 0, delivery: 0, operations: 0 };
    const aggDisbursed: Record<string, number> = { shipping: 0, customs: 0, terminal: 0, delivery: 0, operations: 0 };

    const rows = allIds
      .map((id): ReturnType<typeof buildRow> => buildRow(id, containerMap.get(id)))
      .sort((a, b) => Math.abs(b.totals.variance) - Math.abs(a.totals.variance));

    const aggSections: Record<string, { budgeted: number; disbursed: number; variance: number }> = {};
    for (const sec of SECTIONS) {
      aggSections[sec] = { budgeted: aggBudgeted[sec], disbursed: aggDisbursed[sec], variance: aggDisbursed[sec] - aggBudgeted[sec] };
    }
    // Totals derived from rows to guarantee consistency: sum(rows.totals.X) === aggregate.totals.X
    // aggDisbursed only tracks 5 named sections; rows.totals.disbursed includes all sections (incl. null/"other")
    const aggTotalBudgeted  = rows.reduce((s, r) => s + r.totals.budgeted,  0);
    const aggTotalDisbursed = rows.reduce((s, r) => s + r.totals.disbursed, 0);

    return res.json({
      period: { from: from ?? null, to: to ?? null, status: status ?? null },
      branchScope,
      financialBasis: {
        budgeted: FINANCIAL_BASIS.budgeted,
        actualPaid: FINANCIAL_BASIS.actual_paid,
        summary: "Budgeted charge amounts are compared with actual dated container disbursements and customs-duty payments.",
      },
      rows,
      byClient: groupByClient(rows),
      byMonth,
      aggregate: {
        sections: aggSections,
        totals: { budgeted: aggTotalBudgeted, disbursed: aggTotalDisbursed, variance: aggTotalDisbursed - aggTotalBudgeted },
      },
    });
  } catch (err) {
    console.error("GET /reports/disbursement-reconciliation error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/invoice-aging", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const branchScope = await resolveBranchScopeInfo(req);
    const branchNameMap = branchScope.id === null ? await loadBranchNameMap() : null;
    const now = new Date();

    const invoices = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        clientName: clientsTable.name,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        branchId: invoicesTable.branchId,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(branchScope.id !== null ? eq(invoicesTable.branchId, branchScope.id) : undefined)
      .orderBy(invoicesTable.dueDate);

    // Aging is an accounts-receivable report. Keep draft, cancelled, and
    // written-off invoices in their audit views but out of outstanding debt.
    const eligibleInvoices = invoices.filter((invoice) => isInvoiceFinanciallyActive(invoice.status));
    const invoiceIds = eligibleInvoices.map(i => i.id);
    const payments = invoiceIds.length > 0
      ? await db.select({ invoiceId: invoicePaymentsTable.invoiceId, amount: invoicePaymentsTable.amount }).from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, invoiceIds))
      : [];

    const paidMap = new Map<number, number>();
    for (const p of payments) {
      paidMap.set(p.invoiceId, (paidMap.get(p.invoiceId) ?? 0) + parseFloat(p.amount ?? "0"));
    }

    type AgingRow = { id: number; invoiceNumber: string; clientName: string; total: number; outstanding: number; dueDate: string | null; daysOverdue: number; createdAt: string; branchId: number; branchName: string | null };
    const buckets: Record<"current" | "days1to30" | "days31to60" | "days61to90" | "days90plus", AgingRow[]> = {
      current: [], days1to30: [], days31to60: [], days61to90: [], days90plus: [],
    };
    const bucketTotals: Record<string, number> = { current: 0, days1to30: 0, days31to60: 0, days61to90: 0, days90plus: 0 };

    for (const inv of eligibleInvoices) {
      const total = parseFloat(inv.total ?? "0");
      const paid = paidMap.get(inv.id) ?? 0;
      const outstanding = Math.max(0, total - paid);
      if (outstanding <= 0) continue;

      const dueDate = inv.dueDate ?? null;
      const { daysOverdue, bucket } = invoiceAging(dueDate, now);

      const row: AgingRow = {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        clientName: inv.clientName ?? "Unknown",
        total,
        outstanding,
        dueDate,
        daysOverdue: Math.max(0, daysOverdue),
        createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : String(inv.createdAt),
        branchId: inv.branchId,
        branchName: branchNameMap ? (branchNameMap.get(inv.branchId) ?? null) : branchScope.name,
      };
      buckets[bucket].push(row);
      bucketTotals[bucket] += outstanding;
    }

    const grandTotal = Object.values(bucketTotals).reduce((s, v) => s + v, 0);

    return res.json({
      generatedAt: now.toISOString(),
      branchScope,
      buckets,
      totals: { ...bucketTotals, grandTotal },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

reportsRouter.get("/reports/fx-history", requireAuth, requireBranchMemberOrAbove, async (req: AuthRequest, res) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    const branchScope = await resolveBranchScopeInfo(req);
    const branchNameMap = branchScope.id === null ? await loadBranchNameMap() : null;

    const sections: Array<{ table: typeof shippingChargesTable | typeof customsChargesTable | typeof terminalChargesTable | typeof deliveryChargesTable | typeof operationsChargesTable; name: string }> = [
      { table: shippingChargesTable, name: "shipping" },
      { table: customsChargesTable, name: "customs" },
      { table: terminalChargesTable, name: "terminal" },
      { table: deliveryChargesTable, name: "delivery" },
      { table: operationsChargesTable, name: "operations" },
    ];

    const allEntries: Array<{
      containerId: number;
      containerNumber: string;
      section: string;
      usdAmount: number;
      exchangeRate: number;
      ngnEquivalent: number;
      recordedAt: string;
      branchId: number;
      branchName: string | null;
    }> = [];

    await Promise.all(sections.map(async ({ table, name }) => {
      const fxConds: SQL[] = [isNotNull(table.usdAmount), isNotNull(table.exchangeRate)];
      if (branchScope.id !== null) fxConds.push(eq(containersTable.branchId, branchScope.id));
      const rows = await db
        .select({
          containerId: table.containerId,
          containerNumber: containersTable.containerNumber,
          usdAmount: table.usdAmount,
          exchangeRate: table.exchangeRate,
          updatedAt: table.updatedAt,
          branchId: containersTable.branchId,
        })
        .from(table)
        .innerJoin(containersTable, eq(table.containerId, containersTable.id))
        .where(and(...fxConds));

      for (const row of rows) {
        const usd = parseFloat(row.usdAmount!);
        const rate = parseFloat(row.exchangeRate!);
        if (isNaN(usd) || isNaN(rate) || usd <= 0 || rate <= 0) continue;
        allEntries.push({
          containerId: row.containerId,
          containerNumber: row.containerNumber,
          section: name,
          usdAmount: usd,
          exchangeRate: rate,
          ngnEquivalent: usd * rate,
          recordedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : String(row.updatedAt),
          branchId: row.branchId,
          branchName: branchNameMap ? (branchNameMap.get(row.branchId) ?? null) : branchScope.name,
        });
      }
    }));

    let entries = allEntries;
    if (from) {
      const fromDate = new Date(from);
      entries = entries.filter(e => new Date(e.recordedAt) >= fromDate);
    }
    if (to) {
      const toDate = new Date(to + "T23:59:59");
      entries = entries.filter(e => new Date(e.recordedAt) <= toDate);
    }

    entries.sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));

    const totalUsd = entries.reduce((s, e) => s + e.usdAmount, 0);
    const totalNgn = entries.reduce((s, e) => s + e.ngnEquivalent, 0);

    return res.json({
      entries,
      period: { from: from ?? null, to: to ?? null },
      branchScope,
      totals: { totalUsd, totalNgn },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ─── GET /reports/branch-comparison (super-admin only) ──────────────────────
// Cross-branch aggregate KPIs for the executive overview.
// Feature Batch 5 (owner approved 2027-01-01): monthly owner pack (jobs part). Owner (Super Admin) only.
// The money figures on the pack come from the existing P&L, Cash Flow and Invoice Aging reports.
reportsRouter.get("/reports/monthly-pack", requireAuth, requireSuperAdmin, async (req: AuthRequest, res) => {
  try {
    const month = String(req.query.month ?? "");
    if (!lagosMonth(month)) return res.status(400).json({ error: "Pick a month like 2026-12." });
    const scope = getBranchScope(req);
    const rows = await db.select().from(containersTable).where(scope !== null ? eq(containersTable.branchId, scope) : undefined);
    return res.json(monthlyPackJobs(rows as any, month));
  } catch (err) {
    console.error("[reports/monthly-pack]", err);
    return res.status(500).json({ error: "Could not build the monthly pack." });
  }
});

reportsRouter.get("/reports/branch-comparison", requireAuth, requireSuperAdmin, async (req: AuthRequest, res) => {
  try {
    const { from, to } = req.query as Record<string, string>;
    let fromDate: Date | null = null;
    let toDate: Date | null = null;
    if (from) {
      fromDate = financialDateBoundary(from);
      if (isNaN(fromDate.getTime())) return res.status(400).json({ error: "Invalid 'from' date" });
    }
    if (to) {
      toDate = financialDateBoundary(to, true);
      if (isNaN(toDate.getTime())) return res.status(400).json({ error: "Invalid 'to' date" });
    }

    if (fromDate && toDate && fromDate > toDate) return res.status(400).json({ error: "'from' must be on or before 'to'" });

    // Active branches only — inactive branches are not part of the comparison.
    const branches = await db
      .select({ id: branchesTable.id, name: branchesTable.name, isActive: branchesTable.isActive })
      .from(branchesTable)
      .where(eq(branchesTable.isActive, true));

    // Container counts are operational. Financial amounts below deliberately use
    // immutable invoice/payment records, never a mixture of budget and payment.
    const containerConds: SQL[] = [];
    if (fromDate) containerConds.push(gte(containersTable.createdAt, fromDate));
    if (toDate)   containerConds.push(lte(containersTable.createdAt, toDate));

    const containers = await db.select({
      id: containersTable.id,
      branchId: containersTable.branchId,
      status: containersTable.status,
      createdAt: containersTable.createdAt,
      gateInDate: containersTable.gateInDate,
      deliveredAt: containersTable.deliveredAt,
    }).from(containersTable).where(containerConds.length > 0 ? and(...containerConds) : undefined);

    const issuedInvoiceConds: SQL[] = [ne(invoicesTable.status, "draft"), ne(invoicesTable.status, "cancelled")];
    if (fromDate) issuedInvoiceConds.push(gte(invoicesTable.createdAt, fromDate));
    if (toDate) issuedInvoiceConds.push(lte(invoicesTable.createdAt, toDate));
    const overheadPaymentConds: SQL[] = [];
    if (fromDate) overheadPaymentConds.push(gte(expensePaymentsTable.paidAt, fromDate));
    if (toDate) overheadPaymentConds.push(lte(expensePaymentsTable.paidAt, toDate));

    // Revenue is recognised on issuance. Match P&L by recognising a container's
    // actual cost only once: in the period of its first active invoice.
    const invoiceCostItemRows = await db
      .select({
        containerId: invoiceItemsTable.containerId,
        invoiceCreatedAt: invoicesTable.createdAt,
        containerBranchId: containersTable.branchId,
      })
      .from(invoiceItemsTable)
      .innerJoin(invoicesTable, eq(invoiceItemsTable.invoiceId, invoicesTable.id))
      .innerJoin(containersTable, eq(invoiceItemsTable.containerId, containersTable.id))
      .where(and(
        isNotNull(invoiceItemsTable.containerId),
        ne(invoicesTable.status, "draft"),
        ne(invoicesTable.status, "cancelled"),
      ));

    const firstInvoiceByContainer = new Map<number, Date>();
    const recognizedContainerBranch = new Map<number, number>();
    for (const item of invoiceCostItemRows) {
      if (item.containerId === null) continue;
      const invoiceDate = item.invoiceCreatedAt instanceof Date
        ? item.invoiceCreatedAt
        : new Date(item.invoiceCreatedAt);
      const firstInvoiceDate = firstInvoiceByContainer.get(item.containerId);
      if (!firstInvoiceDate || invoiceDate < firstInvoiceDate) {
        firstInvoiceByContainer.set(item.containerId, invoiceDate);
        recognizedContainerBranch.set(item.containerId, item.containerBranchId);
      }
    }
    const recognizedContainerIds = [...firstInvoiceByContainer.entries()]
      .filter(([, invoiceDate]) => (!fromDate || invoiceDate >= fromDate) && (!toDate || invoiceDate <= toDate))
      .map(([containerId]) => containerId);

    const [issuedInvoices, containerPayments, dutyPayments, overheadPayments] = await Promise.all([
      db.select({ branchId: invoicesTable.branchId, subtotal: invoicesTable.subtotal })
        .from(invoicesTable).where(and(...issuedInvoiceConds)),
      recognizedContainerIds.length > 0
        ? db.select({ containerId: containerExpensePaymentsTable.containerId, amount: containerExpensePaymentsTable.amount })
            .from(containerExpensePaymentsTable)
            .where(inArray(containerExpensePaymentsTable.containerId, recognizedContainerIds))
        : Promise.resolve([]),
      recognizedContainerIds.length > 0
        ? db.select({ containerId: dutyPaymentTransactionsTable.containerId, amount: dutyPaymentTransactionsTable.amount })
            .from(dutyPaymentTransactionsTable)
            .where(inArray(dutyPaymentTransactionsTable.containerId, recognizedContainerIds))
        : Promise.resolve([]),
      db.select({ branchId: expensePaymentsTable.branchId, amount: expensePaymentsTable.amount, category: overheadExpensesTable.category, id: expensePaymentsTable.id })
        .from(expensePaymentsTable).leftJoin(overheadExpensesTable, eq(expensePaymentsTable.expenseId, overheadExpensesTable.id))
        .where(overheadPaymentConds.length ? and(...overheadPaymentConds) : undefined),
    ]);

    const sumByBranch = (rows: Array<{ branchId: number; amount: string | null }>) => {
      const result = new Map<number, number>();
      for (const row of rows) result.set(row.branchId, (result.get(row.branchId) ?? 0) + parseFloat(row.amount ?? "0"));
      return result;
    };
    const revenueByBranch = sumByBranch(issuedInvoices.map(row => ({ branchId: row.branchId, amount: row.subtotal })));
    const costsByBranch = new Map<number, number>();
    const addRecognizedCost = (containerId: number, amount: string | null) => {
      const branchId = recognizedContainerBranch.get(containerId);
      if (branchId === undefined) return;
      costsByBranch.set(branchId, (costsByBranch.get(branchId) ?? 0) + parseFloat(amount ?? "0"));
    };
    for (const payment of containerPayments) addRecognizedCost(payment.containerId, payment.amount);
    for (const payment of dutyPayments) {
      addRecognizedCost(payment.containerId, payment.amount);
    }
    const standalonePayments = await loadStandalonePayments({ from: fromDate, to: toDate });
    const overheadsByBranch = sumByBranch([...overheadPayments.filter(row => row.category !== "Bad Debt"),
      ...standalonePayments.filter(row => row.payment.classification === "operating_expense").map(row => row.payment)]);
    const adjustments = await loadInvoiceAdjustments({ from: fromDate, to: toDate });
    for (const note of adjustments.creditNotes) {
      revenueByBranch.set(note.branchId, (revenueByBranch.get(note.branchId) ?? 0) - note.netAmount);
    }
    const badDebtsByBranch = new Map<number, number>();
    const recoveriesByBranch = new Map<number, number>();
    for (const recovery of adjustments.recoveries) recoveriesByBranch.set(recovery.branchId,(recoveriesByBranch.get(recovery.branchId)??0)+recovery.amount);
    for (const loss of adjustments.badDebts) badDebtsByBranch.set(loss.branchId, (badDebtsByBranch.get(loss.branchId) ?? 0) + loss.amount);

    // Outstanding receivables per branch (sum of unpaid invoice balances).
    // Period-filtered to match container metrics: only invoices issued within range.
    const arInvoiceConds: SQL[] = [ne(invoicesTable.status, "draft"), ne(invoicesTable.status, "cancelled"), ne(invoicesTable.status, "written_off")];
    if (fromDate) arInvoiceConds.push(gte(invoicesTable.createdAt, fromDate));
    if (toDate)   arInvoiceConds.push(lte(invoicesTable.createdAt, toDate));
    const arInvoices = await db.select({
      id: invoicesTable.id,
      branchId: invoicesTable.branchId,
      total: invoicesTable.total,
    }).from(invoicesTable).where(and(...arInvoiceConds));

    const invoiceIds = arInvoices.map(i => i.id);
    const arPayments = invoiceIds.length > 0
      ? await db.select({ invoiceId: invoicePaymentsTable.invoiceId, amount: invoicePaymentsTable.amount })
          .from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, invoiceIds))
      : [];
    const paidByInvoice = new Map<number, number>();
    for (const p of arPayments) {
      paidByInvoice.set(p.invoiceId, (paidByInvoice.get(p.invoiceId) ?? 0) + parseFloat(p.amount as string ?? "0"));
    }
    const outstandingByBranch = new Map<number, number>();
    for (const inv of arInvoices) {
      const paid = paidByInvoice.get(inv.id) ?? 0;
      const out = Math.max(0, parseFloat(inv.total ?? "0") - paid);
      if (out > 0) outstandingByBranch.set(inv.branchId, (outstandingByBranch.get(inv.branchId) ?? 0) + out);
    }

    // Build per-branch rows
    const rows = branches.map(b => {
      const branchContainers = containers.filter(c => c.branchId === b.id);
      const containerCount = branchContainers.length;
      const revenue = roundMoney(revenueByBranch.get(b.id) ?? 0);
      const costs = costsByBranch.get(b.id) ?? 0;
      const grossProfit = revenue - costs;
      const overheads = overheadsByBranch.get(b.id) ?? 0;
      const badDebts = roundMoney(badDebtsByBranch.get(b.id) ?? 0);
      const otherIncome=roundMoney(recoveriesByBranch.get(b.id)??0);
      const netProfit = roundMoney(grossProfit + otherIncome - overheads - badDebts);
      const marginPct = revenue > 0 ? (grossProfit / revenue) * 100 : 0;

      // Turnaround = gate-in → delivered (operational lifecycle), not created → closed.
      // Whole calendar days, never below 0, the same way Analytics counts them (owner approved
      // 2026-12-30): gate-in is saved with a time but delivery as a day only, so subtracting raw
      // times made same-day jobs look about -0.9 days.
      const calendarDay = (d: Date) => Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
      const delivered = branchContainers.filter(c => c.gateInDate !== null && c.deliveredAt !== null);
      const turnaroundDays = delivered.length > 0
        ? delivered.reduce((s, c) => {
            const gateIn = new Date(c.gateInDate as Date);
            const delivAt = new Date(c.deliveredAt as Date);
            return s + Math.max(0, Math.round((calendarDay(delivAt) - calendarDay(gateIn)) / (1000 * 60 * 60 * 24)));
          }, 0) / delivered.length
        : 0;

      return {
        branchId: b.id,
        branchName: b.name,
        isActive: b.isActive,
        containers: containerCount,
        revenue,
        costs,
        grossProfit,
        overheads,
        badDebts,
        otherIncome,
        netProfit,
        marginPct,
        avgTurnaroundDays: Math.round(turnaroundDays * 10) / 10,
        outstandingReceivables: outstandingByBranch.get(b.id) ?? 0,
      };
    });

    const totals = {
      containers: rows.reduce((s, r) => s + r.containers, 0),
      revenue: rows.reduce((s, r) => s + r.revenue, 0),
      costs: rows.reduce((s, r) => s + r.costs, 0),
      grossProfit: rows.reduce((s, r) => s + r.grossProfit, 0),
      overheads: rows.reduce((s, r) => s + r.overheads, 0),
      badDebts: rows.reduce((s, r) => s + r.badDebts, 0),
      otherIncome: rows.reduce((s, r) => s + r.otherIncome, 0),
      netProfit: rows.reduce((s, r) => s + r.netProfit, 0),
      outstandingReceivables: rows.reduce((s, r) => s + r.outstandingReceivables, 0),
    };

    return res.json({
      period: { from: from ?? null, to: to ?? null },
      rows,
      totals,
      financialBasis: {
        revenue: FINANCIAL_BASIS.accrual,
        containerCosts: FINANCIAL_BASIS.actual_paid,
        overheads: FINANCIAL_BASIS.actual_paid,
        summary: "Issued revenue net of dated credit notes, plus separately reported debt recovery income, less actual paid costs recognised by first active invoice, paid overhead and separate audited non-cash bad debts.",
      },
      generatedAt: new Date().toISOString(),
      adjustmentPolicy: adjustments.policy,
      paymentClassification: { ...summarizeStandalonePayments(standalonePayments), missingOverheadSourceCount: overheadPayments.filter(row => !row.category?.trim()).length },
      undatedBadDebts: adjustments.undatedBadDebts,
      legacyBadDebtPayments: overheadPayments.filter(row => row.category === "Bad Debt").map(row => ({ paymentId: row.id, amount: Number(row.amount) })),
    });
  } catch (err) {
    console.error("GET /reports/branch-comparison error:", err);
    return res.status(500).json({ error: "Server error" });
  }
});
