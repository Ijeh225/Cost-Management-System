import { useState, useCallback, useRef, useEffect } from "react";
import { FreeDaysChip } from "@/components/containers/free-days";
import { TodayButton } from "@/components/today-button";
import { Link } from "wouter";
import {
  useListContainers,
  useGateIn,
  useGateOut,
  useEmptyGateIn,
  useEmptyGateOut,
  useGetGateLog,
  type GateLogEntry,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/components/layout/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck, Search, LogIn, LogOut, X, RefreshCw,
  Download, Calendar, Clock, Loader2, ExternalLink, Lock,
  PackageCheck, PackageOpen,
} from "lucide-react";
import { getStatusColor, getStatusLabel } from "@/lib/format";

function fmt(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-NG", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
  });
}

// Short date for the Gate Log table, so it fits on one line (owner approved 2026-12-29).
// The full date and time show when you hover.
function fmtShort(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-NG", {
    day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  });
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block min-w-[8.5rem] leading-tight text-[10px] font-bold uppercase tracking-wider ${getStatusColor(status)}`}>
      {getStatusLabel(status)}
    </span>
  );
}

type SelectedContainer = {
  id: number;
  containerNumber: string;
  blNumber: string;
  customerName: string;
  size: string | null;
  command: string | null;
  status: string;
  gateInDate: string | null;
  gateOutDate: string | null;
  emptyGateInDate: string | null;
  emptyGateOutDate: string | null;
  paarNumber: string | null;
  paarReleasedAt: string | null;
  transireReleasedAt: string | null;
  doReleasedAt: string | null;
  tdoReleasedAt: string | null;
  pulloutReleasedAt: string | null;
  freeDays?: unknown;
};

// Same rule as the server's Gate-In check (getFinalWorkflowMissingStages and
// gateEventError): PAAR plus the four releases, before delivery (fix 17).
function missingGateInReleases(c: SelectedContainer): string[] {
  const missing: string[] = [];
  if (!c.paarNumber?.trim() || !c.paarReleasedAt) missing.push("Documentation / PAAR");
  if (!c.transireReleasedAt) missing.push("Transire release");
  if (!c.doReleasedAt) missing.push("Shipping / DO release");
  if (!c.tdoReleasedAt) missing.push("Terminal / TDO release");
  if (!c.pulloutReleasedAt) missing.push("Pullout release");
  return missing;
}
const GATE_IN_TOO_LATE = new Set(["delivery", "empty_return", "closed"]);

export default function GatePage() {
  const { isAdmin, isSecurityUser } = useAuth();
  const canOperate = isAdmin || isSecurityUser;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selected, setSelected] = useState<SelectedContainer | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const emptyGateIn = useEmptyGateIn();
  const emptyGateOut = useEmptyGateOut();

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const { toast } = useToast();

  const gateIn = useGateIn();
  const gateOut = useGateOut();

  const { data: searchData, isLoading: searching } = useListContainers(
    { page: 1, limit: 10, search: debouncedSearch || undefined },
    { query: { enabled: debouncedSearch.length >= 2, queryKey: ["gate-search-containers", debouncedSearch] } }
  );

  const { data: logData, isLoading: logLoading, refetch: refetchLog } = useGetGateLog(
    { from: fromDate || undefined, to: toDate || undefined },
    { query: { refetchInterval: 30_000 } }
  );

  // Debounce search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setShowDropdown(search.length >= 2);
    }, 300);
  }, [search]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleSelect = useCallback((c: any) => {
    setSelected({
      freeDays: c.freeDays ?? null,
      id: c.id,
      containerNumber: c.containerNumber,
      blNumber: c.blNumber,
      customerName: c.customerName,
      size: c.size ?? null,
      command: c.command ?? null,
      status: c.status,
      gateInDate: c.gateInDate ?? null,
      gateOutDate: c.gateOutDate ?? null,
      emptyGateInDate: c.emptyGateInDate ?? null,
      emptyGateOutDate: c.emptyGateOutDate ?? null,
      paarNumber: c.paarNumber ?? null,
      paarReleasedAt: c.paarReleasedAt ?? null,
      transireReleasedAt: c.transireReleasedAt ?? null,
      doReleasedAt: c.doReleasedAt ?? null,
      tdoReleasedAt: c.tdoReleasedAt ?? null,
      pulloutReleasedAt: c.pulloutReleasedAt ?? null,
    });
    setSearch(c.containerNumber);
    setShowDropdown(false);
  }, []);

  const handleGateIn = async () => {
    if (!selected) return;
    try {
      const updated = await gateIn.mutateAsync({ id: selected.id });
      setSelected(prev => prev ? {
        ...prev,
        status: (updated as any).status ?? prev.status,
        gateInDate: (updated as any).gateInDate ?? prev.gateInDate,
      } : null);
      toast({ title: "Gate-In recorded", description: `${selected.containerNumber} entered terminal at ${fmt(new Date().toISOString())}` });
      refetchLog();
    } catch (err) {
      toast({ variant: "destructive", title: "Gate-In failed", description: err instanceof Error ? err.message : "Server error" });
    }
  };

  const handleGateOut = async () => {
    if (!selected) return;
    try {
      const updated = await gateOut.mutateAsync({ id: selected.id });
      setSelected(prev => prev ? {
        ...prev,
        gateOutDate: (updated as any).gateOutDate ?? prev.gateOutDate,
      } : null);
      toast({ title: "Gate-Out recorded", description: `${selected.containerNumber} exited terminal at ${fmt(new Date().toISOString())}` });
      refetchLog();
    } catch (err) {
      toast({ variant: "destructive", title: "Gate-Out failed", description: err instanceof Error ? err.message : "Server error" });
    }
  };

  const handleEmptyGateIn = async () => {
    if (!selected) return;
    try {
      const updated = await emptyGateIn.mutateAsync({ id: selected.id });
      setSelected(prev => prev ? { ...prev, emptyGateInDate: (updated as any).emptyGateInDate ?? prev.emptyGateInDate } : null);
      toast({ title: "Empty Gate-In recorded", description: `${selected.containerNumber} — empty container returned to terminal` });
      refetchLog();
    } catch (err) {
      toast({ variant: "destructive", title: "Empty Gate-In failed", description: err instanceof Error ? err.message : "Server error" });
    }
  };

  const handleEmptyGateOut = async () => {
    if (!selected) return;
    try {
      const updated = await emptyGateOut.mutateAsync({ id: selected.id });
      setSelected(prev => prev ? { ...prev, emptyGateOutDate: (updated as any).emptyGateOutDate ?? prev.emptyGateOutDate } : null);
      toast({ title: "Empty Gate-Out recorded", description: `${selected.containerNumber} — empty container returned to port, custody closed` });
      refetchLog();
    } catch (err) {
      toast({ variant: "destructive", title: "Empty Gate-Out failed", description: err instanceof Error ? err.message : "Server error" });
    }
  };

  const handleCsvDownload = () => {
    const qs = new URLSearchParams();
    qs.set("csv", "1");
    if (fromDate) qs.set("from", fromDate);
    if (toDate) qs.set("to", toDate);
    window.open(`/api/containers/gate-log?${qs}`, "_blank");
  };

  const gateInMissing = selected ? missingGateInReleases(selected) : [];
  const gateInBlockedReason = !selected || selected.gateInDate
    ? null
    : (selected.gateOutDate || selected.emptyGateInDate || selected.emptyGateOutDate)
      ? "Later gate events already exist."
      : GATE_IN_TOO_LATE.has(selected.status)
        ? "This job has already moved to delivery or completion."
        : gateInMissing.length
          ? `Waiting for: ${gateInMissing.join(", ")}`
          : null;
  const canGateIn = !!selected && !selected.gateInDate && gateInBlockedReason === null;
  const canGateOut = selected ? !!selected.gateInDate && !selected.gateOutDate : false;
  // Empty gate events: only available after gate-out (container delivered and left)
  const canEmptyGateIn = selected ? !!selected.gateOutDate && !selected.emptyGateInDate : false;
  const canEmptyGateOut = selected ? !!selected.emptyGateInDate && !selected.emptyGateOutDate : false;
  const showEmptyGateSection = selected ? !!(selected.gateOutDate) : false;

  const allEntries: GateLogEntry[] = logData?.entries ?? [];
  const expectedEntries = allEntries.filter(e => e.earlyStartAuthorized && !e.gateInDate);
  const entries = allEntries.filter(e => !e.earlyStartAuthorized || !!e.gateInDate);

  return (
    <div className="space-y-5 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Gate Security</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Record container Gate-In and Gate-Out events</p>
          </div>
        </div>
        {!canOperate && (
          <div className="flex items-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg">
            <Lock className="w-3.5 h-3.5" />
            View only — security role required to record events
          </div>
        )}
      </div>

      {/* Container Search + Action Panel */}
      <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Search className="w-4 h-4 text-primary" />
            Search Container
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search input */}
          <div className="relative" ref={searchRef}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                className="pl-9 pr-9 font-mono"
                placeholder="Container No. or B/L number…"
                value={search}
                onChange={e => { setSearch(e.target.value); setSelected(null); }}
                onFocus={() => search.length >= 2 && setShowDropdown(true)}
              />
              {search && (
                <button
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => { setSearch(""); setSelected(null); setShowDropdown(false); }}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Dropdown results */}
            {showDropdown && (
              <div className="absolute top-full mt-1 left-0 right-0 z-30 bg-popover border border-border/50 rounded-xl shadow-xl overflow-hidden">
                {searching && (
                  <div className="flex items-center gap-2 px-4 py-3 text-sm text-muted-foreground">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Searching…
                  </div>
                )}
                {!searching && (!searchData?.containers || searchData.containers.length === 0) && (
                  <div className="px-4 py-3 text-sm text-muted-foreground">No containers found.</div>
                )}
                {!searching && (searchData?.containers ?? []).map(c => (
                  <button
                    key={c.id}
                    className="w-full text-left px-4 py-3 hover:bg-accent/40 transition-colors border-b border-border/20 last:border-0 flex items-center justify-between gap-3"
                    onMouseDown={() => handleSelect(c)}
                  >
                    <div className="min-w-0">
                      <div className="font-mono font-semibold text-sm text-foreground">{c.containerNumber}</div>
                      <div className="text-xs text-muted-foreground truncate">{c.customerName} · B/L {c.blNumber}</div>
                    </div>
                    <StatusBadge status={c.status} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Selected container card */}
          {selected && (
            <div className="rounded-xl border border-border/50 bg-card/60 p-4 space-y-4">
              {/* Container header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-lg text-foreground">{selected.containerNumber}</span>
                    {selected.size && <Badge variant="outline" className="text-[10px] font-medium">{selected.size}</Badge>}
                    {selected.command && <Badge variant="outline" className="text-[10px] font-medium border-blue-500/30 text-blue-400">{selected.command}</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{selected.customerName} · B/L {selected.blNumber}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={selected.status} />
                  <FreeDaysChip freeDays={selected.freeDays as any} />
                </div>
              </div>

              {/* Timestamp grid — Gate-In / Gate-Out */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className={`rounded-lg border p-3 ${selected.gateInDate ? "border-emerald-500/30 bg-emerald-500/5" : "border-border/30 bg-muted/20"}`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <LogIn className={`w-3.5 h-3.5 ${selected.gateInDate ? "text-emerald-400" : "text-muted-foreground"}`} />
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Gate-In</span>
                  </div>
                  <p className={`text-sm font-mono ${selected.gateInDate ? "text-emerald-400 font-semibold" : "text-muted-foreground/50 italic"}`}>
                    {selected.gateInDate ? fmt(selected.gateInDate) : "Not yet recorded"}
                  </p>
                </div>
                <div className={`rounded-lg border p-3 ${selected.gateOutDate ? "border-amber-500/30 bg-amber-500/5" : "border-border/30 bg-muted/20"}`}>
                  <div className="flex items-center gap-1.5 mb-1">
                    <LogOut className={`w-3.5 h-3.5 ${selected.gateOutDate ? "text-amber-400" : "text-muted-foreground"}`} />
                    <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Gate-Out</span>
                  </div>
                  <p className={`text-sm font-mono ${selected.gateOutDate ? "text-amber-400 font-semibold" : "text-muted-foreground/50 italic"}`}>
                    {selected.gateOutDate ? fmt(selected.gateOutDate) : "Not yet recorded"}
                  </p>
                </div>
              </div>

              {/* Empty return tracking — only visible after Gate-Out */}
              {showEmptyGateSection && (
                <div className="rounded-lg border border-violet-500/20 bg-violet-500/5 p-3 space-y-2">
                  <p className="text-[11px] font-semibold text-violet-400/80 uppercase tracking-wider mb-2">Empty Container Return</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className={`rounded-md border p-2.5 ${selected.emptyGateInDate ? "border-violet-500/30 bg-violet-500/5" : "border-border/20 bg-muted/10"}`}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <PackageOpen className={`w-3 h-3 ${selected.emptyGateInDate ? "text-violet-400" : "text-muted-foreground/50"}`} />
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Empty Gate-In</span>
                      </div>
                      <p className={`text-xs font-mono ${selected.emptyGateInDate ? "text-violet-300 font-semibold" : "text-muted-foreground/40 italic"}`}>
                        {selected.emptyGateInDate ? fmt(selected.emptyGateInDate) : "Not yet recorded"}
                      </p>
                    </div>
                    <div className={`rounded-md border p-2.5 ${selected.emptyGateOutDate ? "border-green-500/30 bg-green-500/5" : "border-border/20 bg-muted/10"}`}>
                      <div className="flex items-center gap-1.5 mb-1">
                        <PackageCheck className={`w-3 h-3 ${selected.emptyGateOutDate ? "text-green-400" : "text-muted-foreground/50"}`} />
                        <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Empty Gate-Out (to Port)</span>
                      </div>
                      <p className={`text-xs font-mono ${selected.emptyGateOutDate ? "text-green-400 font-semibold" : "text-muted-foreground/40 italic"}`}>
                        {selected.emptyGateOutDate ? fmt(selected.emptyGateOutDate) : "Not yet recorded"}
                      </p>
                    </div>
                  </div>
                  {canOperate && (
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <Button
                        size="sm"
                        className="flex-1 bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-40 text-xs"
                        disabled={!canEmptyGateIn || emptyGateIn.isPending || emptyGateOut.isPending}
                        onClick={handleEmptyGateIn}
                      >
                        {emptyGateIn.isPending ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <PackageOpen className="w-3.5 h-3.5 mr-1.5" />}
                        Record Empty Gate-In
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 border-green-500/40 text-green-400 hover:bg-green-500/10 hover:text-green-400 disabled:opacity-40 text-xs"
                        disabled={!canEmptyGateOut || emptyGateIn.isPending || emptyGateOut.isPending}
                        onClick={handleEmptyGateOut}
                      >
                        {emptyGateOut.isPending ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <PackageCheck className="w-3.5 h-3.5 mr-1.5" />}
                        Record Empty Gate-Out to Port
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Action buttons */}
              {canOperate && gateInBlockedReason && (
                <p className="text-xs text-amber-400" data-testid="gate-in-blocked-reason">
                  Gate-In not available yet. {gateInBlockedReason}
                </p>
              )}
              {canOperate && (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <Button
                    className="flex-1 h-11 sm:h-9 bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-40"
                    disabled={!canGateIn || gateIn.isPending || gateOut.isPending}
                    onClick={handleGateIn}
                  >
                    {gateIn.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogIn className="w-4 h-4 mr-2" />}
                    Record Gate-In
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 h-11 sm:h-9 border-amber-500/40 text-amber-400 hover:bg-amber-500/10 hover:text-amber-400 disabled:opacity-40"
                    disabled={!canGateOut || gateIn.isPending || gateOut.isPending}
                    onClick={handleGateOut}
                  >
                    {gateOut.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogOut className="w-4 h-4 mr-2" />}
                    Record Gate-Out
                  </Button>
                  {isAdmin && (
                    <Link href={`/containers/${selected.id}`}>
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground shrink-0">
                        <ExternalLink className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              )}
              {!canOperate && (
                <div className="text-xs text-muted-foreground text-center py-1">Read-only — security role required to record gate events.</div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Gate Log */}
      <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" />
              Gate Log
              {logData && <span className="text-xs text-muted-foreground font-normal bg-muted/50 px-2 py-0.5 rounded-full">{entries.length} entries</span>}
            </CardTitle>
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 w-full sm:w-auto">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                <Input
                  type="date"
                  className="h-9 md:h-7 text-xs flex-1 min-w-0 sm:flex-none sm:w-36"
                  value={fromDate}
                  onChange={e => setFromDate(e.target.value)}
                  placeholder="From"
                />
                <span className="text-xs text-muted-foreground">–</span>
                <Input
                  type="date"
                  className="h-9 md:h-7 text-xs flex-1 min-w-0 sm:flex-none sm:w-36"
                  value={toDate}
                  onChange={e => setToDate(e.target.value)}
                  placeholder="To"
                />
              </div>
              <TodayButton onPick={d => { setFromDate(d); setToDate(d); }} />
              <Button variant="ghost" size="sm" className="h-9 w-9 md:h-7 md:w-auto px-2 !min-h-0" onClick={() => refetchLog()} disabled={logLoading} aria-label="Refresh gate log">
                <RefreshCw className={`w-3.5 h-3.5 ${logLoading ? "animate-spin" : ""}`} />
              </Button>
              <Button variant="outline" size="sm" className="h-9 md:h-7 !min-h-0 px-2.5 text-xs gap-1" onClick={handleCsvDownload} disabled={entries.length === 0}>
                <Download className="w-3 h-3" /> CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {logLoading && (
            <div className="flex items-center justify-center py-12 text-muted-foreground gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading gate log…
            </div>
          )}
          {!logLoading && entries.length === 0 && (
            <div className="py-14 text-center text-muted-foreground text-sm">
              No gate events found{(fromDate || toDate) ? " for the selected date range" : ""}.
            </div>
          )}
          {!logLoading && entries.length > 0 && (
            <div className="md:hidden divide-y divide-border/30" data-testid="gate-log-cards">
              {entries.map(e => (
                <button key={e.id} type="button" className="w-full text-left px-4 py-3 active:bg-accent/20"
                  onClick={() => { setSearch(e.containerNumber); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  data-testid="gate-log-card">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-sm">{e.containerNumber}</span>
                    <StatusBadge status={e.status} />
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{e.customerName}{e.size ? ` · ${e.size}` : ""}</p>
                  <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 mt-1 text-[11px] font-mono">
                    <span className={e.gateInDate ? "text-emerald-400" : "text-muted-foreground/50"}>In: {e.gateInDate ? fmtShort(e.gateInDate) : "—"}</span>
                    <span className={e.gateOutDate ? "text-amber-400" : "text-muted-foreground/50"}>Out: {e.gateOutDate ? fmtShort(e.gateOutDate) : (e.gateInDate ? "In terminal" : "—")}</span>
                    {(e.emptyGateInDate || e.emptyGateOutDate) && <>
                      <span className="text-violet-300">Empty in: {e.emptyGateInDate ? fmtShort(e.emptyGateInDate) : "—"}</span>
                      <span className="text-green-400">Empty out: {e.emptyGateOutDate ? fmtShort(e.emptyGateOutDate) : "—"}</span>
                    </>}
                  </div>
                  {canOperate && <p className="text-[10px] text-primary mt-1">Tap to pick this container above</p>}
                </button>
              ))}
            </div>
          )}
          {!logLoading && entries.length > 0 && (
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/20">
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Container</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Customer</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Size</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Status</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Gate-In</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Gate-Out</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Empty Gate-In</th>
                    <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-3 py-2 whitespace-nowrap">Empty Gate-Out</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20">
                  {entries.map(e => (
                    <tr key={e.id} className="hover:bg-accent/10 transition-colors group">
                      <td className="px-3 py-2">
                        <span className="font-mono font-semibold text-foreground text-sm">{e.containerNumber}</span>
                        <div className="text-[10px] text-muted-foreground font-mono">{e.blNumber}</div>
                      </td>
                      <td className="px-3 py-2 text-xs text-muted-foreground max-w-[160px] truncate">{e.customerName}</td>
                      <td className="px-3 py-2">
                        {e.size ? <Badge variant="outline" className="text-[10px] font-medium">{e.size}</Badge> : <span className="text-muted-foreground/40">—</span>}
                      </td>
                      <td className="px-3 py-2">
                        <StatusBadge status={e.status} />
                      </td>
                      <td className="px-3 py-2">
                        {e.gateInDate ? (
                          <div className="flex items-center gap-1.5">
                            <LogIn className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span className="text-xs text-emerald-400 font-mono whitespace-nowrap" title={fmt(e.gateInDate)}>{fmtShort(e.gateInDate)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/40 italic">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {e.gateOutDate ? (
                          <div className="flex items-center gap-1.5">
                            <LogOut className="w-3 h-3 text-amber-400 shrink-0" />
                            <span className="text-xs text-amber-400 font-mono whitespace-nowrap" title={fmt(e.gateOutDate)}>{fmtShort(e.gateOutDate)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/40 italic">
                            {e.gateInDate ? <span className="text-emerald-400/60 text-[11px] font-medium whitespace-nowrap">In terminal</span> : "—"}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {e.emptyGateInDate ? (
                          <div className="flex items-center gap-1.5">
                            <PackageOpen className="w-3 h-3 text-violet-400 shrink-0" />
                            <span className="text-xs text-violet-300 font-mono whitespace-nowrap" title={fmt(e.emptyGateInDate)}>{fmtShort(e.emptyGateInDate)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/30 italic">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {e.emptyGateOutDate ? (
                          <div className="flex items-center gap-1.5">
                            <PackageCheck className="w-3 h-3 text-green-400 shrink-0" />
                            <span className="text-xs text-green-400 font-mono whitespace-nowrap" title={fmt(e.emptyGateOutDate)}>{fmtShort(e.emptyGateOutDate)}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground/30 italic">—</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {isAdmin && (
                          <Link href={`/containers/${e.id}`}>
                            <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-accent/50">
                              <ExternalLink className="w-3 h-3 text-muted-foreground" />
                            </button>
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
