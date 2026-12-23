import express from "express";
import cookieParser from "cookie-parser";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ select: vi.fn(), query: vi.fn(), grant: vi.fn(), revoke: vi.fn(), createPeriod: vi.fn(), changePeriod: vi.fn() }));
vi.mock("@workspace/db", async () => ({ ...await import("../../../../lib/db/src/schema/index.js"), db: { select: mocks.select }, pool: { query: mocks.query } }));
vi.mock("../lib/native-accounting.js", () => ({ NativeAccounting: class { grantAccess = mocks.grant; revokeAccess = mocks.revoke; createPeriod = mocks.createPeriod; changePeriod = mocks.changePeriod; } }));
import * as tables from "@workspace/db";
import { accountingAccessRouter, nextPeriodDates } from "../routes/accounting-access.js";
import { signToken, createCsrfToken } from "../lib/auth.js";
import { AccountingError } from "../lib/accounting-rules.js";

// Fix 28 (2026-12-22): owner-only Accounting Access routes.
const user = { id: 7, isActive: true, sessionToken: "access-unit", branchId: 2, authorityLevel: "staff", jobFunction: "accounts", workspaceAccess: '["accounts"]', accessProfileMigratedAt: new Date() };
const app = express(); app.use(express.json()); app.use(cookieParser()); app.use("/api", accountingAccessRouter);
const cookie = `cost_analysis_session=${signToken(user.id, user.sessionToken)}`;
const post = (url: string) => request(app).post(url).set("Cookie", cookie).set("X-CSRF-Token", createCsrfToken(user.sessionToken));
const change = { bookId: 1, branchId: 2, userId: 21, permission: "prepare", reason: "TEST new accountant for Lagos" };
let owner = false;
beforeEach(() => {
  vi.clearAllMocks(); process.env.NATIVE_ACCOUNTING_ENABLED = "true"; owner = false;
  mocks.select.mockImplementation(() => ({ from: (table: unknown) => ({ where: () => {
    const rows = table === tables.usersTable ? [{ ...user, role: owner ? "super_admin" : "staff", authorityLevel: owner ? "super_admin" : "staff", jobFunction: owner ? "general_staff" : "accounts", workspaceAccess: owner ? "[]" : '["accounts"]' }] : [{ isActive: true }];
    return Object.assign(Promise.resolve(rows), { limit: async () => rows }); } }) }));
  mocks.query.mockResolvedValue({ rows: [] });
  mocks.grant.mockResolvedValue(undefined); mocks.revoke.mockResolvedValue(undefined); mocks.createPeriod.mockResolvedValue(3); mocks.changePeriod.mockResolvedValue(undefined);
});

describe("Accounting Access routes (owner only)", () => {
  it("refuses people who are not signed in or not the owner", async () => {
    expect((await request(app).get("/api/accounting/access")).status).toBe(401);
    expect((await request(app).get("/api/accounting/access").set("Cookie", cookie)).status).toBe(403);
    expect((await post("/api/accounting/access/grant").send(change)).status).toBe(403);
    expect((await post("/api/accounting/access/revoke").send(change)).status).toBe(403);
    expect(mocks.grant).not.toHaveBeenCalled(); expect(mocks.revoke).not.toHaveBeenCalled();
  });

  it("lists books, rights, people and history for the owner", async () => {
    owner = true;
    mocks.query.mockResolvedValueOnce({ rows: [{ id: 1, name: "Book", currency: "NGN", status: "approved", branches: [{ id: 2, name: "Lagos" }] }] });
    const res = await request(app).get("/api/accounting/access").set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: "active", books: [{ id: 1 }], grants: [], users: [], history: [] });
    expect(res.body.permissions).toContain("post");
  });

  it("gives and removes a right through the existing safe code, as the signed-in owner", async () => {
    owner = true;
    expect((await post("/api/accounting/access/grant").send(change)).status).toBe(201);
    expect(mocks.grant).toHaveBeenCalledWith(1, 2, user.id, 21, "prepare", "TEST new accountant for Lagos");
    expect((await post("/api/accounting/access/revoke").send({ ...change, reason: "TEST finished" })).status).toBe(200);
    expect(mocks.revoke).toHaveBeenCalledWith(1, 2, user.id, 21, "prepare", "TEST finished");
  });

  it("refuses a missing reason, an unknown right or extra fields", async () => {
    owner = true;
    for (const bad of [{ ...change, reason: "  " }, { ...change, permission: "everything" }, { ...change, grantedBy: 1 }])
      expect((await post("/api/accounting/access/grant").send(bad)).status).toBe(400);
    expect(mocks.grant).not.toHaveBeenCalled();
  });

  it("passes on the book's own refusals, such as a right outside the person's branch", async () => {
    owner = true;
    mocks.grant.mockRejectedValueOnce(new AccountingError("FORBIDDEN", "Grant cannot expand branch access"));
    const res = await post("/api/accounting/access/grant").send(change);
    expect(res.status).toBe(403); expect(res.body.error).toBe("Grant cannot expand branch access");
  });
});

describe("Accounting months (fix 46)", () => {
  it("works out the next whole month with no gap or overlap", () => {
    expect(nextPeriodDates("2026-11-30")).toEqual({ startsOn: "2026-12-01", endsOn: "2026-12-31", name: "December 2026" });
    expect(nextPeriodDates("2026-12-31")).toEqual({ startsOn: "2027-01-01", endsOn: "2027-01-31", name: "January 2027" });
    expect(nextPeriodDates("2028-01-31")).toEqual({ startsOn: "2028-02-01", endsOn: "2028-02-29", name: "February 2028" });
    expect(nextPeriodDates("2026-10-14")).toEqual({ startsOn: "2026-10-15", endsOn: "2026-10-31", name: "October 2026" });
  });

  it("refuses non-owners for every month action", async () => {
    expect((await post("/api/accounting/access/periods/open-next").send({ bookId: 1, branchId: 2 })).status).toBe(403);
    expect((await post("/api/accounting/access/periods/2/close").send({ bookId: 1, reason: "x", allItemsReviewed: true, banksReconciled: true })).status).toBe(403);
    expect((await post("/api/accounting/access/periods/2/reopen").send({ bookId: 1, reason: "x" })).status).toBe(403);
    expect(mocks.createPeriod).not.toHaveBeenCalled(); expect(mocks.changePeriod).not.toHaveBeenCalled();
  });

  it("opens the month after the last one through the existing code", async () => {
    owner = true;
    mocks.query.mockResolvedValueOnce({ rows: [{ lastEnd: "2026-11-30" }] });
    const res = await post("/api/accounting/access/periods/open-next").send({ bookId: 1, branchId: 2 });
    expect(res.status).toBe(201); expect(res.body).toMatchObject({ id: 3, name: "December 2026" });
    expect(mocks.createPeriod).toHaveBeenCalledWith(1, 2, user.id, "December 2026", "2026-12-01", "2026-12-31");
  });

  it("closes only with both checks confirmed and a reason; reopens with a reason", async () => {
    owner = true;
    expect((await post("/api/accounting/access/periods/2/close").send({ bookId: 1, reason: "TEST month done", allItemsReviewed: true })).status).toBe(400);
    expect((await post("/api/accounting/access/periods/2/close").send({ bookId: 1, reason: " ", allItemsReviewed: true, banksReconciled: true })).status).toBe(400);
    expect(mocks.changePeriod).not.toHaveBeenCalled();
    expect((await post("/api/accounting/access/periods/2/close").send({ bookId: 1, reason: "TEST month done", allItemsReviewed: true, banksReconciled: true })).status).toBe(200);
    expect(mocks.changePeriod).toHaveBeenCalledWith(1, user.id, 2, "close", { evidence: "TEST month done", sourceCoverageComplete: true, reconciled: true, unresolvedMappings: 0 });
    expect((await post("/api/accounting/access/periods/2/reopen").send({ bookId: 1, reason: "TEST correction" })).status).toBe(200);
    expect(mocks.changePeriod).toHaveBeenLastCalledWith(1, user.id, 2, "reopen", { evidence: "TEST correction", sourceCoverageComplete: false, reconciled: false, unresolvedMappings: 1 });
  });
});
