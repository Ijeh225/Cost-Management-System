// Feature Batch 5 (owner approved 2027-01-01): monthly owner pack - jobs, slowest jobs, free-day overruns.
// Whole calendar days in Lagos time, the same rule as desk-days and free-days.
import { deskDays, deskStart, lagosDay, toDate } from "./desk-days.js";
import { freeDayClock } from "./free-days.js";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

export type PackContainer = Record<string, any> & { id: number; containerNumber: string; status: string };

/** "2026-12" -> Lagos month bounds. end is exclusive (first instant of the next month). */
export function lagosMonth(month: string) {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(month ?? "");
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]);
  const firstDay = Date.UTC(y, mo - 1, 1) / DAY_MS;
  const nextFirstDay = Date.UTC(y, mo, 1) / DAY_MS;
  return {
    month, firstDay, lastDay: nextFirstDay - 1,
    start: new Date(firstDay * DAY_MS - HOUR_MS),
    end: new Date(nextFirstDay * DAY_MS - HOUR_MS),
    from: new Date(firstDay * DAY_MS).toISOString().slice(0, 10),
    to: new Date((nextFirstDay - 1) * DAY_MS).toISOString().slice(0, 10),
  };
}

const inRange = (v: unknown, a: Date, b: Date) => { const d = toDate(v); return !!d && d >= a && d < b; };

export function monthlyPackJobs(containers: PackContainer[], month: string, now: Date = new Date()) {
  const mb = lagosMonth(month);
  if (!mb) return null;
  // "As of": month end for a past month, now for the current month.
  const asOf = now < mb.end ? now : new Date(mb.end.getTime() - 1);
  const asOfDay = lagosDay(asOf);
  const doneBy = (c: PackContainer) => {
    const d = toDate(c.deliveredAt);
    if (d) return d < mb.end;
    return c.status === "closed"; // closed without a delivery date: treated as done
  };
  const entered = containers.filter(c => inRange(c.createdAt, mb.start, mb.end));
  const delivered = containers.filter(c => inRange(c.deliveredAt, mb.start, mb.end));
  const openAtEnd = containers.filter(c => { const cr = toDate(c.createdAt); return !!cr && cr < mb.end && !doneBy(c); });
  const slowest = openAtEnd
    .map(c => ({ id: c.id, containerNumber: c.containerNumber, status: c.status, customerName: c.customerName ?? null,
      days: Math.max(0, deskDays(deskStart({ verifiedAt: c.verifiedAt, createdAt: c.createdAt }), asOf) ?? 0) }))
    .sort((a, b) => b.days - a.days).slice(0, 5);

  const freeDayOverruns: Array<{ id: number; containerNumber: string; kind: "shipping" | "terminal"; lastFreeDay: string; daysOverInMonth: number }> = [];
  for (const c of containers) {
    const kinds: Array<["shipping" | "terminal", unknown, unknown, unknown]> = [
      ["shipping", c.shippingFreeDays, c.berthingConfirmedAt ?? c.eta, c.emptyReturnDate],
      ["terminal", c.terminalFreeDays, c.gateInDate, c.gateOutDate],
    ];
    for (const [kind, free, start, stop] of kinds) {
      const clock = freeDayClock(free, start, null, asOf);
      if (!clock) continue;
      const lastFree = Date.parse(clock.lastFreeDay + "T00:00:00Z") / DAY_MS;
      const stopD = toDate(stop);
      const endDay = Math.min(stopD ? lagosDay(stopD) : asOfDay, asOfDay, mb.lastDay);
      const fromDay = Math.max(lastFree + 1, mb.firstDay);
      const days = endDay - fromDay + 1;
      if (days > 0) freeDayOverruns.push({ id: c.id, containerNumber: c.containerNumber, kind, lastFreeDay: clock.lastFreeDay, daysOverInMonth: days });
    }
  }
  freeDayOverruns.sort((a, b) => b.daysOverInMonth - a.daysOverInMonth);
  const freeDaysSetCount = containers.filter(c => c.shippingFreeDays != null || c.terminalFreeDays != null).length;

  return {
    month, from: mb.from, to: mb.to, asOf: asOf.toISOString(),
    jobs: { entered: entered.length, delivered: delivered.length, openAtMonthEnd: openAtEnd.length },
    slowest, freeDayOverruns, freeDaysSetCount,
  };
}
