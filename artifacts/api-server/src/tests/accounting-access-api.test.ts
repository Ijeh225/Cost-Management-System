import express from "express";
import cookieParser from "cookie-parser";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ select: vi.fn(), query: vi.fn(), grant: vi.fn(), revoke: vi.fn() }));
vi.mock("@workspace/db", async () => ({ ...await import("../../../../lib/db/src/schema/index.js"), db: { select: mocks.select }, pool: { query: mocks.query } }));
vi.mock("../lib/native-accounting.js", () => ({ NativeAccounting: class { grantAccess = mocks.grant; revokeAccess = mocks.revoke; } }));
import * as tables from "@workspace/db";
import { accountingAccessRouter } from "../routes/accounting-access.js";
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
  mocks.grant.mockResolvedValue(undefined); mocks.revoke.mockResolvedValue(undefined);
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
