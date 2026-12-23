import express from "express";
import cookieParser from "cookie-parser";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ select: vi.fn(), insert: vi.fn(), stored: null as string | null }));
vi.mock("@workspace/db", async () => ({ ...await import("../../../../lib/db/src/schema/index.js"), db: { select: mocks.select, insert: mocks.insert } }));
import * as tables from "@workspace/db";
import { companyProfileRouter } from "../routes/company-profile.js";
import { signToken, createCsrfToken } from "../lib/auth.js";

// Fix 1 (owner decision D1, 2026-12-23): Company Profile routes.
const user = { id: 9, isActive: true, sessionToken: "profile-unit", branchId: 2, authorityLevel: "staff", jobFunction: "accounts", workspaceAccess: '["accounts"]', accessProfileMigratedAt: new Date() };
const app = express(); app.use(express.json({ limit: "10mb" })); app.use(cookieParser()); app.use("/api", companyProfileRouter);
const cookie = `cost_analysis_session=${signToken(user.id, user.sessionToken)}`;
const put = () => request(app).put("/api/company-profile").set("Cookie", cookie).set("X-CSRF-Token", createCsrfToken(user.sessionToken));
const full = { companyName: "TEST Clearing Ltd", tagline: "Clearing & Forwarding", address: "1 Test Road, Apapa, Lagos", phone: "0800 000 0000",
  email: "accounts@example.com", rcNumber: "RC123456", taxNumber: "12345678-0001", bankName: "Test Bank", bankAccountName: "TEST Clearing Ltd",
  bankAccountNumber: "0123456789", appName: "TEST Clearing App", logoDataUrl: "data:image/png;base64,iVBORw0KGgo=" };
let owner = false;
beforeEach(() => {
  vi.clearAllMocks(); owner = false; mocks.stored = null;
  mocks.select.mockImplementation(() => ({ from: (table: unknown) => ({ where: () => {
    const rows = table === tables.usersTable ? [{ ...user, role: owner ? "super_admin" : "staff", authorityLevel: owner ? "super_admin" : "staff", jobFunction: owner ? "general_staff" : "accounts", workspaceAccess: owner ? "[]" : '["accounts"]' }]
      : table === tables.settingsTable ? (mocks.stored ? [{ value: mocks.stored }] : []) : [{ isActive: true }];
    return Object.assign(Promise.resolve(rows), { limit: async () => rows }); } }) }));
  mocks.insert.mockImplementation(() => ({ values: (v: { value: string }) => ({ onConflictDoUpdate: async () => { mocks.stored = v.value; } }) }));
});

describe("Company Profile routes", () => {
  it("returns an empty profile before anything is saved, and never needs sign-in for the public part", async () => {
    const pub = await request(app).get("/api/company-profile/public");
    expect(pub.status).toBe(200); expect(pub.body).toEqual({ companyName: "", appName: "", logoDataUrl: "" });
    expect((await request(app).get("/api/company-profile")).status).toBe(401);
    const full0 = await request(app).get("/api/company-profile").set("Cookie", cookie);
    expect(full0.status).toBe(200); expect(full0.body.companyName).toBe("");
  });

  it("only the owner can save", async () => {
    expect((await put().send(full)).status).toBe(403);
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("owner saves; staff read the full profile; the public part hides address and bank details", async () => {
    owner = true;
    const saved = await put().send(full);
    expect(saved.status).toBe(200); expect(saved.body).toEqual(full);
    owner = false;
    expect((await request(app).get("/api/company-profile").set("Cookie", cookie)).body).toEqual(full);
    const pub = await request(app).get("/api/company-profile/public");
    expect(pub.body).toEqual({ companyName: full.companyName, appName: full.appName, logoDataUrl: full.logoDataUrl });
    expect(JSON.stringify(pub.body)).not.toContain("0123456789");
  });

  it("refuses bad input: unknown fields, bad email, bad account number, SVG or oversized logo", async () => {
    owner = true;
    const big = "data:image/png;base64," + "A".repeat(Math.ceil(301 * 1024 * 4 / 3));
    for (const bad of [{ ...full, extra: 1 }, { ...full, email: "not-an-email" }, { ...full, bankAccountNumber: "12ab" },
      { ...full, logoDataUrl: "data:image/svg+xml;base64,PHN2Zz4=" }, { ...full, logoDataUrl: big }, { ...full, companyName: "x".repeat(121) }])
      expect((await put().send(bad)).status).toBe(400);
    expect(mocks.insert).not.toHaveBeenCalled();
  });

  it("allows clearing fields back to empty", async () => {
    owner = true;
    const res = await put().send({ companyName: "TEST Clearing Ltd" });
    expect(res.status).toBe(200); expect(res.body.bankAccountNumber).toBe(""); expect(res.body.logoDataUrl).toBe("");
  });
});
