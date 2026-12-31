import { Link } from "wouter";
import {
  useGetIntelligenceAlerts, useListContainers, useGetApprovalQueue, useGetArLedger, useGetPipeline,
  getBranchQueryOptions, getGetIntelligenceAlertsQueryKey, getListContainersQueryKey,
  useGetPaymentSchedules, customFetch,
} from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ShieldCheck, ClipboardCheck, Wallet, Sparkles, ChevronRight, CheckCircle2, Banknote, CalendarClock, Hourglass } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/layout/auth-provider";
import { useBranchScope } from "@/components/layout/branch-provider";
import { formatCurrency } from "@/lib/format";
import { WORKFLOW_STAGES } from "@/lib/format";

/**
 * New look (Batch UI-B): the "Needs your attention" list and "Where the jobs are" bars.
 * Uses only data the app already gives, and only data this person may already see:
 * verification and approvals for managers, money only for people with finance access.
 */

type Item = { key: string; tone: "danger" | "warning" | "info"; icon: React.ElementType; title: string; detail: string; href: string; action: string };

const TONE: Record<Item["tone"], string> = {
  danger: "text-red-600 dark:text-red-400 bg-red-500/10",
  warning: "text-amber-700 dark:text-amber-400 bg-amber-500/10",
  info: "text-primary bg-primary/10",
};

const ALERT_LABEL: Record<string, { label: string; tone: Item["tone"] }> = {
  negative_profit: { label: "Loss-making job", tone: "danger" },
  empty_return_overdue: { label: "Empty return overdue", tone: "danger" },
  low_margin: { label: "Low profit", tone: "warning" },
  high_terminal: { label: "High terminal cost", tone: "warning" },
  high_delivery: { label: "High delivery cost", tone: "warning" },
  unpaid_duty: { label: "Duty not paid", tone: "warning" },
  stale_approval: { label: "Approval waiting long", tone: "warning" },
  overdue_task: { label: "Task overdue", tone: "warning" },
  action_overdue: { label: "Action overdue", tone: "warning" },
  on_hold: { label: "On hold too long", tone: "danger" },
  delayed: { label: "Possible delay", tone: "info" },
};
const SEVERITY: Record<Item["tone"], number> = { danger: 0, warning: 1, info: 2 };

export function greeting(name?: string | null) {
  const h = new Date().getHours();
  const part = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  const first = (name ?? "").trim().split(/\s+/)[0] ?? "";
  return first ? `${part}, ${first.charAt(0).toUpperCase()}${first.slice(1)}` : part;
}

// attentionOnly: just the "Needs your attention" card (used on My Tasks, wording review 2026-12-27).
export function TodayPanel({ attentionOnly = false }: { attentionOnly?: boolean } = {}) {
  const { isAdminOrAbove, isBranchMember, canAccessFinance, userRole, accessProfile } = useAuth();
  const { activeBranchId, isSuperAdmin } = useBranchScope();
  // Feature Batch 1 (owner approved 2026-12-30): payments waiting for MD approval, and approved
  // payments due today or late. Same rules as the Payment Schedule page: MD approval = admin or
  // super admin; paying = those plus the accounts job.
  const canMdApprove = userRole === "admin" || userRole === "super_admin";
  const canPayOut = canMdApprove || accessProfile?.jobFunction === "accounts";
  const schedules = useGetPaymentSchedules({
    branchId: isSuperAdmin && activeBranchId !== "all" ? Number(activeBranchId) : null,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);

  const alerts = useGetIntelligenceAlerts(getBranchQueryOptions(activeBranchId, getGetIntelligenceAlertsQueryKey()));
  const pendingParams = { page: 1, limit: 1, status: "pending_verification" };
  const pending = useListContainers(pendingParams, {
    ...getBranchQueryOptions(activeBranchId, getListContainersQueryKey(pendingParams)),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const approvals = useGetApprovalQueue({ query: { enabled: isAdminOrAbove } } as any);
  const ar = useGetArLedger(undefined, activeBranchId);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pipeline = useGetPipeline({ query: { refetchInterval: 60_000, enabled: !attentionOnly } } as any);

  // Feature Batch 3 (owner approved 2026-12-31): containers with 3 or fewer free days left, or over.
  const freeWatch = useQuery({
    queryKey: ["/api/containers/free-days-watch", activeBranchId],
    queryFn: () => customFetch<{ items: Array<{ id: number; containerNumber: string }>; overCount: number }>("/api/containers/free-days-watch"),
    enabled: isBranchMember || isAdminOrAbove,
    refetchInterval: 300_000,
  });

  const items: Item[] = [];
  const pendingCount = isBranchMember ? (pending.data?.total ?? 0) : 0;
  if (pendingCount > 0) items.push({
    key: "verify", tone: "warning", icon: ShieldCheck,
    title: `${pendingCount} container${pendingCount === 1 ? "" : "s"} waiting for verification`,
    detail: "They join the desks once the Verification Officer checks them.",
    href: "/containers", action: "Open",
  });
  const waitingApproval = isAdminOrAbove ? (approvals.data ?? []).filter((q: { status?: string }) => q.status === "submitted").length : 0;
  if (waitingApproval > 0) items.push({
    key: "approvals", tone: "warning", icon: ClipboardCheck,
    title: `${waitingApproval} section${waitingApproval === 1 ? "" : "s"} waiting for your approval`,
    detail: "Staff sent these for a manager to approve.",
    href: "/approvals", action: "Review",
  });
  const allSchedules = (canPayOut ? schedules.data?.schedules ?? [] : []) as Array<{ status: string; bucket: string; amountRequested: number; balance: number }>;
  const waitingPay = canMdApprove ? allSchedules.filter(s => s.status === "pending_approval") : [];
  if (waitingPay.length > 0) {
    const total = waitingPay.reduce((t, s) => t + (s.amountRequested || 0), 0);
    items.push({
      key: "payments-waiting", tone: "warning", icon: Banknote,
      title: `${waitingPay.length} payment${waitingPay.length === 1 ? "" : "s"} waiting for your approval (${formatCurrency(total)} total)`,
      detail: "Staff asked to pay these. They cannot be paid until you approve.",
      href: "/payment-schedules?status=pending_approval", action: "Review",
    });
  }
  const duePay = allSchedules.filter(s =>
    (s.status === "approved" || s.status === "partially_approved") &&
    (s.bucket === "today" || s.bucket === "overdue") && (s.balance || 0) > 0);
  if (duePay.length > 0) {
    const total = duePay.reduce((t, s) => t + (s.balance || 0), 0);
    const late = duePay.some(s => s.bucket === "overdue");
    items.push({
      key: "payments-due", tone: late ? "danger" : "warning", icon: CalendarClock,
      title: `${duePay.length} approved payment${duePay.length === 1 ? "" : "s"} due today or late (${formatCurrency(total)} total)`,
      detail: "Approved, the pay date has come, but not paid yet.",
      href: "/payment-schedules?status=approved", action: "Open",
    });
  }
  const watch = freeWatch.data?.items ?? [];
  if (watch.length > 0) {
    const over = freeWatch.data?.overCount ?? 0;
    const names = watch.slice(0, 3).map(w => w.containerNumber).join(", ") + (watch.length > 3 ? ` and ${watch.length - 3} more` : "");
    items.push({
      key: "free-days", tone: over > 0 ? "danger" : "warning", icon: Hourglass,
      title: `${watch.length} container${watch.length === 1 ? "" : "s"} running out of free days${over > 0 ? ` (${over} already over)` : ""}`,
      detail: `${names}. Clear or return them before demurrage or storage charges grow.`,
      href: watch.length === 1 ? `/containers/${watch[0].id}` : "/containers", action: "Open",
    });
  }
  // Everything past its due date (the same ageing the Accounts Receivable page shows).
  const aging = ar.data?.aging;
  const pastDue = canAccessFinance && aging ? aging.days1to30 + aging.days31to60 + aging.days61to90 + aging.days90plus : 0;
  if (pastDue > 0) items.push({
    key: "overdue", tone: "danger", icon: Wallet,
    title: `${formatCurrency(pastDue)} from customers is past the due date`,
    detail: `${ar.data?.summary.openInvoiceCount ?? 0} invoices still open. See who owes what.`,
    href: "/accounts-receivable", action: "See who",
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const alertItems = (((alerts.data as any)?.alerts ?? []) as Array<{ type: string; message: string; containerId?: number | null; containerNumber?: string | null }>)
    .map((a, i) => {
      const cfg = ALERT_LABEL[a.type] ?? { label: "Alert", tone: "info" as const };
      return {
        key: `alert-${a.type}-${a.containerId ?? i}`, tone: cfg.tone, icon: cfg.tone === "info" ? Sparkles : AlertTriangle,
        title: a.containerNumber ? `${a.containerNumber}: ${cfg.label}` : cfg.label,
        detail: a.message,
        href: a.containerId ? `/containers/${a.containerId}` : a.type === "stale_approval" ? "/approvals" : "/my-tasks",
        action: "Open",
      } as Item;
    })
    .sort((x: Item, y: Item) => SEVERITY[x.tone] - SEVERITY[y.tone]);
  const shown = [...items, ...alertItems].slice(0, 6);
  const moreAlerts = items.length + alertItems.length - shown.length;
  const loading = alerts.isLoading || (isBranchMember && pending.isLoading);

  const stages = pipeline.data?.stages ?? {};
  const bars = WORKFLOW_STAGES
    .filter(s => s.value !== "pending_verification" && s.value !== "closed")
    .map(s => ({ ...s, count: (stages[s.value] ?? []).length }))
    .filter(s => s.count > 0);
  const max = Math.max(1, ...bars.map(b => b.count));
  const openJobs = new Set(
    Object.entries(stages)
      .filter(([k]) => k !== "closed" && k !== "pending_verification")
      .flatMap(([, list]) => (list ?? []).map((c: { id: number }) => c.id)),
  ).size;

  const attentionCard = (
      <Card className={attentionOnly ? "" : "lg:col-span-3"}>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">Needs your attention</h2>
            <span className="ml-auto text-xs text-muted-foreground">Most urgent first</span>
          </div>
          {loading ? (
            <div role="status" aria-label="Loading what needs your attention" className="space-y-3">
              {[0, 1, 2].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : shown.length === 0 ? (
            <p className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Nothing needs you right now.
            </p>
          ) : (
            <ul className="divide-y divide-border" data-testid="attention-list">
              {shown.map(it => (
                <li key={it.key} className="flex items-center gap-3 py-3">
                  <span className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center ${TONE[it.tone]}`}>
                    <it.icon className="w-4 h-4" />
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold text-foreground line-clamp-2 sm:truncate">{it.title}</span>
                    <span className="block text-xs text-muted-foreground line-clamp-2">{it.detail}</span>
                  </span>
                  <Link href={it.href} className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-colors">
                    {it.action}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {moreAlerts > 0 && <p className="pt-2 text-xs text-muted-foreground">And {moreAlerts} more in the Alerts button above.</p>}
        </CardContent>
      </Card>
  );
  if (attentionOnly) return attentionCard;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4" data-testid="today-panel">
      {attentionCard}

      <Card className="lg:col-span-2">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <h2 className="text-base font-semibold text-foreground">Where the jobs are</h2>
            {isAdminOrAbove && (
              <Link href="/pipeline" className="ml-auto inline-flex items-center text-xs font-semibold text-primary hover:underline">
                Pipeline <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
          {pipeline.isLoading ? (
            <div role="status" aria-label="Loading job stages" className="space-y-2">
              {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-5 w-full" />)}
            </div>
          ) : bars.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">No open jobs right now.</p>
          ) : (
            <ul className="space-y-2.5" data-testid="job-stage-bars">
              {bars.map(b => (
                <li key={b.value} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3 text-sm">
                  <span className="text-muted-foreground truncate" title={b.label}>{b.short}</span>
                  <span className="h-2 rounded-full bg-muted overflow-hidden" aria-hidden="true">
                    <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(6, (b.count / max) * 100)}%` }} />
                  </span>
                  <span className="text-right font-semibold text-foreground" aria-label={`${b.count} jobs at ${b.label}`}>{b.count}</span>
                </li>
              ))}
            </ul>
          )}
          {bars.length > 0 && (
            <p className="mt-3 text-xs text-muted-foreground" data-testid="open-jobs-note">
              {openJobs} open job{openJobs === 1 ? "" : "s"}. One job can be at more than one desk at the same time
              (Transire, Shipping, Terminal and Pull-Out run side by side), so the bars add up to more.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
