import { describe, expect, it } from "vitest";
import { lagosMonth, monthlyPackJobs } from "../lib/monthly-pack.js";

const NOW = new Date("2027-01-01T10:00:00Z");
const C = (o: Record<string, any>) => ({ id: 0, containerNumber: "X", status: "registered", ...o });

describe("lagosMonth", () => {
  it("Lagos bounds and dates", () => {
    const m = lagosMonth("2026-12")!;
    expect(m.start.toISOString()).toBe("2026-11-30T23:00:00.000Z");
    expect(m.end.toISOString()).toBe("2026-12-31T23:00:00.000Z");
    expect([m.from, m.to]).toEqual(["2026-12-01", "2026-12-31"]);
  });
  it("refuses a bad month", () => { expect(lagosMonth("2026-13")).toBeNull(); expect(lagosMonth("abc")).toBeNull(); });
});

describe("monthlyPackJobs", () => {
  const list = [
    C({ id: 1, containerNumber: "A", createdAt: "2026-12-05T09:00:00Z", deliveredAt: "2026-12-10T09:00:00Z", status: "closed" }),
    // entered 23:30 UTC on 30 Nov = 00:30 on 1 Dec in Lagos -> December
    C({ id: 2, containerNumber: "B", createdAt: "2026-11-30T23:30:00Z", verifiedAt: "2026-12-01T09:00:00Z" }),
    C({ id: 3, containerNumber: "C", createdAt: "2026-10-01T09:00:00Z", deliveredAt: "2027-01-01T08:00:00Z" }),
    C({ id: 4, containerNumber: "D", createdAt: "2026-09-01T09:00:00Z", status: "closed" }),
    C({ id: 5, containerNumber: "E", createdAt: "2027-01-01T09:00:00Z" }),
  ];
  const r = monthlyPackJobs(list, "2026-12", NOW)!;
  it("counts jobs entered, delivered and open at month end", () => {
    expect(r.jobs).toEqual({ entered: 2, delivered: 1, openAtMonthEnd: 2 });
  });
  it("slowest open jobs counted to month end", () => {
    expect(r.slowest.map(s => [s.containerNumber, s.days])).toEqual([["C", 91], ["B", 30]]);
  });
  it("free-day overruns only count days inside the month", () => {
    const f = monthlyPackJobs([
      C({ id: 7, containerNumber: "F", shippingFreeDays: 10, eta: "2026-11-15T10:00:00Z" }), // last free 24 Nov -> all 31 Dec days
      C({ id: 8, containerNumber: "G", terminalFreeDays: 3, gateInDate: "2026-12-20T10:00:00Z", gateOutDate: "2026-12-26T10:00:00Z" }), // last free 22 Dec, out 26 -> 4
      C({ id: 9, containerNumber: "H", terminalFreeDays: 30, gateInDate: "2026-12-20T10:00:00Z" }), // not over
    ], "2026-12", NOW)!;
    expect(f.freeDayOverruns.map(o => [o.containerNumber, o.kind, o.daysOverInMonth])).toEqual([["F", "shipping", 31], ["G", "terminal", 4]]);
    expect(f.freeDaysSetCount).toBe(3);
  });
  it("current month counts up to today only", () => {
    const f = monthlyPackJobs([C({ id: 7, containerNumber: "F", shippingFreeDays: 1, eta: "2026-12-25T10:00:00Z" })], "2027-01", NOW)!;
    expect(f.freeDayOverruns[0].daysOverInMonth).toBe(1);
  });
});
