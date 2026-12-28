import { Router } from "express";
import { z } from "zod";
import { sql } from "drizzle-orm";
import { db, auditLogTable, containersTable, workflowNotificationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, AuthRequest, getBranchScope, userCanAccessBranch } from "../lib/auth.js";
import { hasAuthority, hasWorkspace } from "../lib/authorization.js";
import { HOLD_REASONS, HOLD_REASON_CODES, HOLD_STAGE, holdDays } from "../lib/container-holds.js";

// Hold button (RT-22, owner approved 2026-12-28). Put on Hold / Lift Hold at Examination,
// by the Terminal Manager desk, Admins or the Owner. Every hold is kept with its history.
export const containerHoldsRouter = Router();

const place = z.object({
  reason: z.enum(HOLD_REASON_CODES as [string, ...string[]]),
  note: z.string().trim().min(1).max(1000),
  expectedRelease: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
}).strict();
const lift = z.object({ note: z.string().trim().min(1).max(1000) }).strict();

function canHold(req: AuthRequest) {
  const profile = req.user?.accessProfile;
  if (!profile || profile.source !== "modern") return false;
  return hasAuthority(profile, "admin") || hasWorkspace(profile, "terminal_manager");
}
const label = (reason: string) => HOLD_REASONS[reason as keyof typeof HOLD_REASONS] ?? reason;
type HoldView = Record<string, unknown> & { reasonLabel: string; days: number; liftedAt?: unknown };
function shape(row: Record<string, unknown>): HoldView {
  return { ...row, reasonLabel: label(String(row.reason)), days: holdDays(row.placedAt as string, row.liftedAt ? new Date(row.liftedAt as string) : new Date()) };
}
const SELECT_HOLD = sql`SELECT h.id, h.container_id AS "containerId", c.container_number AS "containerNumber", h.branch_id AS "branchId", h.stage, h.reason, h.note,
  h.expected_release::text AS "expectedRelease", h.placed_at AS "placedAt", pu.name AS "placedByName",
  h.lifted_at AS "liftedAt", lu.name AS "liftedByName", h.lift_note AS "liftNote"
  FROM container_holds h JOIN containers c ON c.id = h.container_id
  LEFT JOIN users pu ON pu.id = h.placed_by LEFT JOIN users lu ON lu.id = h.lifted_by`;

async function notifyManagers(tx: typeof db, container: { id: number; branchId: number; containerNumber: string | null }, message: string, type: string) {
  const managers = (await tx.execute(sql`SELECT id FROM users WHERE is_active AND (authority_level = 'super_admin'
    OR (authority_level = 'admin' AND branch_id = ${container.branchId}))`)).rows as { id: number }[];
  if (managers.length === 0) return;
  await tx.insert(workflowNotificationsTable).values(managers.map(m => ({
    branchId: container.branchId, type, message, actionUrl: `/containers/${container.id}`,
    containerId: container.id, containerNumber: container.containerNumber, targetUserId: m.id,
  })));
}

// All open holds the person can see (for the ON HOLD labels on lists, desks and the Pipeline).
containerHoldsRouter.get("/container-holds/open", requireAuth, async (req: AuthRequest, res) => {
  try {
    const scope = getBranchScope(req);
    const rows = (await db.execute(scope === null
      ? sql`${SELECT_HOLD} WHERE h.lifted_at IS NULL ORDER BY h.placed_at`
      : sql`${SELECT_HOLD} WHERE h.lifted_at IS NULL AND h.branch_id = ${scope} ORDER BY h.placed_at`)).rows as Record<string, unknown>[];
    return res.json(rows.filter(r => userCanAccessBranch(req, Number(r.branchId))).map(shape));
  } catch (err) { console.error("GET /container-holds/open", err); return res.status(500).json({ error: "Server error" }); }
});

containerHoldsRouter.get("/containers/:id/holds", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(String(req.params.id), 10);
    const [container] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, id));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    const rows = (await db.execute(sql`${SELECT_HOLD} WHERE h.container_id = ${id} ORDER BY h.placed_at DESC`)).rows as Record<string, unknown>[];
    const history = rows.map(shape);
    return res.json({ open: history.find(h => !h.liftedAt) ?? null, history, canHold: canHold(req), reasons: HOLD_REASONS });
  } catch (err) { console.error("GET /containers/:id/holds", err); return res.status(500).json({ error: "Server error" }); }
});

containerHoldsRouter.post("/containers/:id/hold", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(String(req.params.id), 10);
    const parsed = place.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Choose a reason and write a short note.", code: "INVALID_REQUEST" });
    const body = parsed.data;
    const result = await db.transaction(async tx => {
      const [container] = await tx.select().from(containersTable).where(eq(containersTable.id, id)).for("update");
      if (!container || !userCanAccessBranch(req, container.branchId)) return { status: 404, body: { error: "Container not found" } };
      if (!canHold(req)) return { status: 403, body: { error: "Only the Terminal Manager, an Admin or the Owner can put a container on hold." } };
      if (container.status !== HOLD_STAGE) return { status: 409, body: { error: "A hold can only be put on at Examination.", code: "HOLD_WRONG_STAGE" } };
      const open = (await tx.execute(sql`SELECT id FROM container_holds WHERE container_id = ${id} AND lifted_at IS NULL`)).rows[0];
      if (open) return { status: 409, body: { error: "This container is already on hold.", code: "ALREADY_ON_HOLD" } };
      const inserted = (await tx.execute(sql`INSERT INTO container_holds(container_id, branch_id, stage, reason, note, expected_release, placed_by)
        VALUES (${id}, ${container.branchId}, ${container.status}, ${body.reason}, ${body.note}, ${body.expectedRelease ?? null}, ${req.user!.id}) RETURNING id`)).rows[0] as { id: number };
      await tx.insert(auditLogTable).values({ containerId: id, branchId: container.branchId, userId: req.user!.id, action: "hold_placed", section: "basic_info",
        reason: `Put on hold: ${label(body.reason)}. ${body.note}${body.expectedRelease ? ` Expected release ${body.expectedRelease}.` : ""}` });
      await notifyManagers(tx as unknown as typeof db, container, `${container.containerNumber ?? `Container ${id}`} put on hold at Examination: ${label(body.reason)}`, "hold_placed");
      const row = (await tx.execute(sql`${SELECT_HOLD} WHERE h.id = ${inserted.id}`)).rows[0] as Record<string, unknown>;
      return { status: 201, body: shape(row) };
    });
    return res.status(result.status).json(result.body);
  } catch (err) { console.error("POST /containers/:id/hold", err); return res.status(500).json({ error: "Server error" }); }
});

containerHoldsRouter.post("/containers/:id/hold/lift", requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number.parseInt(String(req.params.id), 10);
    const parsed = lift.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Write what fixed the hold.", code: "INVALID_REQUEST" });
    const result = await db.transaction(async tx => {
      const [container] = await tx.select().from(containersTable).where(eq(containersTable.id, id)).for("update");
      if (!container || !userCanAccessBranch(req, container.branchId)) return { status: 404, body: { error: "Container not found" } };
      if (!canHold(req)) return { status: 403, body: { error: "Only the Terminal Manager, an Admin or the Owner can lift a hold." } };
      const open = (await tx.execute(sql`SELECT id, reason FROM container_holds WHERE container_id = ${id} AND lifted_at IS NULL FOR UPDATE`)).rows[0] as { id: number; reason: string } | undefined;
      if (!open) return { status: 409, body: { error: "This container is not on hold.", code: "NOT_ON_HOLD" } };
      await tx.execute(sql`UPDATE container_holds SET lifted_at = now(), lifted_by = ${req.user!.id}, lift_note = ${parsed.data.note} WHERE id = ${open.id}`);
      await tx.insert(auditLogTable).values({ containerId: id, branchId: container.branchId, userId: req.user!.id, action: "hold_lifted", section: "basic_info",
        reason: `Hold lifted (${label(open.reason)}): ${parsed.data.note}` });
      await notifyManagers(tx as unknown as typeof db, container, `${container.containerNumber ?? `Container ${id}`} hold lifted: ${parsed.data.note}`, "hold_lifted");
      const row = (await tx.execute(sql`${SELECT_HOLD} WHERE h.id = ${open.id}`)).rows[0] as Record<string, unknown>;
      return { status: 200, body: shape(row) };
    });
    return res.status(result.status).json(result.body);
  } catch (err) { console.error("POST /containers/:id/hold/lift", err); return res.status(500).json({ error: "Server error" }); }
});
