// Feature Batch 3 (owner approved 2026-12-31): free-days countdown.
// Free days are typed per job (shipping line and terminal differ). Empty = no countdown.
// Whole calendar days in Lagos time, the same rule as desk-days.
import { lagosDay, toDate } from "./desk-days.js";

const DAY_MS = 86_400_000;
export type FreeDayStatus = "ok" | "soon" | "urgent" | "over" | "stopped";
export type FreeDayClock = {
  freeDays: number;
  startDate: string;        // yyyy-mm-dd (Lagos)
  lastFreeDay: string;      // yyyy-mm-dd (Lagos)
  daysLeft: number | null;  // null once stopped; 0 = today is the last free day
  daysOver: number;         // days charged after the last free day (so far, or final once stopped)
  stopped: boolean;
  status: FreeDayStatus;
};

const ymd = (day: number) => new Date(day * DAY_MS).toISOString().slice(0, 10);

/** Accepts a whole number 0-365, or empty. Returns undefined when the value is not allowed. */
export function parseFreeDays(v: unknown): number | null | undefined {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).trim());
  if (!Number.isInteger(n) || n < 0 || n > 365) return undefined;
  return n;
}

export function freeDayClock(freeDays: unknown, start: unknown, stop: unknown, now: Date = new Date()): FreeDayClock | null {
  const free = parseFreeDays(freeDays);
  const s = toDate(start);
  if (free == null || !s) return null;
  const startDay = lagosDay(s);
  const last = startDay + free - 1;
  const end = toDate(stop);
  if (end) {
    const over = Math.max(0, lagosDay(end) - last);
    return { freeDays: free, startDate: ymd(startDay), lastFreeDay: ymd(last), daysLeft: null, daysOver: over, stopped: true, status: "stopped" };
  }
  const left = last - lagosDay(now);
  const status: FreeDayStatus = left < 0 ? "over" : left <= 3 ? "urgent" : left <= 7 ? "soon" : "ok";
  return { freeDays: free, startDate: ymd(startDay), lastFreeDay: ymd(last), daysLeft: Math.max(0, left), daysOver: Math.max(0, -left), stopped: false, status };
}

/** Shipping line: vessel berthing (or ETA until berthing is confirmed) to empty return.
 *  Terminal: gate-in to gate-out. */
export function containerFreeDays(c: Record<string, any>, now: Date = new Date()) {
  return {
    shipping: freeDayClock(c.shippingFreeDays, c.berthingConfirmedAt ?? c.eta, c.emptyReturnDate, now),
    shippingStartsFrom: c.berthingConfirmedAt ? "berthing" : (c.eta ? "eta" : null),
    terminal: freeDayClock(c.terminalFreeDays, c.gateInDate, c.gateOutDate, now),
  };
}

/** Owner rule: anyone who can edit may fill an empty box; changing a number already set is Admin-only.
 *  Returns an error message, or null when the change is allowed (or nothing changes). */
export function freeDaysChangeError(prev: number | null, raw: unknown, isAdmin: boolean): { status: number; error: string } | null {
  const next = parseFreeDays(raw);
  if (next === undefined) return { status: 400, error: "Free days must be a whole number from 0 to 365, or left empty." };
  if (next === prev) return null;
  if (prev !== null && !isAdmin) return { status: 403, error: "Only an Admin can change free days that are already set." };
  return null;
}
