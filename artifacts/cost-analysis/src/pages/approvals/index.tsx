import { useState } from "react";
import { useGetApprovalQueue, useApproveSection, useRejectSection } from "@workspace/api-client-react";
import { useAuth } from "@/components/layout/auth-provider";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, ClipboardCheck, CheckCircle2, XCircle, ArrowRight, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getApprovalStatusColor, getApprovalStatusLabel, SECTION_LABELS } from "@/lib/format";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { BranchChip } from "@/components/layout/branch-chip";
import { BulkApproveDialog } from "@/components/bulk-approve-dialog";

function RejectDialog({
  open,
  onClose,
  onConfirm,
  isPending,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  isPending: boolean;
}) {
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="border-border/50 bg-card/95 backdrop-blur max-w-md">
        <DialogHeader><DialogTitle className="text-destructive">Reject Section</DialogTitle></DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label>Reason for Rejection <span className="text-destructive">*</span></Label>
            <Textarea
              placeholder="Explain what needs to be corrected…"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={!reason.trim() || isPending}
              onClick={() => onConfirm(reason.trim())}
            >
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Reject
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ApprovalsPage() {
  const { isAdminOrAbove } = useAuth(); // Retest batch 3 (RT-35): Branch Admin approves too
  const [, setLocation] = useLocation();
  const { data: queue, isLoading, isError } = useGetApprovalQueue();
  const approveSection = useApproveSection();
  const rejectSection = useRejectSection();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [rejectTarget, setRejectTarget] = useState<{ containerId: number; section: string } | null>(null);
  // Feature Batch 1 (owner approved 2026-12-30): tick several sections and approve together.
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);

  if (!isAdminOrAbove) { setLocation("/"); return null; }

  const submitted = queue?.filter(q => q.status === "submitted") ?? [];
  const reviewed = queue?.filter(q => q.status !== "submitted") ?? [];
  const pickKey = (q: { containerId: number; section: string }) => `${q.containerId}:${q.section}`;
  const pickedRows = submitted.filter(q => picked.has(pickKey(q)));
  const allPicked = submitted.length > 0 && pickedRows.length === submitted.length;
  const togglePick = (key: string) => setPicked(prev => { const n = new Set(prev); if (n.has(key)) n.delete(key); else n.add(key); return n; });

  const handleApprove = (containerId: number, section: string) => {
    approveSection.mutate({ id: containerId, section }, {
      onSuccess: () => {
        queryClient.setQueryData(["/api/approvals"], (old: any[] | undefined) =>
          old?.map(item => item.containerId === containerId && item.section === section
            ? { ...item, status: "approved", updatedAt: new Date().toISOString() }
            : item)
        );
        queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
        queryClient.refetchQueries({ queryKey: ["/api/approvals"] });
        queryClient.invalidateQueries({ queryKey: ["/api/containers"] });
        toast({ title: `${SECTION_LABELS[section] ?? section} section approved and locked.` });
      },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const handleReject = (reason: string) => {
    if (!rejectTarget) return;
    rejectSection.mutate({ id: rejectTarget.containerId, section: rejectTarget.section, data: { reason } }, {
      onSuccess: () => {
        queryClient.setQueryData(["/api/approvals"], (old: any[] | undefined) =>
          old?.map(item => item.containerId === rejectTarget.containerId && item.section === rejectTarget.section
            ? { ...item, status: "rejected", rejectionReason: reason, updatedAt: new Date().toISOString() }
            : item)
        );
        queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
        queryClient.refetchQueries({ queryKey: ["/api/approvals"] });
        queryClient.invalidateQueries({ queryKey: ["/api/my-tasks"] });
        toast({ title: "Section rejected.", description: "Staff will be able to edit and resubmit." });
        setRejectTarget(null);
      },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <ClipboardCheck className="w-6 h-6 text-primary" /> Approval Queue
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Review and approve submitted container sections.</p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {isError && (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-3">
          <AlertTriangle className="w-10 h-10 text-destructive/50" />
          <p>Failed to load approval queue.</p>
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* Pending Review */}
          {/* Smaller headers and one-line rows (owner approved 2026-12-29). */}
          <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
            <CardHeader className="px-4 py-3">
              <CardTitle className="text-base flex items-center gap-2">
                Pending Review
                {submitted.length > 0 && (
                  <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/50 text-xs ml-1">
                    {submitted.length}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {submitted.length === 0 ? (
                <div className="px-4 pb-3 flex items-center gap-2 text-muted-foreground text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500/60" />
                  No sections pending review.
                </div>
              ) : (
                <div className="divide-y divide-border/40">
                  <div className="flex flex-wrap items-center gap-2 px-4 py-1.5 bg-amber-500/5 text-xs" data-testid="bulk-approve-bar">
                    <label className="flex items-center gap-1.5 cursor-pointer select-none">
                      <input type="checkbox" className="h-3.5 w-3.5 accent-emerald-600" checked={allPicked}
                        onChange={() => setPicked(allPicked ? new Set() : new Set(submitted.map(pickKey)))} aria-label="Select all sections" />
                      Select all ({submitted.length})
                    </label>
                    {pickedRows.length > 0 && (
                      <Button size="sm" className="ml-auto h-7 !min-h-0 px-2.5 text-xs gap-1 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setBulkOpen(true)} data-testid="bulk-approve-open">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve selected ({pickedRows.length})
                      </Button>
                    )}
                  </div>
                  {submitted.map((item) => (
                    <div key={item.id} data-testid="approval-pending-row" className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 py-2 hover:bg-accent/30 transition-colors">
                      <div className="flex-1 min-w-0 lg:flex lg:items-center lg:gap-3">
                        <div className="flex items-center gap-3 flex-wrap lg:flex-nowrap lg:min-w-0">
                          <input type="checkbox" className="h-3.5 w-3.5 shrink-0 accent-emerald-600" checked={picked.has(pickKey(item))}
                            onChange={() => togglePick(pickKey(item))} aria-label={`Select ${item.containerNumber} ${SECTION_LABELS[item.section] ?? item.section}`} data-testid="bulk-approve-pick" />
                          <Link href={`/containers/${item.containerId}`} className="font-mono font-medium text-primary hover:underline text-sm flex items-center">
                            {item.containerNumber}<BranchChip branchId={(item as { branchId?: number }).branchId} />
                          </Link>
                          <span className="text-muted-foreground text-sm truncate min-w-0" title={item.customerName ?? undefined}>{item.customerName}</span>
                          <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${getApprovalStatusColor(item.section)}`}>
                            {SECTION_LABELS[item.section] ?? item.section}
                          </span>
                        </div>
                        <div className="mt-1 lg:mt-0 lg:ml-auto lg:shrink-0 text-xs text-muted-foreground whitespace-nowrap">
                          Submitted by <span className="text-foreground">{item.submittedByName ?? "Unknown"}</span>
                          {item.submittedAt && <> · {new Date(item.submittedAt).toLocaleString()}</>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:ml-3 shrink-0">
                        <Button
                          size="sm"
                          className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                          disabled={approveSection.isPending}
                          onClick={() => handleApprove(item.containerId, item.section)}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="h-8 text-xs"
                          disabled={rejectSection.isPending}
                          onClick={() => setRejectTarget({ containerId: item.containerId, section: item.section })}
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                        </Button>
                        <Link href={`/containers/${item.containerId}`}>
                          <Button size="sm" variant="ghost" className="h-8 text-xs">
                            View <ArrowRight className="w-3 h-3 ml-1" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recently Reviewed */}
          {reviewed.length > 0 && (
            <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
              <CardHeader className="px-4 py-3">
                <CardTitle className="text-base text-muted-foreground">Recently Reviewed</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/40">
                  {reviewed.slice(0, 20).map((item) => (
                    <div key={item.id} data-testid="approval-reviewed-row" className="flex items-center justify-between gap-3 px-4 py-2 text-sm">
                      <div className="flex items-center gap-3 flex-wrap md:flex-nowrap min-w-0">
                        <Link href={`/containers/${item.containerId}`} className="font-mono text-primary hover:underline text-xs">
                          {item.containerNumber}
                        </Link>
                        <span className="text-muted-foreground text-xs md:truncate md:max-w-[16rem]" title={item.customerName ?? undefined}>{item.customerName}</span>
                        <span className="text-xs text-foreground/70 capitalize md:shrink-0">{SECTION_LABELS[item.section] ?? item.section}</span>
                        <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${getApprovalStatusColor(item.status)}`}>
                          {getApprovalStatusLabel(item.status)}
                        </span>
                        {item.rejectionReason && (
                          <span className="text-xs text-destructive/80 italic md:truncate min-w-0" title={item.rejectionReason}>"{item.rejectionReason}"</span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground font-mono shrink-0">
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <BulkApproveDialog
        open={bulkOpen}
        title="Approve selected sections"
        items={pickedRows.map(q => ({ key: pickKey(q), label: `${q.containerNumber} · ${SECTION_LABELS[q.section] ?? q.section}`, sub: `${q.customerName ?? ""}${q.submittedByName ? ` · by ${q.submittedByName}` : ""}` }))}
        onApproveOne={(key) => { const [id, section] = key.split(":"); return approveSection.mutateAsync({ id: Number(id), section }); }}
        onClose={() => setBulkOpen(false)}
        onFinished={(ok) => {
          setPicked(prev => { const n = new Set(prev); ok.forEach(k => n.delete(k)); return n; });
          queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
          queryClient.invalidateQueries({ queryKey: ["/api/containers"] });
          if (ok.length) toast({ title: `${ok.length} section${ok.length === 1 ? "" : "s"} approved and locked.` });
        }}
      />
      <RejectDialog
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        onConfirm={handleReject}
        isPending={rejectSection.isPending}
      />
    </motion.div>
  );
}
