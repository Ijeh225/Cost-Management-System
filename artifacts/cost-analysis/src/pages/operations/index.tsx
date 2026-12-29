import { useState, useRef } from "react";
import { Link, useLocation } from "wouter";
import { HoldChip, useOpenHolds, type ContainerHold } from "@/components/workspace/container-hold";
import { useGetPipeline, useAdvanceContainerStatus, type PipelineContainer } from "@workspace/api-client-react";
import { useAuth } from "@/components/layout/auth-provider";
import { useToast } from "@/hooks/use-toast";
import { WORKFLOW_STAGES, getNextStage, getStatusColor, getStatusLabel } from "@/lib/format";
import { BranchChip } from "@/components/layout/branch-chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Loader2, Activity, RefreshCw, Clock, AlertTriangle, ChevronRight, User, Search, X, LayoutGrid, List,
} from "lucide-react";

const PIPELINE_STAGES = WORKFLOW_STAGES.filter(s => s.value !== "pending_verification" && s.value !== "registered");

function daysColor(days: number): string {
  if (days > 14) return "border-l-red-500 bg-red-500/5";
  if (days > 7)  return "border-l-amber-500 bg-amber-500/5";
  return "border-l-border/40 bg-card";
}

function daysBadge(days: number) {
  if (days > 14) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-red-400 bg-red-500/10 border border-red-500/30 rounded-full px-1.5 py-0.5">
        <AlertTriangle className="w-2.5 h-2.5" />
        {days}d
      </span>
    );
  }
  if (days > 7) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-full px-1.5 py-0.5">
        <Clock className="w-2.5 h-2.5" />
        {days}d
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground bg-muted/40 rounded-full px-1.5 py-0.5">
      {days}d
    </span>
  );
}

// Operations page redesign (owner approved 2026-12-29): smaller cards with one
// "person · next action" line, a list view, and stage buttons that filter and count.
function nextActionText(c: PipelineContainer): { text: string; late: boolean } {
  const due = c.nextActionDueAt ? new Date(c.nextActionDueAt) : null;
  const late = !!due && due < new Date();
  const when = due ? due.toLocaleDateString("en-NG", { month: "short", day: "numeric" }) : "";
  if (c.nextAction) return { text: when ? `${c.nextAction} · ${late ? "late since " : ""}${when}` : c.nextAction, late };
  if (due) return { text: late ? `Overdue since ${when}` : `Due ${when}`, late };
  return { text: "No next action", late: false };
}
const personOf = (c: PipelineContainer) => c.assignedStaffName ?? c.stageOwnerName ?? null;

function AdvanceButton({ container, compact = false }: { container: PipelineContainer; compact?: boolean }) {
  const { toast } = useToast();
  const advanceMutation = useAdvanceContainerStatus();
  const nextStage = getNextStage(container.actualStatus ?? container.status);
  if (!nextStage) return null;
  const handleAdvance = async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    try {
      await advanceMutation.mutateAsync({ id: container.id, status: nextStage });
      toast({ title: `Container advanced to ${getStatusLabel(nextStage)}` });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to advance stage";
      toast({ variant: "destructive", title: "Error", description: msg });
    }
  };
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          onClick={handleAdvance}
          disabled={advanceMutation.isPending}
          className={`shrink-0 flex items-center gap-1 font-medium text-primary/80 hover:text-primary bg-primary/5 hover:bg-primary/10 border border-primary/20 rounded transition-colors disabled:opacity-50 ${compact ? "text-[10px] px-1.5 py-0.5" : "text-[11px] px-2 py-1"}`}
        >
          {advanceMutation.isPending ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <ChevronRight className="w-2.5 h-2.5" />}
          Advance
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">Move to: {getStatusLabel(nextStage)}</TooltipContent>
    </Tooltip>
  );
}

function ContainerCard({ container, isAdmin, hold }: { container: PipelineContainer; isAdmin: boolean; hold?: ContainerHold }) {
  const next = nextActionText(container);
  const person = personOf(container);
  return (
    <Link href={`/operations/${container.id}`}>
      <div className={`group relative border border-l-4 rounded-lg px-3 py-2.5 cursor-pointer transition-all duration-150 hover:shadow-md hover:border-primary/30 ${daysColor(container.daysInStage)}`}>
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 font-mono font-semibold text-sm text-foreground leading-tight truncate flex items-center">
            {container.containerNumber}<BranchChip branchId={(container as { branchId?: number }).branchId} />
          </p>
          <div className="shrink-0">{daysBadge(container.daysInStage)}</div>
        </div>
        {container.customerName && <p className="text-xs text-muted-foreground truncate mt-0.5">{container.customerName}</p>}
        {hold && <div className="mt-1"><HoldChip hold={hold} /></div>}
        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <User className="w-3 h-3 shrink-0 opacity-60" />
          <span className="truncate min-w-0 flex-1" title={`${person ?? "Nobody yet"} · ${next.text}`}>
            <span className={person ? "text-foreground/80" : "opacity-60"}>{person ?? "Nobody yet"}</span>
            {" · "}
            <span className={next.late ? "text-red-500 dark:text-red-400 font-medium" : container.nextAction || container.nextActionDueAt ? "" : "italic opacity-60"}>{next.text}</span>
          </span>
          {isAdmin && <AdvanceButton container={container} compact />}
        </div>
      </div>
    </Link>
  );
}

function StageColumn({ stage, containers, isAdmin, holds }: {
  stage: { value: string; label: string }; containers: PipelineContainer[]; isAdmin: boolean; holds: Map<number, ContainerHold>;
}) {
  return (
    <section data-stage={stage.value} aria-label={stage.label} className="flex min-w-0 flex-col w-full lg:w-64 shrink-0 lg:min-h-0">
      <div className="mb-2 px-1 flex items-center gap-2">
        <span className={`inline-block w-2 h-2 rounded-full ${getStatusColor(stage.value).split(" ")[0]}`} />
        <h3 className="text-xs font-semibold text-foreground truncate">{stage.label}</h3>
        <span className="ml-auto text-[11px] font-mono text-muted-foreground">{containers.length}</span>
      </div>
      <div className="space-y-2 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
        {containers.length === 0 ? (
          <div className="h-14 rounded-lg border border-dashed border-border/30 flex items-center justify-center">
            <span className="text-[11px] text-muted-foreground/50">Nothing at this stage</span>
          </div>
        ) : containers.map(c => <ContainerCard key={c.id} container={c} isAdmin={isAdmin} hold={holds.get(c.id)} />)}
      </div>
    </section>
  );
}

type ListRow = { container: PipelineContainer; stages: { value: string; label: string }[]; days: number };

function OperationsList({ rows, isAdmin, holds }: { rows: ListRow[]; isAdmin: boolean; holds: Map<number, ContainerHold> }) {
  const [, setLocation] = useLocation();
  if (rows.length === 0) return <p className="p-6 text-sm text-muted-foreground">No containers match.</p>;
  return (
    <div className="p-3 sm:px-6 sm:py-4 overflow-x-auto">
      <table className="w-full text-[13px]" data-testid="operations-list">
        <thead>
          <tr className="text-left text-[11px] text-muted-foreground border-b border-border/50">
            <th className="font-medium py-2 px-2">Container</th>
            <th className="font-medium py-2 px-2">Customer</th>
            <th className="font-medium py-2 px-2">Stage</th>
            <th className="font-medium py-2 px-2">Days here</th>
            <th className="font-medium py-2 px-2">Assigned</th>
            <th className="font-medium py-2 px-2">Next action</th>
            {isAdmin && <th className="py-2 px-2"><span className="sr-only">Advance</span></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ container: c, stages, days }) => {
            const next = nextActionText(c);
            const hold = holds.get(c.id);
            return (
              <tr
                key={c.id}
                onClick={() => setLocation(`/operations/${c.id}`)}
                className={`cursor-pointer border-b border-border/30 border-l-4 hover:bg-accent/40 ${daysColor(days)}`}
              >
                <td className="py-1.5 px-2 whitespace-nowrap">
                  <Link href={`/operations/${c.id}`} onClick={e => e.stopPropagation()} className="font-mono font-semibold hover:text-primary">{c.containerNumber}</Link>
                  <span className="block font-mono text-[11px] text-muted-foreground max-w-[11rem] truncate">{c.blNumber}</span>
                </td>
                <td className="py-1.5 px-2 max-w-[11rem] truncate">{c.customerName}</td>
                <td className="py-1.5 px-2 whitespace-nowrap" title={stages.length > 1 ? `Also open on: ${stages.map(s => s.label).join(", ")}` : undefined}>
                  <span className="text-[11px] border border-border rounded-full px-2 py-0.5">{stages[0]?.label ?? getStatusLabel(c.status)}</span>
                  {stages.length > 1 && <span className="ml-1 text-[11px] text-muted-foreground">+{stages.length - 1}</span>}
                </td>
                <td className="py-1.5 px-2 whitespace-nowrap">{daysBadge(days)}</td>
                <td className="py-1.5 px-2 max-w-[10rem] truncate">{personOf(c) ?? <span className="text-muted-foreground/60">Nobody yet</span>}</td>
                <td className="py-1.5 px-2 max-w-[12rem] truncate">
                  {hold ? <HoldChip hold={hold} /> : (
                    <span className={next.late ? "text-red-500 dark:text-red-400 font-medium" : "text-muted-foreground"}>{next.text}</span>
                  )}
                </td>
                {isAdmin && <td className="py-1.5 px-2 text-right"><AdvanceButton container={c} /></td>}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const VIEW_KEY = "operations-view";
function readView(): "board" | "list" {
  try { return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "board"; } catch { return "board"; }
}

export default function OperationsPage() {
  const { isAdmin } = useAuth();

  const { data, isLoading, refetch, isFetching, dataUpdatedAt } = useGetPipeline({
    query: { refetchInterval: 60_000 },
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<string>("all");

  const lastRefreshed = dataUpdatedAt ? new Date(dataUpdatedAt) : new Date();
  const handleManualRefresh = () => { refetch(); };

  const rawStages = data?.stages ?? {};
  const total = data?.total ?? 0;
  // Fix 5 (owner approved 2026-12-24): a container can sit in several desk columns at once,
  // so count each stuck container once, the same way "approved jobs" is counted.
  const totalStuck = new Set(Object.values(rawStages).flat().filter(c => c.daysInStage > 7).map(c => c.id)).size;

  const searchLower = search.toLowerCase();
  const stages: typeof rawStages = {};
  for (const [key, containers] of Object.entries(rawStages)) {
    let filtered = containers;
    if (search) {
      filtered = filtered.filter(c =>
        c.containerNumber.toLowerCase().includes(searchLower) ||
        c.blNumber.toLowerCase().includes(searchLower) ||
        (c.customerName ?? "").toLowerCase().includes(searchLower) ||
        (c.stageOwnerName ?? "").toLowerCase().includes(searchLower)
      );
    }
    stages[key] = filtered;
  }

  const holds = useOpenHolds();
  const [view, setViewState] = useState<"board" | "list">(readView);
  const setView = (v: "board" | "list") => { setViewState(v); try { localStorage.setItem(VIEW_KEY, v); } catch {} };

  // All stages: show only stages that have containers. One stage chosen: show just that stage.
  const visiblePipelineStages = stageFilter === "all"
    ? PIPELINE_STAGES.filter(s => (stages[s.value] ?? []).length > 0)
    : PIPELINE_STAGES.filter(s => s.value === stageFilter);

  const listRows: ListRow[] = (() => {
    const byId = new Map<number, ListRow>();
    for (const s of visiblePipelineStages) {
      for (const c of stages[s.value] ?? []) {
        const row = byId.get(c.id);
        if (row) { row.stages.push({ value: s.value, label: s.label }); row.days = Math.max(row.days, c.daysInStage); }
        else byId.set(c.id, { container: c, stages: [{ value: s.value, label: s.label }], days: c.daysInStage });
      }
    }
    return [...byId.values()].sort((a, b) => b.days - a.days);
  })();
  const shownCount = new Set(visiblePipelineStages.flatMap(s => (stages[s.value] ?? []).map(c => c.id))).size;

  return (
    // Owner asked 2026-12-29 to remove the empty band above the title: on laptops the page
    // drops its own top padding and sits closer to the top bar (other pages unchanged).
    <div className="flex min-w-0 flex-col lg:h-full lg:min-h-[36rem] lg:-mt-4">
      <div className="flex flex-wrap items-center gap-3 px-3 sm:px-6 pt-4 sm:pt-5 lg:pt-0 pb-3 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <Activity className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold text-foreground">Operations</h1>
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Loading…"
              : `${total} approved job${total !== 1 ? "s" : ""} in pipeline${totalStuck > 0 ? ` · ${totalStuck} need attention` : ""}`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground hidden sm:block" title="Refreshes by itself every 60 seconds">
            Updated {lastRefreshed.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
          <Button variant="outline" size="sm" onClick={handleManualRefresh} disabled={isFetching} className="h-7 gap-1.5 text-xs">
            <RefreshCw className={`w-3 h-3 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search, stage filter (with counts) and the Board / List switch */}
      {!isLoading && (
        <div className="px-3 sm:px-6 pb-2.5 border-b border-border/30 shrink-0 space-y-2">
          <div className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center gap-2.5">
            <div className="relative w-full lg:w-64 lg:shrink-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search container, BL, customer…"
                aria-label="Search operations"
                className="pl-8 pr-8 h-10 lg:h-8 text-sm lg:text-xs bg-background border-border/60"
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear operations search" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 flex-wrap lg:order-last lg:basis-full" role="group" aria-label="Filter by stage" data-testid="stage-filter">
              <button
                onClick={() => setStageFilter("all")}
                aria-pressed={stageFilter === "all"}
                className={`text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${stageFilter === "all" ? "bg-primary text-primary-foreground border-primary" : "text-muted-foreground border-border/60 hover:bg-accent"}`}
              >
                All Stages <span className="font-mono ml-0.5">{total}</span>
              </button>
              {PIPELINE_STAGES.map(s => {
                const list = stages[s.value] ?? [];
                const stuck = list.filter(c => c.daysInStage > 7).length;
                const on = stageFilter === s.value;
                return (
                  <button
                    key={s.value}
                    onClick={() => setStageFilter(on ? "all" : s.value)}
                    aria-pressed={on}
                    title={`${s.label}: ${list.length}${stuck ? `, ${stuck} stuck over 7 days` : ""}`}
                    className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full border transition-colors ${
                      on ? "bg-primary text-primary-foreground border-primary"
                      : stuck > 0 ? "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/30 hover:bg-amber-500/20"
                      : list.length > 0 ? "text-foreground border-border hover:bg-accent"
                      : "text-muted-foreground/60 border-border/40 hover:bg-accent"}`}
                  >
                    {s.short} <span className="font-mono">{list.length}</span>
                    {stuck > 0 && !on && <AlertTriangle className="w-2.5 h-2.5" />}
                  </button>
                );
              })}
            </div>
            <div className="hidden lg:flex shrink-0 lg:ml-auto rounded-lg border border-border overflow-hidden" role="group" aria-label="Board or list">
              {(["board", "list"] as const).map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  data-testid={`view-${v}`}
                  className={`inline-flex items-center gap-1.5 text-xs px-3 py-1.5 ${view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}
                >
                  {v === "board" ? <LayoutGrid className="w-3.5 h-3.5" /> : <List className="w-3.5 h-3.5" />}
                  {v === "board" ? "Board" : "List"}
                </button>
              ))}
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Showing {shownCount} container{shownCount === 1 ? "" : "s"}{stageFilter === "all" ? " · empty stages hidden" : ""}</span>
            <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm border-l-2 border-l-amber-500 bg-amber-500/10" />Amber = stuck over 7 days</span>
            <span className="flex items-center gap-1"><span className="inline-block w-2.5 h-2.5 rounded-sm border-l-2 border-l-red-500 bg-red-500/10" />Red = stuck over 14 days</span>
          </p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center flex-1">
          <Loader2 className="w-7 h-7 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div data-testid="operations-board" className={`lg:flex-1 lg:min-h-64 lg:overflow-x-auto ${view === "list" ? "lg:hidden" : ""}`} ref={scrollRef}>
            {visiblePipelineStages.length === 0 ? (
              <p className="p-6 text-sm text-muted-foreground">No containers match.</p>
            ) : (
              <div className="flex flex-col gap-6 p-3 sm:px-6 sm:py-4 lg:flex-row lg:gap-4 lg:h-full lg:w-max lg:min-w-full">
                {visiblePipelineStages.map(stage => (
                  <StageColumn key={stage.value} stage={stage} containers={stages[stage.value] ?? []} isAdmin={isAdmin ?? false} holds={holds} />
                ))}
              </div>
            )}
          </div>
          {view === "list" && (
            <div className="hidden lg:block lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
              <OperationsList rows={listRows} isAdmin={isAdmin ?? false} holds={holds} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
