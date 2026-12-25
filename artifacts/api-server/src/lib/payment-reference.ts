import { sql } from "drizzle-orm";

// Retest batch 2 (RT-18, RT-30, RT-41): a bank reference identifies one real bank
// movement, so it may be used only once per branch for each kind of payment.
// A payment that was later reversed frees its reference again, so a payment
// recorded on the wrong record can be reversed and recorded again correctly.

export type PaymentReferenceKind = "duty" | "container_cost" | "invoice";

type Executor = { execute: (query: ReturnType<typeof sql>) => Promise<unknown> };

const rowsOf = (result: unknown): Array<Record<string, unknown>> =>
  (Array.isArray(result) ? result : (result as { rows?: unknown[] })?.rows ?? []) as Array<Record<string, unknown>>;

export function cleanPaymentReference(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

/**
 * Locks the branch's references of this kind for the rest of the transaction and
 * returns a short description of the active payment already using the reference,
 * or null when the reference is free.
 */
export async function findActivePaymentReference(
  tx: Executor,
  kind: PaymentReferenceKind,
  branchId: number,
  reference: string,
): Promise<string | null> {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${`payment_reference:${kind}:${branchId}`}))`);
  if (kind === "duty") {
    const rows = rowsOf(await tx.execute(sql`
      SELECT c.container_number AS label FROM duty_payment_transactions p
      LEFT JOIN containers c ON c.id = p.container_id
      WHERE p.branch_id = ${branchId} AND p.entry_type = 'payment'
        AND lower(trim(p.reference)) = lower(${reference})
        AND NOT EXISTS (SELECT 1 FROM duty_payment_transactions r WHERE r.reversal_of_transaction_id = p.id)
      LIMIT 1`));
    return rows.length ? `a duty payment for container ${rows[0].label ?? "(unknown)"}` : null;
  }
  if (kind === "container_cost") {
    const rows = rowsOf(await tx.execute(sql`
      SELECT c.container_number AS label FROM container_expense_payments p
      LEFT JOIN containers c ON c.id = p.container_id
      WHERE p.branch_id = ${branchId} AND lower(trim(p.reference)) = lower(${reference})
      LIMIT 1`));
    return rows.length ? `a container cost payment for container ${rows[0].label ?? "(unknown)"}` : null;
  }
  const rows = rowsOf(await tx.execute(sql`
    SELECT i.invoice_number AS label FROM invoice_payments p
    LEFT JOIN invoices i ON i.id = p.invoice_id
    WHERE p.branch_id = ${branchId} AND p.entry_type = 'payment'
      AND p.payment_method NOT IN ('deposit', 'credit_note')
      AND lower(trim(p.reference)) = lower(${reference})
      AND NOT EXISTS (SELECT 1 FROM invoice_payments r WHERE r.reversal_of_payment_id = p.id)
    LIMIT 1`));
  return rows.length ? `a payment on invoice ${rows[0].label ?? "(unknown)"}` : null;
}

export function duplicateReferenceMessage(reference: string, usedBy: string): string {
  return `Reference "${reference}" is already used on ${usedBy}. Each bank payment needs its own reference.`;
}

export class DuplicatePaymentReferenceError extends Error {
  readonly status = 409;
  readonly code = "DUPLICATE_PAYMENT_REFERENCE";
}

/** Throws DuplicatePaymentReferenceError when the reference is still in use. */
export async function assertPaymentReferenceFree(
  tx: Executor, kind: PaymentReferenceKind, branchId: number, reference: string | null,
): Promise<void> {
  if (!reference) return;
  const usedBy = await findActivePaymentReference(tx, kind, branchId, reference);
  if (usedBy) throw new DuplicatePaymentReferenceError(duplicateReferenceMessage(reference, usedBy));
}
