// Feature Batch 3 (owner approved 2026-12-31): free-days countdown.
// The server works out each clock (api-server/src/lib/free-days.ts); this only shows it.
import { Hourglass } from "lucide-react";

export type FreeDayClock = {
  freeDays: number; startDate: string; lastFreeDay: string;
  daysLeft: number | null; daysOver: number; stopped: boolean;
  status: "ok" | "soon" | "urgent" | "over" | "stopped";
};
export type ContainerFreeDays = { shipping: FreeDayClock | null; shippingStartsFrom: "berthing" | "eta" | null; terminal: FreeDayClock | null };

const fmt = (ymd: string) => new Date(ymd + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const d = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

export function clockText(c: FreeDayClock): string {
  if (c.stopped) return c.daysOver > 0 ? `Ended ${d(c.daysOver)} over` : "Ended within free days";
  if (c.status === "over") return `${d(c.daysOver)} over`;
  return c.daysLeft === 0 ? "Last free day today" : `${d(c.daysLeft ?? 0)} left`;
}
export function clockTone(c: FreeDayClock): string {
  if (c.stopped) return c.daysOver > 0 ? "border-red-500/30 bg-red-500/5 text-red-300" : "border-border/40 bg-muted/10 text-muted-foreground";
  return { ok: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400", soon: "border-amber-500/40 bg-amber-500/10 text-amber-400",
    urgent: "border-red-500/50 bg-red-500/15 text-red-400", over: "border-red-600/60 bg-red-600/20 text-red-300", stopped: "" }[c.status];
}

/** The most pressing running clock, for small labels in lists and desks. */
export function worstClock(fd?: ContainerFreeDays | null): { label: string; clock: FreeDayClock } | null {
  if (!fd) return null;
  const running = ([["Shipping", fd.shipping], ["Terminal", fd.terminal]] as const)
    .filter((x): x is readonly ["Shipping" | "Terminal", FreeDayClock] => !!x[1] && !x[1].stopped);
  if (!running.length) return null;
  const score = (c: FreeDayClock) => (c.status === "over" ? -1000 - c.daysOver : c.daysLeft ?? 0);
  const [label, clock] = running.sort((a, b) => score(a[1]) - score(b[1]))[0];
  return { label, clock };
}

export function FreeDaysChip({ freeDays, className = "" }: { freeDays?: ContainerFreeDays | null; className?: string }) {
  const w = worstClock(freeDays);
  if (!w) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap ${clockTone(w.clock)} ${className}`}
      title={`${w.label} free days: last free day ${fmt(w.clock.lastFreeDay)}`} data-testid="free-days-chip">
      <Hourglass className="w-3 h-3" />{w.label}: {clockText(w.clock)}
    </span>
  );
}

export function FreeDaysBox({ container }: { container: Record<string, any> }) {
  const fd: ContainerFreeDays | undefined = container.freeDays;
  const rows = [
    { label: "Shipping line", set: container.shippingFreeDays, clock: fd?.shipping ?? null,
      from: fd?.shippingStartsFrom === "berthing" ? "vessel berthing" : fd?.shippingStartsFrom === "eta" ? "ETA (berthing not confirmed yet)" : null,
      waiting: "Starts when the vessel arrives (add the ETA or confirm berthing).", stop: "empty returned" },
    { label: "Terminal", set: container.terminalFreeDays, clock: fd?.terminal ?? null, from: "gate-in",
      waiting: "Starts at gate-in.", stop: "gate-out" },
  ];
  return (
    <div className="rounded-lg border border-border/50 bg-card/40 px-3 py-2" data-testid="free-days-box">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
        <Hourglass className="w-3.5 h-3.5" />
        <span className="font-semibold uppercase tracking-wider">Free days</span>
        <span>· before demurrage and storage charges start</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {rows.map(r => (
          <div key={r.label} className={`rounded-md border px-2.5 py-1.5 ${r.clock ? clockTone(r.clock) : "border-border/40 bg-muted/10"}`} data-testid="free-days-row">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-foreground">{r.label}{r.set != null ? ` · ${d(r.set)} free` : ""}</p>
              {r.clock && <p className="text-xs font-semibold tabular-nums">{clockText(r.clock)}</p>}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {r.set == null ? "Not set. Add it in Edit container details to start the countdown."
                : !r.clock ? r.waiting
                : `From ${r.from} on ${fmt(r.clock.startDate)} · last free day ${fmt(r.clock.lastFreeDay)}${r.clock.stopped ? ` · stopped at ${r.stop}` : ""}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
