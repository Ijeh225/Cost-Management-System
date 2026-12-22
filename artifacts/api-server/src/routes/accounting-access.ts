import { Router } from "express";
import { z } from "zod";
import { pool } from "@workspace/db";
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
      FROM accounting_audit a JOIN users u ON u.id = a.actor_id WHERE a.action IN ('access_granted', 'access_revoked')
      ORDER BY a.id DESC LIMIT 100`)).rows;
    return res.json({ status: "active", permissions: ACCOUNTING_PERMISSIONS, books, grants, users, history });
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
