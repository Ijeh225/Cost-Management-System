// Feature Batch 5 (owner approved 2027-01-01): Monthly owner pack, one printable page.
// Money figures come from the existing Profit & Loss, Cash Flow and Invoice Aging reports,
// so they always match those reports. Jobs, slowest jobs and free days come from /reports/monthly-pack.
import { useQuery } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import { CompanyBrand, CompanyName } from "@/components/company/CompanyBrand";

const fmt = (n: number | null | undefined) =>
  "\u20a6" + Number(n ?? 0).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
const monthName = (m: string) => { const [y, mo] = m.split("-").map(Number); return new Date(Date.UTC(y, mo - 1, 15)).toLocaleDateString("en-GB", { month: "long", year: "numeric" }); };

type PL = { revenue: { totalRevenue: number; invoiceCount: number; byClient?: Array<{ clientName: string; revenue: number; invoiceCount: number }> };
  costOfSales: { total: number }; grossProfit: number; overheads: { total: number }; netProfit: number; containerCount: number; branchScope?: { name: string } | null };
type CF = { totals: { openingBalance: number; totalIn: number; totalOut: number; netCashFlow: number; closingBalance: number } };
type Aging = { totals: { current: number; days1to30: number; days31to60: number; days61to90: number; days90plus: number; grandTotal: number } };
type Jobs = { month: string; from: string; to: string; asOf: string; jobs: { entered: number; delivered: number; openAtMonthEnd: number };
  slowest: Array<{ id: number; containerNumber: string; status: string; customerName: string | null; days: number }>;
  freeDayOverruns: Array<{ id: number; containerNumber: string; kind: string; lastFreeDay: string; daysOverInMonth: number }>; freeDaysSetCount: number };

const STATUS: Record<string, string> = { registered: "Registered", documentation: "Documentation", transire: "Transire", shipping: "Shipping",
  terminal: "Terminal", examination: "Examination", pull_out: "Pull-out", delivery: "Delivery", delivered: "Delivered", closed: "Closed" };

export default function MonthlyPackPrint() {
  const p = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const month = p.get("month") ?? "";
  const q = useQuery({
    queryKey: ["monthly-pack", month],
    enabled: /^\d{4}-\d\d$/.test(month),
    queryFn: async () => {
      const jobs = await customFetch<Jobs>(`/api/reports/monthly-pack?month=${month}`);
      const range = `from=${jobs.from}&to=${jobs.to}`;
      const [plan, real, cf, aging] = await Promise.all([
        customFetch<PL>(`/api/reports/pl?${range}&costBasis=budgeted`),
        customFetch<PL>(`/api/reports/pl?${range}&costBasis=actual_paid`),
        customFetch<CF>(`/api/reports/cashflow?${range}`),
        customFetch<Aging>(`/api/reports/invoice-aging`),
      ]);
      return { jobs, plan, real, cf, aging };
    },
  });
  const msg = (t: string) => <div style={{ textAlign: "center", padding: 40, color: "#64748b", fontFamily: "Arial, sans-serif" }}>{t}</div>;
  if (!/^\d{4}-\d\d$/.test(month)) return msg("Pick a month on the Reports page, then press Open pack.");
  if (q.isLoading) return msg("Putting the monthly pack together…");
  if (q.isError || !q.data) return msg("Could not load the monthly pack. Please close this tab and try again.");
  const { jobs, plan, real, cf, aging } = q.data;
  const top = (plan.revenue.byClient ?? []).slice().sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const neg = (n: number) => (n < 0 ? "neg" : "");
  const profitRows: Array<[string, number, number, string]> = [
    ["Revenue (invoiced, before VAT)", plan.revenue.totalRevenue, real.revenue.totalRevenue, ""],
    ["Job costs", plan.costOfSales.total, real.costOfSales.total, ""],
    ["Gross profit", plan.grossProfit, real.grossProfit, "bold"],
    ["Office costs (overheads)", plan.overheads.total, real.overheads.total, ""],
    ["Net profit", plan.netProfit, real.netProfit, "total"],
  ];
  const ag = aging.totals;

  return (
    <>
      <style>{`
        * { box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #f3f4f6; margin: 0; color: #1e293b; }
        .page { max-width: 880px; margin: 30px auto; background: #fff; border-radius: 10px; box-shadow: 0 4px 24px rgba(0,0,0,0.10); padding: 32px 38px; }
        @page { size: A4; margin: 10mm; }
        @media print { .no-print { display: none !important; } body { background: #fff !important; }
          .page { box-shadow: none !important; border-radius: 0 !important; margin: 0 !important; padding: 0 !important; max-width: 100% !important; } }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0f766e; padding-bottom: 12px; margin-bottom: 14px; }
        .company-name { font-size: 18px; font-weight: 900; color: #0f766e; margin: 0 0 2px 0; }
        .company-sub { font-size: 10px; color: #64748b; text-transform: uppercase; letter-spacing: 1px; }
        .title { font-size: 17px; font-weight: 800; text-align: right; }
        .sub { font-size: 11px; color: #64748b; margin-top: 2px; text-align: right; }
        .cards { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; margin-bottom: 12px; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 8px 10px; }
        .card .l { font-size: 9px; text-transform: uppercase; letter-spacing: .6px; color: #94a3b8; font-weight: 700; }
        .card .v { font-size: 14px; font-weight: 800; font-family: monospace; margin-top: 3px; }
        .in { color: #059669; } .out { color: #dc2626; } .neg { color: #dc2626; }
        .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        h3 { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: .8px; color: #64748b; margin: 12px 0 5px; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; }
        table { width: 100%; border-collapse: collapse; font-size: 11px; }
        th { font-size: 9px; text-transform: uppercase; color: #64748b; text-align: left; padding: 4px 6px; background: #f8fafc; }
        th.r, td.r { text-align: right; } td { padding: 4px 6px; border-bottom: 1px solid #f1f5f9; } td.r { font-family: monospace; }
        tr.bold td { font-weight: 700; } tr.total td { font-weight: 800; border-top: 2px solid #e2e8f0; }
        .note { font-size: 10px; color: #64748b; margin-top: 3px; } .empty { font-size: 11px; color: #94a3b8; padding: 6px; }
        .foot { margin-top: 14px; border-top: 1px solid #e2e8f0; padding-top: 6px; font-size: 9px; color: #94a3b8; line-height: 1.5; }
        .action-bar { position: fixed; top: 20px; right: 30px; display: flex; gap: 10px; }
        .btn { border-radius: 8px; padding: 10px 20px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid #e2e8f0; background: #f1f5f9; color: #1e293b; }
        .btn.p { background: #0f766e; color: #fff; border: none; }
      `}</style>
      <div className="action-bar no-print">
        <button className="btn" onClick={() => window.close()}>← Close</button>
        <button className="btn p" onClick={() => window.print()} data-testid="pack-print">Print / Save PDF</button>
      </div>
      <div className="page" data-testid="monthly-pack">
        <div className="header">
          <div><CompanyBrand /></div>
          <div>
            <div className="title">Monthly Owner Pack</div>
            <div className="sub" data-testid="pack-month">{monthName(month)} ({fmtDate(jobs.from)} – {fmtDate(jobs.to)})</div>
            <div className="sub">Branch: {plan.branchScope?.name ?? "All Branches — Consolidated"}</div>
            <div className="sub">Printed: {fmtDate(new Date().toISOString())}</div>
          </div>
        </div>

        <div className="cards">
          <div className="card"><div className="l">Jobs entered</div><div className="v" data-testid="pack-entered">{jobs.jobs.entered}</div></div>
          <div className="card"><div className="l">Jobs delivered</div><div className="v" data-testid="pack-delivered">{jobs.jobs.delivered}</div></div>
          <div className="card"><div className="l">Open at month end</div><div className="v" data-testid="pack-open">{jobs.jobs.openAtMonthEnd}</div></div>
          <div className="card"><div className="l">Money in</div><div className="v in" data-testid="pack-in">{fmt(cf.totals.totalIn)}</div></div>
          <div className="card"><div className="l">Money out</div><div className="v out" data-testid="pack-out">{fmt(cf.totals.totalOut)}</div></div>
          <div className="card"><div className="l">Banks at month end</div><div className={`v ${neg(cf.totals.closingBalance)}`} data-testid="pack-closing">{fmt(cf.totals.closingBalance)}</div></div>
        </div>

        <div className="grid2">
          <div>
            <h3>Profit: planned cost vs really paid</h3>
            <table data-testid="pack-profit">
              <thead><tr><th></th><th className="r">Planned cost</th><th className="r">Really paid</th></tr></thead>
              <tbody>{profitRows.map(([l, a, b, cls]) => (
                <tr key={l} className={cls}><td>{l}</td><td className={`r ${neg(a)}`}>{fmt(a)}</td><td className={`r ${neg(b)}`}>{fmt(b)}</td></tr>
              ))}</tbody>
            </table>
            <p className="note">{plan.revenue.invoiceCount} invoices, {plan.containerCount} jobs invoiced this month.</p>

            <h3>Money customers owe (as of the day you print)</h3>
            <table data-testid="pack-owed">
              <tbody>
                <tr><td>Not yet due</td><td className="r">{fmt(ag.current)}</td></tr>
                <tr><td>1 – 30 days late</td><td className="r">{fmt(ag.days1to30)}</td></tr>
                <tr><td>31 – 60 days late</td><td className="r">{fmt(ag.days31to60)}</td></tr>
                <tr><td>61 – 90 days late</td><td className="r">{fmt(ag.days61to90)}</td></tr>
                <tr><td>Over 90 days late</td><td className={`r ${ag.days90plus > 0 ? "neg" : ""}`}>{fmt(ag.days90plus)}</td></tr>
                <tr className="total"><td>Total owed</td><td className="r">{fmt(ag.grandTotal)}</td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <h3>Top 5 clients this month</h3>
            {top.length ? (
              <table data-testid="pack-top-clients"><thead><tr><th>Client</th><th className="r">Invoices</th><th className="r">Revenue</th></tr></thead>
                <tbody>{top.map(c => <tr key={c.clientName}><td>{c.clientName}</td><td className="r">{c.invoiceCount}</td><td className="r">{fmt(c.revenue)}</td></tr>)}</tbody></table>
            ) : <div className="empty">No invoices this month.</div>}

            <h3>Slowest open jobs at month end</h3>
            {jobs.slowest.length ? (
              <table data-testid="pack-slowest"><thead><tr><th>Container</th><th>Stage</th><th className="r">Days</th></tr></thead>
                <tbody>{jobs.slowest.map(s => <tr key={s.id}><td><b>{s.containerNumber}</b>{s.customerName ? <span style={{ color: "#94a3b8" }}> · {s.customerName}</span> : null}</td><td>{STATUS[s.status] ?? s.status}</td><td className={`r ${s.days > 30 ? "neg" : ""}`}>{s.days}</td></tr>)}</tbody></table>
            ) : <div className="empty">No open jobs at month end.</div>}

            <h3>Free days: containers over their free days</h3>
            {jobs.freeDayOverruns.length ? (
              <table data-testid="pack-free-days"><thead><tr><th>Container</th><th>Free days from</th><th className="r">Days over (this month)</th></tr></thead>
                <tbody>{jobs.freeDayOverruns.slice(0, 6).map(o => <tr key={o.id + o.kind}><td><b>{o.containerNumber}</b></td><td>{o.kind === "shipping" ? "Shipping line" : "Terminal"} (last free {fmtDate(o.lastFreeDay)})</td><td className="r neg">{o.daysOverInMonth}</td></tr>)}</tbody></table>
            ) : <div className="empty" data-testid="pack-free-days-empty">{jobs.freeDaysSetCount ? "No container went over its free days this month." : "No free days set on any job yet."}</div>}
          </div>
        </div>

        <div className="foot">
          Where the numbers come from: profit = Profit &amp; Loss report for this month (planned cost and really-paid cost); money in, out and banks =
          Cash Flow report for this month; money owed = Invoice Aging report on the day printed; top clients = Profit &amp; Loss revenue by client.
          Days are whole days in Lagos time{new Date(jobs.asOf).getTime() < Date.now() - 60_000 ? " up to the month end" : " up to today"}. <CompanyName /> · Monthly Owner Pack · {monthName(month)}
        </div>
      </div>
    </>
  );
}
