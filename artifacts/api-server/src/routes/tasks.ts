import { Router } from "express";
import { db, auditLogTable, containerTasksTable, containersTable, usersTable, workflowNotificationsTable, userClientAssignmentsTable } from "@workspace/db";
import { alias } from "drizzle-orm/pg-core";
import { eq, asc, desc } from "drizzle-orm";
import { requireAuth, AuthRequest, userCanAccessBranch, getBranchScope } from "../lib/auth.js";
import { hasAuthority } from "../lib/authorization.js";

export const tasksRouter = Router();
const creators = alias(usersTable, "task_creators");

async function getAccessibleContainer(req: AuthRequest, containerId: number) {
  if (!Number.isInteger(containerId) || containerId <= 0) return null;
  const [container] = await db.select({
    id: containersTable.id,
    branchId: containersTable.branchId,
    containerNumber: containersTable.containerNumber,
    clientId: containersTable.clientId,
  }).from(containersTable).where(eq(containersTable.id, containerId)).limit(1);
  const scope = getBranchScope(req);
  if (!container || !userCanAccessBranch(req, container.branchId) || (scope !== null && scope !== container.branchId)) return null;
  if (!hasAuthority(req.user!.accessProfile, "admin")) {
    const assignments = await db.select().from(userClientAssignmentsTable).where(eq(userClientAssignmentsTable.userId, req.user!.id));
    if (assignments.length && !assignments.some(a => a.clientId === container.clientId)) return null;
  }
  return container;
}

tasksRouter.get("/containers/:id/tasks", requireAuth, async (req: AuthRequest, res) => {
  const containerId = parseInt(String(req.params.id));
  try {
    const container = await getAccessibleContainer(req, containerId);
    if (!container) return res.status(404).json({ error: "Container not found" });
    const tasks = await db.select({
      id: containerTasksTable.id,
      containerId: containerTasksTable.containerId,
      title: containerTasksTable.title,
      assignedStaffId: containerTasksTable.assignedStaffId,
      assignedStaffName: usersTable.name,
      dueDate: containerTasksTable.dueDate,
      priority: containerTasksTable.priority,
      status: containerTasksTable.status,
      notes: containerTasksTable.notes,
      createdById: containerTasksTable.createdById,
      createdByName: creators.name,
      createdAt: containerTasksTable.createdAt,
      updatedAt: containerTasksTable.updatedAt,
    }).from(containerTasksTable)
      .leftJoin(usersTable, eq(containerTasksTable.assignedStaffId, usersTable.id))
      .leftJoin(creators, eq(containerTasksTable.createdById, creators.id))
      .where(eq(containerTasksTable.containerId, containerId))
      .orderBy(asc(containerTasksTable.createdAt));

    return res.json(tasks.map(t => ({
      ...t,
      assignedStaffName: t.assignedStaffName ?? null,
      dueDate: t.dueDate ? t.dueDate.toISOString() : null,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
    })));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

// Tasks fix (owner approved 2026-12-29): only the Owner, an Admin or a Branch Admin
// gives, moves or deletes tasks. Staff may add a reminder for themselves only, and the
// person a task is given to may change only its status and note.
const TASK_STATUSES = ["pending", "in_progress", "completed", "overdue", "cancelled"];
const STAFF_STATUSES = ["pending", "in_progress", "completed"];
const TASK_PRIORITIES = ["low", "medium", "high", "urgent"];

function canManageTasks(req: AuthRequest) {
  return hasAuthority(req.user!.accessProfile, "branch_admin");
}
const isOwnReminder = (task: { createdById: number | null; assignedStaffId: number | null }, userId: number) =>
  task.createdById === userId && task.assignedStaffId === userId;

async function userName(id: number | null | undefined) {
  if (!id) return "nobody";
  const [u] = await db.select({ name: usersTable.name }).from(usersTable).where(eq(usersTable.id, id)).limit(1);
  return u?.name ?? `user ${id}`;
}
async function taskAudit(container: { id: number; branchId: number }, userId: number, action: string, reason: string) {
  try {
    await db.insert(auditLogTable).values({ containerId: container.id, branchId: container.branchId, userId, action, section: "basic_info", reason });
  } catch (err) { console.error("task audit", err); }
}
async function notify(container: { id: number; branchId: number; containerNumber: string | null }, type: string, message: string, targetUserId: number) {
  try {
    await db.insert(workflowNotificationsTable).values({ type, branchId: container.branchId, message,
      actionUrl: `/containers/${container.id}?tab=tasks`, containerId: container.id, containerNumber: container.containerNumber, targetUserId });
  } catch (err) { console.error("task notify", err); }
}
async function assigneeError(assigneeId: number, branchId: number) {
  const [assignee] = await db.select({ branchId: usersTable.branchId, isActive: usersTable.isActive })
    .from(usersTable).where(eq(usersTable.id, assigneeId)).limit(1);
  return !assignee || !assignee.isActive || assignee.branchId !== branchId ? "Assigned staff must be an active user in the same branch" : null;
}
const shapeTask = (task: typeof containerTasksTable.$inferSelect) =>
  ({ ...task, dueDate: task.dueDate?.toISOString() ?? null, createdAt: task.createdAt.toISOString(), updatedAt: task.updatedAt.toISOString() });

tasksRouter.post("/containers/:id/tasks", requireAuth, async (req: AuthRequest, res) => {
  const containerId = parseInt(String(req.params.id));
  const { assignedStaffId, dueDate, priority = "medium", notes = "" } = req.body ?? {};
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "title required" });
  if (!TASK_PRIORITIES.includes(priority)) return res.status(400).json({ error: "Choose a priority: low, medium, high or urgent." });
  try {
    const container = await getAccessibleContainer(req, containerId);
    if (!container) return res.status(404).json({ error: "Container not found" });
    const me = req.user!.id;
    const manager = canManageTasks(req);
    let assigneeId = assignedStaffId ? parseInt(assignedStaffId) : null;
    if (assignedStaffId && (!Number.isInteger(assigneeId) || !assigneeId)) {
      return res.status(400).json({ error: "assignedStaffId must be a valid user id" });
    }
    if (!manager) {
      if (assigneeId && assigneeId !== me) {
        return res.status(403).json({ error: "Only the Owner, an Admin or a Branch Admin can give a task to someone else. You can add a reminder for yourself.", code: "TASK_ASSIGN_NOT_ALLOWED" });
      }
      assigneeId = me;
    }
    if (assigneeId) {
      const error = await assigneeError(assigneeId, container.branchId);
      if (error) return res.status(400).json({ error });
    }
    const [task] = await db.insert(containerTasksTable).values({
      containerId, branchId: container.branchId, title, assignedStaffId: assigneeId,
      dueDate: dueDate ? new Date(dueDate) : null, priority, notes: String(notes ?? ""), status: "pending", createdById: me,
    }).returning();
    const who = await userName(assigneeId);
    await taskAudit(container, me, "task_created",
      assigneeId === me && !manager ? `Reminder added: "${title}"` : `Task "${title}" given to ${assigneeId ? who : "nobody yet"}`);
    if (task.assignedStaffId && task.assignedStaffId !== me) {
      await notify(container, "task_assigned", `Task assigned: "${title}" — ${container.containerNumber}`, task.assignedStaffId);
    }
    return res.status(201).json(shapeTask(task));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

tasksRouter.patch("/containers/:id/tasks/:taskId", requireAuth, async (req: AuthRequest, res) => {
  const containerId = parseInt(String(req.params.id));
  const taskId = parseInt(String(req.params.taskId));
  const { title, assignedStaffId, dueDate, priority, status, notes } = req.body ?? {};
  try {
    const container = await getAccessibleContainer(req, containerId);
    if (!container) return res.status(404).json({ error: "Container not found" });
    const [existingTask] = await db.select().from(containerTasksTable)
      .where(eq(containerTasksTable.id, taskId)).limit(1);
    if (!existingTask || existingTask.containerId !== containerId || existingTask.branchId !== container.branchId) {
      return res.status(404).json({ error: "Task not found" });
    }
    const me = req.user!.id;
    const manager = canManageTasks(req);
    if (status !== undefined && !TASK_STATUSES.includes(status)) return res.status(400).json({ error: "Unknown task status." });
    if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) return res.status(400).json({ error: "Choose a priority: low, medium, high or urgent." });
    if (!manager) {
      const ownReminder = isOwnReminder(existingTask, me);
      if (existingTask.assignedStaffId !== me) {
        return res.status(403).json({ error: "Only the person this task is given to, or a manager, can change it.", code: "TASK_NOT_YOURS" });
      }
      const changesDetails = [title, dueDate, priority].some(v => v !== undefined)
        || (assignedStaffId !== undefined && Number(assignedStaffId) !== me);
      if (changesDetails && !ownReminder) {
        return res.status(403).json({ error: "You can mark this task Started or Done and add a note. Ask a manager to change anything else.", code: "TASK_DETAILS_LOCKED" });
      }
      if (assignedStaffId !== undefined && Number(assignedStaffId) !== me) {
        return res.status(403).json({ error: "Only the Owner, an Admin or a Branch Admin can give a task to someone else.", code: "TASK_ASSIGN_NOT_ALLOWED" });
      }
      if (status !== undefined && !STAFF_STATUSES.includes(status) && !(ownReminder && status === "cancelled")) {
        return res.status(403).json({ error: "You can set this task to Pending, In Progress or Completed.", code: "TASK_STATUS_NOT_ALLOWED" });
      }
    }
    let newAssignee: number | null | undefined;
    if (assignedStaffId !== undefined) {
      newAssignee = assignedStaffId ? parseInt(assignedStaffId) : null;
      if (assignedStaffId && (!Number.isInteger(newAssignee) || !newAssignee)) return res.status(400).json({ error: "assignedStaffId must be a valid user id" });
      if (newAssignee) {
        const error = await assigneeError(newAssignee, container.branchId);
        if (error) return res.status(400).json({ error });
      }
    }
    const updates: Record<string, any> = { updatedAt: new Date() };
    if (title !== undefined) {
      if (!String(title).trim()) return res.status(400).json({ error: "title required" });
      updates.title = String(title).trim();
    }
    if (newAssignee !== undefined) updates.assignedStaffId = newAssignee;
    if (dueDate !== undefined) updates.dueDate = dueDate ? new Date(dueDate) : null;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = String(notes ?? "");

    const [task] = await db.update(containerTasksTable).set(updates)
      .where(eq(containerTasksTable.id, taskId)).returning();
    if (newAssignee !== undefined && newAssignee !== existingTask.assignedStaffId) {
      await taskAudit(container, me, "task_assigned", `Task "${task.title}" moved from ${await userName(existingTask.assignedStaffId)} to ${await userName(newAssignee)}`);
      if (newAssignee && newAssignee !== me) {
        await notify(container, "task_assigned", `Task assigned: "${task.title}" — ${container.containerNumber}`, newAssignee);
      }
    }
    if (status !== undefined && status !== existingTask.status) {
      const done = status === "completed";
      await taskAudit(container, me, done ? "task_completed" : "task_status", `Task "${task.title}": ${existingTask.status} -> ${status}${notes ? ` (${String(notes).slice(0, 200)})` : ""}`);
      if (done && existingTask.createdById && existingTask.createdById !== me) {
        await notify(container, "task_done", `Task done: "${task.title}" — ${container.containerNumber}, by ${await userName(me)}`, existingTask.createdById);
      }
    }
    return res.json(shapeTask(task));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});

tasksRouter.delete("/containers/:id/tasks/:taskId", requireAuth, async (req: AuthRequest, res) => {
  const containerId = parseInt(String(req.params.id));
  const taskId = parseInt(String(req.params.taskId));
  try {
    const container = await getAccessibleContainer(req, containerId);
    if (!container) return res.status(404).json({ error: "Container not found" });
    const [task] = await db.select().from(containerTasksTable).where(eq(containerTasksTable.id, taskId)).limit(1);
    if (!task || task.containerId !== containerId || task.branchId !== container.branchId) {
      return res.status(404).json({ error: "Task not found" });
    }
    if (!canManageTasks(req) && !isOwnReminder(task, req.user!.id)) {
      return res.status(403).json({ error: "Only the Owner, an Admin or a Branch Admin can delete this task.", code: "TASK_DELETE_NOT_ALLOWED" });
    }
    await db.delete(containerTasksTable).where(eq(containerTasksTable.id, taskId));
    await taskAudit(container, req.user!.id, "task_deleted", `Task "${task.title}" deleted (was given to ${await userName(task.assignedStaffId)})`);
    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Server error" });
  }
});
