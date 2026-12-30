import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/components/layout/auth-provider";
import { useBranchScope } from "@/components/layout/branch-provider";
import { BranchChip } from "@/components/layout/branch-chip";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/format";
import { AccountingReview, ClassificationFields } from "./accounting-review";
import { BulkApproveDialog } from "@/components/bulk-approve-dialog";
import type { PaymentClassificationBody } from "@workspace/api-client-react";
import {
  useAddPaymentScheduleComment,
  useApprovePaymentSchedule,
  useCancelPaymentSchedule,
  useCompletePaymentSchedule,
  useCreatePaymentSchedule,
  useGetPaymentSchedule,
  useGetPaymentSchedules,
  usePartialApprovePaymentSchedule,
  usePayPaymentSchedule,
  useRejectPaymentSchedule,
  useReschedulePaymentSchedule,
  useUploadPaymentScheduleDocument,
  useListBanks,
  type PaymentSchedule,
  type PaymentScheduleBucket,
  type PaymentSchedulePriority,
  type PaymentScheduleStatus,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  WalletCards,
  XCircle,
  Filter,
} from "lucide-react";

const STATUS_LABELS: Record<PaymentScheduleStatus, string> = {
  pending_approval: "Pending Approval",
  partially_approved: "Partially Approved",
  approved: "Approved",
  paid: "Paid",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

const STATUS_COLORS: Record<PaymentScheduleStatus, string> = {
  pending_approval: "border-amber-500/30 text-amber-500 bg-amber-500/10",
  partially_approved: "border-blue-500/30 text-blue-500 bg-blue-500/10",
  approved: "border-emerald-500/30 text-emerald-500 bg-emerald-500/10",
  paid: "border-green-500/30 text-green-500 bg-green-500/10",
  completed: "border-slate-500/30 text-slate-500 bg-slate-500/10",
  rejected: "border-red-500/30 text-red-500 bg-red-500/10",
  cancelled: "border-zinc-500/30 text-zinc-500 bg-zinc-500/10",
};

const PRIORITY_COLORS: Record<PaymentSchedulePriority, string> = {
  low: "border-slate-500/30 text-slate-500 bg-slate-500/10",
  normal: "border-blue-500/30 text-blue-500 bg-blue-500/10",
  urgent: "border-red-500/30 text-red-500 bg-red-500/10",
};

const OVERDUE_COLORS = {
  yellow: "border-yellow-500/40 text-yellow-600 bg-yellow-500/10",
  orange: "border-orange-500/40 text-orange-600 bg-orange-500/10",
  red: "border-red-500/40 text-red-600 bg-red-500/10",
};

const BUCKETS: Array<{ value: PaymentScheduleBucket; label: string }> = [
  { value: "overdue", label: "Overdue Schedules" },
  { value: "today", label: "Today's Schedule" },
  { value: "tomorrow", label: "Tomorrow's Schedule" },
  { value: "upcoming", label: "Upcoming Schedules" },
  { value: "completed", label: "Completed Schedules" },
  { value: "cancelled", label: "Cancelled Schedules" },
];

type CreateForm = {
  scheduleDate: string;
  vendorBeneficiary: string;
  clientName: string;
  description: string;
  amountRequested: string;
  priority: PaymentSchedulePriority;
};

type ActionDialog = {
  type: "approve" | "partial" | "reject" | "pay" | "comment" | "reschedule" | "cancel" | "complete";
  schedule: PaymentSchedule;
} | null;

// Shared column sizes for the one-line schedule rows and their titles.
const SCHEDULE_GRID = "grid-cols-[minmax(0,1.9fr)_minmax(0,1.1fr)_8rem_minmax(0,0.9fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_minmax(0,1.1fr)_10rem]";
const SCHEDULE_TH = "text-[10px] font-medium uppercase tracking-wider text-muted-foreground whitespace-nowrap";
const SCHEDULE_MONEY = "text-right text-[12px] tabular-nums whitespace-nowrap";

function todayInputValue() {
  return new Date().toISOString().slice(0, 10);
}

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

function canApprove(role: string | null) {
  return role === "admin" || role === "super_admin";
}

function canPay(role: string | null, jobFunction: string | null) {
  return canApprove(role) || jobFunction === "accounts";
}

function SummaryCard({
  label,
  value,
  tone,
  helper,
  icon,
  className,
}: {
  label: string;
  value: string | number;
  tone?: string;
  helper: string;
  icon: ReactNode;
  className?: string;
}) {
  return (
    // Slim count box: title and icon on one line, then the number and a short note (owner approved 2026-12-30).
    <Card className={`border-border/40 bg-card/40 backdrop-blur-sm ${className ?? ""}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 pt-2 pb-0 space-y-0">
        <CardTitle className="text-xs font-medium text-muted-foreground truncate" title={label}>{label}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="px-3 pb-2 pt-0 flex items-baseline gap-2 min-w-0">
        <div className={`text-lg font-bold leading-snug ${tone ?? "text-foreground"}`}>{value}</div>
        <p className="text-[11px] text-muted-foreground truncate" title={helper}>{helper}</p>
      </CardContent>
    </Card>
  );
}

function CreateScheduleDialog({
  open,
  onOpenChange,
  onSubmit,
  isPending,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (form: CreateForm, file: File | null) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState<CreateForm>({
    scheduleDate: todayInputValue(),
    vendorBeneficiary: "",
    clientName: "",
    description: "",
    amountRequested: "",
    priority: "normal",
  });
  const [file, setFile] = useState<File | null>(null);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit(form, file);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-border/50 bg-card/95 max-w-lg">
        <DialogHeader><DialogTitle>Create Payment Schedule</DialogTitle></DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Schedule Date</Label>
              <Input type="date" value={form.scheduleDate} onChange={(e) => setForm(f => ({ ...f, scheduleDate: e.target.value }))} required />
            </div>
            <div className="space-y-1.5">
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={(v) => setForm(f => ({ ...f, priority: v as PaymentSchedulePriority }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Vendor / Beneficiary</Label>
            <Input value={form.vendorBeneficiary} onChange={(e) => setForm(f => ({ ...f, vendorBeneficiary: e.target.value }))} placeholder="Who should be paid?" required />
          </div>
          <div className="space-y-1.5">
            <Label>Client <span className="text-muted-foreground">(optional)</span></Label>
            <Input value={form.clientName} onChange={(e) => setForm(f => ({ ...f, clientName: e.target.value }))} placeholder="Related client or job" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What is this payment for?" required />
          </div>
          <div className="space-y-1.5">
            <Label>Amount Requested</Label>
            <Input type="number" min="0.01" step="0.01" value={form.amountRequested} onChange={(e) => setForm(f => ({ ...f, amountRequested: e.target.value }))} required />
          </div>
          <div className="space-y-1.5">
            <Label>Supporting Document <span className="text-muted-foreground">(optional)</span></Label>
            <Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending}>{isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Submit Request</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ActionDialogView({
  action,
  onClose,
  isPending,
  onSubmit,
}: {
  action: ActionDialog;
  onClose: () => void;
  isPending: boolean;
  onSubmit: (payload: Partial<PaymentClassificationBody> & { amount?: number; scheduleDate?: string; comment?: string; paymentMethod?: "cash" | "bank"; bankId?: number | null; paidAt?: string; notes?: string }) => void;
}) {
  const [amount, setAmount] = useState("");
  const [scheduleDate, setScheduleDate] = useState(todayInputValue());
  const [comment, setComment] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "bank">("bank");
  const [bankId, setBankId] = useState("");
  const [paidAt, setPaidAt] = useState(todayInputValue());
  const [notes, setNotes] = useState("");
  const [classification, setClassification] = useState<PaymentClassificationBody>({ classification: "unclassified" });
  const { data: banks = [] } = useListBanks();

  if (!action) return null;
  const titleMap: Record<NonNullable<ActionDialog>["type"], string> = {
    approve: "Approve Schedule",
    partial: "Partial Approve",
    reject: "Reject Schedule",
    pay: "Mark as Paid",
    comment: "Add Comment",
    reschedule: "Reschedule",
    cancel: "Cancel Schedule",
    complete: "Complete Schedule",
  };
  const needsAmount = action.type === "partial" || action.type === "pay";
  const needsDate = action.type === "reschedule";
  const commentRequired = action.type === "reject";

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit({
      ...(action.type === "pay" && !action.schedule.overheadExpenseId ? classification : {}),
      amount: needsAmount ? Number(amount) : undefined,
      scheduleDate: needsDate ? scheduleDate : undefined,
      comment: comment.trim() || undefined,
      paymentMethod: action.type === "pay" ? paymentMethod : undefined,
      bankId: action.type === "pay" && bankId ? Number(bankId) : null,
      paidAt: action.type === "pay" ? paidAt : undefined,
      notes: action.type === "pay" ? notes.trim() || undefined : undefined,
    });
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="border-border/50 bg-card/95 max-w-md">
        <DialogHeader><DialogTitle>{titleMap[action.type]}</DialogTitle></DialogHeader>
        <div className="rounded-lg border border-border/40 bg-muted/30 p-3 text-sm">
          <p className="font-medium">{action.schedule.vendorBeneficiary}</p>
          <p className="text-xs text-muted-foreground">{action.schedule.description}</p>
          <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-3">
            <span>Requested: <b>{formatCurrency(action.schedule.amountRequested)}</b></span>
            <span>Paid: <b>{formatCurrency(action.schedule.amountPaid)}</b></span>
            <span>Balance: <b>{formatCurrency(action.schedule.balance)}</b></span>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {needsAmount && (
            <div className="space-y-1.5">
              <Label>{action.type === "partial" ? "Approved Amount" : "Payment Amount"}</Label>
              <Input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
          )}
          {needsDate && (
            <div className="space-y-1.5">
              <Label>New Schedule Date</Label>
              <Input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} required />
            </div>
          )}
          {action.type === "pay" && (
            <>
              {!action.schedule.overheadExpenseId && <ClassificationFields prefix="new-payment" value={classification} onChange={setClassification} />}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Payment Method</Label>
                  <Select value={paymentMethod} onValueChange={(value) => setPaymentMethod(value as "cash" | "bank")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bank">Bank</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Payment Date</Label>
                  <Input type="date" value={paidAt} onChange={(e) => setPaidAt(e.target.value)} required />
                </div>
              </div>
              {paymentMethod === "bank" && (
                <div className="space-y-1.5">
                  <Label>Bank Account</Label>
                  <Select value={bankId} onValueChange={setBankId}>
                    <SelectTrigger><SelectValue placeholder="Select bank" /></SelectTrigger>
                    <SelectContent>
                      {banks.map((bank) => <SelectItem key={bank.id} value={String(bank.id)}>{bank.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-1.5">
                <Label>Payment Notes</Label>
                <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Reference, teller number, or note" />
              </div>
            </>
          )}
          <div className="space-y-1.5">
            <Label>Comment {commentRequired && <span className="text-destructive">*</span>}</Label>
            <Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Instruction, reason, or note..." required={commentRequired} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Close</Button>
            <Button type="submit" disabled={isPending}>{isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ScheduleDetailDialog({
  scheduleId,
  onClose,
  onAction,
  canMdApprove,
  canAccountsPay,
}: {
  scheduleId: number | null;
  onClose: () => void;
  onAction: (type: NonNullable<ActionDialog>["type"], schedule: PaymentSchedule) => void;
  canMdApprove: boolean;
  canAccountsPay: boolean;
}) {
  const { data, isLoading } = useGetPaymentSchedule(scheduleId);
  const upload = useUploadPaymentScheduleDocument();
  const { toast } = useToast();

  if (scheduleId == null) return null;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="border-border/50 bg-card/95 max-w-3xl max-h-[88vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Payment Schedule Details</DialogTitle></DialogHeader>
        {isLoading || !data ? (
          <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin" /></div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-xl border border-border/50 p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-lg">{data.vendorBeneficiary}</h3>
                  <p className="text-sm text-muted-foreground">{data.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-[10px]">{data.sourceLabel}</Badge>
                    {data.overheadExpenseId && (
                      <span className="text-xs text-muted-foreground">Overhead #{data.overheadExpenseId}{data.overheadCategory ? ` · ${data.overheadCategory}` : ""}</span>
                    )}
                  </div>
                </div>
                <Badge variant="outline" className={STATUS_COLORS[data.status]}>{STATUS_LABELS[data.status]}</Badge>
              </div>
              <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 md:grid-cols-4">
                <div><p className="text-xs text-muted-foreground">Schedule Date</p><p>{dateLabel(data.scheduleDate)}</p></div>
                <div><p className="text-xs text-muted-foreground">Requested By</p><p>{data.requestedByName}</p></div>
                <div><p className="text-xs text-muted-foreground">Branch</p><p><BranchChip branchId={data.branchId} /></p></div>
                <div><p className="text-xs text-muted-foreground">Priority</p><Badge variant="outline" className={PRIORITY_COLORS[data.priority]}>{data.priority}</Badge></div>
                <div><p className="text-xs text-muted-foreground">Requested</p><p>{formatCurrency(data.amountRequested)}</p></div>
                <div><p className="text-xs text-muted-foreground">Approved</p><p>{formatCurrency(data.amountApproved)}</p></div>
                <div><p className="text-xs text-muted-foreground">Paid</p><p>{formatCurrency(data.amountPaid)}</p></div>
                <div><p className="text-xs text-muted-foreground">Balance</p><p>{formatCurrency(data.balance)}</p></div>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {data.status !== "completed" && data.status !== "rejected" && data.status !== "cancelled" && (
                  <>
                    {canMdApprove && (
                      <>
                        <Button size="sm" onClick={() => onAction("approve", data)}>Approve</Button>
                        <Button size="sm" variant="outline" onClick={() => onAction("partial", data)}>Partial Approve</Button>
                        <Button size="sm" variant="destructive" onClick={() => onAction("reject", data)}>Reject</Button>
                        <Button size="sm" variant="outline" onClick={() => onAction("reschedule", data)}>Reschedule</Button>
                        <Button size="sm" variant="outline" onClick={() => onAction("cancel", data)}>Cancel</Button>
                      </>
                    )}
                    {canAccountsPay && (data.status === "approved" || data.status === "partially_approved" || data.status === "paid") && (
                      <Button size="sm" variant="outline" onClick={() => onAction("pay", data)}>Mark as Paid</Button>
                    )}
                  </>
                )}
                <Button size="sm" variant="outline" onClick={() => onAction("comment", data)}>Add Comment</Button>
                {canAccountsPay && data.status === "paid" && <Button size="sm" onClick={() => onAction("complete", data)}>Complete</Button>}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3 mb-2">
                <h4 className="font-medium flex items-center gap-2"><Paperclip className="w-4 h-4" /> Supporting Documents</h4>
                <Input
                  type="file"
                  className="max-w-xs"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) return;
                    upload.mutate({ id: data.id, file }, {
                      onSuccess: () => toast({ title: "Document uploaded." }),
                      onError: (err) => toast({ variant: "destructive", title: "Upload failed", description: err.message }),
                    });
                    event.currentTarget.value = "";
                  }}
                />
              </div>
              <div className="rounded-lg border border-border/40 divide-y divide-border/30">
                {data.documents.length === 0 ? (
                  <p className="text-sm text-muted-foreground p-3">No documents uploaded.</p>
                ) : data.documents.map((doc) => (
                  <a key={doc.id} href={`/api/payment-schedules/${data.id}/documents/${doc.id}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-3 text-sm hover:bg-accent/30">
                    <FileText className="w-4 h-4 text-primary" /> {doc.originalName}
                    <span className="ml-auto text-xs text-muted-foreground">{Math.ceil(doc.size / 1024)} KB</span>
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium flex items-center gap-2 mb-2"><MessageSquare className="w-4 h-4" /> Timeline</h4>
              <div className="space-y-2">
                {data.events.map((event) => (
                  <div key={event.id} className="rounded-lg border border-border/40 p-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium capitalize">{event.type.replace(/_/g, " ")}</span>
                      <span className="text-xs text-muted-foreground">{new Date(event.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">By {event.actorName ?? "System"}</p>
                    {event.amount != null && <p className="text-xs mt-1">Amount: {formatCurrency(event.amount)}</p>}
                    {event.comment && <p className="text-sm mt-2">{event.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function PaymentSchedulesPage() {
  const { userRole, accessProfile } = useAuth();
  const { activeBranchId, isSuperAdmin } = useBranchScope();
  const { toast } = useToast();
  const [location] = useLocation();
  const [bucket, setBucket] = useState<PaymentScheduleBucket>("today");
  const [requestedById, setRequestedById] = useState<number | null>(null);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [vendor, setVendor] = useState("");
  const [client, setClient] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const [action, setAction] = useState<ActionDialog>(null);
  const [createdUpload, setCreatedUpload] = useState<{ id: number; file: File } | null>(null);

  useEffect(() => {
    const query = location.includes("?") ? location.split("?")[1] : window.location.search.replace(/^\?/, "");
    const params = new URLSearchParams(query);
    const scheduleId = Number(params.get("scheduleId") ?? params.get("focus"));
    if (Number.isFinite(scheduleId) && scheduleId > 0) setDetailId(scheduleId);
    // Feature Batch 1: the dashboard links here with ?status=... to open the right list.
    const statusParam = params.get("status");
    if (statusParam && ["pending_approval", "approved", "partially_approved"].includes(statusParam)) setStatus(statusParam);
  }, [location]);

  const filters = useMemo(() => ({
    bucket,
    requestedById,
    status,
    search,
    vendor,
    client,
    amountMin,
    amountMax,
    dateFrom,
    dateTo,
    branchId: isSuperAdmin && activeBranchId !== "all" ? Number(activeBranchId) : null,
  }), [bucket, requestedById, status, search, vendor, client, amountMin, amountMax, dateFrom, dateTo, isSuperAdmin, activeBranchId]);

  const { data, isLoading } = useGetPaymentSchedules(filters);
  const createSchedule = useCreatePaymentSchedule();
  const uploadDocument = useUploadPaymentScheduleDocument();
  const approve = useApprovePaymentSchedule();
  const partialApprove = usePartialApprovePaymentSchedule();
  const reject = useRejectPaymentSchedule();
  const pay = usePayPaymentSchedule();
  const complete = useCompletePaymentSchedule();
  const reschedule = useReschedulePaymentSchedule();
  const cancel = useCancelPaymentSchedule();
  const comment = useAddPaymentScheduleComment();
  const canMdApprove = canApprove(userRole);
  const canAccountsPay = canPay(userRole, accessProfile?.jobFunction ?? null);

  const schedules = data?.schedules ?? [];
  // Feature Batch 1 (owner approved 2026-12-30): tick several payments waiting for approval
  // and approve them together. Each runs the normal approve action, so all checks stay.
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const waitingOnScreen = canMdApprove ? schedules.filter(s => s.status === "pending_approval") : [];
  const pickedRows = waitingOnScreen.filter(s => picked.has(s.id));
  const pickedTotal = pickedRows.reduce((t, s) => t + s.amountRequested, 0);
  const togglePick = (id: number) => setPicked(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allPicked = waitingOnScreen.length > 0 && pickedRows.length === waitingOnScreen.length;
  const summary = data?.summary;
  const bucketCounts: Partial<Record<PaymentScheduleBucket, number>> =
    (summary as (typeof summary & { bucketCounts?: Partial<Record<PaymentScheduleBucket, number>> }) | undefined)?.bucketCounts ?? {};
  // Retest batch 8 (RT-32): the page opened on "Today" and looked empty when nothing was due
  // today. On first load, open the first tab that has schedules instead.
  const autoBucketDone = useRef(false);
  useEffect(() => {
    if (autoBucketDone.current || !summary) return;
    autoBucketDone.current = true;
    if ((bucketCounts[bucket] ?? 0) > 0) return;
    const first = (["overdue", "today", "tomorrow", "upcoming", "completed"] as PaymentScheduleBucket[]).find(b => (bucketCounts[b] ?? 0) > 0);
    if (first) setBucket(first);
  }, [summary]); // eslint-disable-line react-hooks/exhaustive-deps
  const pendingAction = approve.isPending || partialApprove.isPending || reject.isPending || pay.isPending || complete.isPending || reschedule.isPending || cancel.isPending || comment.isPending;
  const hasActiveFilters = requestedById != null || status !== "all" || search.trim() !== "" || vendor.trim() !== "" || client.trim() !== "" || amountMin !== "" || amountMax !== "" || dateFrom !== "" || dateTo !== "";

  const [showMore, setShowMore] = useState(false);
  const moreInUse = vendor.trim() !== "" || client.trim() !== "" || amountMin !== "" || amountMax !== "" || dateFrom !== "" || dateTo !== "";
  const moreOpen = showMore || moreInUse;
  const { isSuperAdmin: scopeSuper, activeBranchId: scopeBranch, branches: scopeBranches } = useBranchScope();
  const branchLabel = (id?: number | null) =>
    !scopeSuper || scopeBranch !== "all" || id == null ? null : `Branch: ${scopeBranches.find(b => b.id === id)?.name ?? `#${id}`}`;
  const clearFilters = () => {
    setRequestedById(null);
    setStatus("all");
    setSearch("");
    setVendor("");
    setClient("");
    setAmountMin("");
    setAmountMax("");
    setDateFrom("");
    setDateTo("");
  };

  const handleCreate = (form: CreateForm, file: File | null) => {
    createSchedule.mutate({
      scheduleDate: form.scheduleDate,
      vendorBeneficiary: form.vendorBeneficiary,
      clientName: form.clientName || undefined,
      description: form.description,
      amountRequested: Number(form.amountRequested),
      priority: form.priority,
    }, {
      onSuccess: (created) => {
        toast({ title: "Payment schedule submitted for MD approval." });
        setCreateOpen(false);
        if (file) {
          setCreatedUpload({ id: created.id, file });
          uploadDocument.mutate({ id: created.id, file }, {
            onSuccess: () => setCreatedUpload(null),
            onError: (err) => {
              setCreatedUpload(null);
              toast({ variant: "destructive", title: "Schedule created, but document upload failed", description: err.message });
            },
          });
        }
      },
      onError: (err) => toast({ variant: "destructive", title: "Failed to create schedule", description: err.message }),
    });
  };

  const handleActionSubmit = (payload: Partial<PaymentClassificationBody> & { amount?: number; scheduleDate?: string; comment?: string; paymentMethod?: "cash" | "bank"; bankId?: number | null; paidAt?: string; notes?: string }) => {
    if (!action) return;
    const id = action.schedule.id;
    const options = {
      onSuccess: () => {
        toast({ title: "Schedule updated." });
        setAction(null);
      },
      onError: (err: Error) => toast({ variant: "destructive", title: "Action failed", description: err.message }),
    };
    if ((action.type === "approve" || action.type === "partial" || action.type === "reject" || action.type === "reschedule") && !canMdApprove) {
      toast({ variant: "destructive", title: "MD approval access required" });
      return;
    }
    if ((action.type === "pay" || action.type === "complete") && !canAccountsPay) {
      toast({ variant: "destructive", title: "Accounts access required" });
      return;
    }
    if (action.type === "approve") approve.mutate({ id, data: { comment: payload.comment } }, options);
    if (action.type === "partial") partialApprove.mutate({ id, data: { approvedAmount: payload.amount ?? 0, comment: payload.comment } }, options);
    if (action.type === "reject") reject.mutate({ id, data: { comment: payload.comment ?? "" } }, options);
    if (action.type === "pay") pay.mutate({
      id,
      data: {
        amount: payload.amount ?? 0,
        classification: payload.classification,
        expenseHead: payload.expenseHead,
        classificationReason: payload.classificationReason,
        paymentMethod: payload.paymentMethod ?? "bank",
        bankId: payload.paymentMethod === "bank" ? payload.bankId ?? null : null,
        paidAt: payload.paidAt,
        notes: payload.notes,
        comment: payload.comment,
      },
    }, options);
    if (action.type === "complete") complete.mutate({ id, data: { comment: payload.comment } }, options);
    if (action.type === "reschedule") reschedule.mutate({ id, data: { scheduleDate: payload.scheduleDate ?? todayInputValue(), comment: payload.comment } }, options);
    if (action.type === "cancel") cancel.mutate({ id, data: { comment: payload.comment } }, options);
    if (action.type === "comment") comment.mutate({ id, comment: payload.comment ?? "" }, options);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <CalendarClock className="w-5 h-5 text-primary" />
        <div>
          <h1 className="text-lg font-bold text-foreground">Payment Schedule</h1>
          <p className="text-sm text-muted-foreground">Ask the MD to approve a payment, then track it until it is paid.</p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          size="sm"
          className="ml-auto gap-1.5 h-8"
        >
          <Plus className="w-3.5 h-3.5" /> New Schedule
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5" data-testid="schedule-count-boxes">
        <SummaryCard
          label="Total Scheduled Today"
          value={summary?.totalScheduledToday ?? 0}
          tone="text-primary"
          helper="Visible for today"
          icon={<CalendarClock className="w-3.5 h-3.5 shrink-0 text-primary" />}
        />
        <SummaryCard
          label="Pending Approval"
          value={summary?.totalPendingApproval ?? 0}
          tone="text-amber-500"
          helper="Awaiting MD review"
          icon={<Clock className="w-3.5 h-3.5 shrink-0 text-amber-400" />}
          className="bg-amber-500/5"
        />
        <SummaryCard
          label="Approved"
          value={summary?.totalApproved ?? 0}
          tone="text-emerald-500"
          helper="Ready for payment"
          icon={<CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />}
          className="bg-emerald-500/5"
        />
        <SummaryCard
          label="Paid Today"
          value={summary?.totalPaidToday ?? 0}
          tone="text-green-500"
          helper="Recorded today"
          icon={<WalletCards className="w-3.5 h-3.5 shrink-0 text-green-400" />}
          className="bg-green-500/5"
        />
        <SummaryCard
          label="Overdue Schedules"
          value={summary?.overdueSchedules ?? 0}
          tone="text-red-500"
          helper="Needs attention"
          icon={<AlertTriangle className="w-3.5 h-3.5 shrink-0 text-red-400" />}
          className="bg-red-500/5"
        />
      </div>

      <Card className="overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm">
        <CardHeader className="border-b border-border/40 space-y-2 px-3 py-2.5" data-testid="schedule-filters">
          <div className="flex flex-wrap items-center gap-1">
              {BUCKETS.map((item) => (
                <button key={item.value} onClick={() => { autoBucketDone.current = true; setBucket(item.value); }} className={`h-7 whitespace-nowrap rounded-md border px-2 text-xs font-medium transition-colors ${bucket === item.value ? "border-primary/30 bg-primary/10 text-primary" : "border-transparent text-muted-foreground hover:border-border hover:bg-accent/40 hover:text-foreground"}`}>
                  {item.label} ({bucketCounts[item.value] ?? 0})
                </button>
              ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input className="h-8 pl-8 text-sm bg-background border-border/60" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search description, staff, vendor, branch..." />
            </div>
            <Select value={requestedById == null ? "all" : String(requestedById)} onValueChange={(value) => setRequestedById(value === "all" ? null : Number(value))}>
              <SelectTrigger className="h-8 w-[170px] bg-background border-border/60 text-sm"><SelectValue placeholder="Staff" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All staff ({data?.byStaff?.reduce((sum, staff) => sum + staff.count, 0) ?? 0})</SelectItem>
                {(data?.byStaff ?? []).filter((staff) => staff.userId != null).map((staff) => (
                  <SelectItem key={staff.userId} value={String(staff.userId)}>{staff.name} ({staff.count})</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-8 w-[160px] bg-background border-border/60 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                {Object.entries(STATUS_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
            {/* Less-used filters live behind "More filters"; it stays open while any of them is in use. */}
            <Button
              type="button"
              size="sm"
              variant={moreOpen ? "default" : "outline"}
              className="h-8 gap-1.5"
              onClick={() => setShowMore(v => !v)}
              aria-expanded={moreOpen}
              data-testid="schedule-more-filters"
            >
              <Filter className="w-3.5 h-3.5" /> More filters{moreInUse ? " (on)" : ""}
            </Button>
            {hasActiveFilters && (
              <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={clearFilters}>
                Clear
              </Button>
            )}
            <span className="ml-auto text-xs text-muted-foreground text-right">
              {schedules.length} schedule{schedules.length !== 1 ? "s" : ""}
              {(data?.byBranch ?? []).length > 0 && (
                <span className="ml-2" title="Schedules per branch">
                  {(data?.byBranch ?? []).map((branch) => `${branch.name} ${branch.count}`).join(" · ")}
                </span>
              )}
            </span>
          </div>
          {moreOpen && (
            <div className="flex flex-wrap items-center gap-2" data-testid="schedule-more-filters-panel">
              <Input className="h-8 w-36 text-sm bg-background border-border/60" value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Vendor" />
              <Input className="h-8 w-36 text-sm bg-background border-border/60" value={client} onChange={(e) => setClient(e.target.value)} placeholder="Client" />
              <Input className="h-8 w-32 text-sm bg-background border-border/60" type="number" value={amountMin} onChange={(e) => setAmountMin(e.target.value)} placeholder="Min amount" />
              <Input className="h-8 w-32 text-sm bg-background border-border/60" type="number" value={amountMax} onChange={(e) => setAmountMax(e.target.value)} placeholder="Max amount" />
              <span className="text-xs text-muted-foreground">From</span>
              <Input className="h-8 w-36 text-sm bg-background border-border/60" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              <span className="text-xs text-muted-foreground">To</span>
              <Input className="h-8 w-36 text-sm bg-background border-border/60" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
          )}
        </CardHeader>
        <CardContent className="p-0">
            {isLoading ? (
              <div className="flex min-h-[360px] items-center justify-center"><Loader2 className="w-7 h-7 animate-spin text-primary" /></div>
            ) : schedules.length === 0 ? (
              <div className="flex min-h-[360px] items-center justify-center px-6 py-12">
                <div className="mx-auto flex max-w-md flex-col items-center rounded-2xl border border-dashed border-border/70 bg-muted/20 px-8 py-10 text-center">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-border/60 bg-background/70">
                    <Clock className="w-7 h-7 text-muted-foreground/70" />
                  </div>
                  <h3 className="text-lg font-semibold tracking-tight">No payment schedules found</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {hasActiveFilters
                      ? "Try clearing your filters or switching schedule tabs to see more requests."
                      : "Create a schedule when a payment needs approval, tracking, or future processing."}
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    {hasActiveFilters && <Button variant="outline" onClick={clearFilters}>Clear filters</Button>}
                    <Button onClick={() => setCreateOpen(true)} variant="outline" className="gap-2"><Plus className="w-4 h-4" /> Create Schedule</Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border/30">
                {waitingOnScreen.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 px-4 py-1.5 bg-amber-500/5 text-xs" data-testid="bulk-approve-bar">
                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input type="checkbox" className="h-3.5 w-3.5 accent-emerald-600" checked={allPicked}
                        onChange={() => setPicked(allPicked ? new Set() : new Set(waitingOnScreen.map(s => s.id)))} aria-label="Select all waiting for approval" />
                      Select all waiting for approval on this tab ({waitingOnScreen.length})
                    </label>
                    {(summary?.totalPendingApproval ?? 0) > waitingOnScreen.length && (
                      <span className="text-muted-foreground" data-testid="bulk-approve-more">
                        {(summary?.totalPendingApproval ?? 0) - waitingOnScreen.length} more waiting on other date tabs
                      </span>
                    )}
                    {pickedRows.length > 0 && (
                      <Button size="sm" className="ml-auto h-7 !min-h-0 px-2.5 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setBulkOpen(true)} data-testid="bulk-approve-open">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve selected ({pickedRows.length}) · {formatCurrency(pickedTotal)}
                      </Button>
                    )}
                  </div>
                )}
                <div className={`hidden lg:grid ${SCHEDULE_GRID} gap-2.5 px-4 py-1.5 bg-muted/20`} data-testid="schedule-list-header">
                  {["Vendor / description", "Status", "Schedule", "Requested by"].map(h => <span key={h} className={SCHEDULE_TH}>{h}</span>)}
                  {["Requested", "Paid", "Balance"].map(h => <span key={h} className={`${SCHEDULE_TH} text-right`}>{h}</span>)}
                  <span />
                </div>
                {schedules.map((schedule) => {
                  // One line per schedule on a laptop, three short lines on a phone (owner approved 2026-12-30).
                  const hover = [
                    schedule.description,
                    schedule.clientName ? `Client: ${schedule.clientName}` : null,
                    branchLabel(schedule.branchId),
                    schedule.overheadExpenseId ? "Source: Overhead Expense" : null,
                  ].filter(Boolean).join("\n");
                  const badges = (
                    <>
                      <Badge variant="outline" className={`text-[10px] px-1.5 py-0 whitespace-nowrap ${STATUS_COLORS[schedule.status]}`}>{STATUS_LABELS[schedule.status]}</Badge>
                      {schedule.priority !== "normal" && <Badge variant="outline" className={`text-[10px] px-1.5 py-0 whitespace-nowrap ${PRIORITY_COLORS[schedule.priority]}`}>{schedule.priority}</Badge>}
                    </>
                  );
                  const overdue = schedule.overdueLevel ? (
                    <span className={`ml-1 inline-flex items-center gap-0.5 rounded-full border px-1.5 text-[10px] whitespace-nowrap ${OVERDUE_COLORS[schedule.overdueLevel]}`} title={`${schedule.overdueDays} days overdue`}>
                      <AlertTriangle className="w-2.5 h-2.5" />{schedule.overdueDays}d
                    </span>
                  ) : null;
                  const buttons = (
                    <div className="flex items-center justify-end gap-1 shrink-0">
                      <Button size="sm" variant="outline" className="h-7 !min-h-0 px-2 text-xs" onClick={() => setDetailId(schedule.id)}>Details</Button>
                      {canMdApprove && schedule.status === "pending_approval" && (
                        <>
                          <Button size="icon" className="w-7 h-7 !min-h-0" title="Approve" aria-label="Approve" onClick={() => setAction({ type: "approve", schedule })}><CheckCircle2 className="w-3.5 h-3.5" /></Button>
                          <Button size="icon" variant="destructive" className="w-7 h-7 !min-h-0" title="Reject" aria-label="Reject" onClick={() => setAction({ type: "reject", schedule })}><XCircle className="w-3.5 h-3.5" /></Button>
                        </>
                      )}
                      {canAccountsPay && (schedule.status === "approved" || schedule.status === "partially_approved") && (
                        <Button size="icon" variant="outline" className="w-7 h-7 !min-h-0" title="Pay" aria-label="Pay" onClick={() => setAction({ type: "pay", schedule })}><WalletCards className="w-3.5 h-3.5" /></Button>
                      )}
                      <Button size="icon" variant="outline" className="w-7 h-7 !min-h-0" title="Comment" aria-label="Comment" onClick={() => setAction({ type: "comment", schedule })}><MessageSquare className="w-3.5 h-3.5" /></Button>
                    </div>
                  );
                  const pick = canMdApprove && schedule.status === "pending_approval" ? (
                    <input type="checkbox" className="h-3.5 w-3.5 shrink-0 self-center accent-emerald-600" checked={picked.has(schedule.id)}
                      onChange={() => togglePick(schedule.id)} aria-label={`Select ${schedule.vendorBeneficiary}`} data-testid="bulk-approve-pick" />
                  ) : null;
                  const vendorButton = (
                    <button onClick={() => setDetailId(schedule.id)} className="min-w-0 truncate text-[13px] font-semibold hover:text-primary text-left" title={schedule.vendorBeneficiary}>{schedule.vendorBeneficiary}</button>
                  );
                  return (
                    <div key={schedule.id} className="hover:bg-accent/20 transition-colors" data-testid="schedule-row">
                      <div className={`hidden lg:grid ${SCHEDULE_GRID} items-center gap-2.5 px-4 py-1.5`}>
                        <div className="flex items-baseline gap-1.5 min-w-0" title={hover || undefined}>
                          {pick}
                          {vendorButton}
                          {schedule.overheadExpenseId && <FileText className="w-3 h-3 shrink-0 text-muted-foreground self-center" aria-label="From overhead expense" />}
                          <span className="min-w-[3rem] flex-[1_1_0] text-xs text-muted-foreground truncate">{schedule.description}</span>
                        </div>
                        <div className="flex items-center gap-1 min-w-0 overflow-hidden">{badges}</div>
                        <div className="flex items-center text-xs whitespace-nowrap">{dateLabel(schedule.scheduleDate)}{overdue}</div>
                        <div className="text-xs truncate" title={schedule.requestedByName ?? undefined}>{schedule.requestedByName}</div>
                        <div className={SCHEDULE_MONEY}>{formatCurrency(schedule.amountRequested)}</div>
                        <div className={`${SCHEDULE_MONEY} text-emerald-400`}>{formatCurrency(schedule.amountPaid)}</div>
                        <div className={`${SCHEDULE_MONEY} font-semibold ${schedule.balance > 0 ? "text-amber-400" : "text-muted-foreground"}`}>{formatCurrency(schedule.balance)}</div>
                        {buttons}
                      </div>
                      <div className="lg:hidden px-3 py-2 space-y-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {pick}
                          {vendorButton}
                          <div className="flex items-center gap-1 shrink-0">{badges}{overdue}</div>
                          <div className="ml-auto">{buttons}</div>
                        </div>
                        <p className="text-xs text-muted-foreground truncate" title={hover || undefined}>{schedule.requestedByName} · {schedule.description}</p>
                        <p className="text-xs text-muted-foreground whitespace-nowrap overflow-hidden text-ellipsis">
                          {dateLabel(schedule.scheduleDate)} · Req <b className="text-foreground">{formatCurrency(schedule.amountRequested)}</b> · Bal <b className={schedule.balance > 0 ? "text-amber-400" : "text-foreground"}>{formatCurrency(schedule.balance)}</b>
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

      <AccountingReview canReview={canAccountsPay} onOpenSchedule={setDetailId} />
      <CreateScheduleDialog open={createOpen} onOpenChange={setCreateOpen} onSubmit={handleCreate} isPending={createSchedule.isPending || createdUpload != null} />
      <ScheduleDetailDialog
        scheduleId={detailId}
        onClose={() => setDetailId(null)}
        onAction={(type, schedule) => setAction({ type, schedule })}
        canMdApprove={canMdApprove}
        canAccountsPay={canAccountsPay}
      />
      <BulkApproveDialog
        open={bulkOpen}
        title="Approve selected payments"
        items={pickedRows.map(s => ({ key: String(s.id), label: s.vendorBeneficiary, sub: `${dateLabel(s.scheduleDate)} · ${s.requestedByName} · ${s.description}`, amount: s.amountRequested }))}
        onApproveOne={(key) => approve.mutateAsync({ id: Number(key), data: { comment: "Approved (several at once)." } })}
        onClose={() => setBulkOpen(false)}
        onFinished={(ok) => { setPicked(prev => { const n = new Set(prev); ok.forEach(k => n.delete(Number(k))); return n; }); if (ok.length) toast({ title: `${ok.length} payment${ok.length === 1 ? "" : "s"} approved.` }); }}
      />
      <ActionDialogView key={action ? `${action.schedule.id}:${action.type}` : "closed"} action={action} onClose={() => setAction(null)} isPending={pendingAction} onSubmit={handleActionSubmit} />
    </div>
  );
}
