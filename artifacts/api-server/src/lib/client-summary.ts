// Feature Batch 4 (owner approved 2026-12-31): a client's jobs and profit at a glance.
import { deskDays, deskStart } from "./desk-days.js";

export type ClientJob = {
  id: number; containerNumber: string; status: string;
  clearingCharges: number; plannedCost: number;
  verifiedAt?: unknown; createdAt?: unknown; deliveredAt?: unknown;
};

export function clientSummary(jobs: ClientJob[], showMoney: boolean, now: Date = new Date()) {
  const closed = jobs.filter(j => j.status === "closed");
  const open = jobs.filter(j => j.status !== "closed");
  const cleared = jobs.map(j => deskDays(deskStart(j), j.deliveredAt)).filter((d): d is number => d !== null);
  const slowest = open
    .map(j => ({ id: j.id, containerNumber: j.containerNumber, status: j.status, days: deskDays(deskStart(j), now) ?? 0 }))
    .sort((a, b) => b.days - a.days)
    .slice(0, 3);
  const base = {
    jobsOpen: open.length,
    jobsClosed: closed.length,
    avgClearingDays: cleared.length ? Math.round((cleared.reduce((t, d) => t + d, 0) / cleared.length) * 10) / 10 : null,
    clearedCount: cleared.length,
    slowest,
  };
  if (!showMoney) return { ...base, money: null };
  const revenue = jobs.reduce((t, j) => t + j.clearingCharges, 0);
  const plannedCost = jobs.reduce((t, j) => t + j.plannedCost, 0);
  const grossProfit = revenue - plannedCost;
  return { ...base, money: { revenue, plannedCost, grossProfit, avgProfitPerJob: jobs.length ? grossProfit / jobs.length : 0 } };
}
