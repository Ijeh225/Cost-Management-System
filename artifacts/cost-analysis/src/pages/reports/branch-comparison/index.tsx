import { useState, useMemo } from "react";
import { PaymentClassificationNote } from "@/components/payment-classification-note";
import { motion } from "framer-motion";
import { Building2, Download, Loader2, AlertTriangle, ChevronUp, ChevronDown, Printer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatCompactNaira } from "@/lib/format";
import { useAuth } from "@/components/layout/auth-provider";
import { useGetBranchComparison, type BranchComparisonRow } from "@workspace/api-client-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

type Row = BranchComparisonRow;

export default function BranchComparisonPage() {
  const { isSuperAdmin } = useAuth();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [applied, setApplied] = useState<{ from: string; to: string }>({ from: "", to: "" });

  const { data, isLoading, isError, refetch } = useGetBranchComparison(
    { from: applied.from || undefined, to: applied.to || undefined },
    { enabled: !!isSuperAdmin }
  );

  type SortKey = "branchName" | "containers" | "revenue" | "costs" | "grossProfit" | "overheads" | "netProfit" | "marginPct" | "avgTurnaroundDays" | "outstandingReceivables";
  const [sortKey, setSortKey] = useState<SortKey>("revenue");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const handleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir(d => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("desc"); }
  };
  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col ? (sortDir === "asc" ? <ChevronUp className="w-3 h-3 inline ml-0.5" /> : <ChevronDown className="w-3 h-3 inline ml-0.5" />) : null;

  const totals = data?.totals;
  const rows = useMemo(() => {
    const r = [...(data?.rows ?? [])];
    r.sort((a, b) => {
      const av = a[sortKey] as number | string;
      const bv = b[sortKey] as number | string;
      if (typeof av === "string" && typeof bv === "string") {
        return sortDir === "asc" ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === "asc" ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return r;
  }, [data?.rows, sortKey, sortDir]);

  const chartData = useMemo(
    () => rows.map(r => ({ name: r.branchName, Revenue: r.revenue, Costs: r.costs, "Gross Profit": r.grossProfit })),
    [rows]
  );

  const exportCSV = () => {
    if (!rows.length) return;
    const headers = ["Branch", "Containers", "Revenue (₦)", "Costs (₦)", "Gross Profit (₦)", "Margin %", "Avg Turnaround (days)", "Outstanding AR (₦)"];
    headers.splice(5, 0, "Actual Paid Overhead (NGN)", "Non-cash Bad Debt (NGN)", "Recovery Income (NGN)", "Net Profit (NGN)");
    const lines = [headers.join(",")];
    for (const r of rows) {
      lines.push([
        `"${r.branchName.replace(/"/g, '""')}"`,
        r.containers,
        r.revenue.toFixed(2),
        r.costs.toFixed(2),
        r.grossProfit.toFixed(2),
        r.overheads.toFixed(2),
        (r.badDebts ?? 0).toFixed(2),
        (r.otherIncome ?? 0).toFixed(2),
        r.netProfit.toFixed(2),
        r.marginPct.toFixed(2),
        r.avgTurnaroundDays.toFixed(1),
        r.outstandingReceivables.toFixed(2),
      ].join(","));
    }
    if (data?.paymentClassification) {
      const review = data.paymentClassification;
      lines.push("");
      lines.push(`"Accounting policy","${review.policy.replace(/"/g, '""')}"`);
      lines.push(`"Unclassified standalone payments - excluded from P&L",${review.unclassifiedCount},${review.totals.unclassified.toFixed(2)}`);
      lines.push(`"Missing overhead source/category - costs retained",${review.missingOverheadSourceCount ?? 0}`);
    }
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `branch-comparison-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isSuperAdmin) {
    return (
      <div className="p-8 text-center">
        <AlertTriangle className="w-10 h-10 mx-auto text-amber-400 mb-3" />
        <p className="text-sm text-muted-foreground">Branch comparison is only available to super-administrators.</p>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Building2 className="w-6 h-6 text-primary" /> Branch Comparison
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Cross-branch executive overview — revenue, costs, profit, and operations side-by-side.
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={exportCSV} disabled={!rows.length} variant="outline" size="sm" className="gap-2">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </Button>
          <Button
            disabled={!rows.length}
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => {
              const qs = new URLSearchParams();
              if (applied.from) qs.set("from", applied.from);
              if (applied.to) qs.set("to", applied.to);
              const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
              window.open(`${base}/reports/branch-comparison/print?${qs}`, "_blank", "noopener");
            }}
          >
            <Printer className="w-3.5 h-3.5" /> Print
          </Button>
        </div>
      </div>

      {/* Period filter on one line (owner approved 2026-12-30). */}
      <Card className="border-border/40 bg-card/40 backdrop-blur-sm" data-testid="branch-filter">
        <CardContent className="px-3 py-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
            <div className="space-y-0.5">
              <Label className="text-[11px] text-muted-foreground">From</Label>
              <Input type="date" value={from} onChange={e => setFrom(e.target.value)} className="h-8 text-sm" />
            </div>
            <div className="space-y-0.5">
              <Label className="text-[11px] text-muted-foreground">To</Label>
              <Input type="date" value={to} onChange={e => setTo(e.target.value)} className="h-8 text-sm" />
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setApplied({ from, to })} size="sm" className="flex-1 h-8">Apply</Button>
              <Button onClick={() => { setFrom(""); setTo(""); setApplied({ from: "", to: "" }); }} size="sm" variant="outline" className="h-8">Reset</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
      ) : isError ? (
        <div className="flex flex-col items-center py-16 text-muted-foreground gap-3">
          <AlertTriangle className="w-9 h-9 text-destructive/50" />
          <p className="text-sm">Failed to load branch comparison.</p>
          <Button variant="outline" size="sm" onClick={() => refetch()}>Retry</Button>
        </div>
      ) : (
        <>
          {data?.financialBasis && (
            <p className="text-xs text-muted-foreground rounded-md border border-border/40 bg-muted/20 px-3 py-2">
              <span className="font-medium text-foreground">Financial basis:</span> {data.financialBasis.summary}
            </p>
          )}
          <PaymentClassificationNote data={data?.paymentClassification} />
          {!!data?.legacyBadDebtPayments?.length && <p className="text-sm text-destructive">Review {data.legacyBadDebtPayments.length} historical Bad Debt cash postings. Cash history is retained; these are excluded from paid overhead to avoid counting the loss twice.</p>}
          {totals && (
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-5">
              <SumCard label="Total Containers" value={String(totals.containers)} />
              <SumCard label="Accrual Revenue" value={formatCurrency(totals.revenue)} color="text-primary" />
              <SumCard label="Actual Paid Costs" value={formatCurrency(totals.costs)} color="text-orange-400" />
              <SumCard label="Gross Profit before Overhead" value={formatCurrency(totals.grossProfit)} color={totals.grossProfit >= 0 ? "text-emerald-400" : "text-destructive"} />
              <SumCard label="Net Profit after Overhead" value={formatCurrency(totals.netProfit)} color={totals.netProfit >= 0 ? "text-emerald-400" : "text-destructive"} />
            </div>
          )}

          <Card className="border-border/40 bg-card/40">
            <CardHeader className="px-4 pt-3 pb-1"><CardTitle className="text-sm font-semibold">Accrual Revenue vs Actual Paid Costs by Branch</CardTitle></CardHeader>
            <CardContent className="px-4 pb-3 pt-0">
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" style={{ fontSize: 11 }} />
                    <YAxis stroke="hsl(var(--muted-foreground))" style={{ fontSize: 11 }} tickFormatter={v => formatCompactNaira(v)} />
                    <Tooltip formatter={(v: number) => formatCurrency(v)} contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))" }} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="Revenue" fill="hsl(var(--primary))" />
                    <Bar dataKey="Costs" fill="hsl(24 95% 53%)" />
                    <Bar dataKey="Gross Profit" fill="hsl(142 71% 45%)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/40">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                {/* All 11 columns fit a laptop, one line per branch (owner approved 2026-12-30). Full titles on hover. */}
                <table className="w-full text-[11.5px] table-fixed min-w-[62rem]" data-testid="branch-table">
                  <colgroup>
                    <col style={{ width: "10.5%" }} /><col style={{ width: "4.5%" }} />
                    <col style={{ width: "11%" }} /><col style={{ width: "10.5%" }} /><col style={{ width: "10.5%" }} />
                    <col style={{ width: "10.5%" }} /><col style={{ width: "9%" }} /><col style={{ width: "11.5%" }} />
                    <col style={{ width: "5.5%" }} /><col style={{ width: "5%" }} /><col style={{ width: "11.5%" }} />
                  </colgroup>
                  <thead className="bg-secondary/40 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-1.5 py-1.5 text-left font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Branch" onClick={() => handleSort("branchName")}>Branch<SortIcon col="branchName" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Containers" onClick={() => handleSort("containers")}>Cont.<SortIcon col="containers" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Accrual Revenue" onClick={() => handleSort("revenue")}>Revenue<SortIcon col="revenue" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Actual Paid Costs" onClick={() => handleSort("costs")}>Paid costs<SortIcon col="costs" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Gross Before OH" onClick={() => handleSort("grossProfit")}>Gross<SortIcon col="grossProfit" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Actual Paid OH" onClick={() => handleSort("overheads")}>Paid OH<SortIcon col="overheads" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap" title="Non-cash Bad Debt">Bad debt</th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Net Profit" onClick={() => handleSort("netProfit")}>Net profit<SortIcon col="netProfit" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Margin %" onClick={() => handleSort("marginPct")}>Margin<SortIcon col="marginPct" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Avg Turnaround" onClick={() => handleSort("avgTurnaroundDays")}>Days<SortIcon col="avgTurnaroundDays" /></th>
                      <th className="px-1.5 py-1.5 text-right font-semibold whitespace-nowrap cursor-pointer select-none hover:text-foreground" title="Outstanding AR" onClick={() => handleSort("outstandingReceivables")}>AR due<SortIcon col="outstandingReceivables" /></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(r => (
                      <tr key={r.branchId} className="border-t border-border/40 hover:bg-muted/20">
                        <td className="px-2 py-1.5 font-medium">
                          <span className="flex items-center gap-1.5 min-w-0"><span className="truncate" title={r.branchName}>{r.branchName}</span>
                          {!r.isActive && <Badge variant="outline" className="text-[10px] shrink-0">inactive</Badge>}</span>
                        </td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden">{r.containers}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden">{formatCurrency(r.revenue)}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-orange-400">{formatCurrency(r.costs)}</td>
                        <td className={`px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden font-semibold ${r.grossProfit >= 0 ? "text-emerald-400" : "text-destructive"}`}>
                          {formatCurrency(r.grossProfit)}
                        </td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-orange-400">{formatCurrency(r.overheads)}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-destructive">{formatCurrency(r.badDebts ?? 0)}</td>
                        <td className={`px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden font-semibold ${r.netProfit >= 0 ? "text-emerald-400" : "text-destructive"}`}>{formatCurrency(r.netProfit)}{r.otherIncome!==undefined&&r.otherIncome!==0&&<p className="text-[10px] font-normal truncate" title={`Includes recovery income ${formatCurrency(r.otherIncome)}`}>Incl. recovery {formatCurrency(r.otherIncome)}</p>}</td>
                        <td className={`px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden ${r.marginPct >= 0 ? "text-emerald-400" : "text-destructive"}`}>
                          {r.marginPct.toFixed(1)}%
                        </td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden">{r.avgTurnaroundDays.toFixed(1)}d</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-amber-400">{formatCurrency(r.outstandingReceivables)}</td>
                      </tr>
                    ))}
                    {rows.length === 0 && (
                      <tr><td colSpan={11} className="px-4 py-8 text-center text-muted-foreground text-sm">No branches found.</td></tr>
                    )}
                  </tbody>
                  {totals && rows.length > 0 && (
                    <tfoot className="bg-secondary/40 font-semibold">
                      <tr>
                        <td className="px-2 py-1.5">Total</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden">{totals.containers}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden">{formatCurrency(totals.revenue)}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-orange-400">{formatCurrency(totals.costs)}</td>
                        <td className={`px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden ${totals.grossProfit >= 0 ? "text-emerald-400" : "text-destructive"}`}>
                          {formatCurrency(totals.grossProfit)}
                        </td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-orange-400">{formatCurrency(totals.overheads)}</td>
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-destructive">{formatCurrency(totals.badDebts ?? 0)}</td>
                        <td className={`px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden ${totals.netProfit >= 0 ? "text-emerald-400" : "text-destructive"}`}>{formatCurrency(totals.netProfit)}</td>
                        <td className="px-1.5 py-1.5" />
                        <td className="px-1.5 py-1.5" />
                        <td className="px-1.5 py-1.5 text-right tabular-nums whitespace-nowrap overflow-hidden text-amber-400">{formatCurrency(totals.outstandingReceivables)}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </CardContent>
          </Card>

          {data?.generatedAt && (
            <p className="text-[10px] text-muted-foreground text-right">
              Generated {new Date(data.generatedAt).toLocaleString()}
            </p>
          )}
        </>
      )}
    </motion.div>
  );
}

function SumCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <Card className="border-border/40 bg-card/40">
      <CardContent className="px-3 py-2">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground truncate" title={label}>{label}</p>
        {/* Fix 6 (2026-12-24): keep the minus sign on the same line as the number; long figures use a smaller size. */}
        <p className={`${value.length > 13 ? "text-base" : "text-lg"} font-bold tabular-nums whitespace-nowrap ${color ?? "text-foreground"}`} title={value}>{value}</p>
      </CardContent>
    </Card>
  );
}
