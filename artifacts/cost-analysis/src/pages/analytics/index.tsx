import { useState } from "react";
import { useGetAnalytics, useGetTurnaround, useGetArSummary } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, BarChart2, AlertTriangle, TrendingUp, TrendingDown, DollarSign, Box, Users, ArrowRight, Clock, CreditCard, Calendar, Info } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, ReferenceLine,
} from "recharts";

const SECTION_COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(220 70% 50%)",
];

const PROFIT_COLOR  = "hsl(142 71% 45%)";
const LOSS_COLOR    = "hsl(0 84% 60%)";
const REVENUE_COLOR = "hsl(var(--primary))";
const COST_COLOR    = "hsl(var(--chart-2))";
const STAGE_COLOR   = "hsl(217 91% 60%)";
const DIST_COLOR    = "hsl(var(--chart-3))";

function KpiCard({ title, value, sub, icon: Icon, colorClass = "" }: {
  title: string; value: string; sub?: string; icon: React.ElementType; colorClass?: string;
}) {
  return (
    <Card className="border-border/40 bg-card/40 backdrop-blur-sm overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      {/* Slim number box (owner approved 2026-12-30). */}
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
        <CardTitle className="text-xs font-medium text-muted-foreground truncate" title={title}>{title}</CardTitle>
        <div className="w-6 h-6 shrink-0 rounded-full bg-background flex items-center justify-center border border-border/50">
          <Icon className={`h-3.5 w-3.5 ${colorClass || "text-muted-foreground group-hover:text-primary"} transition-colors`} />
        </div>
      </CardHeader>
      <CardContent className="px-3 pb-2.5 pt-0.5">
        {/* The small note sits beside the figure so every box is the same height (owner approved 2026-12-30). */}
        <div className="flex items-baseline gap-2 min-w-0">
          <div className={`shrink-0 whitespace-nowrap tabular-nums text-lg font-bold tracking-tight ${colorClass || "text-foreground"}`} title={value}>{value}</div>
          {sub && <p className="min-w-0 text-[11px] text-muted-foreground truncate" title={sub}>{sub}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

const customTooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  borderColor: "hsl(var(--border))",
  borderRadius: "8px",
  fontSize: "12px",
};

export default function AnalyticsPage() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const periodParams = (fromDate || toDate)
    ? { from: fromDate || undefined, to: toDate || undefined }
    : undefined;

  const { data, isLoading, isError } = useGetAnalytics();
  const { data: turnaround } = useGetTurnaround(periodParams);
  const { data: arSummary } = useGetArSummary(periodParams);

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );

  if (isError || !data) return (
    <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
      <AlertTriangle className="w-10 h-10 text-destructive/50" />
      <p>Failed to load analytics data.</p>
    </div>
  );

  const { summary, profitByCustomer, costBySection, profitByVessel, monthlyTrend, negativeProfitContainers, staffProductivity } = data as any;
  const isProfitable = (summary.grossProfit ?? 0) >= 0;

  const avgDaysDisplay = turnaround?.avgClearanceDays != null
    ? `${turnaround.avgClearanceDays} days`
    : "—";

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-primary" /> Analytics
          </h1>
          <p className="text-muted-foreground text-sm mt-1">How the business is doing: money, costs and staff.</p>
        </div>
        <Link href="/reports">
          <button className="text-xs text-primary hover:underline flex items-center gap-1">
            View Reports <ArrowRight className="w-3 h-3" />
          </button>
        </Link>
      </div>

      {/* Methodology note */}
      <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg border border-border/40 bg-muted/20 text-xs text-muted-foreground">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-muted-foreground/60" />
        <span>
          Figures shown here are <strong className="text-foreground/70">gross profit based on budgeted clearing charges</strong> — the estimated revenue entered per container.
          {" "}For net profit after overhead expenses and revenue recognised from <em>issued invoices</em>, see the{" "}
          <a href="/reports/pl" className="text-primary underline-offset-2 hover:underline">P&amp;L Report</a>.
        </span>
      </div>

      {/* Period filter — applies to operational metrics */}
      <div className="flex flex-col gap-3 rounded-lg border border-border/40 bg-muted/20 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2">
        <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-medium">Operational period:</span>
        <div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:items-center sm:gap-1.5">
          <span className="text-xs text-muted-foreground">From</span>
          <Input
            type="date"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
            className="h-9 w-full bg-background text-sm sm:h-7 sm:w-34 sm:text-xs border-border/60"
          />
          <span className="text-xs text-muted-foreground">To</span>
          <Input
            type="date"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
            className="h-9 w-full bg-background text-sm sm:h-7 sm:w-34 sm:text-xs border-border/60"
          />
        </div>
        {(fromDate || toDate) && (
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => { setFromDate(""); setToDate(""); }}>
            Clear
          </Button>
        )}
        <span className="text-[11px] text-muted-foreground/60 ml-1">
          {fromDate || toDate ? "Turnaround & AR metrics filtered" : "Applies to turnaround & AR metrics below"}
        </span>
      </div>

      {/* Financial KPIs (all-time, same as before) */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-5">
        <KpiCard title="Containers" value={String(summary.containerCount ?? 0)} icon={Box} />
        <KpiCard title="Budgeted Revenue" value={formatCurrency(summary.totalRevenue ?? 0)} icon={DollarSign} colorClass="text-primary" />
        <KpiCard title="Budgeted Cost" value={formatCurrency(summary.totalCost ?? 0)} icon={DollarSign} colorClass="text-orange-400" />
        <KpiCard
          title="Estimated Gross Profit before Overhead"
          value={formatCurrency(summary.grossProfit ?? 0)}
          icon={isProfitable ? TrendingUp : TrendingDown}
          colorClass={isProfitable ? "text-emerald-400" : "text-destructive"}
        />
        <KpiCard
          title="Profit Margin"
          value={`${summary.profitMargin ?? 0}%`}
          icon={isProfitable ? TrendingUp : TrendingDown}
          colorClass={isProfitable ? "text-emerald-400" : "text-destructive"}
        />
      </div>

      {/* Operational KPIs (period-filtered) */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard
          title="Avg Clearance Days"
          value={avgDaysDisplay}
          sub={turnaround?.completedCount
            ? `${turnaround.completedCount} completed container${turnaround.completedCount !== 1 ? "s" : ""}`
            : "No completed containers yet"}
          icon={Clock}
          colorClass="text-sky-400"
        />
        <KpiCard
          title="Outstanding AR"
          value={arSummary ? formatCurrency(arSummary.outstanding) : "—"}
          sub={arSummary ? `${formatCurrency(arSummary.totalCollected)} collected of ${formatCurrency(arSummary.totalInvoiced)}` : undefined}
          icon={CreditCard}
          colorClass="text-amber-400"
        />
        <KpiCard
          title="Total Invoiced"
          value={arSummary ? formatCurrency(arSummary.totalInvoiced) : "—"}
          sub={arSummary ? `${arSummary.invoiceCount} invoice${arSummary.invoiceCount !== 1 ? "s" : ""}` : undefined}
          icon={DollarSign}
          colorClass="text-muted-foreground"
        />
        <KpiCard
          title="Collection Rate"
          value={arSummary && arSummary.totalInvoiced > 0
            ? `${Math.round((arSummary.totalCollected / arSummary.totalInvoiced) * 100)}%`
            : "—"}
          sub="Payments received vs invoiced"
          icon={TrendingUp}
          colorClass="text-emerald-400"
        />
      </div>

      {/* Operational charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stage Turnaround — Horizontal Bar */}
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              Stage Turnaround (avg days)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-0">
            {!turnaround?.stageTurnaround?.length ? (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                Not enough milestone data yet.
              </div>
            ) : (
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={turnaround.stageTurnaround}
                    layout="vertical"
                    margin={{ top: 5, right: 55, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" opacity={0.4} />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} tickFormatter={v => `${v}d`} />
                    <YAxis dataKey="stage" type="category" width={100} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip
                      contentStyle={customTooltipStyle}
                      formatter={(v: number, _: string, props: any) =>
                        [`${v} days (${props.payload.sampleCount} containers)`, "Avg"]}
                    />
                    <Bar dataKey="avgDays" fill={STAGE_COLOR} name="Avg Days" radius={[0, 4, 4, 0]}
                      label={{ position: "right", formatter: (v: number) => `${v}d`, fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="text-[11px] text-muted-foreground mt-1" data-testid="stage-turnaround-note">
              Each desk is counted from verification to that desk's release, because Transire, Shipping, Terminal and Pull-Out work at the same time.
            </p>
          </CardContent>
        </Card>

        {/* Clearance Time Distribution — Histogram */}
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-muted-foreground" />
              Clearance Time Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-0">
            {!turnaround?.completedCount ? (
              <div className="h-[220px] flex items-center justify-center text-muted-foreground text-sm">
                No completed containers yet.
              </div>
            ) : (
              <div className="h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={turnaround.clearanceDistribution} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                    <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={11}
                      allowDecimals={false}
                      label={{ value: "Containers", angle: -90, position: "insideLeft", fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    />
                    <Tooltip
                      contentStyle={customTooltipStyle}
                      formatter={(v: number) => [`${v} container${v !== 1 ? "s" : ""}`, "Count"]}
                    />
                    <Bar dataKey="count" fill={DIST_COLOR} name="Containers" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 1: Cost by Section + Monthly Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold">Cost by Section</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-0">
            <div className="h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costBySection}
                    cx="50%" cy="45%"
                    innerRadius={60} outerRadius={85}
                    paddingAngle={3}
                    dataKey="cost"
                    nameKey="section"
                    stroke="none"
                    label={({ section, pct }) => pct > 5 ? `${pct}%` : ""}
                    labelLine={false}
                  >
                    {costBySection?.map((_: any, i: number) => (
                      <Cell key={i} fill={SECTION_COLORS[i % SECTION_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: number) => [formatCurrency(v), "Cost"]} />
                  <Legend verticalAlign="bottom" height={32} iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/40 backdrop-blur-sm lg:col-span-2">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold">Monthly Revenue vs Cost</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-0">
            {monthlyTrend?.length === 0 ? (
              <div className="h-[230px] flex items-center justify-center text-muted-foreground text-sm">No monthly data yet.</div>
            ) : (
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                    <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                    <Tooltip contentStyle={customTooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line type="monotone" dataKey="revenue" stroke={REVENUE_COLOR} name="Revenue" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="cost" stroke={COST_COLOR} name="Cost" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="grossProfit" stroke={PROFIT_COLOR} name="Profit" strokeWidth={2} strokeDasharray="4 2" dot={{ r: 3 }} />
                    <ReferenceLine y={0} stroke="hsl(var(--border))" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Profit by Customer */}
      <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
        <CardHeader className="px-4 pt-3 pb-2">
          <CardTitle className="text-sm font-semibold">Profit / Loss by Customer</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3 pt-0">
          {profitByCustomer?.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No data yet.</p>
          ) : (
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={profitByCustomer} layout="vertical" margin={{ top: 5, right: 40, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" opacity={0.4} />
                  <XAxis type="number" tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <YAxis dataKey="customer" type="category" width={110} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="revenue" fill={REVENUE_COLOR} name="Revenue" radius={[0, 2, 2, 0]} />
                  <Bar dataKey="grossProfit" name="Gross Profit"
                    fill={PROFIT_COLOR}
                    radius={[0, 2, 2, 0]}
                    label={{ position: "right", formatter: (v: number) => v < 0 ? "LOSS" : "", fontSize: 10, fill: LOSS_COLOR }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Negative Profit + Staff Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-destructive" />
              Loss-Making Containers
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!negativeProfitContainers?.length ? (
              <div className="px-6 py-10 text-center text-sm text-emerald-500">
                <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
                All containers are profitable!
              </div>
            ) : (
              <div className="divide-y divide-border/40">
                {negativeProfitContainers.map((c: any) => (
                  <Link key={c.id} href={`/containers/${c.id}`}>
                    {/* One line per container (owner approved 2026-12-30). */}
                    <div data-testid="loss-row" className="grid grid-cols-[7.5rem_minmax(0,1fr)_auto_auto] items-baseline gap-3 px-4 py-1.5 hover:bg-accent/30 transition-colors cursor-pointer group">
                      <span className="font-mono text-[13px] font-medium truncate group-hover:text-primary transition-colors">{c.containerNumber}</span>
                      <span className="text-xs text-muted-foreground truncate" title={c.customerName}>{c.customerName}</span>
                      <span className="text-[11px] text-muted-foreground tabular-nums whitespace-nowrap" title="Revenue">Rev {formatCurrency(c.clearingCharges)}</span>
                      <span className="text-[13px] font-bold text-destructive tabular-nums whitespace-nowrap">{formatCurrency(c.grossProfit)}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              Staff Productivity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {!staffProductivity?.length ? (
              <div className="px-6 py-10 text-center text-sm text-muted-foreground">No staff data yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13px] table-fixed" data-testid="staff-table">
                  <colgroup><col /><col style={{ width: "5.5rem" }} /><col style={{ width: "5.5rem" }} /><col style={{ width: "5.5rem" }} /><col style={{ width: "5.5rem" }} /></colgroup>
                  <thead className="border-b border-border/50 bg-secondary/20 text-[11px] text-muted-foreground uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-1.5 text-left font-medium">Staff</th>
                      <th className="px-1 py-1.5 text-center font-medium">Containers</th>
                      <th className="px-1 py-1.5 text-center font-medium">Submitted</th>
                      <th className="px-1 py-1.5 text-center font-medium">Approved</th>
                      <th className="px-1 py-1.5 text-center font-medium">Rejected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/40">
                    {staffProductivity.map((s: any) => (
                      <tr key={s.userId} className="hover:bg-accent/30 transition-colors">
                        <td className="px-4 py-1.5 font-medium truncate" title={s.name}>{s.name}</td>
                        <td className="px-1 py-1.5 text-center tabular-nums">{s.containersAssigned}</td>
                        <td className="px-1 py-1.5 text-center tabular-nums text-amber-400">{s.sectionsSubmitted}</td>
                        <td className="px-1 py-1.5 text-center tabular-nums text-emerald-400">{s.sectionsApproved}</td>
                        <td className="px-1 py-1.5 text-center tabular-nums text-destructive">{s.sectionsRejected}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Revenue by Vessel */}
      {profitByVessel?.length > 0 && (
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="px-4 pt-3 pb-2">
            <CardTitle className="text-sm font-semibold">Revenue by Vessel</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 pt-0">
            <div className="h-[270px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={profitByVessel} margin={{ top: 5, right: 20, left: 10, bottom: 70 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.4} />
                  <XAxis dataKey="vessel" stroke="hsl(var(--muted-foreground))" fontSize={11} angle={-30} textAnchor="end" />
                  <YAxis tickFormatter={(v) => `₦${(v / 1000000).toFixed(1)}M`} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                  <Tooltip contentStyle={customTooltipStyle} formatter={(v: number) => formatCurrency(v)} />
                  <Legend verticalAlign="top" height={24} wrapperStyle={{ fontSize: "12px" }} />
                  <Bar dataKey="revenue" fill={REVENUE_COLOR} name="Revenue" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="grossProfit" fill={PROFIT_COLOR} name="Gross Profit" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
