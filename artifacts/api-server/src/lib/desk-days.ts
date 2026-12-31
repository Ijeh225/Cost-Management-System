// Feature Batch 2 (owner approved 2026-12-31): count desk days the same way everywhere.
// Whole calendar days in Lagos time (UTC+1, no daylight saving), never below 0.
const DAY_MS = 86_400_000;
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

export function toDate(v: unknown): Date | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function lagosDay(d: Date): number {
  return Math.floor((d.getTime() + LAGOS_OFFSET_MS) / DAY_MS);
}

export function deskDays(start: unknown, end: unknown): number | null {
  const a = toDate(start), b = toDate(end);
  if (!a || !b) return null;
  return Math.max(0, lagosDay(b) - lagosDay(a));
}

// Desks start working on a container when it is verified; older jobs without a
// verification date fall back to the day the job was typed in.
export function deskStart(c: { verifiedAt?: unknown; createdAt?: unknown }): Date | null {
  return toDate(c.verifiedAt) ?? toDate(c.createdAt);
}
