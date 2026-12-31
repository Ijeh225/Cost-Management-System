import { Router } from "express";
import { isUniqueViolation } from "../lib/db-errors.js";
import { assignShipmentClient, ShipmentClientError } from "../lib/shipment-client.js";
import {
  db, clientsTable, containersTable, invoicesTable, invoiceItemsTable, invoicePaymentsTable,
  clientDepositsTable, shippingChargesTable, customsChargesTable,
  terminalChargesTable, deliveryChargesTable, operationsChargesTable,
  usersTable, banksTable, shipmentsTable, invoiceAuditLogTable, containerExtraChargesTable,
} from "@workspace/db";
import { clientSummary } from "../lib/client-summary.js";
import { canSeeContainerPrices } from "../lib/price-visibility.js";
import { eq, desc, sum, inArray, gte, and, isNull, isNotNull, sql, ne } from "drizzle-orm";
import { requireAuth, requireBranchAdminOrAbove, requireFinanceAccess, AuthRequest, verifyPassword, userCanAccessBranch, getBranchScope, resolveCreateBranch } from "../lib/auth.js";
import { calcTotalCost } from "../lib/calculations.js";
import { isInvoiceFinanciallyActive } from "../lib/invoice-status.js";
import { getEffectiveInvoiceStatus } from "../lib/invoice-status.js";
import { settlementAmount, settlementRequestKey } from "../lib/invoice-cash.js";

export const clientsRouter = Router();

clientsRouter.use("/clients", requireFinanceAccess);
clientsRouter.use("/client-deposits", requireFinanceAccess);
clientsRouter.use("/containers/:id/unlink-client", requireFinanceAccess);

clientsRouter.get("/clients", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { search } = req.query as Record<string, string>;
    const branchScope = getBranchScope(req);
    let rows = branchScope !== null
      ? await db.select().from(clientsTable).where(eq(clientsTable.branchId, branchScope)).orderBy(desc(clientsTable.createdAt))
      : await db.select().from(clientsTable).orderBy(desc(clientsTable.createdAt));
    if (search) {
      const term = search.toLowerCase();
      rows = rows.filter(c =>
        c.name.toLowerCase().includes(term) ||
        c.contactName.toLowerCase().includes(term) ||
        c.contactEmail.toLowerCase().includes(term)
      );
    }

    const allInvoices = await db.select().from(invoicesTable);
    const allPayments = await db.select().from(invoicePaymentsTable);
    const paymentsByInvoice = new Map<number, typeof allPayments>();
    for (const p of allPayments) {
      if (!paymentsByInvoice.has(p.invoiceId)) paymentsByInvoice.set(p.invoiceId, []);
      paymentsByInvoice.get(p.invoiceId)!.push(p);
    }
    const outstandingByClient = new Map<number, number>();
    for (const inv of allInvoices) {
      if (!inv.clientId || !isInvoiceFinanciallyActive(inv.status)) continue;
      const total = parseFloat(inv.total ?? "0");
      const paid = (paymentsByInvoice.get(inv.id) ?? []).reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      const outstanding = Math.max(0, total - paid);
      outstandingByClient.set(inv.clientId, (outstandingByClient.get(inv.clientId) ?? 0) + outstanding);
    }

    const result = rows.map(c => ({
      ...c,
      agreedClearingRate: c.agreedClearingRate != null ? parseFloat(c.agreedClearingRate) : null,
      creditBalance: parseFloat(c.creditBalance ?? "0"),
      totalOutstanding: outstandingByClient.get(c.id) ?? 0,
    }));

    return res.json(result);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Retest batch 2 (owner Q3, RT-9/RT-10): two customers with the same name in one branch
// cause mix-ups, so a repeated name (ignoring capitals and extra spaces) is refused.
const normalClientName = (name: string) => name.trim().replace(/\s+/g, " ").toLowerCase();
async function clientNameTaken(branchId: number, name: string, exceptId?: number): Promise<boolean> {
  const conditions = [
    eq(clientsTable.branchId, branchId),
    sql`lower(regexp_replace(trim(${clientsTable.name}), '[[:space:]]+', ' ', 'g')) = ${normalClientName(name)}`,
  ];
  if (exceptId != null) conditions.push(ne(clientsTable.id, exceptId));
  const rows = await db.select({ id: clientsTable.id }).from(clientsTable).where(and(...conditions)).limit(1);
  return rows.length > 0;
}
const clientNameTakenMessage = (name: string) => `A customer named "${name.trim()}" already exists in this branch. Open that customer instead, or use a different name.`;

clientsRouter.post("/clients", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, contactName = "", contactEmail = "", contactPhone = "", address = "", notes = "", agreedClearingRate } = req.body;
    if (!name || typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "Client name is required" });
    }
    let rate: string | null = null;
    if (agreedClearingRate != null && agreedClearingRate !== "") {
      const parsed = parseFloat(String(agreedClearingRate));
      if (isNaN(parsed) || parsed < 0) return res.status(400).json({ error: "Agreed clearing rate must be a non-negative number" });
      rate = String(parsed);
    }
    const createBranchId = resolveCreateBranch(req, res, req.body.branchId);
    if (createBranchId == null) return;
    if (await clientNameTaken(createBranchId, name)) return res.status(409).json({ error: clientNameTakenMessage(name), code: "DUPLICATE_CLIENT_NAME" });
    const [client] = await db.insert(clientsTable).values({
      name: name.trim(), contactName, contactEmail, contactPhone, address, notes,
      agreedClearingRate: rate,
      branchId: createBranchId,
    }).returning();
    return res.status(201).json({
      ...client,
      agreedClearingRate: client.agreedClearingRate != null ? parseFloat(client.agreedClearingRate) : null,
      creditBalance: parseFloat(client.creditBalance ?? "0"),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.get("/clients/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    const [raw] = await db.select().from(clientsTable).where(eq(clientsTable.id, id));
    if (!raw) return res.status(404).json({ error: "Client not found" });
    const branchScope = getBranchScope(req);
    if (branchScope !== null && raw.branchId !== branchScope) {
      return res.status(404).json({ error: "Client not found" });
    }
    const client = {
      ...raw,
      agreedClearingRate: raw.agreedClearingRate != null ? parseFloat(raw.agreedClearingRate) : null,
      creditBalance: parseFloat(raw.creditBalance ?? "0"),
    };
    const containers = await db.select({
      id: containersTable.id,
      containerNumber: containersTable.containerNumber,
      blNumber: containersTable.blNumber,
      customerName: containersTable.customerName,
      vessel: containersTable.vessel,
      size: containersTable.size,
      status: containersTable.status,
      clearingCharges: containersTable.clearingCharges,
      createdAt: containersTable.createdAt,
    }).from(containersTable).where(eq(containersTable.clientId, id)).orderBy(desc(containersTable.createdAt));
    // Feature Batch 4 (owner approved 2026-12-31): jobs and profit at a glance. Profit only for
    // users who may see container prices; planned cost = the charges typed on each container.
    let summary = null;
    try {
      const ids = containers.map(c => c.id);
      const timing = ids.length ? await db.select({ id: containersTable.id, verifiedAt: containersTable.verifiedAt, deliveredAt: containersTable.deliveredAt })
        .from(containersTable).where(inArray(containersTable.id, ids)) : [];
      const showMoney = canSeeContainerPrices(req);
      const costById = new Map<number, number>();
      if (showMoney && ids.length) {
        const [sh, cu, te, de, op, ex] = await Promise.all([
          db.select().from(shippingChargesTable).where(inArray(shippingChargesTable.containerId, ids)),
          db.select().from(customsChargesTable).where(inArray(customsChargesTable.containerId, ids)),
          db.select().from(terminalChargesTable).where(inArray(terminalChargesTable.containerId, ids)),
          db.select().from(deliveryChargesTable).where(inArray(deliveryChargesTable.containerId, ids)),
          db.select().from(operationsChargesTable).where(inArray(operationsChargesTable.containerId, ids)),
          db.select({ containerId: containerExtraChargesTable.containerId, amount: containerExtraChargesTable.amount })
            .from(containerExtraChargesTable).where(inArray(containerExtraChargesTable.containerId, ids)),
        ]);
        const by = <T extends { containerId: number }>(rows: T[]) => new Map(rows.map(r => [r.containerId, r]));
        const [mS, mC, mT, mD, mO] = [by(sh), by(cu), by(te), by(de), by(op)];
        for (const cid of ids) costById.set(cid, calcTotalCost(mS.get(cid) ?? {}, mC.get(cid) ?? {}, mT.get(cid) ?? {}, mD.get(cid) ?? {}, mO.get(cid) ?? {}) as number);
        for (const e of ex) costById.set(e.containerId, (costById.get(e.containerId) ?? 0) + parseFloat(e.amount ?? "0"));
      }
      const tMap = new Map(timing.map(t => [t.id, t]));
      summary = clientSummary(containers.map(c => ({
        id: c.id, containerNumber: c.containerNumber, status: c.status,
        clearingCharges: parseFloat(c.clearingCharges ?? "0") || 0, plannedCost: costById.get(c.id) ?? 0,
        createdAt: c.createdAt, verifiedAt: tMap.get(c.id)?.verifiedAt, deliveredAt: tMap.get(c.id)?.deliveredAt,
      })), showMoney);
    } catch (err) {
      console.error("[clients/:id summary]", err);
    }
    return res.json({ ...client, containers, summary });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.patch("/clients/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    const [_existing] = await db.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, id));
    if (!_existing || !userCanAccessBranch(req, _existing.branchId)) return res.status(404).json({ error: "Client not found" });
    const { name, contactName, contactEmail, contactPhone, address, notes, agreedClearingRate } = req.body;
    if (name !== undefined && (typeof name !== "string" || name.trim() === "")) {
      return res.status(400).json({ error: "Client name cannot be empty" });
    }
    if (name !== undefined && await clientNameTaken(_existing.branchId, name, id)) {
      return res.status(409).json({ error: clientNameTakenMessage(name), code: "DUPLICATE_CLIENT_NAME" });
    }
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (name !== undefined) updates.name = name.trim();
    if (contactName !== undefined) updates.contactName = contactName;
    if (contactEmail !== undefined) updates.contactEmail = contactEmail;
    if (contactPhone !== undefined) updates.contactPhone = contactPhone;
    if (address !== undefined) updates.address = address;
    if (notes !== undefined) updates.notes = notes;
    if (agreedClearingRate !== undefined) {
      if (agreedClearingRate === "" || agreedClearingRate === null) {
        updates.agreedClearingRate = null;
      } else {
        const parsed = parseFloat(String(agreedClearingRate));
        if (isNaN(parsed) || parsed < 0) return res.status(400).json({ error: "Agreed clearing rate must be a non-negative number" });
        updates.agreedClearingRate = String(parsed);
      }
    }
    const [updated] = await db
      .update(clientsTable)
      .set(updates)
      .where(eq(clientsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Client not found" });
    if (name !== undefined) {
      await db.update(containersTable)
        .set({ customerName: updated.name, updatedAt: new Date() })
        .where(eq(containersTable.clientId, id));
    }
    return res.json({
      ...updated,
      agreedClearingRate: updated.agreedClearingRate != null ? parseFloat(updated.agreedClearingRate) : null,
      creditBalance: parseFloat(updated.creditBalance ?? "0"),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.delete("/clients/:id", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    const [_existing] = await db.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, id));
    if (!_existing || !userCanAccessBranch(req, _existing.branchId)) return res.status(404).json({ error: "Client not found" });
    await db.transaction(async tx => {
      await tx.update(shipmentsTable).set({ clientId: null }).where(eq(shipmentsTable.clientId, id));
      await tx.update(containersTable).set({ clientId: null }).where(eq(containersTable.clientId, id));
      await tx.delete(clientsTable).where(eq(clientsTable.id, id));
    });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.patch("/clients/:id/link-container", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    const { containerId } = req.body as { containerId: number };
    if (isNaN(clientId) || !containerId) return res.status(400).json({ error: "Invalid IDs" });
    const [client] = await db.select({ name: clientsTable.name, branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, clientId));
    if (!client || !userCanAccessBranch(req, client.branchId)) return res.status(404).json({ error: "Client not found" });
    const [container] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, containerId));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    if (container.branchId !== client.branchId) return res.status(400).json({ error: "Container and client must belong to the same branch" });
    const updatedContainers = await assignShipmentClient(containerId, container.branchId, req.user!.id,
      clientId, client.name, req.body.confirmShipment === true);
    return res.json({ success: true, updatedContainers });
  } catch (err) {
    if (err instanceof ShipmentClientError) return res.status(409).json({ error: err.message });
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.patch("/containers/:id/unlink-client", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const id = parseInt(String(req.params.id));
    if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });
    const [container] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    const updatedContainers = await assignShipmentClient(id, container.branchId, req.user!.id,
      null, null, req.body?.confirmShipment === true);
    return res.json({ success: true, updatedContainers });
  } catch (err) {
    if (err instanceof ShipmentClientError) return res.status(409).json({ error: err.message });
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.get("/clients/:id/receivables", requireAuth, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    if (isNaN(clientId)) return res.status(400).json({ error: "Invalid ID" });
    const [_c] = await db.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, clientId));
    if (!_c || !userCanAccessBranch(req, _c.branchId)) return res.status(404).json({ error: "Client not found" });
    {
      const _scope = getBranchScope(req);
      if (_scope !== null && _c.branchId !== _scope) return res.status(404).json({ error: "Client not found" });
    }

    const clientInvoices = await db
      .select({
        id: invoicesTable.id,
        invoiceNumber: invoicesTable.invoiceNumber,
        status: invoicesTable.status,
        containerId: invoicesTable.containerId,
        subtotal: invoicesTable.subtotal,
        vatAmount: invoicesTable.vatAmount,
        total: invoicesTable.total,
        dueDate: invoicesTable.dueDate,
        createdAt: invoicesTable.createdAt,
      })
      .from(invoicesTable)
      .where(eq(invoicesTable.clientId, clientId))
      .orderBy(desc(invoicesTable.createdAt));

    const invoiceIds = clientInvoices.map(i => i.id);

    const [allPayments, allItems] = await Promise.all([
      invoiceIds.length > 0
        ? db.select().from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, invoiceIds))
        : Promise.resolve([] as Array<{ id: number; invoiceId: number; amount: string; paidAt: Date | null; paymentMethod: string; reference: string; notes: string; bankId: number | null; createdAt: Date }>),
      invoiceIds.length > 0
        ? db.select({
            id: invoiceItemsTable.id,
            invoiceId: invoiceItemsTable.invoiceId,
            containerId: invoiceItemsTable.containerId,
            containerNumber: containersTable.containerNumber,
            description: invoiceItemsTable.description,
            amount: invoiceItemsTable.amount,
            sortOrder: invoiceItemsTable.sortOrder,
          })
          .from(invoiceItemsTable)
          .leftJoin(containersTable, eq(invoiceItemsTable.containerId, containersTable.id))
          .where(inArray(invoiceItemsTable.invoiceId, invoiceIds))
          .orderBy(invoiceItemsTable.sortOrder)
        : Promise.resolve([] as Array<{ id: number; invoiceId: number; containerId: number | null; containerNumber: string | null; description: string; amount: string; sortOrder: number }>),
    ]);

    const paymentsByInvoice = new Map<number, typeof allPayments>();
    for (const p of allPayments) {
      if (!paymentsByInvoice.has(p.invoiceId)) paymentsByInvoice.set(p.invoiceId, []);
      paymentsByInvoice.get(p.invoiceId)!.push(p);
    }

    const itemsByInvoice = new Map<number, typeof allItems>();
    for (const item of allItems) {
      if (!itemsByInvoice.has(item.invoiceId)) itemsByInvoice.set(item.invoiceId, []);
      itemsByInvoice.get(item.invoiceId)!.push(item);
    }

    let totalInvoiced = 0;
    let totalCollected = 0;

    const invoices = clientInvoices.map(inv => {
      const total = parseFloat(inv.total ?? "0");
      const payments = paymentsByInvoice.get(inv.id) ?? [];
      const paid = payments.reduce((s, p) => s + parseFloat(p.amount ?? "0"), 0);
      const outstanding = Math.max(0, total - paid);
      if (isInvoiceFinanciallyActive(inv.status)) {
        totalInvoiced += total;
        totalCollected += paid;
      }
      const items = (itemsByInvoice.get(inv.id) ?? []).map(it => ({
        id: it.id,
        containerId: it.containerId ?? null,
        containerNumber: it.containerNumber ?? null,
        description: it.description,
        amount: parseFloat(it.amount ?? "0"),
        sortOrder: it.sortOrder,
      }));
      return {
        id: inv.id,
        invoiceNumber: inv.invoiceNumber,
        status: inv.status,
        containerId: inv.containerId ?? null,
        containerNumber: items.length === 1 ? (items[0].containerNumber ?? null) : null,
        subtotal: parseFloat(inv.subtotal ?? "0"),
        vatAmount: parseFloat(inv.vatAmount ?? "0"),
        total,
        paid,
        outstanding,
        dueDate: inv.dueDate ?? null,
        createdAt: inv.createdAt instanceof Date ? inv.createdAt.toISOString() : inv.createdAt,
        payments: payments.map(p => ({
          id: p.id,
          amount: parseFloat(p.amount ?? "0"),
          paidAt: p.paidAt instanceof Date ? p.paidAt.toISOString() : p.paidAt,
          paymentMethod: p.paymentMethod,
          reference: p.reference,
          notes: p.notes,
        })),
        items,
      };
    });

    // Build invoice items lookup for payment history (containerId -> first item containers per invoice)
    const invoiceContainersMap = new Map<number, Array<{ containerId: number; containerNumber: string | null }>>();
    for (const [invId, items] of itemsByInvoice) {
      invoiceContainersMap.set(
        invId,
        items.filter(it => it.containerId != null).map(it => ({
          containerId: it.containerId as number,
          containerNumber: it.containerNumber ?? null,
        }))
      );
    }

    // Build consolidated payment history sorted by paidAt
    const paymentHistory: Array<{
      id: number; amount: number; paidAt: string; paymentMethod: string | null;
      reference: string | null; notes: string | null; invoiceId: number;
      invoiceNumber: string; containerId: number | null; containerNumber: string | null;
      containers: Array<{ containerId: number; containerNumber: string | null }>;
    }> = [];
    for (const inv of clientInvoices) {
      const payments = paymentsByInvoice.get(inv.id) ?? [];
      const containers = invoiceContainersMap.get(inv.id) ?? [];
      for (const p of payments) {
        paymentHistory.push({
          id: p.id,
          amount: parseFloat(p.amount ?? "0"),
          paidAt: p.paidAt instanceof Date ? p.paidAt.toISOString() : p.paidAt ?? "",
          paymentMethod: p.paymentMethod ?? null,
          reference: p.reference ?? null,
          notes: p.notes ?? null,
          invoiceId: inv.id,
          invoiceNumber: inv.invoiceNumber ?? "",
          containerId: inv.containerId ?? null,
          containerNumber: containers.length === 1 ? (containers[0].containerNumber ?? null) : null,
          containers,
        });
      }
    }
    paymentHistory.sort((a, b) => new Date(a.paidAt).getTime() - new Date(b.paidAt).getTime());

    return res.json({
      totalInvoiced,
      totalCollected,
      totalOutstanding: Math.max(0, totalInvoiced - totalCollected),
      invoices,
      paymentHistory,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.post("/clients/bulk", requireAuth, async (req: AuthRequest, res) => {
  try {
    const targetBranchId = resolveCreateBranch(req, res, req.body.branchId);
    if (targetBranchId === null) return;
    const { rows } = req.body as { rows: Array<{ name: string; contactName?: string; contactEmail?: string; contactPhone?: string; address?: string; notes?: string; agreedClearingRate?: string | number | null }> };
    if (!Array.isArray(rows)) return res.status(400).json({ error: "rows must be an array" });
    let created = 0;
    const duplicates: string[] = [];
    const errors: string[] = [];
    const seenInFile = new Set<string>();
    for (const row of rows) {
      if (!row.name?.trim()) { errors.push(`Skipped row with missing name`); continue; }
      // Retest batch 2 (RT-10): a name repeated in the file or already saved is listed, not created.
      const key = normalClientName(row.name);
      if (seenInFile.has(key) || await clientNameTaken(targetBranchId, row.name)) { duplicates.push(row.name.trim()); seenInFile.add(key); continue; }
      seenInFile.add(key);
      // Retest batch 4 (RT-11): optional agreed clearing rate from the template.
      let rate: string | null = null;
      if (row.agreedClearingRate != null && String(row.agreedClearingRate).trim() !== "") {
        const parsed = parseFloat(String(row.agreedClearingRate).replace(/[,\s₦]/g, ""));
        if (isNaN(parsed) || parsed < 0) { errors.push(`"${row.name.trim()}": agreed clearing rate must be a number of 0 or more`); continue; }
        rate = String(parsed);
      }
      try {
        await db.insert(clientsTable).values({
          name: row.name.trim(),
          contactName: row.contactName ?? "",
          contactEmail: row.contactEmail ?? "",
          contactPhone: row.contactPhone ?? "",
          address: row.address ?? "",
          notes: row.notes ?? "",
          agreedClearingRate: rate,
          branchId: targetBranchId,
        });
        created++;
      } catch (err: any) {
        if (isUniqueViolation(err)) {
          duplicates.push(row.name);
        } else {
          errors.push(`Error for "${row.name}": ${err.message}`);
        }
      }
    }
    return res.json({ created, duplicates, errors });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ─── Wallet / Deposits ─────────────────────────────────────────────────────

clientsRouter.get("/clients/:id/deposits", requireAuth, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    if (isNaN(clientId)) return res.status(400).json({ error: "Invalid ID" });
    const [_c] = await db.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, clientId));
    if (!_c || !userCanAccessBranch(req, _c.branchId)) return res.status(404).json({ error: "Client not found" });
    {
      const _scope = getBranchScope(req);
      if (_scope !== null && _c.branchId !== _scope) return res.status(404).json({ error: "Client not found" });
    }
    const deposits = await db
      .select({
        id: clientDepositsTable.id,
        clientId: clientDepositsTable.clientId,
        amount: clientDepositsTable.amount,
        paymentMethod: clientDepositsTable.paymentMethod,
        reference: clientDepositsTable.reference,
        notes: clientDepositsTable.notes,
        bankId: clientDepositsTable.bankId,
        bankName: banksTable.name,
        allocatedInvoiceId: clientDepositsTable.allocatedInvoiceId,
        allocatedAmount: clientDepositsTable.allocatedAmount,
        allocatedInvoiceNumber: invoicesTable.invoiceNumber,
        createdAt: clientDepositsTable.createdAt,
      })
      .from(clientDepositsTable)
      .leftJoin(banksTable, eq(clientDepositsTable.bankId, banksTable.id))
      .leftJoin(invoicesTable, eq(clientDepositsTable.allocatedInvoiceId, invoicesTable.id))
      .where(eq(clientDepositsTable.clientId, clientId))
      .orderBy(desc(clientDepositsTable.createdAt));
    return res.json(deposits.map(d => {
      const amount = parseFloat(d.amount);
      const allocatedAmount = parseFloat(d.allocatedAmount ?? "0");
      return {
        id: d.id,
        clientId: d.clientId,
        amount,
        paymentMethod: d.paymentMethod,
        reference: d.reference ?? null,
        notes: d.notes ?? null,
        bankId: d.bankId ?? null,
        bankName: d.bankName ?? null,
        allocatedInvoiceId: d.allocatedInvoiceId ?? null,
        allocatedInvoiceNumber: d.allocatedInvoiceNumber ?? null,
        allocatedAmount,
        remainingAmount: amount - allocatedAmount,
        createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : d.createdAt,
      };
    }));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

const ALLOWED_PAYMENT_METHODS = ["Cash", "Bank Transfer", "Cheque"] as const;

// Retest batch 3 (owner Q4, RT-40): the Accounts Officer may record customer deposits;
// removing or allocating them stays with the Branch Admin and above.
clientsRouter.post("/clients/:id/deposits", requireFinanceAccess, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    if (isNaN(clientId)) return res.status(400).json({ error: "Invalid ID" });
    const { amount, paymentMethod, reference, notes, bankId } = req.body ?? {};
    const receiptAmount = settlementAmount(amount);
    if (receiptAmount === null) {
      return res.status(400).json({ error: "Amount must be positive with at most two decimal places" });
    }
    if (!paymentMethod || !ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      return res.status(400).json({ error: `Payment method must be one of: ${ALLOWED_PAYMENT_METHODS.join(", ")}` });
    }
    const _scope = getBranchScope(req);
    if (_scope === null && req.user?.role === "super_admin") {
      return res.status(400).json({ error: "Select a specific branch from the switcher before recording a deposit." });
    }
    const [client] = await db.select({ branchId: clientsTable.branchId }).from(clientsTable).where(eq(clientsTable.id, clientId));
    if (!client) return res.status(404).json({ error: "Client not found" });
    if (!userCanAccessBranch(req, client.branchId)) {
      return res.status(404).json({ error: "Client not found" });
    }
    if (bankId) {
      const [bk] = await db.select({ branchId: banksTable.branchId }).from(banksTable).where(eq(banksTable.id, Number(bankId)));
      if (!bk) return res.status(400).json({ error: "Selected bank does not exist." });
      if (bk.branchId !== client.branchId) {
        return res.status(400).json({ error: "Selected bank belongs to a different branch than the client." });
      }
    }
    // Fix 23 (owner approved 2026-12-23): refuse a repeated deposit reference in the same
    // branch (like the bank screens), checked under a branch lock so a double click cannot save twice.
    const cleanReference = typeof reference === "string" && reference.trim() ? reference.trim() : null;
    const deposit = await db.transaction(async (tx) => {
      if (cleanReference) {
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`client_deposit_reference:${client.branchId}`}))`);
        const existing = await tx.execute(sql`SELECT id FROM client_deposits WHERE branch_id = ${client.branchId} AND lower(trim(reference)) = lower(${cleanReference}) LIMIT 1`);
        if (existing.rows.length > 0) return null;
      }
      const [row] = await tx.insert(clientDepositsTable).values({
        clientId,
        amount: receiptAmount.toFixed(2),
        paymentMethod,
        reference: cleanReference,
        notes: notes ?? null,
        bankId: bankId ?? null,
        branchId: client.branchId,
      }).returning();
      return row;
    });
    if (!deposit) return res.status(409).json({ error: `A deposit with reference "${cleanReference}" already exists in this branch.`, code: "DUPLICATE_DEPOSIT_REFERENCE" });
    let bankName: string | null = null;
    if (deposit.bankId) {
      const [bank] = await db.select({ name: banksTable.name }).from(banksTable).where(eq(banksTable.id, deposit.bankId));
      bankName = bank?.name ?? null;
    }
    const depositAmount = parseFloat(deposit.amount);
    const allocatedAmount = parseFloat(deposit.allocatedAmount ?? "0");
    return res.status(201).json({
      id: deposit.id,
      clientId: deposit.clientId,
      amount: depositAmount,
      paymentMethod: deposit.paymentMethod,
      reference: deposit.reference ?? null,
      notes: deposit.notes ?? null,
      bankId: deposit.bankId ?? null,
      bankName,
      allocatedInvoiceId: null,
      allocatedInvoiceNumber: null,
      allocatedAmount,
      remainingAmount: depositAmount - allocatedAmount,
      createdAt: deposit.createdAt instanceof Date ? deposit.createdAt.toISOString() : deposit.createdAt,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.delete("/clients/:id/deposits/:depositId", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    const depositId = parseInt(String(req.params.depositId));
    if (isNaN(clientId) || isNaN(depositId)) return res.status(400).json({ error: "Invalid ID" });
    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`SELECT id FROM client_deposits WHERE id = ${depositId} FOR UPDATE`);
      const [existing] = await tx.select().from(clientDepositsTable).where(eq(clientDepositsTable.id, depositId));
      if (!existing || existing.clientId !== clientId || !userCanAccessBranch(req, existing.branchId)) {
        return { code: 404, error: "Deposit not found" };
      }
      if (getBranchScope(req) === null && req.user?.role === "super_admin") {
        return { code: 400, error: "Select a specific branch from the switcher before deleting a deposit." };
      }
      if (Number(existing.allocatedAmount) > 0) {
        return { code: 400, error: "Cannot remove a deposit that has been allocated to an invoice." };
      }
      const [linked] = await tx.select({ id: invoicePaymentsTable.id }).from(invoicePaymentsTable)
        .where(eq(invoicePaymentsTable.sourceDepositId, depositId)).limit(1);
      if (linked) return { code: 409, error: "This receipt has invoice settlement history and must be retained, even after reversal." };
      await tx.delete(clientDepositsTable).where(eq(clientDepositsTable.id, depositId));
      return { code: 200, error: null };
    });
    if (result.error) return res.status(result.code).json({ error: result.error });
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// ─── Deposit Allocation ─────────────────────────────────────────────────────

clientsRouter.post("/client-deposits/:id/allocate", requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const depositId = parseInt(String(req.params.id));
    if (isNaN(depositId)) return res.status(400).json({ error: "Invalid deposit ID" });

    const { invoiceId, amount: rawAmount, requestKey: rawKey } = (req.body ?? {}) as { invoiceId: number; amount: number; requestKey?: string };
    if (!Number.isInteger(invoiceId) || invoiceId <= 0) return res.status(400).json({ error: "invoiceId is required" });
    const allocationAmount = settlementAmount(rawAmount);
    const requestKey = settlementRequestKey(rawKey);
    if (allocationAmount === null || requestKey === false) {
      return res.status(400).json({ error: "Use a positive amount with at most two decimals and a valid request key" });
    }

    const _scope = getBranchScope(req);
    if (_scope === null && req.user?.role === "super_admin") {
      return res.status(400).json({ error: "Select a specific branch from the switcher before allocating a deposit." });
    }
    const result = await db.transaction(async (tx) => {
      if (requestKey) await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${requestKey}, 0))`);
      // Every settlement locks the invoice first; deposit locking serializes
      // applications to different invoices that consume the same receipt.
      await tx.execute(sql`SELECT id FROM invoices WHERE id = ${invoiceId} FOR UPDATE`);
      await tx.execute(sql`SELECT id FROM client_deposits WHERE id = ${depositId} FOR UPDATE`);
      const [inv] = await tx.select().from(invoicesTable).where(eq(invoicesTable.id, invoiceId));
      const [deposit] = await tx.select().from(clientDepositsTable).where(eq(clientDepositsTable.id, depositId));
      if (!inv || !userCanAccessBranch(req, inv.branchId)) return { error: { code: 404, message: "Invoice not found" } };
      if (!deposit || !userCanAccessBranch(req, deposit.branchId)) return { error: { code: 404, message: "Deposit not found" } };
      if (inv.clientId !== deposit.clientId || inv.branchId !== deposit.branchId) return { error: { code: 400, message: "Deposit and invoice must belong to the same client and branch" } };

      const alreadyAllocated = Number(deposit.allocatedAmount);
      const remainingOnDeposit = Math.round((Number(deposit.amount) - alreadyAllocated) * 100) / 100;
      if (requestKey) {
        const [prior] = await tx.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.settlementRequestKey, requestKey));
        if (prior) {
          if (prior.invoiceId !== invoiceId || prior.sourceDepositId !== depositId || prior.paymentMethod !== "deposit" || Number(prior.settlementRequestAmount) !== allocationAmount) return { error: { code: 409, message: "Request key was already used for another settlement" } };
          return { ok: { success: true, depositId, invoiceId, allocationAmount: Number(prior.amount), remainingOnDeposit, replayed: true } };
        }
      }
      if (!isInvoiceFinanciallyActive(inv.status)) return { error: { code: 400, message: "Cannot allocate a deposit against a draft, cancelled, or written-off invoice" } };
      if (allocationAmount > remainingOnDeposit) return { error: { code: 400, message: "Allocation amount exceeds the deposit's remaining balance" } };
      const payments = await tx.select().from(invoicePaymentsTable).where(eq(invoicePaymentsTable.invoiceId, invoiceId));
      const totalPaid = payments.reduce((sum, row) => sum + Number(row.amount), 0);
      const invoiceTotal = Number(inv.total);
      const outstanding = Math.round(Math.max(0, invoiceTotal - totalPaid) * 100) / 100;
      if (allocationAmount > outstanding) return { error: { code: 400, message: "Allocation amount exceeds invoice outstanding balance" } };
      await tx.insert(invoicePaymentsTable).values({
        invoiceId,
        amount: allocationAmount.toFixed(2),
        paymentMethod: "deposit",
        sourceDepositId: depositId,
        settlementRequestKey: requestKey,
        settlementRequestAmount: requestKey ? allocationAmount.toFixed(2) : null,
        reference: deposit.reference ?? "",
        notes: `Applied from deposit #${depositId}${deposit.notes ? ` — ${deposit.notes}` : ""}`,
        paidAt: new Date(),
        bankId: null,
        branchId: inv.branchId,
      });

      const newAllocated = alreadyAllocated + allocationAmount;
      await tx.update(clientDepositsTable)
        .set({ allocatedAmount: newAllocated.toFixed(2), allocatedInvoiceId: invoiceId })
        .where(eq(clientDepositsTable.id, depositId));

      await tx.update(invoicesTable)
        .set({ status: getEffectiveInvoiceStatus({ status: inv.status, total: invoiceTotal, totalPaid: totalPaid + allocationAmount, dueDate: inv.dueDate }), updatedAt: new Date() })
        .where(eq(invoicesTable.id, invoiceId));
      await tx.insert(invoiceAuditLogTable).values({ invoiceId, branchId: inv.branchId, action: "deposit_applied", details: `Deposit #${depositId}: ${allocationAmount.toFixed(2)} applied without new cash`, performedBy: req.user?.id ?? null });
      return { ok: { success: true, depositId, invoiceId, allocationAmount, remainingOnDeposit: Math.round((remainingOnDeposit - allocationAmount) * 100) / 100, replayed: false } };
    });
    if (result.error) return res.status(result.error.code).json({ error: result.error.message });
    return res.json(result.ok);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.get("/clients/:id/wallet-summary", requireAuth, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    if (isNaN(clientId)) return res.status(400).json({ error: "Invalid ID" });

    const [clientRow] = await db.select().from(clientsTable).where(eq(clientsTable.id, clientId));
    if (!clientRow || !userCanAccessBranch(req, clientRow.branchId)) return res.status(404).json({ error: "Client not found" });
    {
      const _scope = getBranchScope(req);
      if (_scope !== null && clientRow.branchId !== _scope) return res.status(404).json({ error: "Client not found" });
    }

    const resetAt: Date | null = clientRow.walletResetAt ?? null;

    const depositFilter = resetAt
      ? and(eq(clientDepositsTable.clientId, clientId), gte(clientDepositsTable.createdAt, resetAt))
      : eq(clientDepositsTable.clientId, clientId);

    const [depositSumRow] = await db
      .select({ total: sum(clientDepositsTable.amount) })
      .from(clientDepositsTable)
      .where(depositFilter);
    const totalDeposited = parseFloat(depositSumRow?.total ?? "0");

    const walletInvoices = await db.select({ total: invoicesTable.total, status: invoicesTable.status })
      .from(invoicesTable)
      .where(resetAt
        ? and(eq(invoicesTable.clientId, clientId), gte(invoicesTable.createdAt, resetAt))
        : eq(invoicesTable.clientId, clientId));
    const totalExpenses = walletInvoices
      .filter((invoice) => isInvoiceFinanciallyActive(invoice.status))
      .reduce((total, invoice) => total + parseFloat(invoice.total ?? "0"), 0);

    // Unallocated deposits: amount - allocatedAmount > 0 (ignore wallet reset for unallocated — show true picture)
    const allDeposits = await db
      .select({ amount: clientDepositsTable.amount, allocatedAmount: clientDepositsTable.allocatedAmount })
      .from(clientDepositsTable)
      .where(eq(clientDepositsTable.clientId, clientId));
    const unallocatedDeposits = allDeposits.reduce((s, d) => {
      const amt = parseFloat(d.amount ?? "0");
      const alloc = parseFloat(d.allocatedAmount ?? "0");
      return s + Math.max(0, amt - alloc);
    }, 0);

    const creditBalance = parseFloat(clientRow.creditBalance ?? "0");

    // Fix 24 (owner approved 2026-12-24): the old balance was "deposits minus every invoice
    // issued", which ignored direct bank/cash payments, credit notes and write-offs, so a
    // fully paid client looked overdrawn. Use the same "still owed" sum as the client list:
    // each active invoice's total minus everything recorded against it.
    const clientInvoices = await db.select({ id: invoicesTable.id, total: invoicesTable.total, status: invoicesTable.status })
      .from(invoicesTable).where(eq(invoicesTable.clientId, clientId));
    const activeInvoices = clientInvoices.filter((invoice) => isInvoiceFinanciallyActive(invoice.status));
    const invoicePayments = activeInvoices.length
      ? await db.select({ invoiceId: invoicePaymentsTable.invoiceId, amount: invoicePaymentsTable.amount })
          .from(invoicePaymentsTable).where(inArray(invoicePaymentsTable.invoiceId, activeInvoices.map((invoice) => invoice.id)))
      : [];
    const paidByInvoice = new Map<number, number>();
    for (const payment of invoicePayments) paidByInvoice.set(payment.invoiceId, (paidByInvoice.get(payment.invoiceId) ?? 0) + parseFloat(payment.amount ?? "0"));
    const stillOwed = Math.round(activeInvoices.reduce((total, invoice) =>
      total + Math.max(0, parseFloat(invoice.total ?? "0") - (paidByInvoice.get(invoice.id) ?? 0)), 0) * 100) / 100;

    return res.json({
      totalDeposited,
      totalExpenses,
      stillOwed,
      balance: Math.round((unallocatedDeposits + creditBalance - stillOwed) * 100) / 100,
      walletResetAt: resetAt ? resetAt.toISOString() : null,
      unallocatedDeposits,
      creditBalance,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

clientsRouter.post("/clients/:id/wallet/reset", requireAuth, requireBranchAdminOrAbove, async (req: AuthRequest, res) => {
  try {
    const clientId = parseInt(String(req.params.id));
    if (isNaN(clientId)) return res.status(400).json({ error: "Invalid ID" });

    const [clientRow] = await db.select().from(clientsTable).where(eq(clientsTable.id, clientId));
    if (!clientRow || !userCanAccessBranch(req, clientRow.branchId)) return res.status(404).json({ error: "Client not found" });
    {
      const _scope = getBranchScope(req);
      if (_scope !== null && clientRow.branchId !== _scope) return res.status(404).json({ error: "Client not found" });
    }

    const { adminPassword } = req.body as { adminPassword?: string };
    if (!adminPassword || adminPassword.trim() === "") {
      return res.status(400).json({ error: "Admin password is required to reset wallet" });
    }

    const adminUser = req.user;
    if (!adminUser) return res.status(401).json({ error: "Not authenticated" });

    const [userRow] = await db.select().from(usersTable).where(eq(usersTable.id, adminUser.id));
    if (!userRow) return res.status(401).json({ error: "User not found" });

    const passwordMatch = await verifyPassword(adminPassword, userRow.passwordHash);
    if (!passwordMatch) return res.status(403).json({ error: "Incorrect password" });

    const now = new Date();

    // Fetch unallocated deposits before reset for count/audit
    const deposits = await db.select().from(clientDepositsTable).where(eq(clientDepositsTable.clientId, clientId));
    const unallocatedDeposits = deposits.filter(d => parseFloat(d.allocatedAmount ?? "0") < parseFloat(d.amount ?? "0"));

    await db.transaction(async (tx) => {
      // Void remaining balance on all unallocated/partial deposits
      for (const dep of unallocatedDeposits) {
        await tx.update(clientDepositsTable)
          .set({ allocatedAmount: dep.amount, notes: (dep.notes ? dep.notes + " | " : "") + `[VOIDED by wallet reset ${now.toISOString()} by user #${adminUser.id}]` })
          .where(eq(clientDepositsTable.id, dep.id));
      }

      // Append audit note to client record
      const auditLine = `[WALLET RESET ${now.toISOString()} by user #${adminUser.id} (${userRow.email})] — creditBalance zeroed; ${unallocatedDeposits.length} unallocated deposit(s) voided`;
      await tx.update(clientsTable)
        .set({
          walletResetAt: now,
          creditBalance: "0",
          notes: sql`CASE WHEN ${clientsTable.notes} = '' THEN ${auditLine} ELSE ${clientsTable.notes} || E'\n' || ${auditLine} END`,
        })
        .where(eq(clientsTable.id, clientId));
    });

    return res.json({ success: true, walletResetAt: now.toISOString(), depositVoided: unallocatedDeposits.length });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});
