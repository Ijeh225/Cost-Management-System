import { useState } from "react";
import { Link } from "wouter";
import { useDailyQueue, useGetPipeline, type WorkBucket } from "@workspace/api-client-react";
import { useAuth } from "@/components/layout/auth-provider";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BranchChip } from "@/components/layout/branch-chip";
import { TodayPanel } from "@/components/dashboard/today-panel";

const buckets: Array<{ key: "all" | WorkBucket; label: string }> = [
  { key: "all", label: "All" }, { key: "overdue", label: "Late" },
  { key: "today", label: "Today" }, { key: "undated", label: "No due date" }, { key: "upcoming", label: "Upcoming" },
];

// Retest batch 9 (RT-24): desk staff saw an empty My Tasks page while jobs were waiting on
// their desks. These are the same desk lists the workspace pages use (from /containers/pipeline).
const DESKS: Array<{ workspace: string; label: string; href: string; stages: string[] }> = [
  { workspace: "transire", label: "Transire desk", href: "/workspace/transire", stages: ["transire_processing"] },
  { workspace: "shipping", label: "Shipping desk", href: "/workspace/shipping", stages: ["shipping"] },
  { workspace: "terminal", label: "Terminal desk", href: "/workspace/terminal-ops", stages: ["terminal"] },
  { workspace: "pullout", label: "Pull-out desk", href: "/workspace/pull-out", stages: ["pull_out"] },
  { workspace: "terminal_manager", label: "Terminal Manager desk", href: "/workspace/terminal", stages: ["gate_in", "examination", "final_release"] },
  { workspace: "delivery", label: "Delivery desk", href: "/workspace/delivery", stages: ["delivery"] },
];

function DeskQueue({ workspaces }: { workspaces: string[] }) {
  const myDesks = DESKS.filter(d => workspaces.includes(d.workspace));
  const { data, isLoading } = useGetPipeline({ query: { enabled: myDesks.length > 0, refetchInterval: 60_000 } });
  if (myDesks.length === 0) return null;
  const stages = (data as { stages?: Record<string, Array<{ id: number; containerNumber: string; customerName: string; daysInStage: number; status: string }>> } | undefined)?.stages ?? {};
  return <section className="space-y-3" data-testid="my-desk-queue">
    <h2 className="text-lg font-semibold">Jobs waiting on your desk</h2>
    {isLoading && <p role="status" className="text-sm">Loading desk jobs...</p>}
    {myDesks.map(d => {
      const seen = new Set<number>();
      const jobs = d.stages.flatMap(st => (stages[st] ?? []).map(c => ({ ...c, stage: st }))).filter(c => !seen.has(c.id) && (seen.add(c.id), true));
      return <Card key={d.workspace}><CardContent className="p-4 space-y-2">
        <div className="flex justify-between gap-2 flex-wrap"><Link className="font-semibold text-primary underline" href={d.href}>{d.label}</Link><Badge variant="outline">{jobs.length} waiting</Badge></div>
        {jobs.length === 0 ? <p className="text-sm text-muted-foreground">Nothing waiting here now.</p> :
          <ul className="text-sm space-y-1">{jobs.slice(0, 15).map(c => <li key={c.id}>
            <Link className="text-primary underline" href={`/containers/${c.id}`}>{c.containerNumber}</Link> · {c.customerName} · {c.stage.replaceAll("_", " ")} · {c.daysInStage} day{c.daysInStage === 1 ? "" : "s"} here
          </li>)}{jobs.length > 15 && <li className="text-muted-foreground">and {jobs.length - 15} more on the desk.</li>}</ul>}
      </CardContent></Card>;
    })}
  </section>;
}

export default function MyTasksPage() {
  // Wording review 2026-12-27 (owner): plain words, no clutter when there is nothing to show,
  // and Owner/Admin see what is waiting for them (same list as Home "Needs your attention").
  const { data, isPending, isError, isFetching, refetch } = useDailyQueue();
  const { isAdminOrAbove, workspaceHome, accessProfile } = useAuth();
  const [bucket, setBucket] = useState<"all" | WorkBucket>("all");
  const [search, setSearch] = useState("");
  const tasks = data?.dailyQueue ?? [];
  const term = search.trim().toLowerCase();
  const matches = tasks.filter(t => [t.title, t.containerNumber, t.blNumber, t.customerName, String(t.id)].some(v => v.toLowerCase().includes(term)));
  const visible = matches.filter(t => bucket === "all" || t.bucket === bucket);
  const fmt = (d: string | null) => d ? new Date(d).toLocaleDateString("en-GB", { timeZone: "Africa/Lagos", day: "numeric", month: "short", year: "numeric" }) : "No date";
  return <div className="space-y-5 min-w-0">
    <div className="flex justify-between gap-3 flex-wrap">
      <div><h1 className="text-2xl font-bold">My Tasks</h1>
        <p className="text-sm text-muted-foreground">Your to-do list. Late work first, then today's, then the rest.</p></div>
      <Button variant="outline" disabled={isFetching} onClick={() => refetch()}>{isFetching ? "Refreshing..." : "Refresh"}</Button>
    </div>
    <div className="flex gap-3 flex-wrap text-sm">
      <Link className="text-primary underline" href={workspaceHome ?? "/operations"}>{workspaceHome ? "My desk" : "Operations Board"}</Link>
      {isAdminOrAbove && <Link className="text-primary underline" href="/approvals">Approval Queue</Link>}
    </div>
    {isAdminOrAbove && <section data-testid="my-tasks-waiting"><TodayPanel attentionOnly /></section>}
    <DeskQueue workspaces={(accessProfile?.workspaces ?? []) as string[]} />
    <h2 className="text-lg font-semibold">Tasks given to you</h2>
    {tasks.length > 0 && <>
      <Input aria-label="Search my tasks" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search task, container, B/L or client" />
      <div className="flex gap-2 flex-wrap" aria-label="Task date filters">{buckets.map(b => <Button key={b.key} size="sm" variant={bucket === b.key ? "default" : "outline"} aria-pressed={bucket === b.key} onClick={() => setBucket(b.key)}>
        {b.label} ({matches.filter(t => b.key === "all" || t.bucket === b.key).length})
      </Button>)}</div>
    </>}
    {isPending && <p role="status">Loading your tasks...</p>}
    {isError && <p role="alert">Could not load your tasks. {data ? "What you see may be out of date." : "Press Refresh to try again."}</p>}
    {!isPending && !isError && visible.length === 0 && <Card><CardContent className="p-5 text-sm text-muted-foreground" data-testid="my-tasks-empty">{tasks.length ? "No tasks match this filter." : "No tasks for you. To give someone a task, open a container and use its Tasks tab."}</CardContent></Card>}
    <ul className="space-y-3">{visible.map(t => <li key={t.id}><Card><CardContent className="p-4 sm:p-5 space-y-2 break-words">
      <div className="flex gap-2 flex-wrap"><Badge variant={t.bucket === "overdue" ? "destructive" : "outline"}>{buckets.find(b => b.key === t.bucket)?.label ?? t.bucket}</Badge><Badge variant="outline">{t.priority}</Badge><span className="text-sm">{t.status.replaceAll("_", " ")}</span></div>
      <Link className="font-semibold text-primary underline" href={t.href}>{t.title}</Link>
      <p className="text-sm">{t.containerNumber} · B/L {t.blNumber} · {t.customerName}<BranchChip branchId={t.branchId} /></p>
      <p className="text-sm">Stage: {t.workflowStage} · Due: {fmt(t.dueDate)}</p>
      {t.notes && <p className="text-sm whitespace-pre-wrap">{t.notes}</p>}
      {t.blockers.length > 0 && <details><summary className="cursor-pointer text-sm font-medium">What is holding this job up ({t.blockers.length})</summary><ul className="list-disc pl-5 text-sm">{t.blockers.map((b, i) => <li key={i}>{b}</li>)}</ul></details>}
      <Link className="text-sm text-primary underline" href={`/containers/${t.containerId}`}>Open the job</Link>
    </CardContent></Card></li>)}</ul>
  </div>;
}
