import { describe, expect, it } from "vitest";
import { clientSummary } from "../lib/client-summary.js";

const NOW = new Date("2026-12-31T10:00:00Z");
const jobs = [
  { id: 1, containerNumber: "A", status: "closed", clearingCharges: 450000, plannedCost: 1438000, verifiedAt: "2026-12-20T09:00:00Z", deliveredAt: "2026-12-25T00:00:00Z" },
  { id: 2, containerNumber: "B", status: "closed", clearingCharges: 450000, plannedCost: 200000, createdAt: "2026-12-10T09:00:00Z", deliveredAt: "2026-12-13T00:00:00Z" },
  { id: 3, containerNumber: "C", status: "registered", clearingCharges: 450000, plannedCost: 0, verifiedAt: "2026-12-25T09:00:00Z" },
  { id: 4, containerNumber: "D", status: "examination", clearingCharges: 0, plannedCost: 100, createdAt: "2026-12-01T09:00:00Z" },
];

describe("clientSummary", () => {
  const s = clientSummary(jobs, true, NOW);
  it("counts open and closed jobs", () => { expect(s.jobsOpen).toBe(2); expect(s.jobsClosed).toBe(2); });
  it("average clearing days from verification (or entry) to delivery", () => { expect(s.avgClearingDays).toBe(4); expect(s.clearedCount).toBe(2); });
  it("slowest open jobs first", () => expect(s.slowest.map(j => [j.containerNumber, j.days])).toEqual([["D", 30], ["C", 6]]));
  it("money: revenue minus planned cost, and average per job", () => {
    expect(s.money).toEqual({ revenue: 1350000, plannedCost: 1638100, grossProfit: -288100, avgProfitPerJob: -72025 });
  });
  it("hides money from users who may not see container prices", () => expect(clientSummary(jobs, false, NOW).money).toBeNull());
  it("no jobs", () => { const e = clientSummary([], true, NOW); expect(e.avgClearingDays).toBeNull(); expect(e.money!.avgProfitPerJob).toBe(0); });
});
