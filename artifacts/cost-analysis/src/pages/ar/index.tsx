import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetArLedger,
  useRecordPayment,
  useListActiveBanks,
  AR_QUERY_KEY,
  type ArClientRow,
  type ArUnpaidInvoice,
  type ArAgingBuckets,
  type ArWrittenOffInvoice,
  type RecordPaymentBody,
} from "@workspace/api-client-react";
import { useAuth } from "@/components/layout/auth-provider";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen, Download, Search, ChevronDown, ChevronRight,
  AlertTriangle, Loader2, ExternalLink, Calendar,
  Wallet, CreditCard, ReceiptText, TrendingUp, Banknote, FileX,
  Printer,
} from "lucide-react";

function rowHighlight(aging: ArAgingBuckets): string {
  if (aging.days90plus > 0) return "bg-red-500/5 border-l-4 border-l-red-500";
  if (aging.days61to90 > 0) return "bg-amber-500/5 border-l-4 border-l-amber-500";
  return "";
}

function AgingBadge({ amount, label, color }: { amount: number; label: string; color: string }) {
  if (amount <= 0) return <span className="text-muted-foreground/40 text-xs">—</span>;
  return (
    <span className={`text-xs font-medium ${color}`}>
      {formatCurrency(amount)}
    </span>
  );
}

function statusBadge(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    draft:   { label: "Draft",   cls: "bg-muted/60 text-muted-foreground border-border/40" },
    sent:    { label: "Sent",    cls: "bg-blue-500/10 text-blue-400 border-blue-500/30" },
    partial: { label: "Partial", cls: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
    overdue: { label: "Overdue", cls: "bg-red-500/10 text-red-400 border-red-500/30" },
    paid:    { label: "Paid",    cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
  };
  const cfg = map[status] ?? map.draft;
  return (
    <Badge className={`text-[10px] px-1.5 py-0 border ${cfg.cls}`}>
      {cfg.label}
    </Badge>
  );
}

function RecordPaymentDialog({
  open, onClose, invoiceId, onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  invoiceId: number;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const recordMutation = useRecordPayment();
  const { data: banks = [] } = useListActiveBanks();
  const [form, setForm] = useState<RecordPaymentBody>({
    amount: 0,
    paymentMethod: "transfer",
    reference: "",
    notes: "",
    paidAt: new Date().toISOString().split("T")[0],
    bankId: null,
  });

  const handleClose = () => {
    setForm({ amount: 0, paymentMethod: "transfer", reference: "", notes: "", paidAt: new Date().toISOString().split("T")[0], bankId: null });
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || form.amount <= 0) {
      toast({ variant: "destructive", title: "Enter a valid amount" });
      return;
    }
    if (form.paymentMethod !== "cash" && !form.bankId) {
      toast({ variant: "destructive", title: "Select the receiving bank account" });
      return;
    }
    try {
      const result = await recordMutation.mutateAsync({ invoiceId, data: form });
      toast({ title: "Payment recorded", description: result.extraCredit ? `₦${result.extraCredit.toLocaleString("en-NG", { minimumFractionDigits: 2 })} extra was kept as the customer's credit.` : undefined });
      onSuccess();
      handleClose();
    } catch (err) {
      toast({ variant: "destructive", title: err instanceof Error ? err.message : "Failed to record payment" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            Record Payment
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="ar-amount">Amount (₦) *</Label>
            <Input
              id="ar-amount"
              type="number"
              min="1"
              step="0.01"
              placeholder="0.00"
              value={form.amount || ""}
              onChange={e => setForm(f => ({ ...f, amount: parseFloat(e.target.value) || 0 }))}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="ar-method">Payment Method</Label>
            <Select value={form.paymentMethod} onValueChange={v => setForm(f => ({ ...f, paymentMethod: v, bankId: null }))}>
              <SelectTrigger id="ar-method" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="transfer">Bank Transfer</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="cheque">Cheque</SelectItem>
                <SelectItem value="pos">POS</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {form.paymentMethod !== "cash" && (
            <div>
              <Label htmlFor="ar-bank">Receiving Bank Account *</Label>
              <Select
                value={form.bankId != null ? String(form.bankId) : ""}
                onValueChange={v => setForm(f => ({ ...f, bankId: v ? parseInt(v) : null }))}
              >
                <SelectTrigger id="ar-bank" className="mt-1">
                  <SelectValue placeholder={banks.length ? "Select bank account..." : "No active bank accounts"} />
                </SelectTrigger>
                <SelectContent>
                  {banks.map(b => (
                    <SelectItem key={b.id} value={String(b.id)}>
                      {b.name}{b.accountNumber ? ` — ${b.accountNumber}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <Label htmlFor="ar-paidAt">Date Paid</Label>
            <Input
              id="ar-paidAt"
              type="date"
              value={form.paidAt}
              onChange={e => setForm(f => ({ ...f, paidAt: e.target.value }))}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="ar-ref">Reference / Teller Number</Label>
            <Input
              id="ar-ref"
              placeholder="e.g. NXG2024112301"
              value={form.reference}
              onChange={e => setForm(f => ({ ...f, reference: e.target.value }))}
              className="mt-1"
            />
          </div>
          <label className="flex items-start gap-2 text-sm" data-testid="keep-extra-credit">
            <input type="checkbox" className="mt-1" checked={form.keepExtraAsCredit === true}
              onChange={e => setForm(f => ({ ...f, keepExtraAsCredit: e.target.checked }))} />
            <span>If the customer paid more than the balance, keep the extra as the customer's credit (saved as a customer deposit in the same bank).</span>
          </label>
          <div>
            <Label htmlFor="ar-notes">Notes</Label>
            <Textarea
              id="ar-notes"
              rows={2}
              placeholder="Optional note..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="mt-1"
            />
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button type="button" variant="outline" onClick={handleClose}>Cancel</Button>
            <Button type="submit" disabled={recordMutation.isPending}>
              {recordMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Record Payment
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Money cells: small, right-aligned, one line (owner approved 2026-12-30).
const AR_TH = "py-2 px-1.5 whitespace-nowrap text-right text-[10px] font-semibold text-muted-foreground uppercase tracking-wider";
const MONEY_TD = "py-1.5 px-1.5 text-right text-[12px] tabular-nums whitespace-nowrap";

function InvoiceSubRow({ inv, onRecordPayment }: { inv: ArUnpaidInvoice; onRecordPayment: (id: number) => void }) {
  const canPay = inv.outstanding > 0 && inv.status !== "paid" && inv.status !== "written_off";
  return (
    <tr className="bg-muted/20 border-b border-border/20" data-testid="ar-invoice-subrow">
      <td colSpan={2} className="pl-8 pr-2 py-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <Link href={`/invoices/${inv.id}`} className="flex items-center gap-1 text-xs font-mono text-primary hover:underline whitespace-nowrap">
            {inv.invoiceNumber}
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </Link>
          {statusBadge(inv.status)}
        </div>
      </td>
      <td className={`${MONEY_TD} text-muted-foreground`}>{formatCurrency(inv.total)}</td>
      <td className={`${MONEY_TD} text-emerald-400`}>{formatCurrency(inv.totalPaid)}</td>
      <td className={`${MONEY_TD} text-amber-400 font-semibold`}>{formatCurrency(inv.outstanding)}</td>
      <td className="py-1.5 px-1.5 text-xs text-muted-foreground whitespace-nowrap">
        {inv.dueDate
          ? <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{inv.dueDate}</span>
          : <span className="text-muted-foreground/40">No due date</span>}
      </td>
      <td colSpan={4} className="py-1.5 px-2 text-right">
        {canPay && (
          <Button
            size="sm"
            variant="outline"
            className="h-6 !min-h-0 px-2 text-[10px] gap-1 border-primary/40 text-primary hover:bg-primary/10"
            onClick={e => { e.stopPropagation(); onRecordPayment(inv.id); }}
          >
            <CreditCard className="w-3 h-3" /> Pay
          </Button>
        )}
      </td>
    </tr>
  );
}

function ClientTableRow({ client, expanded, onToggle, isAdmin, onRecordPayment }: {
  client: ArClientRow;
  expanded: boolean;
  onToggle: () => void;
  isAdmin: boolean;
  onRecordPayment: (id: number) => void;
}) {
  const highlight = rowHighlight(client.aging);
  return (
    <>
      <tr
        className={`border-b border-border/40 cursor-pointer hover:bg-accent/30 transition-colors ${highlight}`}
        onClick={onToggle}
      >
        <td className="py-1.5 pl-2 pr-0">
          <button className="text-muted-foreground hover:text-foreground transition-colors" aria-label={expanded ? "Hide invoices" : "Show invoices"}>
            {expanded
              ? <ChevronDown className="w-4 h-4" />
              : <ChevronRight className="w-4 h-4" />}
          </button>
        </td>
        {/* Client name, invoice count and the Statement printer on one line (owner approved 2026-12-30). */}
        <td className="py-1.5 px-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-medium text-[13px] text-foreground truncate" title={client.clientName}>{client.clientName}</span>
            <span
              className="shrink-0 min-w-[1.25rem] text-center rounded-full bg-muted/60 px-1.5 text-[10px] text-muted-foreground"
              title={`${client.invoiceCount} invoice${client.invoiceCount !== 1 ? "s" : ""}`}
              aria-label={`${client.invoiceCount} invoice${client.invoiceCount !== 1 ? "s" : ""}`}
            >{client.invoiceCount}</span>
            {isAdmin && client.clientId != null && (
              <Button
                size="sm"
                variant="ghost"
                className="ml-auto h-6 w-6 !min-h-0 p-0 shrink-0 text-muted-foreground hover:text-foreground"
                title="Print statement"
                aria-label={`Print statement for ${client.clientName}`}
                onClick={e => { e.stopPropagation(); window.open(`/reports/client-statement/print?clientId=${client.clientId}`, "_blank"); }}
              >
                <Printer className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </td>
        <td className={MONEY_TD}>{formatCurrency(client.totalInvoiced)}</td>
        <td className={`${MONEY_TD} text-emerald-400`}>{formatCurrency(client.totalCollected)}</td>
        <td className={`${MONEY_TD} font-semibold text-foreground`}>
          <div>{formatCurrency(client.effectiveOutstanding)}</div>
          {client.effectiveOutstanding < client.outstanding && (
            <div className="text-[10px] font-normal text-muted-foreground/60">gross {formatCurrency(client.outstanding)}</div>
          )}
          {client.unallocatedDeposits > 0 && (
            <div className="text-[10px] font-normal whitespace-normal leading-tight text-sky-400" title="Unallocated deposits: money received, not yet on an invoice">+{formatCurrency(client.unallocatedDeposits)} deposit</div>
          )}
          {client.creditBalance > 0 && (
            <div className="text-[10px] font-normal whitespace-normal leading-tight text-violet-400" title="Credit balance from overpayments">{formatCurrency(client.creditBalance)} credit</div>
          )}
        </td>
        <td className={MONEY_TD}><AgingBadge amount={client.aging.current}    label="Current" color="text-foreground" /></td>
        <td className={MONEY_TD}><AgingBadge amount={client.aging.days1to30}  label="1–30d"   color="text-amber-400" /></td>
        <td className={MONEY_TD}><AgingBadge amount={client.aging.days31to60} label="31–60d"  color="text-orange-400" /></td>
        <td className={MONEY_TD}><AgingBadge amount={client.aging.days61to90} label="61–90d"  color="text-red-400" /></td>
        <td className={MONEY_TD}><AgingBadge amount={client.aging.days90plus} label="90+d"    color="text-red-600 font-semibold" /></td>
      </tr>
      {expanded && client.unpaidInvoices.map(inv => (
        <InvoiceSubRow key={inv.id} inv={inv} onRecordPayment={onRecordPayment} />
      ))}
    </>
  );
}

function exportCsv(clients: ArClientRow[], fromDate: string, toDate: string) {
  const headers = [
    "Client Name", "Invoices", "Total Invoiced", "Total Collected", "Outstanding",
    "Current", "1-30 Days", "31-60 Days", "61-90 Days", "90+ Days",
  ];
  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const rows = clients.map(c => [
    escape(c.clientName),
    c.invoiceCount,
    c.totalInvoiced.toFixed(2),
    c.totalCollected.toFixed(2),
    c.outstanding.toFixed(2),
    c.aging.current.toFixed(2),
    c.aging.days1to30.toFixed(2),
    c.aging.days31to60.toFixed(2),
    c.aging.days61to90.toFixed(2),
    c.aging.days90plus.toFixed(2),
  ].join(","));

  const metaLines = [];
  if (fromDate) metaLines.push(`"From Date",${escape(fromDate)}`);
  if (toDate) metaLines.push(`"To Date",${escape(toDate)}`);
  metaLines.push(`"Generated",${escape(new Date().toISOString())}`);

  const csv = [
    ...metaLines,
    metaLines.length ? "" : null,
    headers.join(","),
    ...rows,
  ].filter(l => l !== null).join("\n");

  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `accounts-receivable-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AccountsReceivablePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [expandedClients, setExpandedClients] = useState<Set<string>>(new Set());
  const [writtenOffOpen, setWrittenOffOpen] = useState(false);
  const [paymentInvoiceId, setPaymentInvoiceId] = useState<number | null>(null);

  const { data, isLoading, isError } = useGetArLedger(
    fromDate || toDate ? { from: fromDate || undefined, to: toDate || undefined } : undefined
  );

  const clients = data?.clients ?? [];
  const summary = data?.summary;
  const aging = data?.aging;
  const writtenOffInvoices: ArWrittenOffInvoice[] = data?.writtenOffInvoices ?? [];

  const filtered = useMemo(() => {
    if (!search.trim()) return clients;
    const q = search.trim().toLowerCase();
    return clients.filter(c => c.clientName.toLowerCase().includes(q));
  }, [clients, search]);

  const toggleClient = (key: string) => {
    setExpandedClients(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="border-border/40 bg-card/40">
              <CardHeader className="pb-2"><Skeleton className="h-4 w-24" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-32" /></CardContent>
            </Card>
          ))}
        </div>
        <div className="flex items-center justify-center h-32">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="h-[50vh] flex flex-col items-center justify-center text-muted-foreground">
        <AlertTriangle className="w-12 h-12 mb-4 text-destructive/50" />
        <p>Failed to load accounts receivable data.</p>
      </div>
    );
  }

  const agingBuckets = [
    { label: "Current",  value: aging?.current ?? 0,    color: "text-foreground",   bg: "bg-muted/40" },
    { label: "1–30 Days",value: aging?.days1to30 ?? 0,  color: "text-amber-400",    bg: "bg-amber-500/10" },
    { label: "31–60 Days",value: aging?.days31to60 ?? 0,color: "text-orange-400",   bg: "bg-orange-500/10" },
    { label: "61–90 Days",value: aging?.days61to90 ?? 0,color: "text-red-400",      bg: "bg-red-500/10" },
    { label: "90+ Days", value: aging?.days90plus ?? 0, color: "text-red-600",      bg: "bg-red-500/15" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <BookOpen className="w-5 h-5 text-primary" />
        <div>
          <h1 className="text-lg font-bold text-foreground">Accounts Receivable</h1>
          <p className="text-sm text-muted-foreground">Outstanding balances by client with aging analysis</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="ml-auto gap-1.5 text-xs h-8"
          onClick={() => exportCsv(clients, fromDate, toDate)}
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </Button>
      </div>

      {/* Summary Cards */}
      {/* Money boxes: 3 across on laptops so a number never breaks in two (owner approved 2026-12-29). */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-3 2xl:grid-cols-6" data-testid="ar-money-boxes">
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground truncate">Net Outstanding</CardTitle>
            <CreditCard className="w-3.5 h-3.5 shrink-0 text-amber-400" />
          </CardHeader>
          <CardContent className="px-3 pb-2.5 pt-0.5">
            <div className="whitespace-nowrap text-base sm:text-lg font-bold leading-snug text-amber-400">
              {formatCurrency(clients.reduce((s, c) => s + (c.effectiveOutstanding ?? c.outstanding), 0))}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              Gross: {formatCurrency(summary?.totalOutstanding ?? 0)} · {summary?.openInvoiceCount ?? 0} invoices
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground truncate">Total Overdue</CardTitle>
            <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-400" />
          </CardHeader>
          <CardContent className="px-3 pb-2.5 pt-0.5">
            <div className="whitespace-nowrap text-base sm:text-lg font-bold leading-snug text-red-400">
              {formatCurrency(summary?.totalOverdue ?? 0)}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">Past due date</p>
          </CardContent>
        </Card>
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground truncate">Collected This Month</CardTitle>
            <Wallet className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
          </CardHeader>
          <CardContent className="px-3 pb-2.5 pt-0.5">
            <div className="whitespace-nowrap text-base sm:text-lg font-bold leading-snug text-emerald-400">
              {formatCurrency(summary?.collectedThisMonth ?? 0)}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              {new Date().toLocaleString("default", { month: "long", year: "numeric" })}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground truncate">Total Invoiced</CardTitle>
            <ReceiptText className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
          </CardHeader>
          <CardContent className="px-3 pb-2.5 pt-0.5">
            <div className="whitespace-nowrap text-base sm:text-lg font-bold leading-snug text-foreground">
              {formatCurrency(summary?.totalInvoiced ?? 0)}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">
              {formatCurrency(summary?.totalCollected ?? 0)} collected
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/40 bg-sky-500/5 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground truncate">Unallocated Deposits</CardTitle>
            <Banknote className="w-3.5 h-3.5 shrink-0 text-sky-400" />
          </CardHeader>
          <CardContent className="px-3 pb-2.5 pt-0.5">
            <div className="whitespace-nowrap text-base sm:text-lg font-bold leading-snug text-sky-400">
              {formatCurrency(summary?.totalUnallocatedDeposits ?? 0)}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">Not yet on invoice</p>
          </CardContent>
        </Card>
        <Card className="border-border/40 bg-violet-500/5 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2.5 pb-0 space-y-0">
            <CardTitle className="text-xs font-medium text-muted-foreground truncate">Credit Balances</CardTitle>
            <CreditCard className="w-3.5 h-3.5 shrink-0 text-violet-400" />
          </CardHeader>
          <CardContent className="px-3 pb-2.5 pt-0.5">
            <div className="whitespace-nowrap text-base sm:text-lg font-bold leading-snug text-violet-400">
              {formatCurrency(summary?.totalCreditBalance ?? 0)}
            </div>
            <p className="text-[11px] text-muted-foreground truncate">From overpayments</p>
          </CardContent>
        </Card>
      </div>

      {/* Aging Breakdown: one thin strip (owner approved 2026-12-30). */}
      <div className="space-y-1.5" data-testid="ar-aging-strip">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-primary" />
          Aging Analysis
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {agingBuckets.map(b => (
            <div key={b.label} className={`rounded-lg px-3 py-1.5 ${b.bg} border border-border/30 flex flex-col xl:flex-row xl:items-baseline xl:justify-between xl:gap-2`}>
              <div className="text-[11px] text-muted-foreground font-medium whitespace-nowrap">{b.label}</div>
              <div className={`text-sm font-bold whitespace-nowrap ${b.color}`}>{formatCurrency(b.value)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search client…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-sm bg-background border-border/60"
          />
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" />
          <span className="text-xs">From</span>
          <Input
            type="date"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
            className="h-8 text-sm w-36 bg-background border-border/60"
          />
          <span className="text-xs">To</span>
          <Input
            type="date"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
            className="h-8 text-sm w-36 bg-background border-border/60"
          />
          {(fromDate || toDate) && (
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => { setFromDate(""); setToDate(""); }}>
              Clear
            </Button>
          )}
        </div>
        <span className="ml-auto text-xs text-muted-foreground">
          {filtered.length} client{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <Card className="border-border/40 bg-card/40 backdrop-blur-sm overflow-hidden">
        <div className="overflow-x-auto">
          {/* Fits a laptop box with no sideways scroll; phones still scroll inside the box. */}
          <table className="w-full min-w-[60rem] table-fixed text-sm" data-testid="ar-client-table">
            <colgroup>
              <col style={{ width: "1.5rem" }} />
              <col style={{ width: "19%" }} />
              <col style={{ width: "10%" }} /><col style={{ width: "10%" }} /><col style={{ width: "10%" }} />
              <col style={{ width: "10%" }} /><col style={{ width: "10%" }} /><col style={{ width: "9.5%" }} />
              <col style={{ width: "9.5%" }} /><col style={{ width: "9.5%" }} />
            </colgroup>
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="py-2 pl-2 pr-0" />
                <th className="py-2 px-2 text-left text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Client</th>
                <th className={AR_TH}>Invoiced</th>
                <th className={AR_TH}>Collected</th>
                <th className={AR_TH} title="Also shows unallocated deposits and credit balances when not zero">Outstanding</th>
                <th className={AR_TH}>Current</th>
                <th className={AR_TH}>1–30d</th>
                <th className={AR_TH}>31–60d</th>
                <th className={AR_TH}>61–90d</th>
                <th className={AR_TH}>90+d</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-muted-foreground text-sm">
                    No clients match your filters.
                  </td>
                </tr>
              ) : (
                filtered.map(client => {
                  const key = String(client.clientId ?? `unknown-${client.clientName}`);
                  return (
                    <ClientTableRow
                      key={key}
                      client={client}
                      expanded={expandedClients.has(key)}
                      onToggle={() => toggleClient(key)}
                      isAdmin={isAdmin}
                      onRecordPayment={id => setPaymentInvoiceId(id)}
                    />
                  );
                })
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot>
                <tr className="border-t border-border/50 bg-muted/30 font-semibold">
                  <td colSpan={2} className="py-2 px-2 text-xs text-muted-foreground">Total ({filtered.length} clients)</td>
                  <td className={MONEY_TD}>{formatCurrency(filtered.reduce((s, c) => s + c.totalInvoiced, 0))}</td>
                  <td className={`${MONEY_TD} text-emerald-400`}>{formatCurrency(filtered.reduce((s, c) => s + c.totalCollected, 0))}</td>
                  <td className={`${MONEY_TD} font-bold`}>
                    <div>{formatCurrency(filtered.reduce((s, c) => s + (c.effectiveOutstanding ?? c.outstanding), 0))}</div>
                    {filtered.some(c => (c.unallocatedDeposits ?? 0) > 0) && (
                      <div className="text-[10px] font-normal whitespace-normal leading-tight text-sky-400">+{formatCurrency(filtered.reduce((s, c) => s + (c.unallocatedDeposits ?? 0), 0))} deposit</div>
                    )}
                    {filtered.some(c => (c.creditBalance ?? 0) > 0) && (
                      <div className="text-[10px] font-normal whitespace-normal leading-tight text-violet-400">{formatCurrency(filtered.reduce((s, c) => s + (c.creditBalance ?? 0), 0))} credit</div>
                    )}
                  </td>
                  <td className={MONEY_TD}>{formatCurrency(filtered.reduce((s, c) => s + c.aging.current, 0))}</td>
                  <td className={`${MONEY_TD} text-amber-400`}>{formatCurrency(filtered.reduce((s, c) => s + c.aging.days1to30, 0))}</td>
                  <td className={`${MONEY_TD} text-orange-400`}>{formatCurrency(filtered.reduce((s, c) => s + c.aging.days31to60, 0))}</td>
                  <td className={`${MONEY_TD} text-red-400`}>{formatCurrency(filtered.reduce((s, c) => s + c.aging.days61to90, 0))}</td>
                  <td className={`${MONEY_TD} text-red-600 font-bold`}>{formatCurrency(filtered.reduce((s, c) => s + c.aging.days90plus, 0))}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>

      <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded border-l-2 border-l-amber-500 bg-amber-500/10" />
          Amber row = has 61–90 day outstanding
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded border-l-2 border-l-red-500 bg-red-500/10" />
          Red row = has 90+ day outstanding
        </span>
      </div>

      {writtenOffInvoices.length > 0 && (
        <div className="space-y-2">
          <button
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg border border-zinc-500/30 bg-zinc-500/5 text-zinc-400 text-sm font-medium hover:bg-zinc-500/10 transition-colors"
            onClick={() => setWrittenOffOpen(o => !o)}
          >
            <FileX className="w-4 h-4" />
            Written Off — Bad Debt ({writtenOffInvoices.length} invoice{writtenOffInvoices.length !== 1 ? "s" : ""})
            <span className="font-mono font-semibold ml-1">
              {formatCurrency(summary?.totalWrittenOff ?? 0)}
            </span>
            <span className="ml-auto text-muted-foreground/60 text-xs">
              Excluded from active AR
            </span>
            <span>
              {writtenOffOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </span>
          </button>

          {writtenOffOpen && (
            <Card className="border-zinc-500/30 bg-zinc-500/5">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-zinc-500/20 bg-zinc-500/10">
                      <th className="py-2 px-4 text-left text-xs font-semibold text-zinc-400/80 uppercase tracking-wider">Invoice #</th>
                      <th className="py-2 px-4 text-left text-xs font-semibold text-zinc-400/80 uppercase tracking-wider">Client</th>
                      <th className="py-2 px-4 text-right text-xs font-semibold text-zinc-400/80 uppercase tracking-wider">Amount Written Off</th>
                      <th className="py-2 px-4 text-right text-xs font-semibold text-zinc-400/80 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {writtenOffInvoices.map(inv => (
                      <tr key={inv.id} className="border-b border-zinc-500/10 last:border-0">
                        <td className="py-2 px-4">
                          <Link href={`/invoices/${inv.id}`} className="flex items-center gap-1 text-xs font-mono text-zinc-400 hover:text-zinc-200">
                            {inv.invoiceNumber}
                            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                          </Link>
                        </td>
                        <td className="py-2 px-4 text-xs text-zinc-400">{inv.clientName ?? "—"}</td>
                        <td className="py-2 px-4 text-right font-mono text-xs text-zinc-300">{formatCurrency(inv.writtenOffAmount ?? inv.total)}</td>
                        <td className="py-2 px-4 text-right text-xs text-zinc-500">
                          {new Date(inv.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-zinc-500/20 bg-zinc-500/10">
                      <td colSpan={2} className="py-2 px-4 text-xs font-semibold text-zinc-400">Total</td>
                      <td className="py-2 px-4 text-right font-mono text-sm font-bold text-zinc-300">
                        {formatCurrency(summary?.totalWrittenOff ?? writtenOffInvoices.reduce((s, i) => s + (i.writtenOffAmount ?? i.total), 0))}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </Card>
          )}
        </div>
      )}
      {paymentInvoiceId !== null && (
        <RecordPaymentDialog
          open={paymentInvoiceId !== null}
          onClose={() => setPaymentInvoiceId(null)}
          invoiceId={paymentInvoiceId}
          onSuccess={() => queryClient.invalidateQueries({ queryKey: [AR_QUERY_KEY] })}
        />
      )}
    </div>
  );
}
