import { sql, type SQL } from "drizzle-orm";
import { accountingEnabled } from "./accounting-rules.js";
import { financialDateKey } from "./financial-reporting.js";

type Executor = { execute(query: SQL): Promise<{ rows: Record<string, unknown>[] }> };

export const POST_INVOICE_FIRST_MESSAGE =
  "This invoice is not in the accounting books yet. Ask the accountant to post the invoice first, then try again.";

// Retest batch 6 (RT-48): in a branch that belongs to an approved accounting book, a
// credit note or write-off on an invoice that was never posted can never be posted
// later. So refuse it until the original invoice is posted. Invoices dated before the
// book's start date (cutover) are covered by opening balances and are not blocked.
// Call while holding the invoice row lock.
export async function invoiceMustBePostedFirst(
  tx: Executor,
  invoice: { id: number; branchId: number; createdAt: Date | string | null },
): Promise<boolean> {
  if (!accountingEnabled()) return false;
  const schema = await tx.execute(sql`SELECT to_regclass('accounting_book_branches') AS relation`);
  if (!schema.rows[0]?.relation) return false;
  const book = (await tx.execute(sql`SELECT b.id, b.policy->>'cutoverDate' AS cutover
    FROM accounting_book_branches bb JOIN accounting_books b ON b.id = bb.book_id
    WHERE bb.branch_id = ${invoice.branchId} AND b.status = 'approved'`)).rows[0];
  if (!book) return false;
  const created = invoice.createdAt ? financialDateKey(new Date(invoice.createdAt)) : null;
  if (typeof book.cutover === "string" && created !== null && created < book.cutover) return false;
  const posted = (await tx.execute(sql`SELECT EXISTS (SELECT 1 FROM accounting_journals
    WHERE book_id = ${book.id} AND branch_id = ${invoice.branchId}
      AND event_key = ${`source:invoice:${invoice.id}:v1`} AND status = 'posted') AS posted`)).rows[0];
  return posted?.posted !== true;
}
