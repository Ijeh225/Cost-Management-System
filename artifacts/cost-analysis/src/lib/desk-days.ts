// Feature Batch 2 (owner approved 2026-12-31). Same rule as the server
// (api-server/src/lib/desk-days.ts): whole calendar days in Lagos time, never below 0.
const DAY_MS = 86_400_000;
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

export function toDate(v: unknown): Date | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d;
}
export const lagosDay = (d: Date) => Math.floor((d.getTime() + LAGOS_OFFSET_MS) / DAY_MS);
export function deskDays(start: unknown, end: unknown): number | null {
  const a = toDate(start), b = toDate(end);
  if (!a || !b) return null;
  return Math.max(0, lagosDay(b) - lagosDay(a));
}
