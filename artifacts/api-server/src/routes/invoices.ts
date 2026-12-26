import { Router } from "express";
import { invoiceShipmentBl } from "../lib/invoice-shipment-label.js";
import { invoiceVatTotals, effectiveVatRate, invoiceLineAmount, DUTY_LINE_DESCRIPTION } from "../lib/invoice-vat.js";
import { cleanPaymentReference, findActivePaymentReference, duplicateReferenceMessage } from "../lib/payment-reference.js";
import { db, invoicesTable, invoiceItemsTable, invoicePaymentsTable, containersTable, clientsTable, customsChargesTable, whatsappMessagesTable, banksTable, clientDepositsTable, creditNotesTable, overheadExpensesTable, invoiceAuditLogTable, workflowNotificationsTable, userClientAssignmentsTable } from "@workspace/db";
import { eq, desc, sql, inArray, and, gte, lte, isNull, isNotNull, ne } from "drizzle-orm";
import { requireAuth, requireBranchAdminOrAbove, requireFinanceAccess, AuthRequest, getBranchScope, resolveCreateBranch, userCanAccessBranch } from "../lib/auth.js";
import { toE164Nigerian, sendWhatsAppTemplate, assertBranchWhatsAppSenderSupported } from "../lib/whatsapp.js";
import { getEffectiveInvoiceStatus, isInvoiceCollectable, isInvoiceEditable } from "../lib/invoice-status.js";
import { getReversibleOverpaymentCredit } from "../lib/invoice-payment-reversal.js";
import { hasRetainedInvoiceJournal } from "../lib/invoice-native-cancellation.js";
import { invoiceMustBePostedFirst, POST_INVOICE_FIRST_MESSAGE } from "../lib/invoice-book-guard.js";
import { hasCapability } from "../lib/authorization.js";
import { settlementAmount, settlementRequestKey } from "../lib/invoice-cash.js";
import { creditNoteSplit, financialDateKey, invoiceAging } from "../lib/financial-reporting.js";

const router = Router();

router.use("/invoices", requireFinanceAccess);
router.use("/credit-notes", requireFinanceAccess);

function pad(n: number, len = 3) {
  return String(n).padStart(len, "0");
}

async function generateInvoiceNumber(): Promise<string> {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const prefix = `INV-${yyyy}${mm}-`;

  const rows = await db
    .select({ invoiceNumber: invoicesTable.invoiceNumber })
    .from(invoicesTable)
    .where(sql`${invoicesTable.invoiceNumber} LIKE ${prefix + "%"}`)
    .orderBy(desc(invoicesTable.invoiceNumber))
    .limit(1);

  if (rows.length === 0) return `${prefix}001`;
  const last = rows[0].invoiceNumber;
  const seq = parseInt(last.replace(prefix, ""), 10) || 0;
  return `${prefix}${pad(seq + 1)}`;
}

async function fetchItemsForInvoices(invoiceIds: number[]) {
  if (invoiceIds.length === 0) return new Map<number, any[]>();
  const allItems = await db
    .select({
      id: invoiceItemsTable.id,
      invoiceId: invoiceItemsTable.invoiceId,
      containerId: invoiceItemsTable.containerId,
      description: invoiceItemsTable.description,
      amount: invoiceItemsTable.amount,
      vatExempt: invoiceItemsTable.vatExempt,
      sortOrder: invoiceItemsTable.sortOrder,
      containerNumber: containersTable.containerNumber,
      blNumber: containersTable.blNumber,
    })
    .from(invoiceItemsTable)
    .leftJoin(containersTable, eq(invoiceItemsTable.containerId, containersTable.id))
    .where(inArray(invoiceItemsTable.invoiceId, invoiceIds))
    .orderBy(invoiceItemsTable.sortOrder);

  const map = new Map<number, any[]>();
  for (const item of allItems) {
    if (!map.has(item.invoiceId)) map.set(item.invoiceId, []);
    map.get(item.invoiceId)!.push({
      id: item.id,
      invoiceId: item.invoiceId,
      containerId: item.containerId,
      description: item.description,
      amount: parseFloat(item.amount ?? "0"),
      vatExempt: item.vatExempt === true,
      sortOrder: item.sortOrder,
      containerNumber: item.containerNumber ?? null,
      blNumber: item.blNumber ?? null,
    });
  }
  return map;
}

async function fetchPaymentsWithBank(invoiceId: number) {
  return db
    .select({
      id: invoicePaymentsTable.id,
      invoiceId: invoicePaymentsTable.invoiceId,
      amount: invoicePaymentsTable.amount,
      paidAt: invoicePaymentsTable.paidAt,
      paymentMethod: invoicePaymentsTable.paymentMethod,
      reference: invoicePaymentsTable.reference,
      notes: invoicePaymentsTable.notes,
      bankId: invoicePaymentsTable.bankId,
      sourceDepositId: invoicePaymentsTable.sourceDepositId,
      entryType: invoicePaymentsTable.entryType,
      reversalOfPaymentId: invoicePaymentsTable.reversalOfPaymentId,
      reversalReason: invoicePaymentsTable.reversalReason,
      bankName: banksTable.name,
      createdAt: invoicePaymentsTable.createdAt,
    })
    .from(invoicePaymentsTable)
    .leftJoin(banksTable, eq(invoicePaymentsTable.bankId, banksTable.id))
    .where(eq(invoicePaymentsTable.invoiceId, invoiceId))
    .orderBy(invoicePaymentsTable.paidAt);
}

async function generateCreditNoteNumber(executor: Pick<typeof db, "select"> = db): Promise<string> {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const prefix = `CN-${yyyy}${mm}-`;
  const rows = await executor
    .select({ creditNoteNumber: creditNotesTable.creditNoteNumber })
    .from(creditNotesTable)
    .where(sql`${creditNotesTable.creditNoteNumber} LIKE ${prefix + "%"}`)
    .orderBy(desc(creditNotesTable.creditNoteNumber))
    .limit(1);
  if (rows.length === 0) return `${prefix}001`;
  const last = rows[0].creditNoteNumber;
  const seq = parseInt(last.replace(prefix, ""), 10) || 0;
  return `${prefix}${pad(seq + 1)}`;
}

export async function formatInvoice(inv: any, payments: any[], items?: any[], creditNotes?: any[]) {
  const totalPaid = payments.reduce((s, p) => s + parseFloat(p.amount), 0);
  const reversedPaymentIds = new Set(payments
    .filter(payment => payment.entryType === "reversal" && payment.reversalOfPaymentId != null)
    .map(payment => payment.reversalOfPaymentId));
  const total = parseFloat(inv.total ?? "0");
  const outstanding = ["written_off", "cancelled"].includes(inv.status) ? 0 : Math.max(0, total - totalPaid);
  const status = getEffectiveInvoiceStatus({ status: inv.status, total, totalPaid, dueDate: inv.dueDate });
  let priorCredit = 0;
  const vatLines = (items ?? []).map(it => ({ amount: it.amount, vatExempt: it.vatExempt === true }));
  const lineTotals = invoiceVatTotals(vatLines, 0);
  const hasLines = vatLines.length > 0;

  return {
    id: inv.id,
    invoiceNumber: inv.invoiceNumber,
    status,
    containerId: inv.containerId ?? null,
    containerNumber: inv.containerNumber ?? null,
    blNumber: invoiceShipmentBl(items, inv.blNumber ?? null),
    clientId: inv.clientId ?? null,
    clientName: inv.clientName ?? null,
    clientPhone: inv.clientPhone ?? null,
    subtotal: parseFloat(inv.subtotal ?? "0"),
    vatAmount: parseFloat(inv.vatAmount ?? "0"),
    // Retest batch 1: VAT applies only to taxable lines; the rate is shown on that base.
    taxableSubtotal: hasLines ? lineTotals.taxableSubtotal : parseFloat(inv.subtotal ?? "0"),
    exemptSubtotal: hasLines ? lineTotals.exemptSubtotal : 0,
    vatRate: hasLines ? effectiveVatRate(inv.vatAmount ?? 0, vatLines) : null,
    total,
    totalPaid,
    writtenOffAmount: inv.writtenOffAmount == null ? null : Number(inv.writtenOffAmount),
    outstanding,
    dueDate: inv.dueDate ?? null,
    notes: inv.notes ?? "",
    createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : inv.createdAt,
    updatedAt: inv.updatedAt instanceof Date ? inv.updatedAt.toISOString() : inv.updatedAt,
    items: (items ?? []).map(it => ({
      id: it.id,
      invoiceId: it.invoiceId,
      containerId: it.containerId,
      description: it.description,
      amount: typeof it.amount === "string" ? parseFloat(it.amount) : it.amount,
      vatExempt: it.vatExempt === true,
      sortOrder: it.sortOrder,
      containerNumber: it.containerNumber ?? null,
      blNumber: it.blNumber ?? null,
    })),
    payments: payments.map(p => ({
      id: p.id,
      invoiceId: p.invoiceId,
      amount: parseFloat(p.amount),
      paidAt: p.paidAt instanceof Date ? p.paidAt.toISOString() : p.paidAt,
      paymentMethod: p.paymentMethod,
      reference: p.reference,
      notes: p.notes,
      bankId: p.bankId ?? null,
      sourceDepositId: p.sourceDepositId ?? null,
      entryType: p.entryType,
      reversalOfPaymentId: p.reversalOfPaymentId ?? null,
      reversalReason: p.reversalReason ?? null,
      canReverse: inv.status !== "written_off" && p.entryType === "payment" && p.paymentMethod !== "credit_note" && !reversedPaymentIds.has(p.id),
      bankName: p.bankName ?? null,
      createdAt: p.createdAt instanceof Date ? p.createdAt.toISOString() : p.createdAt,
    })),
    creditNotes: [...(creditNotes ?? [])].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime() || a.id - b.id).map(cn => {
      const split = creditNoteSplit(Number(cn.amount), total, Number(inv.vatAmount ?? 0), priorCredit);
      if (cn.status !== "voided") priorCredit += Number(cn.amount);
      return {
      id: cn.id,
      invoiceId: cn.invoiceId,
      invoiceNumber: inv.invoiceNumber,
      clientName: inv.clientName ?? null,
      createdBy: cn.createdBy ?? null,
      creditNoteNumber: cn.creditNoteNumber,
      reason: cn.reason,
      amount: parseFloat(cn.amount ?? "0"),
      status: cn.status,
      netAmount: cn.status === "voided" ? 0 : split.netAmount,
      vatAmount: cn.status === "voided" ? 0 : split.vatAmount,
      createdAt: cn.createdAt instanceof Date ? cn.createdAt.toISOString() : cn.createdAt,
    }; }),
  };
}

router.get("/invoices", requireAuth, async (req: AuthRequest, res) => {
  try {
    const branchScope = getBranchScope(req);
    const baseQuery = db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        writtenOffAmount: invoicesTable.writtenOffAmount,
        createdAt: invoicesTable.createdAt,
        updatedAt: invoicesTable.updatedAt,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .$dynamic();
    const rows = await (branchScope !== null
      ? baseQuery.where(eq(invoicesTable.branchId, branchScope))
      : baseQuery).orderBy(desc(invoicesTable.createdAt));

    const allPayments = await db.select().from(invoicePaymentsTable);
    const paymentsByInvoice = new Map<number, typeof allPayments>();
    for (const p of allPayments) {
      if (!paymentsByInvoice.has(p.invoiceId)) paymentsByInvoice.set(p.invoiceId, []);
      paymentsByInvoice.get(p.invoiceId)!.push(p);
    }

    const invoiceIds = rows.map(r => r.id);
    const itemsByInvoice = await fetchItemsForInvoices(invoiceIds);

    const allCreditNotes = invoiceIds.length > 0
      ? await db.select().from(creditNotesTable).where(inArray(creditNotesTable.invoiceId, invoiceIds))
      : [];
    const cnByInvoice = new Map<number, typeof allCreditNotes>();
    for (const cn of allCreditNotes) {
      if (!cnByInvoice.has(cn.invoiceId)) cnByInvoice.set(cn.invoiceId, []);
      cnByInvoice.get(cn.invoiceId)!.push(cn);
    }

    const invoices = await Promise.all(
      rows.map(r => formatInvoice(r, paymentsByInvoice.get(r.id) ?? [], itemsByInvoice.get(r.id) ?? [], cnByInvoice.get(r.id) ?? []))
    );

    return res.json(invoices);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

router.post("/invoices", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { containerIds, vatRate, dueDate, notes, includeDuty } = req.body as {
      containerIds: number[];
      vatRate?: number;
      dueDate?: string;
      notes?: string;
      includeDuty?: boolean;
    };
    const ratePercent = vatRate == null || (vatRate as unknown) === "" ? 0 : Number(vatRate);
    if (!Number.isFinite(ratePercent) || ratePercent < 0 || ratePercent > 100) {
      return res.status(400).json({ error: "VAT rate must be between 0 and 100" });
    }

    let parsedDueDate: string | null;
    if (dueDate == null || dueDate === "") {
      parsedDueDate = null;
    } else if (typeof dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) && !Number.isNaN(new Date(`${dueDate}T00:00:00.000Z`).getTime()) && new Date(`${dueDate}T00:00:00.000Z`).toISOString().slice(0, 10) === dueDate) {
      parsedDueDate = dueDate;
    } else {
      return res.status(400).json({ error: "Due date must be a valid calendar date in YYYY-MM-DD format." });
    }

    if (!containerIds || !Array.isArray(containerIds) || containerIds.length === 0) {
      return res.status(400).json({ error: "containerIds array is required and must not be empty" });
    }

    const containers = await db
      .select()
      .from(containersTable)
      .where(inArray(containersTable.id, containerIds));

    if (containers.length !== containerIds.length) {
      return res.status(404).json({ error: "One or more containers not found" });
    }

    const clientIds = [...new Set(containers.map(c => c.clientId))];
    if (clientIds.length > 1) {
      return res.status(400).json({ error: "All containers must belong to the same client" });
    }

    const clientId = containers[0].clientId ?? null;

    // Owner decision Q2 (retest batch 1): the container's own price goes on the invoice;
    // the client's agreed rate is only used when the container has no price.
    let agreedRate: number | null = null;
    if (clientId) {
      const [cl] = await db.select({ agreedClearingRate: clientsTable.agreedClearingRate }).from(clientsTable).where(eq(clientsTable.id, clientId));
      if (cl?.agreedClearingRate != null) {
        agreedRate = parseFloat(cl.agreedClearingRate);
      }
    }

    const itemAmountFor = (c: typeof containers[number]) => invoiceLineAmount(c.clearingCharges, agreedRate);

    // Owner decision Q1 (retest batch 1): customs duty already paid for each container is
    // added as a separate reimbursable line with no VAT. Staff can untick it when creating.
    const dutyByContainer = new Map<number, number>();
    if (includeDuty !== false) {
      const customsRows = await db
        .select({ containerId: customsChargesTable.containerId, dutyPaid: customsChargesTable.dutyPaid })
        .from(customsChargesTable)
        .where(inArray(customsChargesTable.containerId, containerIds));
      for (const row of customsRows) {
        const paid = Math.round(Number(row.dutyPaid ?? 0) * 100) / 100;
        if (paid > 0) dutyByContainer.set(row.containerId, (dutyByContainer.get(row.containerId) ?? 0) + paid);
      }
    }
    const plannedLines: Array<{ containerId: number; description: string; amount: number; vatExempt: boolean }> = [];
    for (const c of containers) {
      plannedLines.push({ containerId: c.id, description: "Clearing Charges", amount: itemAmountFor(c), vatExempt: false });
    }
    for (const c of containers) {
      const duty = dutyByContainer.get(c.id);
      if (duty && duty > 0) plannedLines.push({ containerId: c.id, description: DUTY_LINE_DESCRIPTION, amount: duty, vatExempt: true });
    }
    const { subtotal, vatAmount: vat, total } = invoiceVatTotals(plannedLines, ratePercent);

    const invoiceNumber = await generateInvoiceNumber();

    const singleContainerId = containers.length === 1 ? containers[0].id : null;
    const containerMap = Object.fromEntries(containers.map(c => [c.id, c]));

    const createBranchId = resolveCreateBranch(req, res, req.body.branchId);
    if (createBranchId == null) return;

    // Cross-branch link guard: containers must belong to the active branch.
    const wrongBranch = containers.find(c => c.branchId !== createBranchId);
    if (wrongBranch) {
      return res.status(400).json({ error: "All containers must belong to the active branch." });
    }

    const { inv, items } = await db.transaction(async (tx) => {
      const [inv] = await tx.insert(invoicesTable).values({
        containerId: singleContainerId,
        clientId,
        invoiceNumber,
        status: "draft",
        subtotal: String(subtotal),
        vatAmount: String(vat),
        total: String(total),
        vatRate: String(ratePercent),
        dueDate: parsedDueDate,
        notes: notes ?? "",
        branchId: createBranchId,
      }).returning();

      const itemRows = plannedLines.map((line, idx) => ({
        invoiceId: inv.id,
        containerId: line.containerId,
        description: line.description,
        amount: String(line.amount),
        vatExempt: line.vatExempt,
        sortOrder: idx,
        branchId: inv.branchId,
      }));
      const insertedItems = await tx.insert(invoiceItemsTable).values(itemRows).returning();

      const items = insertedItems.map(item => ({
        id: item.id,
        invoiceId: item.invoiceId,
        containerId: item.containerId,
        description: item.description,
        amount: parseFloat(String(item.amount)),
        vatExempt: item.vatExempt === true,
        sortOrder: item.sortOrder,
        containerNumber: containerMap[item.containerId!]?.containerNumber ?? null,
        blNumber: containerMap[item.containerId!]?.blNumber ?? null,
      }));

      return { inv, items };
    });

    let clientName: string | null = null;
    let clientPhone: string | null = null;
    if (clientId) {
      const [cl] = await db.select({ name: clientsTable.name, phone: clientsTable.contactPhone }).from(clientsTable).where(eq(clientsTable.id, clientId));
      clientName = cl?.name ?? null;
      clientPhone = cl?.phone ?? null;
    }

    const formatted = await formatInvoice({
      ...inv,
      containerNumber: containers.length === 1 ? containers[0].containerNumber : null,
      blNumber: containers.length === 1 ? containers[0].blNumber : null,
      clientName,
      clientPhone,
    }, [], items);

    try {
      const invoiceMsg = `Invoice ${invoiceNumber} created — ₦${Math.round(total).toLocaleString("en-NG")}${clientName ? ` for ${clientName}` : ""}`;
      const invoiceCtrNum = containers.length === 1 ? containers[0].containerNumber : null;
      const invoiceActionUrl = `/invoices/${inv.id}`;
      const assignedUsers = clientId
        ? await db.select({ userId: userClientAssignmentsTable.userId }).from(userClientAssignmentsTable).where(eq(userClientAssignmentsTable.clientId, clientId))
        : [];
      if (assignedUsers.length > 0) {
        await db.insert(workflowNotificationsTable).values(
          assignedUsers.map(a => ({
            type: "invoice_created", branchId: createBranchId,
            message: invoiceMsg, containerId: singleContainerId,
            containerNumber: invoiceCtrNum, targetUserId: a.userId,
            actionUrl: invoiceActionUrl,
          }))
        );
      } else {
        await db.insert(workflowNotificationsTable).values({
          type: "invoice_created", branchId: createBranchId,
          message: invoiceMsg, containerId: singleContainerId,
          containerNumber: invoiceCtrNum,
          actionUrl: invoiceActionUrl,
        });
      }
    } catch {}
    return res.status(201).json(formatted);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to create invoice" });
  }
});

router.get("/invoices/accounts-receivable", requireAuth, async (req: AuthRequest, res) => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const { from, to } = req.query as { from?: string; to?: string };
    const fromDate = from ? new Date(from) : null;
    const toDate = to ? new Date(to + "T23:59:59") : null;

    const branchScope = getBranchScope(req);
    // AR contains only issued invoices that can still be collected. Drafts and
    // cancelled invoices are not receivables; written-off invoices are shown separately.
    const conditions: any[] = [
      ne(invoicesTable.status, "draft"),
      ne(invoicesTable.status, "cancelled"),
      ne(invoicesTable.status, "written_off"),
    ];
    if (branchScope !== null) conditions.push(eq(invoicesTable.branchId, branchScope));
    if (fromDate) conditions.push(gte(invoicesTable.createdAt, fromDate));
    if (toDate) conditions.push(lte(invoicesTable.createdAt, toDate));

    const rows = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(and(...conditions))
      .orderBy(desc(invoicesTable.createdAt));

    const invoiceIds = rows.map(r => r.id);
    const allPayments = invoiceIds.length > 0
      ? await db.select({
          id: invoicePaymentsTable.id,
          invoiceId: invoicePaymentsTable.invoiceId,
          amount: invoicePaymentsTable.amount,
          paidAt: invoicePaymentsTable.paidAt,
        }).from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, invoiceIds))
      : [];

    // Branch-scoped this-month collections (Task #74).
    const monthPaymentConds: any[] = [gte(invoicePaymentsTable.paidAt, monthStart)];
    if (branchScope !== null) monthPaymentConds.push(eq(invoicePaymentsTable.branchId, branchScope));
    const allPaymentsForMonth = await db.select({
      amount: invoicePaymentsTable.amount,
      paidAt: invoicePaymentsTable.paidAt,
    }).from(invoicePaymentsTable)
      .where(monthPaymentConds.length === 1 ? monthPaymentConds[0] : and(...monthPaymentConds));
    const collectedThisMonth = allPaymentsForMonth.reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);

    const paymentsByInvoice = new Map<number, typeof allPayments>();
    for (const p of allPayments) {
      if (!paymentsByInvoice.has(p.invoiceId)) paymentsByInvoice.set(p.invoiceId, []);
      paymentsByInvoice.get(p.invoiceId)!.push(p);
    }

    type AgingBuckets = { current: number; days1to30: number; days31to60: number; days61to90: number; days90plus: number };
    type UnpaidInvoice = { id: number; invoiceNumber: string; status: string; total: number; totalPaid: number; outstanding: number; dueDate: string | null; createdAt: string };
    type ClientRow = {
      clientId: number | null;
      clientName: string;
      invoiceCount: number;
      totalInvoiced: number;
      totalCollected: number;
      outstanding: number;
      aging: AgingBuckets;
      unpaidInvoices: UnpaidInvoice[];
    };

    const clientMap = new Map<string, ClientRow>();
    const summaryAging: AgingBuckets = { current: 0, days1to30: 0, days31to60: 0, days61to90: 0, days90plus: 0 };
    let summaryInvoiced = 0;
    let summaryCollected = 0;
    let openInvoiceCount = 0;

    function agingKey(dueDate: string | null, outstanding: number): keyof AgingBuckets | null {
      if (outstanding <= 0) return null;
      return invoiceAging(dueDate, now).bucket;
    }

    for (const inv of rows) {
      const payments = paymentsByInvoice.get(inv.id) ?? [];
      const totalPaid = payments.reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      const total = parseFloat(inv.total ?? "0");
      const outstanding = Math.max(0, total - totalPaid);

      const key = String(inv.clientId ?? "unknown");
      const label = inv.clientName ?? "Unknown Client";
      if (!clientMap.has(key)) {
        clientMap.set(key, {
          clientId: inv.clientId ?? null,
          clientName: label,
          invoiceCount: 0,
          totalInvoiced: 0,
          totalCollected: 0,
          outstanding: 0,
          aging: { current: 0, days1to30: 0, days31to60: 0, days61to90: 0, days90plus: 0 },
          unpaidInvoices: [],
        });
      }
      const row = clientMap.get(key)!;
      row.invoiceCount += 1;
      row.totalInvoiced += total;
      row.totalCollected += totalPaid;
      row.outstanding += outstanding;
      summaryInvoiced += total;
      summaryCollected += totalPaid;

      const dueDateStr = inv.dueDate ?? null;
      const bucket = agingKey(dueDateStr, outstanding);
      if (bucket) {
        row.aging[bucket] += outstanding;
        summaryAging[bucket] += outstanding;
      }

      if (outstanding > 0) {
        openInvoiceCount += 1;
        row.unpaidInvoices.push({
          id: inv.id,
          invoiceNumber: inv.invoiceNumber,
          status: inv.status,
          total,
          totalPaid,
          outstanding,
          dueDate: dueDateStr,
          createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : String(inv.createdAt),
        });
      }
    }

    // Fetch unallocated deposits per client (branch-scoped — Task #74)
    const depositsBase = db.select({
      clientId: clientDepositsTable.clientId,
      amount: clientDepositsTable.amount,
      allocatedAmount: clientDepositsTable.allocatedAmount,
    }).from(clientDepositsTable).$dynamic();
    const allDeposits = await (branchScope !== null
      ? depositsBase.where(eq(clientDepositsTable.branchId, branchScope))
      : depositsBase);

    const unallocatedByClient = new Map<number, number>();
    for (const d of allDeposits) {
      if (!d.clientId) continue;
      const remaining = Math.max(0, parseFloat(d.amount ?? "0") - parseFloat(d.allocatedAmount ?? "0"));
      if (remaining > 0) {
        unallocatedByClient.set(d.clientId, (unallocatedByClient.get(d.clientId) ?? 0) + remaining);
      }
    }

    // Fetch credit balances per client (branch-scoped — Task #74)
    const clientsBase = db.select({ id: clientsTable.id, creditBalance: clientsTable.creditBalance })
      .from(clientsTable).$dynamic();
    const allClientRows = await (branchScope !== null
      ? clientsBase.where(eq(clientsTable.branchId, branchScope))
      : clientsBase);
    const creditBalanceMap = new Map<number, number>();
    for (const c of allClientRows) {
      creditBalanceMap.set(c.id, parseFloat(c.creditBalance ?? "0"));
    }

    const clients = [...clientMap.values()].map(c => {
      const unallocatedDeposits = c.clientId != null ? (unallocatedByClient.get(c.clientId) ?? 0) : 0;
      const creditBalance = c.clientId != null ? (creditBalanceMap.get(c.clientId) ?? 0) : 0;
      const effectiveOutstanding = Math.max(0, c.outstanding - unallocatedDeposits - creditBalance);
      return { ...c, unallocatedDeposits, creditBalance, effectiveOutstanding };
    }).sort((a, b) => b.outstanding - a.outstanding);
    const totalOutstanding = clients.reduce((s, c) => s + c.outstanding, 0);
    const totalOverdue = summaryAging.days31to60 + summaryAging.days61to90 + summaryAging.days90plus;
    const totalUnallocatedDeposits = clients.reduce((s, c) => s + c.unallocatedDeposits, 0);
    const totalCreditBalance = clients.reduce((s, c) => s + c.creditBalance, 0);

    // Fetch written-off total for informational display (branch-scoped — Task #74)
    const writtenOffConds: any[] = [eq(invoicesTable.status, "written_off")];
    if (branchScope !== null) writtenOffConds.push(eq(invoicesTable.branchId, branchScope));
    const writtenOffRows = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        total: invoicesTable.total,
        writtenOffAmount: invoicesTable.writtenOffAmount,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(writtenOffConds.length === 1 ? writtenOffConds[0] : and(...writtenOffConds))
      .orderBy(desc(invoicesTable.createdAt));
    // Use the stored writtenOffAmount (outstanding at write-off time); fall back to total for legacy rows
    const totalWrittenOff = writtenOffRows.reduce((s, r) =>
      s + parseFloat(r.writtenOffAmount ?? r.total ?? "0"), 0);

    return res.json({
      summary: {
        totalInvoiced: summaryInvoiced,
        totalCollected: summaryCollected,
        totalOutstanding,
        collectedThisMonth,
        openInvoiceCount,
        totalOverdue,
        totalUnallocatedDeposits,
        totalCreditBalance,
        totalWrittenOff,
        writtenOffCount: writtenOffRows.length,
      },
      aging: summaryAging,
      clients,
      writtenOffInvoices: writtenOffRows.map(r => ({
        id: r.id,
        invoiceNumber: r.invoiceNumber,
        clientId: r.clientId ?? null,
        clientName: r.clientName ?? null,
        total: parseFloat(r.total ?? "0"),
        writtenOffAmount: parseFloat(r.writtenOffAmount ?? r.total ?? "0"),
        createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : String(r.createdAt),
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch accounts receivable" });
  }
});

router.get("/invoices/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [row] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        writtenOffAmount: invoicesTable.writtenOffAmount,
        createdAt: invoicesTable.createdAt,
        updatedAt: invoicesTable.updatedAt,
        branchId: invoicesTable.branchId,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, id));

    if (!row) return res.status(404).json({ error: "Invoice not found" });
    const branchScope = getBranchScope(req);
    if (branchScope !== null && row.branchId !== branchScope) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    const payments = await fetchPaymentsWithBank(id);
    const itemsMap = await fetchItemsForInvoices([id]);
    const items = itemsMap.get(id) ?? [];
    const creditNoteRows = await db.select().from(creditNotesTable).where(eq(creditNotesTable.invoiceId, id)).orderBy(creditNotesTable.createdAt);

    return res.json(await formatInvoice(row, payments, items, creditNoteRows));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch invoice" });
  }
});

router.patch("/invoices/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({
      branchId: invoicesTable.branchId,
      status: invoicesTable.status,
      total: invoicesTable.total,
    }).from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const { status, dueDate, notes, subtotal, vatAmount, total, vatRate } = req.body as {
      vatRate?: number;
      status?: string;
      dueDate?: string | null;
      notes?: string;
      subtotal?: number;
      vatAmount?: number;
      total?: number;
    };

    if (status !== undefined) {
      if (status !== "sent") {
        return res.status(400).json({ error: "Invoice payment and due-date status is calculated automatically. Use the controlled cancellation or write-off actions when needed." });
      }
      if (!isInvoiceEditable(_inv.status)) {
        return res.status(400).json({ error: "Only a draft invoice can be issued" });
      }
      if (parseFloat(_inv.total ?? "0") <= 0) {
        return res.status(400).json({ error: "A zero-value invoice cannot be issued. Add a positive charge or delete the draft." });
      }
    }

    if ((subtotal !== undefined || vatAmount !== undefined || total !== undefined || vatRate !== undefined) && !isInvoiceEditable(_inv.status)) {
      return res.status(400).json({ error: "Invoice amounts can only be edited while the invoice is a draft" });
    }

    if (dueDate !== undefined && !isInvoiceEditable(_inv.status)) {
      return res.status(400).json({ error: "Due date can only be changed while the invoice is a draft." });
    }

    let parsedDueDate: string | null | undefined;
    if (dueDate !== undefined) {
      if (dueDate == null || dueDate === "") {
        parsedDueDate = null;
      } else if (typeof dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dueDate) && !Number.isNaN(new Date(`${dueDate}T00:00:00.000Z`).getTime()) && new Date(`${dueDate}T00:00:00.000Z`).toISOString().slice(0, 10) === dueDate) {
        parsedDueDate = dueDate;
      } else {
        return res.status(400).json({ error: "Due date must be a valid calendar date in YYYY-MM-DD format." });
      }
    }

    const updates: Record<string, any> = { updatedAt: new Date() };
    if (status !== undefined) updates.status = "sent";
    if (parsedDueDate !== undefined) updates.dueDate = parsedDueDate;
    if (notes !== undefined) updates.notes = notes;
    if (subtotal !== undefined) updates.subtotal = String(subtotal);
    if (vatAmount !== undefined) updates.vatAmount = String(vatAmount);
    if (total !== undefined) updates.total = String(total);
    let newRate: number | undefined;
    if (vatRate !== undefined) {
      newRate = Number(vatRate);
      if (!Number.isFinite(newRate) || newRate < 0 || newRate > 100) return res.status(400).json({ error: "VAT rate must be between 0 and 100" });
      updates.vatRate = String(newRate);
    }

    const updated = await db.transaction(async (tx) => {
      const [row] = await tx.update(invoicesTable).set(updates).where(eq(invoicesTable.id, id)).returning();
      // Retest batch 1: a changed VAT rate is re-applied to the taxable lines only.
      if (row && newRate !== undefined) await recalcInvoiceTotals(tx, id);
      return row;
    });
    if (!updated) return res.status(404).json({ error: "Invoice not found" });

    const [row] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        createdAt: invoicesTable.createdAt,
        updatedAt: invoicesTable.updatedAt,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, id));

    const payments = await fetchPaymentsWithBank(id);

    const itemsMap = await fetchItemsForInvoices([id]);
    const items = itemsMap.get(id) ?? [];

    return res.json(await formatInvoice(row, payments, items));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update invoice" });
  }
});

router.delete("/invoices/:id", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId, status: invoicesTable.status }).from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceEditable(_inv.status)) return res.status(400).json({ error: "Only draft invoices can be deleted. Cancel an issued invoice to preserve its audit trail." });
    await db.delete(invoicesTable).where(eq(invoicesTable.id, id));
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete invoice" });
  }
});

router.post("/invoices/:id/cancel", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });

    const result = await db.transaction(async (tx) => {
      const [invoice] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId)).for("update");
      if (!invoice || !userCanAccessBranch(req, invoice.branchId)) return { code: 404, error: "Invoice not found" };
      if (invoice.status === "cancelled") return { code: 400, error: "Invoice is already cancelled" };
      if (!isInvoiceCollectable(invoice.status)) return { code: 400, error: "This invoice cannot be cancelled" };
      if (await hasRetainedInvoiceJournal(tx, invoiceId)) {
        return { code: 409, error: "This invoice has a retained native accounting draft or posting. Use a reviewed credit note/correction; cancel an unposted native draft before cancelling its invoice." };
      }
      const payments = await tx.select({ amount: invoicePaymentsTable.amount }).from(invoicePaymentsTable)
        .where(eq(invoicePaymentsTable.invoiceId, invoiceId));
      const totalPaid = payments.reduce((sum, payment) => sum + parseFloat(payment.amount ?? "0"), 0);
      if (totalPaid > 0) return { code: 400, error: "An invoice with recorded payments cannot be cancelled. Use a credit note or the normal correction workflow." };
      await tx.update(invoicesTable)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(eq(invoicesTable.id, invoiceId));
      await tx.insert(invoiceAuditLogTable).values({
        invoiceId,
        action: "cancelled",
        details: `Invoice ${invoice.invoiceNumber} cancelled before any payment was recorded`,
        performedBy: req.user?.id ?? null,
        branchId: invoice.branchId,
      });
      return { code: 200 };
    });
    if (result.error) return res.status(result.code).json({ error: result.error });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to cancel invoice" });
  }
});

type InvoiceTotalsDb = Pick<typeof db, "select" | "update">;

async function recalcInvoiceTotals(tx: InvoiceTotalsDb, invoiceId: number) {
  const currentInv = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
  if (!currentInv[0]) return;
  const items = await tx.select().from(invoiceItemsTable).where(eq(invoiceItemsTable.invoiceId, invoiceId));
  // Retest batch 1: use the rate chosen at creation; VAT only on lines without "no VAT".
  // Older invoices have no stored rate, so it is worked out once from their old totals.
  let ratePercent = currentInv[0].vatRate == null ? NaN : Number(currentInv[0].vatRate);
  if (!Number.isFinite(ratePercent)) {
    const prevSubtotal = parseFloat(String(currentInv[0].subtotal));
    const prevVat = parseFloat(String(currentInv[0].vatAmount));
    ratePercent = prevSubtotal > 0 ? Math.round((prevVat / prevSubtotal) * 100 * 1000) / 1000 : 0;
  }
  const { subtotal, vatAmount, total } = invoiceVatTotals(items.map(it => ({ amount: it.amount, vatExempt: it.vatExempt })), ratePercent);
  await tx.update(invoicesTable)
    .set({ subtotal: String(subtotal), vatAmount: String(vatAmount), total: String(total), vatRate: String(ratePercent), updatedAt: new Date() })
    .where(eq(invoicesTable.id, invoiceId));
}

router.post("/invoices/:id/items", requireAuth, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });

    const { containerId, description, amount, vatExempt } = req.body as {
      containerId?: number;
      description?: string;
      amount?: number;
      vatExempt?: boolean;
    };

    const [inv] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
    if (!inv || !userCanAccessBranch(req, inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceEditable(inv.status)) {
      return res.status(400).json({ error: "Invoice items can only be changed while the invoice is a draft" });
    }

    let resolvedAmount = amount;
    let resolvedDescription = description ?? "Clearing Charges";
    if (containerId) {
      const [container] = await db.select().from(containersTable).where(eq(containersTable.id, containerId));
      if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
      if (container.branchId !== inv.branchId) return res.status(400).json({ error: "Container and invoice must belong to the same branch" });
      if (resolvedAmount === undefined) {
        // Owner decision Q2: container price first; agreed rate only when it has no price.
        // Use container's linked clientId first; fall back to invoice's clientId.
        let agreedRate: number | null = null;
        const clientId = container.clientId ?? inv.clientId;
        if (clientId) {
          const [cl] = await db.select({ agreedClearingRate: clientsTable.agreedClearingRate }).from(clientsTable).where(eq(clientsTable.id, clientId));
          if (cl?.agreedClearingRate != null) agreedRate = parseFloat(cl.agreedClearingRate);
        }
        resolvedAmount = invoiceLineAmount(container.clearingCharges, agreedRate);
      }
    }
    if (resolvedAmount === undefined || isNaN(resolvedAmount) || resolvedAmount <= 0) {
      return res.status(400).json({ error: "Invoice item amount must be greater than zero" });
    }

    const existingItems = await db.select().from(invoiceItemsTable).where(eq(invoiceItemsTable.invoiceId, invoiceId));
    const maxSort = existingItems.reduce((m, it) => Math.max(m, it.sortOrder), -1);

    await db.transaction(async (tx) => {
      const [parentInv] = await tx.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
      await tx.insert(invoiceItemsTable).values({
        invoiceId,
        containerId: containerId ?? null,
        description: resolvedDescription,
        amount: String(resolvedAmount),
        vatExempt: vatExempt === true,
        sortOrder: maxSort + 1,
        branchId: parentInv!.branchId,
      });
      await recalcInvoiceTotals(tx, invoiceId);
    });

    const itemsMap = await fetchItemsForInvoices([invoiceId]);
    const items = itemsMap.get(invoiceId) ?? [];
    const payments = await db.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
    const [updatedRow] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        createdAt: invoicesTable.createdAt,
        updatedAt: invoicesTable.updatedAt,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, invoiceId));
    return res.status(201).json(await formatInvoice(updatedRow, payments, items));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to add invoice item" });
  }
});

router.patch("/invoices/:id/items/:itemId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    const itemId = parseInt(String(req.params.itemId), 10);
    if (isNaN(invoiceId) || isNaN(itemId)) return res.status(400).json({ error: "Invalid id" });

    const { description, amount, vatExempt } = req.body as { description?: string; amount?: number; vatExempt?: boolean };

    const [_inv] = await db.select({ branchId: invoicesTable.branchId, status: invoicesTable.status }).from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceEditable(_inv.status)) return res.status(400).json({ error: "Invoice items can only be changed while the invoice is a draft" });
    const [item] = await db.select().from(invoiceItemsTable).where(eq(invoiceItemsTable.id, itemId));
    if (!item || item.invoiceId !== invoiceId) return res.status(404).json({ error: "Item not found" });

    const updates: Record<string, any> = {};
    if (description !== undefined) updates.description = description;
    if (amount !== undefined) {
      if (isNaN(amount) || amount <= 0) return res.status(400).json({ error: "Invoice item amount must be greater than zero" });
      updates.amount = String(amount);
    }
    if (vatExempt !== undefined) updates.vatExempt = vatExempt === true;

    await db.transaction(async (tx) => {
      if (Object.keys(updates).length > 0) {
        await tx.update(invoiceItemsTable).set(updates).where(eq(invoiceItemsTable.id, itemId));
      }
      await recalcInvoiceTotals(tx, invoiceId);
    });

    const itemsMap = await fetchItemsForInvoices([invoiceId]);
    const items = itemsMap.get(invoiceId) ?? [];
    const payments = await db.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
    const [updatedRow] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        createdAt: invoicesTable.createdAt,
        updatedAt: invoicesTable.updatedAt,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, invoiceId));
    return res.json(await formatInvoice(updatedRow, payments, items));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update invoice item" });
  }
});

router.delete("/invoices/:id/items/:itemId", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    const itemId = parseInt(String(req.params.itemId), 10);
    if (isNaN(invoiceId) || isNaN(itemId)) return res.status(400).json({ error: "Invalid id" });

    const [_inv] = await db.select({ branchId: invoicesTable.branchId, status: invoicesTable.status }).from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceEditable(_inv.status)) return res.status(400).json({ error: "Invoice items can only be changed while the invoice is a draft" });
    const existingItems = await db.select().from(invoiceItemsTable).where(eq(invoiceItemsTable.invoiceId, invoiceId));
    if (existingItems.length <= 1) {
      return res.status(400).json({ error: "Cannot remove the last line item from an invoice. Delete the invoice instead." });
    }
    const item = existingItems.find(it => it.id === itemId);
    if (!item) return res.status(404).json({ error: "Item not found on this invoice" });

    await db.transaction(async (tx) => {
      await tx.delete(invoiceItemsTable).where(eq(invoiceItemsTable.id, itemId));
      await recalcInvoiceTotals(tx, invoiceId);
    });

    const itemsMap = await fetchItemsForInvoices([invoiceId]);
    const items = itemsMap.get(invoiceId) ?? [];
    const payments = await db.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
    const [updatedRow] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        notes: invoicesTable.notes,
        createdAt: invoicesTable.createdAt,
        updatedAt: invoicesTable.updatedAt,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, invoiceId));
    return res.json(await formatInvoice(updatedRow, payments, items));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to remove invoice item" });
  }
});

router.post("/invoices/:id/payments", requireAuth, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });

    const { amount, paymentMethod: rawPaymentMethod, reference, notes, paidAt, bankId: rawBankId, keepExtraAsCredit: rawKeepExtra } = req.body as {
      amount: number;
      keepExtraAsCredit?: boolean;
      paymentMethod?: string;
      reference?: string;
      notes?: string;
      paidAt?: string;
      bankId?: number | string | null;
    };

    const receivedAmount = Number(amount);
    if (!Number.isFinite(receivedAmount) || receivedAmount <= 0) {
      return res.status(400).json({ error: "Valid amount is required" });
    }
    // Retest batch 9 (RT-42): when the customer sends more than the balance, staff may ask (on
    // purpose) to keep the extra as the customer's credit. The invoice takes the balance and the
    // extra is saved as a customer deposit in the same bank, in one step. Never automatic.
    const keepExtraAsCredit = rawKeepExtra === true;
    if (keepExtraAsCredit && !hasCapability(req.user!.accessProfile, "finance.access")) {
      return res.status(403).json({ error: "Only finance staff can keep extra money as customer credit." });
    }
    let paymentAmount = receivedAmount;

    const paymentMethod = rawPaymentMethod ?? "transfer";
    if (!["transfer", "cash", "cheque", "pos"].includes(paymentMethod)) {
      return res.status(400).json({ error: "Unsupported payment method" });
    }
    const bankId = rawBankId == null || rawBankId === "" ? null : Number(rawBankId);
    if (bankId != null && (!Number.isInteger(bankId) || bankId <= 0)) {
      return res.status(400).json({ error: "Invalid bank account" });
    }
    if (paymentMethod !== "cash" && bankId == null) {
      return res.status(400).json({ error: "A receiving bank account is required for non-cash payments" });
    }

    const [inv] = await db.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
    if (!inv || !userCanAccessBranch(req, inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceCollectable(inv.status)) {
      return res.status(400).json({ error: "A draft, cancelled, or written-off invoice cannot receive a payment" });
    }
    {
      const _scope = getBranchScope(req);
      if (_scope !== null && inv.branchId !== _scope) return res.status(404).json({ error: "Invoice not found" });
      if (_scope === null && req.user?.role === "super_admin") {
        return res.status(400).json({ error: "Select a specific branch to record a payment." });
      }
    }

    const result = await db.transaction(async (tx) => {
      // Serialize collections for one invoice so concurrent clicks cannot post
      // from the same old paid total.
      await tx.execute(sql`SELECT id FROM invoices WHERE id = ${invoiceId} FOR UPDATE`);
      const [inv] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
      if (!inv) throw new Error("Invoice was not found while recording payment");

    // Calculate the live balance while the invoice row is locked. A normal
    // collection must never become an implicit customer-credit transaction.
    const preInsertPayments = await tx.select({ amount: invoicePaymentsTable.amount })
      .from(invoicePaymentsTable)
      .where(eq(invoicePaymentsTable.invoiceId, invoiceId));
    const prevTotalPaid = preInsertPayments.reduce((s, p) => s + parseFloat(p.amount), 0);
    const total = parseFloat(inv.total);
    const outstanding = Math.max(0, total - prevTotalPaid);

    if (outstanding <= 0) {
      return { validationError: "Invoice is already fully paid and cannot receive another payment" };
    }
    let extraCredit = 0;
    if (paymentAmount > outstanding + 0.000001) {
      if (!keepExtraAsCredit) {
        return { validationError: `Payment amount exceeds the outstanding balance (₦${outstanding.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}). To keep the extra as the customer's credit, tick "Keep the extra as customer credit".` };
      }
      if (!inv.clientId) return { validationError: "This invoice has no customer linked, so the extra money cannot be kept as customer credit." };
      extraCredit = Math.round((receivedAmount - outstanding) * 100) / 100;
      paymentAmount = Math.round(outstanding * 100) / 100;
    }

    // Bank guard: the chosen bank must also belong to the invoice's branch.
    if (bankId != null) {
      const [bk] = await tx.select({ branchId: banksTable.branchId }).from(banksTable).where(eq(banksTable.id, bankId));
      if (!bk) throw new Error("Selected bank account was not found");
      if (bk.branchId !== inv.branchId) throw new Error("Selected bank belongs to a different branch than the invoice");
    }

    // Retest batch 2 (RT-41): one bank reference records one customer payment, unless it was reversed.
    const cleanReference = cleanPaymentReference(reference);
    const usedBy = cleanReference ? await findActivePaymentReference(tx, "invoice", inv.branchId, cleanReference) : null;
    if (usedBy && cleanReference) return { duplicateReference: duplicateReferenceMessage(cleanReference, usedBy) };

    // Checks for the extra-credit deposit run before anything is saved, so a refusal saves nothing.
    const depositReference = extraCredit > 0 && cleanReference ? `${cleanReference}-CREDIT` : null;
    if (extraCredit > 0) {
      const [client] = await tx.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, inv.clientId!));
      if (!client || client.branchId !== inv.branchId) return { validationError: "Invoice and customer must belong to the same branch to keep customer credit." };
      if (depositReference) {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`client_deposit_reference:${inv.branchId}`}))`);
        const existing = await tx.execute(sql`SELECT id FROM client_deposits WHERE branch_id = ${inv.branchId} AND lower(trim(reference)) = lower(${depositReference}) LIMIT 1`);
        if (existing.rows.length > 0) return { duplicateReference: `A customer deposit with reference "${depositReference}" already exists in this branch.` };
      }
    }

    await tx.insert(invoicePaymentsTable).values({
      invoiceId,
      amount: String(paymentAmount),
      paymentMethod,
      reference: cleanReference ?? "",
      notes: notes ?? "",
      paidAt: paidAt ? new Date(paidAt) : new Date(),
      bankId,
      branchId: inv.branchId,
    });

    let creditDepositId: number | null = null;
    if (extraCredit > 0) {
      const depositMethod = paymentMethod === "cash" ? "Cash" : paymentMethod === "cheque" ? "Cheque" : "Bank Transfer";
      const [dep] = await tx.insert(clientDepositsTable).values({
        clientId: inv.clientId!,
        amount: extraCredit.toFixed(2),
        paymentMethod: depositMethod,
        reference: depositReference,
        notes: `Extra money received with payment on ${inv.invoiceNumber} (received ₦${receivedAmount.toFixed(2)}, invoice balance ₦${paymentAmount.toFixed(2)}); kept as customer credit${paymentMethod === "pos" ? " (paid by POS)" : ""}.`,
        bankId,
        branchId: inv.branchId,
      }).returning({ id: clientDepositsTable.id });
      creditDepositId = dep.id;
    }

    const totalPaid = prevTotalPaid + paymentAmount;

    const newStatus = getEffectiveInvoiceStatus({
      status: inv.status,
      total,
      totalPaid,
      dueDate: inv.dueDate,
    });

    await tx.update(invoicesTable)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(invoicesTable.id, invoiceId));

    await tx.insert(workflowNotificationsTable).values({
        type: "invoice_paid", branchId: inv.branchId,
        message: `Payment of ₦${Math.round(paymentAmount).toLocaleString("en-NG")} recorded on ${inv.invoiceNumber} (${newStatus})`,
        containerId: inv.containerId ?? null,
        containerNumber: null,
        actionUrl: `/invoices/${invoiceId}`,
      });
    return { totalPaid, status: newStatus, appliedAmount: paymentAmount, extraCredit, creditDepositId };
    });
    if ("validationError" in result) return res.status(400).json({ error: result.validationError });
    if ("duplicateReference" in result) return res.status(409).json({ error: result.duplicateReference, code: "DUPLICATE_PAYMENT_REFERENCE" });
    return res.status(201).json({ success: true, ...result });
  } catch (err) {
    console.error(err);
    const message = err instanceof Error ? err.message : "Failed to record payment";
    const isValidationError = message === "Selected bank account was not found"
      || message === "Selected bank belongs to a different branch than the invoice";
    return res.status(isValidationError ? 400 : 500).json({
      error: isValidationError ? message : "Failed to record payment",
    });
  }
});

// ─── Apply Client Credit to Invoice ─────────────────────────────────────────

router.post("/invoices/:id/apply-credit", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });

    const { amount: rawAmount, requestKey: rawKey } = (req.body ?? {}) as { amount?: number; requestKey?: string };
    const applyAmount = settlementAmount(rawAmount);
    const requestKey = settlementRequestKey(rawKey);
    if (applyAmount === null || requestKey === false) {
      return res.status(400).json({ error: "Use a positive amount with at most two decimals and a valid request key" });
    }

    const result = await db.transaction(async (tx) => {
      if (requestKey) await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${requestKey}, 0))`);
      await tx.execute(sql`SELECT id FROM invoices WHERE id = ${invoiceId} FOR UPDATE`);
      const [inv] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
      if (!inv || !userCanAccessBranch(req, inv.branchId)) return { error: { code: 404, message: "Invoice not found" } };
      if (!inv.clientId) return { error: { code: 400, message: "Invoice has no linked client" } };
      if (getBranchScope(req) === null && req.user?.role === "super_admin") return { error: { code: 400, message: "Select the invoice branch before applying credit" } };
      await tx.execute(sql`SELECT id FROM clients WHERE id = ${inv.clientId} FOR UPDATE`);
      const [client] = await tx.select().from(clientsTable).where(eq(clientsTable.id, inv.clientId));
      if (!client || !userCanAccessBranch(req, client.branchId)) return { error: { code: 404, message: "Client not found" } };
      if (client.branchId !== inv.branchId) return { error: { code: 400, message: "Invoice and client must belong to the same branch" } };
      const creditBalance = Number(client.creditBalance);
      if (requestKey) {
        const [prior] = await tx.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.settlementRequestKey, requestKey));
        if (prior) {
          if (prior.invoiceId !== invoiceId || prior.paymentMethod !== "credit" || Number(prior.settlementRequestAmount) !== applyAmount) return { error: { code: 409, message: "Request key was already used for another settlement" } };
          return { ok: { success: true, appliedAmount: Number(prior.amount), remainingCredit: creditBalance, replayed: true } };
        }
      }
      if (!isInvoiceCollectable(inv.status)) return { error: { code: 400, message: "A draft, cancelled, or written-off invoice cannot receive client credit" } };
      if (creditBalance <= 0) return { error: { code: 400, message: "Client has no credit balance" } };
      const existingPayments = await tx.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
      const totalPaid = existingPayments.reduce((sum, row) => sum + Number(row.amount), 0);
      const invoiceTotal = Number(inv.total);
      const outstanding = Math.round(Math.max(0, invoiceTotal - totalPaid) * 100) / 100;
      if (outstanding <= 0) return { error: { code: 400, message: "Invoice is already fully paid" } };
      const actualApply = Math.min(applyAmount, creditBalance, outstanding);
      await tx.insert(invoicePaymentsTable).values({
        invoiceId,
        amount: actualApply.toFixed(2),
        paymentMethod: "credit",
        settlementRequestKey: requestKey,
        settlementRequestAmount: requestKey ? applyAmount.toFixed(2) : null,
        reference: "",
        notes: `Applied from client credit balance`,
        paidAt: new Date(),
        bankId: null,
        branchId: inv.branchId,
      });

      await tx.update(clientsTable)
        .set({ creditBalance: (creditBalance - actualApply).toFixed(2) })
        .where(eq(clientsTable.id, inv.clientId!));

      const newTotalPaid = totalPaid + actualApply;
      const newStatus = getEffectiveInvoiceStatus({
        status: inv.status,
        total: invoiceTotal,
        totalPaid: newTotalPaid,
        dueDate: inv.dueDate,
      });
      await tx.update(invoicesTable)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(invoicesTable.id, invoiceId));
      await tx.insert(invoiceAuditLogTable).values({ invoiceId, branchId: inv.branchId, action: "credit_applied", details: `${actualApply.toFixed(2)} client credit applied without new cash`, performedBy: req.user?.id ?? null });
      return { ok: { success: true, appliedAmount: actualApply, remainingCredit: Math.round((creditBalance - actualApply) * 100) / 100, replayed: false } };
    });
    if (result.error) return res.status(result.error.code).json({ error: result.error.message });
    return res.status(201).json(result.ok);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to apply credit" });
  }
});

router.post("/invoices/:id/payments/:paymentId/reverse", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    const paymentId = parseInt(String(req.params.paymentId), 10);
    if (isNaN(invoiceId) || isNaN(paymentId)) return res.status(400).json({ error: "Invalid id" });

    const { reversalDate, reference: referenceRaw, reason: reasonRaw } = req.body ?? {};
    const reference = String(referenceRaw ?? "").trim();
    const reason = String(reasonRaw ?? "").trim();
    if (!reference) return res.status(400).json({ error: "A reversal reference is required" });
    if (reference.length > 200) return res.status(400).json({ error: "Reference must be 200 characters or fewer" });
    if (reason.length < 3 || reason.length > 2_000) return res.status(400).json({ error: "Reason must be between 3 and 2,000 characters" });

    let reversalDateClean: string | null = null;
    if (reversalDate != null && String(reversalDate).trim() !== "") {
      const date = new Date(String(reversalDate).trim());
      if (Number.isNaN(date.getTime())) return res.status(400).json({ error: "Invalid reversalDate (expected ISO date)" });
      reversalDateClean = date.toISOString().slice(0, 10);
    }

    const result = await db.transaction(async (tx) => {
      type PaymentRow = { id: number; invoice_id: number; branch_id: number; amount: string; payment_method: string; bank_id: number | null; source_deposit_id: number | null; entry_type: string; paid_at: Date | string };
      const locked = await tx.execute(sql`
        SELECT id, invoice_id, branch_id, amount, payment_method, bank_id, source_deposit_id, entry_type, paid_at
        FROM invoice_payments WHERE id = ${paymentId} FOR UPDATE
      `);
      const payment = ((Array.isArray(locked) ? locked : (locked as { rows?: unknown[] }).rows ?? []) as PaymentRow[])[0];
      if (!payment || payment.invoice_id !== invoiceId) return { error: { code: 404, message: "Invoice payment not found" } } as const;
      if (payment.entry_type !== "payment" || Number(payment.amount) <= 0) {
        return { error: { code: 400, message: "Only an original invoice payment can be reversed" } } as const;
      }
      if (payment.payment_method === "credit_note") return { error: { code: 409, message: "A credit-note adjustment requires a credit-note correction, not a payment reversal" } } as const;
      if (reversalDateClean && reversalDateClean < new Date(payment.paid_at).toISOString().slice(0, 10)) {
        return { error: { code: 400, message: "A reversal date cannot be before the original payment date" } } as const;
      }

      await tx.execute(sql`SELECT id FROM invoices WHERE id = ${invoiceId} FOR UPDATE`);
      const [inv] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
      if (!inv || !userCanAccessBranch(req, inv.branchId)) return { error: { code: 404, message: "Invoice not found" } } as const;
      if (inv.status === "written_off") return { error: { code: 409, message: "Review the bad-debt adjustment before reversing a payment on a written-off invoice" } } as const;
      const scope = getBranchScope(req);
      if (scope === null && req.user?.role === "super_admin") {
        return { error: { code: 400, message: "Select the invoice branch before reversing a payment." } } as const;
      }
      if (scope !== null && scope !== inv.branchId) return { error: { code: 404, message: "Invoice not found" } } as const;

      const existing = await tx.execute(sql`
        SELECT id FROM invoice_payments
        WHERE reversal_of_payment_id = ${paymentId} AND entry_type = 'reversal' FOR UPDATE
      `);
      const existingRows = (Array.isArray(existing) ? existing : (existing as { rows?: unknown[] }).rows ?? []) as Array<{ id: number }>;
      if (existingRows.length > 0) return { error: { code: 409, message: "This invoice payment has already been reversed" } } as const;

      const payments = await tx.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
      const originalAmount = Number(payment.amount);
      const otherPaymentTotal = payments.filter(row => row.id !== paymentId).reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
      const isDeposit = payment.payment_method === "deposit" || payment.source_deposit_id !== null;
      const isCredit = payment.payment_method === "credit";
      const creditToReverse = isDeposit || isCredit ? 0 : getReversibleOverpaymentCredit(inv.total, otherPaymentTotal, originalAmount);

      if (isDeposit) {
        if (!payment.source_deposit_id) return { error: { code: 409, message: "Deposit source is missing; review the original settlement before reversal" } } as const;
        await tx.execute(sql`SELECT id FROM client_deposits WHERE id = ${payment.source_deposit_id} FOR UPDATE`);
        const [deposit] = await tx.select().from(clientDepositsTable).where(eq(clientDepositsTable.id, payment.source_deposit_id));
        if (!deposit || deposit.branchId !== inv.branchId || deposit.clientId !== inv.clientId || Number(deposit.allocatedAmount) < originalAmount) return { error: { code: 409, message: "Deposit allocation has changed and cannot be restored safely" } } as const;
        if (deposit.notes?.includes("[VOIDED by wallet reset")) return { error: { code: 409, message: "This deposit was voided by a wallet reset and requires review before reversal" } } as const;
        const allocatedAmount = Number(deposit.allocatedAmount) - originalAmount;
        await tx.update(clientDepositsTable).set({ allocatedAmount: allocatedAmount.toFixed(2), allocatedInvoiceId: allocatedAmount === 0 ? null : deposit.allocatedInvoiceId }).where(eq(clientDepositsTable.id, deposit.id));
      }
      if (isCredit) {
        if (!inv.clientId) return { error: { code: 409, message: "Linked client is missing; credit cannot be restored safely" } } as const;
        await tx.execute(sql`SELECT id FROM clients WHERE id = ${inv.clientId} FOR UPDATE`);
        const [client] = await tx.select().from(clientsTable).where(eq(clientsTable.id, inv.clientId));
        if (!client || client.branchId !== inv.branchId) return { error: { code: 409, message: "Linked client has changed; credit cannot be restored safely" } } as const;
        if (client.walletResetAt && client.walletResetAt > new Date(payment.paid_at)) return { error: { code: 409, message: "Client wallet was reset after this settlement; review before restoring credit" } } as const;
        await tx.update(clientsTable).set({ creditBalance: (Number(client.creditBalance) + originalAmount).toFixed(2) }).where(eq(clientsTable.id, inv.clientId));
      }

      if (creditToReverse > 0.005) {
        if (!inv.clientId) {
          return { error: { code: 409, message: "This payment created client credit, but the invoice no longer has a linked client to correct safely" } } as const;
        }
        await tx.execute(sql`SELECT id FROM clients WHERE id = ${inv.clientId} FOR UPDATE`);
        const [client] = await tx.select({ creditBalance: clientsTable.creditBalance }).from(clientsTable).where(eq(clientsTable.id, inv.clientId));
        if (!client || Number(client.creditBalance ?? 0) + 0.005 < creditToReverse) {
          return { error: { code: 409, message: "The linked client credit has been used or changed, so this payment cannot be reversed safely" } } as const;
        }
        await tx.update(clientsTable)
          .set({ creditBalance: sql`GREATEST(0, ${clientsTable.creditBalance}::numeric - ${String(creditToReverse)})` })
          .where(eq(clientsTable.id, inv.clientId));
      }

      const paidAt = reversalDateClean ? new Date(`${reversalDateClean}T12:00:00.000Z`) : new Date();
      await tx.insert(invoicePaymentsTable).values({
        invoiceId,
        branchId: inv.branchId,
        amount: String(-originalAmount),
        paymentMethod: payment.payment_method,
        bankId: payment.bank_id,
        sourceDepositId: payment.source_deposit_id,
        reference,
        notes: `Reversal of invoice payment #${payment.id}`,
        entryType: "reversal",
        reversalOfPaymentId: payment.id,
        reversalReason: reason,
        paidAt,
      });

      const totalPaid = payments.reduce((sum, row) => sum + Number(row.amount ?? 0), 0) - originalAmount;
      const total = Number(inv.total ?? 0);
      const status = getEffectiveInvoiceStatus({ status: inv.status, total, totalPaid, dueDate: inv.dueDate });
      await tx.update(invoicesTable).set({ status, updatedAt: new Date() }).where(eq(invoicesTable.id, invoiceId));
      await tx.insert(invoiceAuditLogTable).values({
        invoiceId,
        branchId: inv.branchId,
        action: "payment_reversed",
        details: `Reversed payment #${payment.id} (₦${originalAmount.toLocaleString()}) | reference=${reference} | ${reason}`,
        performedBy: req.user?.id ?? null,
      });
      return { ok: { totalPaid, status, creditReversed: creditToReverse } } as const;
    });

    if ("error" in result && result.error) return res.status(result.error.code).json({ error: result.error.message });
    return res.json({ success: true, ...result.ok });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to reverse invoice payment" });
  }
});

router.delete("/invoices/:id/payments/:paymentId", requireBranchAdminOrAbove, (_req: AuthRequest, res) => {
  return res.status(405).json({ error: "Invoice payment records are immutable. Use the reversal action instead." });
});

function containerListLine(items: { containerNumber: string | null }[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0].containerNumber ? `📦 Container: *${items[0].containerNumber}*` : "";
  const nums = items.map(it => it.containerNumber ?? "?").join(", ");
  return `📦 Containers: *${nums}*`;
}

function buildInvoiceMessage(inv: {
  invoiceNumber: string;
  clientName: string | null;
  containerNumber: string | null;
  blNumber: string | null;
  total: number;
  outstanding: number;
  dueDate: string | null;
  items?: { containerNumber: string | null }[];
}): string {
  const lines: string[] = [
    `Hello ${inv.clientName ?? ""},`,
    ``,
    `Your invoice for container clearance is ready:`,
    ``,
    `📄 Invoice No: *${inv.invoiceNumber}*`,
  ];
  const itemsToUse = inv.items && inv.items.length > 0 ? inv.items : (inv.containerNumber ? [{ containerNumber: inv.containerNumber }] : []);
  const contLine = containerListLine(itemsToUse);
  if (contLine) lines.push(contLine);
  if (inv.items && inv.items.length === 1 && inv.blNumber) lines.push(`📋 B/L No: *${inv.blNumber}*`);
  lines.push(``);
  lines.push(`💰 Invoice Total: *₦${Number(inv.total).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`);
  if (inv.dueDate) lines.push(`📅 Due Date: *${inv.dueDate}*`);
  lines.push(``);
  lines.push(`Please arrange payment at your earliest convenience.`);
  lines.push(`Thank you for your business.`);
  return lines.join("\n");
}

function buildReminderMessage(inv: {
  invoiceNumber: string;
  clientName: string | null;
  containerNumber: string | null;
  total: number;
  outstanding: number;
  dueDate: string | null;
  items?: { containerNumber: string | null }[];
}): string {
  let overdueLine = "";
  if (inv.dueDate) {
    const due = new Date(inv.dueDate);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - due.getTime()) / 86400000);
    overdueLine = diffDays > 0 ? ` (${diffDays} day${diffDays !== 1 ? "s" : ""} overdue)` : "";
  }
  const lines: string[] = [
    `Hello ${inv.clientName ?? ""},`,
    ``,
    `This is a payment reminder for your outstanding invoice:`,
    ``,
    `📄 Invoice No: *${inv.invoiceNumber}*`,
  ];
  const itemsToUse = inv.items && inv.items.length > 0 ? inv.items : (inv.containerNumber ? [{ containerNumber: inv.containerNumber }] : []);
  const contLine = containerListLine(itemsToUse);
  if (contLine) lines.push(contLine);
  lines.push(``);
  lines.push(`💰 Invoice Total: *₦${Number(inv.total).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`);
  lines.push(`⏳ Outstanding: *₦${Number(inv.outstanding).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`);
  if (inv.dueDate) lines.push(`📅 Due Date: *${inv.dueDate}*${overdueLine}`);
  lines.push(``);
  lines.push(`Please settle the outstanding amount at your earliest convenience.`);
  lines.push(`Thank you.`);
  return lines.join("\n");
}

router.post("/invoices/:id/send-whatsapp", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const [row] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        total: invoicesTable.total,
        status: invoicesTable.status,
        outstanding: sql<number>`(${invoicesTable.total}::numeric - COALESCE((SELECT SUM(amount::numeric) FROM invoice_payments WHERE invoice_id = ${invoicesTable.id}), 0))`,
        dueDate: invoicesTable.dueDate,
        branchId: invoicesTable.branchId,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, id));

    if (!row) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceCollectable(row.status)) {
      return res.status(400).json({ error: "Only an issued invoice can be sent to a client" });
    }
    if (parseFloat(row.total as unknown as string ?? "0") <= 0) {
      return res.status(400).json({ error: "A zero-value invoice cannot be sent" });
    }
    if (!row.clientPhone) return res.status(400).json({ error: "Client has no phone number" });

    const itemsMap = await fetchItemsForInvoices([id]);
    const items = itemsMap.get(id) ?? [];

    const phone = toE164Nigerian(row.clientPhone);
    const messageBody = buildInvoiceMessage({
      invoiceNumber: row.invoiceNumber,
      clientName: row.clientName ?? null,
      containerNumber: row.containerNumber ?? null,
      blNumber: row.blNumber ?? null,
      total: parseFloat(row.total as unknown as string ?? "0"),
      outstanding: Number(row.outstanding ?? 0),
      dueDate: row.dueDate ?? null,
      items,
    });

    const branchSender = await assertBranchWhatsAppSenderSupported(row.branchId);
    if (branchSender.error) return res.status(400).json({ error: branchSender.error });
    const whatsappResult = await sendWhatsAppTemplate(phone, "invoice", messageBody);

    await db.insert(whatsappMessagesTable).values({
      invoiceId: id,
      branchId: row.branchId,
      clientId: row.clientId ?? null,
      messageType: "invoice",
      phone,
      messageBody,
      status: whatsappResult.success ? "sent" : "failed",
      provider: whatsappResult.provider,
      providerMessageId: whatsappResult.providerMessageId ?? null,
      errorMessage: whatsappResult.success ? null : whatsappResult.error ?? null,
    });

    if (!whatsappResult.success) {
      return res.status(whatsappResult.error?.startsWith("WhatsApp not configured") || whatsappResult.error?.startsWith("WhatsApp template not configured") ? 503 : 500)
        .json({ error: whatsappResult.error ?? "Failed to send WhatsApp message" });
    }

    return res.json({ success: true, provider: whatsappResult.provider, providerMessageId: whatsappResult.providerMessageId ?? null, messageBody });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to send WhatsApp message" });
  }
});

router.post("/invoices/:id/send-reminder", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const [row] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        total: invoicesTable.total,
        outstanding: sql<number>`(${invoicesTable.total}::numeric - COALESCE((SELECT SUM(amount::numeric) FROM invoice_payments WHERE invoice_id = ${invoicesTable.id}), 0))`,
        dueDate: invoicesTable.dueDate,
        status: invoicesTable.status,
        branchId: invoicesTable.branchId,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, id));

    if (!row) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceCollectable(row.status)) {
      return res.status(400).json({ error: "A reminder cannot be sent for a draft, cancelled, or written-off invoice" });
    }
    if (!row.clientPhone) return res.status(400).json({ error: "Client has no phone number" });

    const outstanding = Number(row.outstanding ?? 0);
    if (outstanding <= 0) {
      return res.status(400).json({ error: "Invoice is fully paid — no reminder needed" });
    }

    const itemsMap = await fetchItemsForInvoices([id]);
    const items = itemsMap.get(id) ?? [];

    const phone = toE164Nigerian(row.clientPhone);
    const messageBody = buildReminderMessage({
      invoiceNumber: row.invoiceNumber,
      clientName: row.clientName ?? null,
      containerNumber: row.containerNumber ?? null,
      total: parseFloat(row.total as unknown as string ?? "0"),
      outstanding,
      dueDate: row.dueDate ?? null,
      items,
    });

    const branchSender = await assertBranchWhatsAppSenderSupported(row.branchId);
    if (branchSender.error) return res.status(400).json({ error: branchSender.error });
    const whatsappResult = await sendWhatsAppTemplate(phone, "reminder", messageBody);

    await db.insert(whatsappMessagesTable).values({
      invoiceId: id,
      branchId: row.branchId,
      clientId: row.clientId ?? null,
      messageType: "reminder",
      phone,
      messageBody,
      status: whatsappResult.success ? "sent" : "failed",
      provider: whatsappResult.provider,
      providerMessageId: whatsappResult.providerMessageId ?? null,
      errorMessage: whatsappResult.success ? null : whatsappResult.error ?? null,
    });

    if (!whatsappResult.success) {
      return res.status(whatsappResult.error?.startsWith("WhatsApp not configured") || whatsappResult.error?.startsWith("WhatsApp template not configured") ? 503 : 500)
        .json({ error: whatsappResult.error ?? "Failed to send reminder" });
    }

    return res.json({ success: true, provider: whatsappResult.provider, providerMessageId: whatsappResult.providerMessageId ?? null, messageBody });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to send reminder" });
  }
});

router.post("/invoices/:id/send-receipt", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const [row] = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        containerId: invoicesTable.containerId,
        containerNumber: containersTable.containerNumber,
        blNumber: containersTable.blNumber,
        clientId: invoicesTable.clientId,
        clientName: clientsTable.name,
        clientPhone: clientsTable.contactPhone,
        total: invoicesTable.total,
        status: invoicesTable.status,
        outstanding: sql<number>`(${invoicesTable.total}::numeric - COALESCE((SELECT SUM(amount::numeric) FROM invoice_payments WHERE invoice_id = ${invoicesTable.id}), 0))`,
        totalPaid: sql<number>`COALESCE((SELECT SUM(amount::numeric) FROM invoice_payments WHERE invoice_id = ${invoicesTable.id}), 0)`,
        branchId: invoicesTable.branchId,
      })
      .from(invoicesTable)
      .leftJoin(containersTable, eq(invoicesTable.containerId, containersTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(invoicesTable.id, id));

    if (!row) return res.status(404).json({ error: "Invoice not found" });
    if (!isInvoiceCollectable(row.status)) {
      return res.status(400).json({ error: "A receipt cannot be sent for a draft, cancelled, or written-off invoice" });
    }
    if (!row.clientPhone) return res.status(400).json({ error: "Client has no phone number" });

    const totalPaid = Number(row.totalPaid ?? 0);
    if (totalPaid <= 0) {
      return res.status(400).json({ error: "No payments recorded yet — cannot send receipt" });
    }

    const itemsMap = await fetchItemsForInvoices([id]);
    const items = itemsMap.get(id) ?? [];

    const mostRecentPayment = await db
      .select()
      .from(invoicePaymentsTable)
      .where(eq(invoicePaymentsTable.invoiceId, id))
      .orderBy(desc(invoicePaymentsTable.paidAt))
      .limit(1);

    const paymentDate = mostRecentPayment[0]?.paidAt
      ? new Date(mostRecentPayment[0].paidAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })
      : new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });

    const outstanding = Number(row.outstanding ?? 0);
    const total = parseFloat(row.total as unknown as string ?? "0");

    const itemsToUse = items.length > 0 ? items : (row.containerNumber ? [{ containerNumber: row.containerNumber }] : []);
    const contLine = containerListLine(itemsToUse);

    const lines: string[] = [
      `Hello ${row.clientName ?? ""},`,
      ``,
      `We confirm receipt of your payment for the following:`,
      ``,
      `📄 Invoice No: *${row.invoiceNumber}*`,
    ];
    if (contLine) lines.push(contLine);
    lines.push(``);
    lines.push(`💰 Invoice Total: *₦${total.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`);
    lines.push(`✅ Amount Received: *₦${totalPaid.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`);
    lines.push(`📅 Payment Date: *${paymentDate}*`);
    if (outstanding > 0) {
      lines.push(`⏳ Remaining Balance: *₦${outstanding.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`);
    } else {
      lines.push(`🎉 Status: *Fully Settled*`);
    }
    lines.push(``);
    lines.push(`Thank you for your payment. We appreciate your business.`);

    const messageBody = lines.join("\n");
    const phone = toE164Nigerian(row.clientPhone);
    const branchSender = await assertBranchWhatsAppSenderSupported(row.branchId);
    if (branchSender.error) return res.status(400).json({ error: branchSender.error });
    const whatsappResult = await sendWhatsAppTemplate(phone, "receipt", messageBody);

    await db.insert(whatsappMessagesTable).values({
      invoiceId: id,
      branchId: row.branchId,
      clientId: row.clientId ?? null,
      messageType: "receipt",
      phone,
      messageBody,
      status: whatsappResult.success ? "sent" : "failed",
      provider: whatsappResult.provider,
      providerMessageId: whatsappResult.providerMessageId ?? null,
      errorMessage: whatsappResult.success ? null : whatsappResult.error ?? null,
    });

    if (!whatsappResult.success) {
      return res.status(whatsappResult.error?.startsWith("WhatsApp not configured") || whatsappResult.error?.startsWith("WhatsApp template not configured") ? 503 : 500)
        .json({ error: whatsappResult.error ?? "Failed to send receipt" });
    }

    return res.json({ success: true, provider: whatsappResult.provider, providerMessageId: whatsappResult.providerMessageId ?? null, messageBody });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to send receipt" });
  }
});

router.get("/invoices/:id/whatsapp-log", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, id));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const rows = await db
      .select()
      .from(whatsappMessagesTable)
      .where(eq(whatsappMessagesTable.invoiceId, id))
      .orderBy(desc(whatsappMessagesTable.createdAt));

    return res.json(rows.map(r => ({
      id: r.id,
      invoiceId: r.invoiceId,
      clientId: r.clientId,
      messageType: r.messageType,
      phone: r.phone,
      messageBody: r.messageBody,
      status: r.status,
      sentAt: r.sentAt instanceof Date ? r.sentAt.toISOString() : r.sentAt,
      errorMessage: r.errorMessage,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch WhatsApp log" });
  }
});

// ─── Credit Notes ────────────────────────────────────────────────────────────

router.post("/invoices/:id/credit-note", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });

    const { amount: rawAmount, reason } = req.body as { amount?: number; reason?: string };
    const amount = settlementAmount(rawAmount);
    if (amount === null) return res.status(400).json({ error: "A positive amount with at most two decimal places is required" });
    if (typeof reason !== "string" || !reason.trim()) return res.status(400).json({ error: "Reason is required" });

    const result = await db.transaction(async (tx) => {
      const [inv] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId)).for("update");
      if (!inv || !userCanAccessBranch(req, inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
      const scope = getBranchScope(req);
      if (scope !== null && scope !== inv.branchId) return res.status(404).json({ error: "Invoice not found" });
      if (!isInvoiceCollectable(inv.status)) return res.status(400).json({ error: "Cannot raise a credit note on a draft, cancelled, or written-off invoice" });
      if (await invoiceMustBePostedFirst(tx, inv)) return res.status(400).json({ error: POST_INVOICE_FIRST_MESSAGE, code: "INVOICE_NOT_POSTED" });
      if (inv.clientId) {
        const [cnClient] = await tx.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, inv.clientId)).for("update");
        if (!cnClient || cnClient.branchId !== inv.branchId) {
          return res.status(400).json({ error: "Invoice and client must belong to the same branch" });
        }
      }

      const existingPayments = await tx.select({ amount: invoicePaymentsTable.amount })
        .from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
      const totalPaid = existingPayments.reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      const invoiceTotal = parseFloat(inv.total ?? "0");
      const outstanding = Math.max(0, invoiceTotal - totalPaid);

      const notes = await tx.select({ amount: creditNotesTable.amount }).from(creditNotesTable)
        .where(and(eq(creditNotesTable.invoiceId, invoiceId), ne(creditNotesTable.status, "voided")));
      const credited = notes.reduce((sum, note) => sum + Number(note.amount), 0);
      if (Math.round((credited + amount) * 100) > Math.round(invoiceTotal * 100)) {
        return res.status(400).json({ error: "Total active credit notes cannot exceed the invoice value" });
      }

      // Amount applied to reduce invoice balance (capped at outstanding)
      const applyToInvoice = Math.min(amount, outstanding);
      // Any excess beyond outstanding becomes a client credit balance
      const excessCredit = Math.max(0, amount - outstanding);

      if (excessCredit > 0 && !inv.clientId) return res.status(400).json({ error: "A linked client is required for excess credit" });
      await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext('credit-note-number'))`);
      const creditNoteNumber = await generateCreditNoteNumber(tx);

      const userId = (req as AuthRequest).user?.id ?? null;
      const [inserted] = await tx.insert(creditNotesTable).values({
        invoiceId,
        creditNoteNumber,
        reason: reason.trim(),
        amount: String(amount),
        status: "active",
        createdBy: userId,
        branchId: inv.branchId,
      }).returning();

      // Apply portion to invoice balance (first-class adjustment recorded separately from cash)
      if (applyToInvoice > 0) {
        await tx.insert(invoicePaymentsTable).values({
          invoiceId,
          amount: String(applyToInvoice),
          paymentMethod: "credit_note",
          reference: creditNoteNumber,
          notes: `Credit note adjustment: ${reason.trim()}`,
          paidAt: new Date(),
          bankId: null,
          branchId: inv.branchId,
        });
      }

      const newTotalPaid = totalPaid + applyToInvoice;
      const newStatus = getEffectiveInvoiceStatus({
        status: inv.status,
        total: invoiceTotal,
        totalPaid: newTotalPaid,
        dueDate: inv.dueDate,
      });
      await tx.update(invoicesTable)
        .set({ status: newStatus, updatedAt: new Date() })
        .where(eq(invoicesTable.id, invoiceId));

      // Post excess credit to client's credit balance (e.g. full CN on partially paid invoice)
      if (excessCredit > 0 && inv.clientId) {
        await tx
          .update(clientsTable)
          .set({ creditBalance: sql`coalesce(${clientsTable.creditBalance}, 0) + ${String(excessCredit)}` })
          .where(eq(clientsTable.id, inv.clientId));
      }

      await tx.insert(invoiceAuditLogTable).values({
        invoiceId,
        action: "credit_note_raised",
        details: `${creditNoteNumber} — ₦${amount.toLocaleString()} total (₦${applyToInvoice.toLocaleString()} applied to invoice${excessCredit > 0 ? `, ₦${excessCredit.toLocaleString()} to client credit` : ""}) — ${reason.trim()}`,
        performedBy: userId,
        branchId: inv.branchId,
      });

      return { cn: inserted, applyToInvoice, excessCredit };
    });
    if (!result || !("cn" in result)) return;
    const { cn, applyToInvoice, excessCredit } = result;
    return res.status(201).json({
      id: cn.id,
      invoiceId: cn.invoiceId,
      creditNoteNumber: cn.creditNoteNumber,
      reason: cn.reason,
      amount: parseFloat(cn.amount ?? "0"),
      status: cn.status,
      appliedToInvoice: applyToInvoice,
      creditedToClient: excessCredit,
      createdAt: cn.createdAt instanceof Date ? cn.createdAt.toISOString() : cn.createdAt,
    });
  } catch (err) {
    console.error("POST /invoices/:id/credit-note error:", err);
    return res.status(500).json({ error: "Failed to raise credit note" });
  }
});

router.get("/invoices/:id/credit-notes", requireAuth, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const rows = await db.select().from(creditNotesTable)
      .where(eq(creditNotesTable.invoiceId, invoiceId))
      .orderBy(creditNotesTable.createdAt);

    return res.json(rows.map(cn => ({
      id: cn.id,
      invoiceId: cn.invoiceId,
      creditNoteNumber: cn.creditNoteNumber,
      reason: cn.reason,
      amount: parseFloat(cn.amount ?? "0"),
      status: cn.status,
      createdBy: cn.createdBy ?? null,
      createdAt: cn.createdAt instanceof Date ? cn.createdAt.toISOString() : cn.createdAt,
    })));
  } catch (err) {
    console.error("GET /invoices/:id/credit-notes error:", err);
    return res.status(500).json({ error: "Failed to fetch credit notes" });
  }
});

// ─── Bad Debt Write-off ───────────────────────────────────────────────────────

router.post("/invoices/:id/write-off", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });

    const result = await db.transaction(async (tx) => {
      const [inv] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId)).for("update");
      if (!inv || !userCanAccessBranch(req, inv.branchId)) return res.status(404).json({ error: "Invoice not found" });
      const scope = getBranchScope(req);
      if (scope !== null && scope !== inv.branchId) return res.status(404).json({ error: "Invoice not found" });
      if (!isInvoiceCollectable(inv.status)) return res.status(400).json({ error: "A draft, cancelled, or written-off invoice cannot be written off" });
      if (inv.status === "paid") return res.status(400).json({ error: "Invoice is already fully paid" });
      if (!inv.dueDate) return res.status(400).json({ error: "Cannot write off an invoice without a due date" });
      if (await invoiceMustBePostedFirst(tx, inv)) return res.status(400).json({ error: POST_INVOICE_FIRST_MESSAGE, code: "INVOICE_NOT_POSTED" });
      if (inv.dueDate >= financialDateKey(new Date())) return res.status(400).json({ error: "Only overdue invoices (past their due date in Lagos) can be written off as bad debt" });

      const existingPayments = await tx.select({ amount: invoicePaymentsTable.amount })
        .from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
      const totalPaid = existingPayments.reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      const invoiceTotal = parseFloat(inv.total ?? "0");
      const outstanding = Math.max(0, invoiceTotal - totalPaid);

      if (outstanding <= 0) return res.status(400).json({ error: "Invoice has no outstanding balance to write off" });
      const writeOffAmount = Math.round(outstanding * 100) / 100;
      const writeOffUserId = (req as AuthRequest).user?.id ?? null;
      await tx.update(invoicesTable)
        .set({ status: "written_off", writtenOffAmount: String(writeOffAmount), updatedAt: new Date() })
        .where(eq(invoicesTable.id, invoiceId));

      const [exp] = await tx.insert(overheadExpensesTable).values({
        category: "Bad Debt",
        description: `Bad Debt Write-off: ${inv.invoiceNumber}`,
        amount: String(writeOffAmount),
        reference: inv.invoiceNumber,
        recordedBy: writeOffUserId,
        paidAt: null,
        branchId: inv.branchId,
      }).returning({ id: overheadExpensesTable.id });

      await tx.insert(invoiceAuditLogTable).values({
        invoiceId,
        action: "written_off",
        details: `Bad debt write-off — ₦${writeOffAmount.toLocaleString()} — overhead expense #${exp.id}`,
        performedBy: writeOffUserId,
        branchId: inv.branchId,
      });
      return { expenseId: exp.id, writeOffAmount };
    });
    if (!result || !("expenseId" in result)) return;
    return res.status(201).json({ success: true, overheadExpenseId: result.expenseId, writtenOffAmount: result.writeOffAmount });
  } catch (err) {
    console.error("POST /invoices/:id/write-off error:", err);
    return res.status(500).json({ error: "Failed to write off invoice" });
  }
});

// ─── Invoice Audit Log ───────────────────────────────────────────────────────

router.get("/invoices/:id/audit-log", requireAuth, async (req: AuthRequest, res) => {
  try {
    const invoiceId = parseInt(String(req.params.id), 10);
    if (isNaN(invoiceId)) return res.status(400).json({ error: "Invalid id" });
    const [_inv] = await db.select({ branchId: invoicesTable.branchId }).from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
    if (!_inv || !userCanAccessBranch(req, _inv.branchId)) return res.status(404).json({ error: "Invoice not found" });

    const rows = await db
      .select({
        id: invoiceAuditLogTable.id,
        invoiceId: invoiceAuditLogTable.invoiceId,
        action: invoiceAuditLogTable.action,
        details: invoiceAuditLogTable.details,
        performedBy: invoiceAuditLogTable.performedBy,
        createdAt: invoiceAuditLogTable.createdAt,
      })
      .from(invoiceAuditLogTable)
      .where(eq(invoiceAuditLogTable.invoiceId, invoiceId))
      .orderBy(desc(invoiceAuditLogTable.createdAt));

    return res.json(rows.map(r => ({
      ...r,
      createdAt: r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })));
  } catch (err) {
    console.error("GET /invoices/:id/audit-log error:", err);
    return res.status(500).json({ error: "Failed to fetch audit log" });
  }
});

// ─── Flat Credit-Note Endpoints ──────────────────────────────────────────────

router.get("/credit-notes", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { invoiceId: invoiceIdParam } = req.query as { invoiceId?: string };
    const _scope = getBranchScope(req);

    const filters: any[] = [];
    if (invoiceIdParam) filters.push(eq(creditNotesTable.invoiceId, parseInt(invoiceIdParam, 10)));
    if (_scope !== null) filters.push(eq(creditNotesTable.branchId, _scope));

    const rows = await db
      .select({
        id: creditNotesTable.id,
        invoiceId: creditNotesTable.invoiceId,
        invoiceNumber: invoicesTable.invoiceNumber,
        clientName: clientsTable.name,
        creditNoteNumber: creditNotesTable.creditNoteNumber,
        reason: creditNotesTable.reason,
        amount: creditNotesTable.amount,
        status: creditNotesTable.status,
        createdBy: creditNotesTable.createdBy,
        createdAt: creditNotesTable.createdAt,
      })
      .from(creditNotesTable)
      .leftJoin(invoicesTable, eq(creditNotesTable.invoiceId, invoicesTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(filters.length === 0 ? undefined : filters.length === 1 ? filters[0] : and(...filters))
      .orderBy(desc(creditNotesTable.createdAt));

    return res.json(rows.map(cn => ({
      id: cn.id,
      invoiceId: cn.invoiceId,
      invoiceNumber: cn.invoiceNumber ?? null,
      clientName: cn.clientName ?? null,
      creditNoteNumber: cn.creditNoteNumber,
      reason: cn.reason,
      amount: parseFloat(cn.amount ?? "0"),
      status: cn.status ?? "active",
      createdBy: cn.createdBy ?? null,
      createdAt: cn.createdAt instanceof Date ? cn.createdAt.toISOString() : cn.createdAt,
    })));
  } catch (err) {
    console.error("GET /credit-notes error:", err);
    return res.status(500).json({ error: "Failed to fetch credit notes" });
  }
});

router.get("/credit-notes/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id), 10);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });

    const [cn] = await db
      .select({
        id: creditNotesTable.id,
        invoiceId: creditNotesTable.invoiceId,
        invoiceNumber: invoicesTable.invoiceNumber,
        clientName: clientsTable.name,
        creditNoteNumber: creditNotesTable.creditNoteNumber,
        reason: creditNotesTable.reason,
        amount: creditNotesTable.amount,
        status: creditNotesTable.status,
        createdBy: creditNotesTable.createdBy,
        createdAt: creditNotesTable.createdAt,
        branchId: creditNotesTable.branchId,
      })
      .from(creditNotesTable)
      .leftJoin(invoicesTable, eq(creditNotesTable.invoiceId, invoicesTable.id))
      .leftJoin(clientsTable, eq(invoicesTable.clientId, clientsTable.id))
      .where(eq(creditNotesTable.id, id));

    if (!cn || !userCanAccessBranch(req, cn.branchId)) return res.status(404).json({ error: "Credit note not found" });
    {
      const _scope = getBranchScope(req);
      if (_scope !== null && cn.branchId !== _scope) return res.status(404).json({ error: "Credit note not found" });
    }

    return res.json({
      id: cn.id,
      invoiceId: cn.invoiceId,
      invoiceNumber: cn.invoiceNumber ?? null,
      clientName: cn.clientName ?? null,
      creditNoteNumber: cn.creditNoteNumber,
      reason: cn.reason,
      amount: parseFloat(cn.amount ?? "0"),
      status: cn.status ?? "active",
      createdBy: cn.createdBy ?? null,
      createdAt: cn.createdAt instanceof Date ? cn.createdAt.toISOString() : cn.createdAt,
    });
  } catch (err) {
    console.error("GET /credit-notes/:id error:", err);
    return res.status(500).json({ error: "Failed to fetch credit note" });
  }
});

export { router as invoicesRouter };
