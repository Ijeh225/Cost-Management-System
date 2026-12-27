import { Router } from "express";
import { z } from "zod";
import { db, pool } from "@workspace/db";
import { bankBalance } from "../lib/bank-balance.js";
import { sourceCandidates } from "../lib/accounting-source-candidates.js";
import { SOURCE_REVIEW_KINDS } from "../lib/accounting-source-review.js";
import { requireSuperAdmin, type AuthRequest } from "../lib/auth.js";
import { ACCOUNTING_PERMISSIONS, AccountingError, accountingEnabled } from "../lib/accounting-rules.js";
import { NativeAccounting } from "../lib/native-accounting.js";

// Fix 28 (owner approved 2026-12-22): the owner gives and removes named accounting
// rights from a screen. Every change goes through NativeAccounting.grantAccess /
// revokeAccess, which check the owner, refuse rights outside a person's branch,
// require a written reason and record the change in accounting_audit.
export const accountingAccessRouter = Router();
const engine = new NativeAccounting(pool);
const positive = z.number().int().positive().refine(Number.isSafeInteger);
const change = z.object({
  bookId: positive, branchId: positive, userId: positive,
  permission: z.enum(ACCOUNTING_PERMISSIONS),
  reason: z.string().trim().min(1).max(2000),
}).strict();

function failed(res: import("express").Response, error: unknown) {
  if (error instanceof z.ZodError) return res.status(400).json({ error: "Choose a book, branch, person, right and write a reason.", code: "INVALID_REQUEST" });
  if (error instanceof AccountingError) {
    const status = error.code === "FORBIDDEN" ? 403 : error.code === "NOT_FOUND" ? 404 : error.code === "ACCOUNTING_DISABLED" ? 503 : 400;
    return res.status(status).json({ error: error.message, code: error.code });
  }
  console.error("[accounting access]", error);
  return res.status(500).json({ error: "Unable to complete the accounting access request", code: "ACCOUNTING_UNAVAILABLE" });
}

accountingAccessRouter.use("/accounting/access", requireSuperAdmin, (_req, res, next) => { res.setHeader("Cache-Control", "no-store"); next(); });

accountingAccessRouter.get("/accounting/access", async (_req: AuthRequest, res) => {
  try {
    if (!accountingEnabled()) return res.json({ status: "inactive", books: [], permissions: ACCOUNTING_PERMISSIONS });
    const books = (await pool.query(`SELECT b.id, b.name, b.currency, b.status,
        COALESCE(json_agg(json_build_object('id', br.id, 'name', br.name) ORDER BY br.name) FILTER (WHERE br.id IS NOT NULL), '[]') AS branches
      FROM accounting_books b LEFT JOIN accounting_book_branches ab ON ab.book_id = b.id LEFT JOIN branches br ON br.id = ab.branch_id
      GROUP BY b.id ORDER BY b.id`)).rows;
    const grants = (await pool.query(`SELECT g.book_id AS "bookId", g.branch_id AS "branchId", g.user_id AS "userId", u.name AS "userName",
        u.email AS "userEmail", u.is_active AS "userActive", g.permission, g.evidence AS reason, gb.name AS "grantedByName"
      FROM accounting_grants g JOIN users u ON u.id = g.user_id JOIN users gb ON gb.id = g.granted_by
      ORDER BY g.book_id, g.branch_id, u.name, g.permission`)).rows;
    const users = (await pool.query(`SELECT id, name, email, branch_id AS "branchId", authority_level AS "authorityLevel", job_function AS "jobFunction"
      FROM users WHERE is_active ORDER BY name`)).rows;
    const history = (await pool.query(`SELECT a.id, a.book_id AS "bookId", a.branch_id AS "branchId", a.action, a.reason, a.created_at AS "createdAt", u.name AS "actorName"
      FROM accounting_audit a JOIN users u ON u.id = a.actor_id WHERE a.action IN ('access_granted', 'access_revoked', 'branch_linked', 'bank_line_linked', 'account_created', 'period_created', 'period_closed', 'period_reopened')
      ORDER BY a.id DESC LIMIT 100`)).rows;
    const periods = (await pool.query(`SELECT id, book_id AS "bookId", name, starts_on::text AS "from", ends_on::text AS "to", status
      FROM accounting_periods ORDER BY book_id, starts_on, id`)).rows;
    const branches = (await pool.query(`SELECT b.id, b.name, ab.book_id AS "bookId" FROM branches b
      LEFT JOIN accounting_book_branches ab ON ab.branch_id = b.id WHERE b.is_active ORDER BY b.name`)).rows;
    const accounts = (await pool.query(`SELECT id, book_id AS "bookId", code, name FROM accounting_accounts WHERE category='asset' AND active ORDER BY book_id, code`)).rows;
    const bankLines = [];
    for (const book of books as { id: number }[]) bankLines.push(...await bookBankLines(book.id));
    return res.json({ status: "active", permissions: ACCOUNTING_PERMISSIONS, books, grants, users, history, periods, branches, accounts, bankLines });
  } catch (error) { return failed(res, error); }
});

accountingAccessRouter.post("/accounting/access/grant", async (req: AuthRequest, res) => {
  try {
    const body = change.parse(req.body);
    await engine.grantAccess(body.bookId, body.branchId, req.user!.id, body.userId, body.permission, body.reason);
    return res.status(201).json({ ok: true });
  } catch (error) { return failed(res, error); }
});

accountingAccessRouter.post("/accounting/access/revoke", async (req: AuthRequest, res) => {
  try {
    const body = change.parse(req.body);
    await engine.revokeAccess(body.bookId, body.branchId, req.user!.id, body.userId, body.permission, body.reason);
    return res.json({ ok: true });
  } catch (error) { return failed(res, error); }
});

// Bank lines fix (owner approved 2026-12-27): every bank in the book's branches, its ledger line,
// its money in the app, its money in the books, the gap, and how many of its items are not
// posted yet (from the book start date).
async function bookBankLines(bookId: number) {
  const banks = (await pool.query(`SELECT b.id AS "bankId", b.name AS "bankName", b.branch_id AS "branchId", br.name AS "branchName",
      l.account_id AS "accountId", a.code AS "accountCode", a.name AS "accountName", l.created_at AS "linkedAt",
      COALESCE((SELECT SUM(jl.debit_minor - jl.credit_minor) FROM accounting_journal_lines jl JOIN accounting_journals j ON j.id = jl.journal_id AND j.book_id = jl.book_id
        WHERE jl.book_id = $1 AND jl.account_id = l.account_id AND j.status = 'posted'), 0)::bigint AS "booksMinor"
    FROM banks b JOIN accounting_book_branches ab ON ab.branch_id = b.branch_id AND ab.book_id = $1 JOIN branches br ON br.id = b.branch_id
    LEFT JOIN accounting_bank_links l ON l.book_id = $1 AND l.bank_id = b.id LEFT JOIN accounting_accounts a ON a.id = l.account_id
    WHERE b.is_active ORDER BY br.name, b.name`, [bookId])).rows;
  if (banks.length === 0) return [];
  const cutover = String((await pool.query(`SELECT policy->>'cutoverDate' AS d FROM accounting_books WHERE id = $1`, [bookId])).rows[0]?.d ?? "1900-01-01");
  const waiting = new Map<number, number>();
  const add = (bankId: number) => waiting.set(bankId, (waiting.get(bankId) ?? 0) + 1);
  const client = await pool.connect();
  try {
    for (const branchId of [...new Set(banks.map(b => Number(b.branchId)))]) {
      for (const kind of SOURCE_REVIEW_KINDS) {
        for (const c of (await sourceCandidates(client, bookId, branchId, kind)).candidates)
          if (c.journalStatus !== "posted" && c.date >= cutover) c.bankIds.forEach(add);
      }
      const direct = (await client.query(`SELECT bank_id FROM container_expense_payments p WHERE p.branch_id = $2 AND p.bank_id IS NOT NULL
          AND (p.paid_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date >= $3::date
          AND NOT EXISTS (SELECT 1 FROM accounting_journals j WHERE j.book_id = $1 AND j.status = 'posted' AND j.event_key = 'source:container_payment:' || p.id || ':v1')
        UNION ALL SELECT bank_id FROM duty_payment_transactions d WHERE d.branch_id = $2 AND d.bank_id IS NOT NULL
          AND (d.paid_at AT TIME ZONE 'UTC' AT TIME ZONE 'Africa/Lagos')::date >= $3::date
          AND NOT EXISTS (SELECT 1 FROM accounting_journals j WHERE j.book_id = $1 AND j.status = 'posted' AND j.event_key = 'source:duty_payment:' || d.id || ':v1')`,
        [bookId, branchId, cutover])).rows;
      direct.forEach(r => add(Number(r.bank_id)));
    }
  } finally { client.release(); }
  const out = [];
  for (const b of banks) {
    const appMinor = Math.round((await bankBalance(db, Number(b.bankId))) * 100);
    const booksMinor = b.accountId == null ? null : Number(b.booksMinor);
    out.push({ bookId, bankId: Number(b.bankId), bankName: b.bankName, branchId: Number(b.branchId), branchName: b.branchName,
      accountId: b.accountId == null ? null : Number(b.accountId), accountCode: b.accountCode ?? null, accountName: b.accountName ?? null, linkedAt: b.linkedAt ?? null,
      appBalance: (appMinor / 100).toFixed(2), booksBalance: booksMinor == null ? null : (booksMinor / 100).toFixed(2),
      gap: booksMinor == null ? null : ((appMinor - booksMinor) / 100).toFixed(2), waiting: waiting.get(Number(b.bankId)) ?? 0 });
  }
  return out;
}
const bankLink = z.object({ bankId: positive, accountId: positive, reason: z.string().trim().min(1).max(2000) }).strict();
accountingAccessRouter.post("/accounting/access/books/:bookId/bank-lines", async (req: AuthRequest, res) => {
  try {
    const bookId = positive.parse(Number(req.params.bookId));
    const body = bankLink.parse(req.body);
    const result = await engine.linkBankLine(bookId, body.bankId, body.accountId, req.user!.id, body.reason);
    return res.status(result.unchanged ? 200 : 201).json({ ok: true, ...result });
  } catch (error) { return failed(res, error); }
});

// Retest batch 6 (RT-4/RT-7): the Owner adds a branch to an accounting book.
const linkBranch = z.object({ branchId: positive, reason: z.string().trim().min(1).max(2000) }).strict();
accountingAccessRouter.post("/accounting/access/books/:bookId/branches", async (req: AuthRequest, res) => {
  try {
    const bookId = positive.parse(Number(req.params.bookId));
    const body = linkBranch.parse(req.body);
    await engine.linkBranch(bookId, body.branchId, req.user!.id, body.reason);
    return res.status(201).json({ ok: true });
  } catch (error) { return failed(res, error); }
});

// Fix 46 (owner approved 2026-12-23): open the next accounting month, and close or
// reopen a month, through the existing createPeriod / changePeriod code (rights,
// close checks and the accounting audit stay there). The next month's dates are
// worked out here so months never overlap or leave gaps.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function nextPeriodDates(lastEnd: string) {
  const [y, m, d] = lastEnd.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d + 1));
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  return { startsOn: iso(start), endsOn: iso(end), name: `${MONTHS[start.getUTCMonth()]} ${start.getUTCFullYear()}` };
}
const openNext = z.object({ bookId: positive, branchId: positive }).strict();
const periodChange = z.object({ bookId: positive, reason: z.string().trim().min(1).max(2000),
  allItemsReviewed: z.boolean().optional(), banksReconciled: z.boolean().optional() }).strict();

accountingAccessRouter.post("/accounting/access/periods/open-next", async (req: AuthRequest, res) => {
  try {
    const body = openNext.parse(req.body);
    const last = (await pool.query(`SELECT max(ends_on)::text AS "lastEnd" FROM accounting_periods WHERE book_id=$1`, [body.bookId])).rows[0]?.lastEnd;
    if (!last) return res.status(400).json({ error: "This book has no first month yet; it is set up with the book itself.", code: "NO_FIRST_PERIOD" });
    const next = nextPeriodDates(last);
    const id = await engine.createPeriod(body.bookId, body.branchId, req.user!.id, next.name, next.startsOn, next.endsOn);
    return res.status(201).json({ id, ...next });
  } catch (error) { return failed(res, error); }
});

for (const action of ["close", "reopen"] as const) accountingAccessRouter.post(`/accounting/access/periods/:periodId/${action}`, async (req: AuthRequest, res) => {
  try {
    const periodId = positive.parse(Number(req.params.periodId));
    const body = periodChange.parse(req.body);
    if (action === "close" && !(body.allItemsReviewed && body.banksReconciled))
      return res.status(400).json({ error: "Before closing, confirm every money item is reviewed and the banks are reconciled.", code: "CLOSE_REVIEW_REQUIRED" });
    await engine.changePeriod(body.bookId, req.user!.id, periodId, action, { evidence: body.reason,
      sourceCoverageComplete: body.allItemsReviewed === true, reconciled: body.banksReconciled === true, unresolvedMappings: body.allItemsReviewed ? 0 : 1 });
    return res.json({ ok: true });
  } catch (error) { return failed(res, error); }
});
