// Feature Batch 4 (owner approved 2026-12-31): a client's jobs and profit, slowest jobs, and statement.
import { useState } from "react";
import { Link } from "wouter";
import { FileText, Hourglass, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatCurrency, getStatusLabel } from "@/lib/format";

export type ClientSummary = {
  jobsOpen: number; jobsClosed: number; avgClearingDays: number | null; clearedCount: number;
  slowest: Array<{ id: number; containerNumber: string; status: string; days: number }>;
  money: { revenue: number; plannedCost: number; grossProfit: number; avgProfitPerJob: number } | null;
};

function Box({ label, value, sub, tone = "" }: { label: string; value: string; sub?: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border/50 bg-card/40 px-3 py-2 min-w-0" data-testid="client-summary-box">
      <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider truncate">{label}</p>
      <p className={`text-base font-mono font-bold tabular-nums truncate ${tone}`}>{value}</p>
      {sub && <p className="text-[10px] text-muted-foreground truncate">{sub}</p>}
    </div>
  );
}

export function ClientJobsSummary({ summary }: { summary?: ClientSummary | null }) {
  if (!summary) return null;
  const m = summary.money;
  return (
    <Card className="border-border/50 bg-card/50" data-testid="client-jobs-summary">
      <CardContent className="px-4 py-3 space-y-3">
        <p className="text-xs font-semibold flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Jobs and profit</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <Box label="Jobs open" value={String(summary.jobsOpen)} />
          <Box label="Jobs closed" value={String(summary.jobsClosed)} />
          <Box label="Avg days to clear" value={summary.avgClearingDays == null ? "—" : `${summary.avgClearingDays}d`}
            sub={summary.clearedCount ? `${summary.clearedCount} delivered job${summary.clearedCount === 1 ? "" : "s"}` : "No delivered jobs yet"} />
          {m && <>
            <Box label="Planned cost" value={formatCurrency(m.plannedCost)} sub="Charges typed on the jobs" />
            <Box label="Profit (before overhead)" value={formatCurrency(m.grossProfit)} tone={m.grossProfit < 0 ? "text-red-400" : "text-emerald-400"} sub="Clearing charges − planned cost" />
            <Box label="Avg profit per job" value={formatCurrency(m.avgProfitPerJob)} tone={m.avgProfitPerJob < 0 ? "text-red-400" : ""} />
          </>}
        </div>
        {summary.slowest.length > 0 && (
          <div data-testid="client-slowest-jobs">
            <p className="text-[11px] text-muted-foreground flex items-center gap-1 mb-1"><Hourglass className="w-3 h-3" /> Slowest open jobs</p>
            <div className="flex flex-wrap gap-1.5">
              {summary.slowest.map(j => (
                <Link key={j.id} href={`/containers/${j.id}`}>
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-border/50 px-2 py-1 text-xs hover:bg-accent/30 cursor-pointer">
                    <span className="font-mono font-semibold">{j.containerNumber}</span>
                    <span className="text-muted-foreground">{getStatusLabel(j.status)}</span>
                    <span className={j.days > 30 ? "text-red-400 font-semibold" : j.days > 14 ? "text-amber-400" : "text-muted-foreground"}>{j.days}d</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Opens the existing Client Statement (Print / Save PDF) for this client and dates. */
export function ClientStatementButton({ clientId }: { clientId: number }) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const go = () => {
    const q = new URLSearchParams({ clientId: String(clientId) });
    if (from) q.set("from", from);
    if (to) q.set("to", to);
    window.open(`/reports/client-statement/print?${q.toString()}`, "_blank");
    setOpen(false);
  };
  return (
    <div className="relative">
      <Button variant="outline" size="sm" className="gap-2" onClick={() => setOpen(v => !v)} data-testid="client-statement-open">
        <FileText className="w-3.5 h-3.5" /> Statement
      </Button>
      {open && (
        <div className="absolute right-0 top-full mt-1 z-30 w-64 rounded-lg border border-border bg-popover p-3 shadow-lg space-y-2" data-testid="client-statement-box">
          <p className="text-xs font-semibold">Client statement</p>
          <div className="grid grid-cols-2 gap-2">
            <label className="text-[11px] text-muted-foreground space-y-0.5">From<Input type="date" className="h-8 text-xs" value={from} onChange={e => setFrom(e.target.value)} /></label>
            <label className="text-[11px] text-muted-foreground space-y-0.5">To<Input type="date" className="h-8 text-xs" value={to} onChange={e => setTo(e.target.value)} /></label>
          </div>
          <p className="text-[10px] text-muted-foreground">Leave both empty for all time. It opens ready to print or save as PDF.</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" className="h-7 !min-h-0 text-xs" onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="sm" className="h-7 !min-h-0 text-xs" onClick={go} data-testid="client-statement-go">Open statement</Button>
          </div>
        </div>
      )}
    </div>
  );
}
