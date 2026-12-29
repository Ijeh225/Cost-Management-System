import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import app from "../app";
import { db, auditLogTable, branchesTable, containersTable, containerTasksTable, customsChargesTable, shipmentsTable, usersTable, workflowNotificationsTable } from "@workspace/db";
import { and, eq, inArray } from "drizzle-orm";

// Tasks fix (owner approved 2026-12-29): only the Owner, an Admin or a Branch Admin
// gives, moves or deletes tasks; staff add reminders for themselves; the person a task
// is given to changes only its status and note; the giver hears when it is done.
const suffix = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
const password = "IntegrationPass123!";
let branchId = 0; let containerId = 0;
const userIds: number[] = [];
type Agent = { agent: ReturnType<typeof request.agent>; csrf: string; id: number };
let boss: Agent; let staffA: Agent; let staffB: Agent;

async function makeUser(name: string, authorityLevel: string, workspace: string): Promise<Agent> {
  const email = `task-${authorityLevel}-${workspace}-${userIds.length}-${suffix}@example.test`;
  const [user] = await db.insert(usersTable).values({
    name, email, passwordHash: await bcrypt.hash(password, 10), role: authorityLevel === "branch_admin" ? "branch_admin" : "staff", authorityLevel,
    jobFunction: workspace, workspaceAccess: JSON.stringify(workspace === "general_staff" ? [] : [workspace]), accessProfileMigratedAt: new Date(), branchId,
  }).returning({ id: usersTable.id });
  userIds.push(user.id);
  const agent = request.agent(app);
  const login = await agent.post("/api/auth/login").send({ email, password });
  if (login.status !== 200) throw new Error(`login failed ${login.status} ${JSON.stringify(login.body)}`);
  return { agent, csrf: (await agent.get("/api/auth/csrf")).body.token, id: user.id };
}
const call = (a: Agent, method: "post" | "patch" | "delete", path: string, body?: unknown) =>
  a.agent[method](`/api${path}`).set("X-Branch-Id", String(branchId)).set("X-CSRF-Token", a.csrf).send((body ?? {}) as object);
const tasksPath = () => `/containers/${containerId}/tasks`;

beforeAll(async () => {
  const [b] = await db.insert(branchesTable).values({ name: `Task Rules ${suffix}`, shortCode: "ITR" }).returning({ id: branchesTable.id });
  branchId = b.id;
  boss = await makeUser("Task Branch Admin", "branch_admin", "general_staff");
  staffA = await makeUser("Task Staff A", "staff", "delivery");
  staffB = await makeUser("Task Staff B", "staff", "delivery");
  const [c] = await db.insert(containersTable).values({ branchId, containerNumber: `ITRU${suffix.slice(-7)}`, blNumber: `ITR-BL-${suffix}`,
    customerName: "Task QA", status: "documentation" }).returning({ id: containersTable.id });
  containerId = c.id;
});

afterAll(async () => {
  if (containerId) {
    await db.delete(containerTasksTable).where(eq(containerTasksTable.containerId, containerId));
    await db.delete(workflowNotificationsTable).where(eq(workflowNotificationsTable.containerId, containerId));
    await db.delete(auditLogTable).where(eq(auditLogTable.containerId, containerId));
    await db.delete(customsChargesTable).where(eq(customsChargesTable.containerId, containerId));
    await db.delete(containersTable).where(eq(containersTable.id, containerId));
  }
  if (userIds.length) await db.delete(usersTable).where(inArray(usersTable.id, userIds));
  if (branchId) { await db.delete(shipmentsTable).where(eq(shipmentsTable.branchId, branchId)); await db.delete(branchesTable).where(eq(branchesTable.id, branchId)); }
});

describe("Giving tasks to a named person", () => {
  let givenId = 0;

  it("staff cannot give a task to someone else, but can add a reminder for themselves", async () => {
    const refused = await call(staffA, "post", tasksPath(), { title: "Verify this job", assignedStaffId: staffB.id });
    expect(refused.status).toBe(403);
    expect(refused.body.code).toBe("TASK_ASSIGN_NOT_ALLOWED");
    const reminder = await call(staffA, "post", tasksPath(), { title: "Call the customer" });
    expect(reminder.status).toBe(201);
    expect(reminder.body.assignedStaffId).toBe(staffA.id);
    expect(reminder.body.createdById).toBe(staffA.id);
  });

  it("a Branch Admin gives a task to a named person, who alone sees it in My Tasks", async () => {
    const res = await call(boss, "post", tasksPath(), { title: "Verify this job", assignedStaffId: staffB.id, notes: "Check the BL" });
    expect(res.status).toBe(201);
    givenId = res.body.id;
    const mine = await staffB.agent.get("/api/my-tasks").set("X-Branch-Id", String(branchId));
    expect(mine.body.dailyQueue.map((t: { id: number }) => t.id)).toContain(givenId);
    const notMine = await staffA.agent.get("/api/my-tasks").set("X-Branch-Id", String(branchId));
    expect(notMine.body.dailyQueue.map((t: { id: number }) => t.id)).not.toContain(givenId);
    const alerts = await db.select().from(workflowNotificationsTable)
      .where(and(eq(workflowNotificationsTable.containerId, containerId), eq(workflowNotificationsTable.targetUserId, staffB.id)));
    expect(alerts.some(a => a.type === "task_assigned")).toBe(true);
    const list = await staffB.agent.get(`/api${tasksPath()}`).set("X-Branch-Id", String(branchId));
    expect(list.body.find((t: { id: number }) => t.id === givenId)).toMatchObject({ createdByName: "Task Branch Admin", assignedStaffName: "Task Staff B" });
  });

  it("other staff cannot change, move or delete someone else's task", async () => {
    expect((await call(staffA, "patch", `${tasksPath()}/${givenId}`, { status: "completed" })).body.code).toBe("TASK_NOT_YOURS");
    expect((await call(staffA, "patch", `${tasksPath()}/${givenId}`, { assignedStaffId: staffA.id })).status).toBe(403);
    expect((await call(staffA, "delete", `${tasksPath()}/${givenId}`)).body.code).toBe("TASK_DELETE_NOT_ALLOWED");
  });

  it("the person given the task may only change its status and note", async () => {
    expect((await call(staffB, "patch", `${tasksPath()}/${givenId}`, { title: "Something else" })).body.code).toBe("TASK_DETAILS_LOCKED");
    expect((await call(staffB, "patch", `${tasksPath()}/${givenId}`, { assignedStaffId: staffA.id })).status).toBe(403);
    expect((await call(staffB, "patch", `${tasksPath()}/${givenId}`, { status: "cancelled" })).body.code).toBe("TASK_STATUS_NOT_ALLOWED");
    expect((await call(staffB, "delete", `${tasksPath()}/${givenId}`)).status).toBe(403);
    const started = await call(staffB, "patch", `${tasksPath()}/${givenId}`, { status: "in_progress", notes: "Looking at it" });
    expect(started.status).toBe(200);
    expect(started.body).toMatchObject({ status: "in_progress", notes: "Looking at it" });
  });

  it("marking it Done tells the giver and goes on the job's history", async () => {
    const done = await call(staffB, "patch", `${tasksPath()}/${givenId}`, { status: "completed" });
    expect(done.status).toBe(200);
    const alerts = await db.select().from(workflowNotificationsTable)
      .where(and(eq(workflowNotificationsTable.containerId, containerId), eq(workflowNotificationsTable.targetUserId, boss.id)));
    expect(alerts.map(a => a.message).join(" ")).toContain('Task done: "Verify this job"');
    const audit = (await db.select().from(auditLogTable).where(eq(auditLogTable.containerId, containerId))).map(a => a.action);
    expect(audit).toEqual(expect.arrayContaining(["task_created", "task_completed"]));
  });

  it("a Branch Admin can move and delete tasks; staff can delete their own reminder", async () => {
    expect((await call(boss, "patch", `${tasksPath()}/${givenId}`, { assignedStaffId: staffA.id })).status).toBe(200);
    expect((await call(boss, "delete", `${tasksPath()}/${givenId}`)).status).toBe(200);
    const reminder = await call(staffA, "post", tasksPath(), { title: "My own note" });
    expect((await call(staffA, "patch", `${tasksPath()}/${reminder.body.id}`, { title: "My own note, changed" })).status).toBe(200);
    expect((await call(staffA, "delete", `${tasksPath()}/${reminder.body.id}`)).status).toBe(200);
    const audit = (await db.select().from(auditLogTable).where(eq(auditLogTable.containerId, containerId))).map(a => a.action);
    expect(audit).toEqual(expect.arrayContaining(["task_assigned", "task_deleted"]));
  });
});
