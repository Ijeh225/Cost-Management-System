import { Router } from "express";
import { db, containerTimelineTable, usersTable, containersTable, auditLogTable } from "@workspace/db";
import { eq, desc, asc, and, inArray } from "drizzle-orm";
import { requireAuth, AuthRequest, userCanAccessBranch } from "../lib/auth.js";

// Retest batch 5 (RT-23): the Timeline tab also shows the main steps that are kept in the
// Audit Trail (verification, duty, desk releases, stage moves, gate, approvals). No money
// amounts are shown here, because desk staff can open the Timeline.
const MILESTONE_TITLES: Record<string, string> = {
  container_verified: "Container verified",
  berthing_confirmed: "Berthing confirmed",
  berthing_eta_revised: "Berthing date changed",
  status_advanced: "Moved to the next stage",
  duty_payment_recorded: "Customs duty paid",
  duty_payment_reversed: "Duty payment reversed",
  gate_in_recorded: "Gate-in recorded",
  gate_out_recorded: "Gate-out recorded",
  section_approved: "Costs approved",
  section_rejected: "Costs sent back",
  section_unlocked: "Costs unlocked",
  early_start_authorized: "Early start allowed",
  early_start_revoked: "Early start withdrawn",
  cancelled: "Job cancelled",
};
const words = (value: string) => value.replace(/_/g, " ");
function milestoneDescription(action: string, section: string | null, reason: string | null, oldValue: string | null, newValue: string | null): string {
  if (action === "status_advanced" && newValue) return `From ${words(oldValue ?? "previous stage")} to ${words(newValue)}`;
  if (action.startsWith("section_") && section) return `${words(section)} section`;
  if (action === "stage_control" && reason) return reason;
  if ((action === "gate_in_recorded" || action === "gate_out_recorded") && reason) return reason.replace(/ at \S+Z/, "");
  return reason && !/₦|\d{4,}/.test(reason) ? reason : "";
}

export const timelineRouter = Router();

timelineRouter.get("/containers/:id/timeline", requireAuth, async (req: AuthRequest, res) => {
  const containerId = parseInt(String(req.params.id));
  try {
    // Retest batch 5: the Timeline used to answer for any container id; keep it to the user's branch.
    const [container] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, containerId));
    if (!container || !userCanAccessBranch(req, container.branchId)) return res.status(404).json({ error: "Container not found" });
    const events = await db.select({
      id: containerTimelineTable.id,
      containerId: containerTimelineTable.containerId,
      title: containerTimelineTable.title,
      eventType: containerTimelineTable.eventType,
      description: containerTimelineTable.description,
      userId: containerTimelineTable.userId,
      userName: usersTable.name,
      status: containerTimelineTable.status,
      createdAt: containerTimelineTable.createdAt,
    }).from(containerTimelineTable)
      .leftJoin(usersTable, eq(containerTimelineTable.userId, usersTable.id))
      .where(eq(containerTimelineTable.containerId, containerId))
      .orderBy(asc(containerTimelineTable.createdAt));

    const milestoneActions = [...Object.keys(MILESTONE_TITLES), "stage_control"];
    const audits = await db.select({
      id: auditLogTable.id, action: auditLogTable.action, section: auditLogTable.section, reason: auditLogTable.reason,
      oldValue: auditLogTable.oldValue, newValue: auditLogTable.newValue, userId: auditLogTable.userId,
      userName: usersTable.name, createdAt: auditLogTable.createdAt,
    }).from(auditLogTable)
      .leftJoin(usersTable, eq(auditLogTable.userId, usersTable.id))
      .where(and(eq(auditLogTable.containerId, containerId), inArray(auditLogTable.action, milestoneActions)));
    const fromAudit = audits
      // Desk "stage control" entries are only shown when something was released.
      .filter(a => a.action !== "stage_control" || /mark_released/.test(a.reason ?? ""))
      .map(a => ({
        id: -a.id, // negative: not a stored timeline row, so it cannot be edited or deleted
        containerId,
        title: a.action === "stage_control"
          ? `Released: ${(a.reason ?? "").replace(/^Stage action: mark_released for /, "")}`
          : MILESTONE_TITLES[a.action] ?? words(a.action),
        eventType: a.action === "stage_control" ? "release" : a.action,
        description: a.action === "stage_control" ? "" : milestoneDescription(a.action, a.section, a.reason, a.oldValue, a.newValue),
        userId: a.userId,
        userName: a.userName ?? "System",
        status: "completed",
        createdAt: a.createdAt,
      }));
    const merged = [...events.map(e => ({ ...e, userName: e.userName ?? "System" })), ...fromAudit]
      .sort((x, y) => x.createdAt.getTime() - y.createdAt.getTime());
    return res.json(merged.map(e => ({ ...e, createdAt: e.createdAt.toISOString() })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

timelineRouter.post("/containers/:id/timeline", requireAuth, async (req: AuthRequest, res) => {
  const containerId = parseInt(String(req.params.id));
  const { title, eventType = "note", description = "", status = "completed" } = req.body;
  if (!title) return res.status(400).json({ error: "title required" });
  try {
    const [container] = await db.select({ branchId: containersTable.branchId }).from(containersTable).where(eq(containersTable.id, containerId));
    if (!container) return res.status(404).json({ error: "Container not found" });
    const [event] = await db.insert(containerTimelineTable).values({
      containerId,
      branchId: container.branchId,
      title, eventType, description, status,
      userId: req.user!.id,
    }).returning();
    return res.status(201).json({ ...event, createdAt: event.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

timelineRouter.delete("/containers/:id/timeline/:eventId", requireAuth, async (req: AuthRequest, res) => {
  const eventId = parseInt(String(req.params.eventId));
  try {
    await db.delete(containerTimelineTable).where(eq(containerTimelineTable.id, eventId));
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});
