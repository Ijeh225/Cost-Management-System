import { describe, expect, it } from "vitest";
import { deskDays, deskStart } from "../lib/desk-days.js";

describe("deskDays (whole Lagos calendar days)", () => {
  it("same day is 0", () => expect(deskDays("2026-09-01T08:00:00Z", "2026-09-01T17:00:00Z")).toBe(0));
  it("across midnight counts 1", () => expect(deskDays("2026-09-01T21:00:00Z", "2026-09-02T09:00:00Z")).toBe(1));
  it("uses Lagos time, not UTC", () => {
    // 23:30 UTC on 1 Sept is 00:30 Lagos on 2 Sept: same Lagos day as 2 Sept noon.
    expect(deskDays("2026-09-01T23:30:00Z", "2026-09-02T12:00:00Z")).toBe(0);
  });
  it("a date saved as a day only (midnight) after a timed start is not negative", () => {
    expect(deskDays("2026-09-04T15:00:00Z", "2026-09-04T00:00:00Z")).toBe(0);
    expect(deskDays("2026-09-01T15:00:00Z", "2026-09-04T00:00:00Z")).toBe(3);
  });
  it("missing or bad dates give null", () => {
    expect(deskDays(null, "2026-09-01")).toBeNull();
    expect(deskDays("2026-09-01", undefined)).toBeNull();
    expect(deskDays("not a date", "2026-09-01")).toBeNull();
  });
});

describe("deskStart", () => {
  it("prefers verification", () => expect(deskStart({ verifiedAt: "2026-09-03T10:00:00Z", createdAt: "2026-09-01T10:00:00Z" })?.toISOString()).toBe("2026-09-03T10:00:00.000Z"));
  it("falls back to the day the job was typed in", () => expect(deskStart({ verifiedAt: null, createdAt: "2026-09-01T10:00:00Z" })?.toISOString()).toBe("2026-09-01T10:00:00.000Z"));
});
