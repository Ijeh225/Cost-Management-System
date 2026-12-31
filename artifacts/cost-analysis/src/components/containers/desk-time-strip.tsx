// Feature Batch 2 (owner approved 2026-12-31): how many days each desk took on this container.
// Uses dates the app already saves; nothing new is saved.
import { Timer } from "lucide-react";
import { deskDays, toDate } from "@/lib/desk-days";

type Desk = { label: string; done: string; expected?: string };
const DESKS: Desk[] = [
  { label: "Documentation", done: "paarReleasedAt" },
  { label: "Transire", done: "transireReleasedAt", expected: "expectedTransireDate" },
  { label: "Shipping", done: "doReleasedAt", expected: "expectedDoDate" },
  { label: "Terminal", done: "tdoReleasedAt", expected: "expectedTdoDate" },
  { label: "Pull-Out", done: "pulloutReleasedAt", expected: "expectedPulloutDate" },
  { label: "Release", done: "releaseConfirmedAt", expected: "expectedReleaseDate" },
  { label: "Delivery", done: "deliveredAt" },
  { label: "Empty return", done: "emptyReturnDate", expected: "emptyReturnDueDate" },
];
const fmt = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Lagos" });
const plural = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

export function DeskTimeStrip({ container }: { container: Record<string, any> }) {
  const start = toDate(container.verifiedAt) ?? toDate(container.createdAt);
  if (!start) return null;
  const fromVerified = !!toDate(container.verifiedAt);
  const now = new Date();
  const closed = ["delivered", "completed", "closed", "cancelled"].includes(String(container.status ?? "").toLowerCase());
  return (
    <div className="rounded-lg border border-border/50 bg-card/40 px-3 py-2" data-testid="desk-time-strip">
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
        <Timer className="w-3.5 h-3.5" />
        <span className="font-semibold uppercase tracking-wider">Time per desk</span>
        <span>· counted from {fromVerified ? "verification" : "the day the job was entered"} ({fmt(start)})</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
        {DESKS.map(d => {
          const done = toDate(container[d.done]);
          const expected = d.expected ? toDate(container[d.expected]) : null;
          const days = done ? deskDays(start, done) : (closed ? null : deskDays(start, now));
          const late = expected && (done ? done.getTime() > expected.getTime() + 86_399_000 : now.getTime() > expected.getTime() + 86_399_000);
          const tone = done
            ? (late ? "border-amber-500/40 bg-amber-500/10" : "border-emerald-500/30 bg-emerald-500/5")
            : (late ? "border-amber-500/50 bg-amber-500/15" : "border-border/40 bg-muted/10");
          return (
            <div key={d.label} className={`rounded-md border px-2 py-1 ${tone}`} data-testid="desk-time-cell"
              title={expected ? `Expected by ${fmt(expected)}` : undefined}>
              <p className="text-[11px] font-medium truncate">{d.label}</p>
              <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                {done ? `${fmt(done)} · ${plural(days ?? 0)}` : days === null ? "Not done" : `Waiting ${plural(days)}`}
              </p>
              {late && <p className="text-[10px] text-amber-500 truncate">Past expected {fmt(expected!)}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
