import { sql } from "drizzle-orm";

// Fix 18 (owner decision D3, approved 2026-12-23): no payment or transfer may take a
// bank below zero. The balance uses exactly the same sum as the Banks page
// (routes/banks.ts GET /banks): receipts + deposits + transfers in + funds added
// - transfers out - bill payments - container payments - duty payments - schedule payments.
export class InsufficientBankFundsError extends Error {
  readonly code = "INSUFFICIENT_BANK_FUNDS";
  constructor(readonly bankName: string, readonly balance: number, readonly amount: number) {
    super(`Not enough money in ${bankName}: balance ₦${formatNaira(balance)}, payment ₦${formatNaira(amount)}.`);
    this.name = "InsufficientBankFundsError";
  }
}
export class BankNotFoundForPaymentError extends Error {
  constructor() { super("Selected bank does not exist."); this.name = "BankNotFoundForPaymentError"; }
}
function formatNaira(value: number) {
  return value.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

type Executor = { execute: (query: ReturnType<typeof sql>) => Promise<{ rows: unknown[] }> };

export const BANK_BALANCE_SQL = (bankId: number) => sql`
  SELECT
    COALESCE((SELECT SUM(amount) FROM invoice_payments WHERE bank_id = ${bankId}
      AND source_deposit_id IS NULL AND lower(btrim(payment_method)) NOT IN ('credit', 'credit_note', 'deposit')), 0)
  + COALESCE((SELECT SUM(amount) FROM client_deposits WHERE bank_id = ${bankId}), 0)
  + COALESCE((SELECT SUM(amount) FROM bank_transfers WHERE to_bank_id = ${bankId}), 0)
  + COALESCE((SELECT SUM(amount) FROM bank_fund_additions WHERE bank_id = ${bankId}), 0)
  - COALESCE((SELECT SUM(amount) FROM bank_transfers WHERE from_bank_id = ${bankId}), 0)
  - COALESCE((SELECT SUM(amount) FROM expense_payments WHERE bank_id = ${bankId}), 0)
  - COALESCE((SELECT SUM(amount) FROM container_expense_payments WHERE bank_id = ${bankId}), 0)
  - COALESCE((SELECT SUM(amount) FROM duty_payment_transactions WHERE bank_id = ${bankId}), 0)
  - COALESCE((SELECT SUM(amount) FROM payment_schedule_payments WHERE bank_id = ${bankId}), 0)
  AS balance`;

/** Reads a bank's balance (no lock). */
export async function bankBalance(executor: Executor, bankId: number): Promise<number> {
  const result = await executor.execute(BANK_BALANCE_SQL(bankId));
  return Number((result.rows[0] as { balance: string | number } | undefined)?.balance ?? 0);
}

/**
 * Locks the bank row for the rest of the transaction, then refuses the payment if it
 * would take the bank below zero. Call it inside the same transaction that records the
 * payment, before the insert, so two payments at the same moment cannot both pass.
 */
export async function assertBankHasFunds(tx: Executor, bankId: number, amount: number): Promise<void> {
  const locked = await tx.execute(sql`SELECT id, name FROM banks WHERE id = ${bankId} FOR UPDATE`);
  const bank = locked.rows[0] as { id: number; name: string } | undefined;
  if (!bank) throw new BankNotFoundForPaymentError();
  const balance = await bankBalance(tx, bankId);
  if (Math.round(balance * 100) - Math.round(amount * 100) < 0) throw new InsufficientBankFundsError(bank.name, balance, amount);
}

export function bankFundsErrorResponse(err: unknown): { status: number; body: { error: string; code: string } } | null {
  if (err instanceof InsufficientBankFundsError) return { status: 409, body: { error: err.message, code: err.code } };
  if (err instanceof BankNotFoundForPaymentError) return { status: 400, body: { error: err.message, code: "BANK_NOT_FOUND" } };
  return null;
}
