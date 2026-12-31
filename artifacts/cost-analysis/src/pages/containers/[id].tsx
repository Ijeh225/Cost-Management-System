import { useState, useRef, useEffect } from "react";
import { FreeDaysBox } from "@/components/containers/free-days";
import { DeskTimeStrip } from "@/components/containers/desk-time-strip";
import { useGoBack } from "@/lib/back-nav";
import { ShipmentContainers } from "@/components/containers/shipment-containers";
import { WorkspaceFollowups } from "@/components/containers/workspace-followups";
import type { ReactNode } from "react";
import { useParams, Link, useLocation, useSearch } from "wouter";
import { getShippingLine, normalizeContainerNumber, formatTrackingDate, formatTrackingDateTime, isMaerskContainer, type TrackingResult } from "@/lib/tracking";
import { trackRecentItem } from "@/lib/recent-items";
import {
  useGetContainer, useUpdateContainerCharges,
  useLockContainer, useUpdateContainer, useGetContainerAuditLog,
  useSubmitSection, useApproveSection, useRejectSection, useLockSection, useUnlockSection,
  type AuditEntry, type SectionApproval, type UpdateContainerChargesRequestSection,
  useGetCustomSections, useGetCustomFieldValues, useSaveCustomFieldValues,
  getGetCustomFieldValuesQueryKey,
  type CustomSectionWithFields, type CustomField,
  useGetSettings, BUILT_IN_SECTION_DEFAULTS,
  getBuiltInFieldLabel, isBuiltInFieldHidden,
  useAddTimelineEvent, useUpdateDeliveredAt, useUpdateStageControl,
  useGetContainerExtraCharges, useCreateContainerExtraCharge,
  useUpdateContainerExtraCharge, useDeleteContainerExtraCharge,
  useReorderContainerExtraCharges,
  type ContainerExtraCharge,
  useGetBuiltinExtras,
  type BuiltinExtraField,
  useVerifyContainer,
  useConfirmBerthing,
  useReviseBerthingEta,
  useAuthorizeEarlyStart,
  useRevokeEarlyStart,
  getCsrfHeaders,
  invalidateShipmentSummaries,
} from "@workspace/api-client-react";
import { useAuth } from "@/components/layout/auth-provider";
import {
  formatCurrency, getStatusColor, getStatusLabel,
  STAGE_SECTION,
  getApprovalStatusColor, getApprovalStatusLabel, canEditSectionGranular,
  isChargeTotalField,
  isDutyPaymentStatusField,
} from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Lock, Unlock, Anchor, User as UserIcon, FileText,
  Save, AlertCircle, Loader2, DollarSign, Calculator, ChevronRight,
  History, BarChart3, Send, CheckCircle2, XCircle, ShieldCheck, Pencil,
  Clock, CheckSquare, Printer, ExternalLink, Layers, Users, LinkIcon, Unlink, X,
  ClipboardCheck, PlusCircle, Truck, Plus, Trash2,
  ChevronUp, ChevronDown, Activity, Zap, CreditCard, Banknote, Building2,
} from "lucide-react";
import { TimelineTab } from "@/components/containers/TimelineTab";
import { TasksTab } from "@/components/containers/TasksTab";
import { DocumentsTab } from "@/components/containers/DocumentsTab";
import { EditSectionsTab } from "@/components/containers/EditSectionsTab";
import { EditContainerDetailsDialog } from "@/components/containers/edit-container-details-dialog";
import { useListClients, useLinkContainerToClient, CLIENTS_QUERY_KEY, useListInvoices, useGetContainerExpensePayments, useGetContainerExpensePaymentsBySection, type ContainerSectionSummary, useListUsers, useGetStageNotes, useAddStageNote } from "@workspace/api-client-react";
import { CreateInvoiceDialog } from "@/components/invoices/CreateInvoiceDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { HoldPanel } from "@/components/workspace/container-hold";

function StageOwnerSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { data: users } = useListUsers();
  const list = (users as any[] | undefined) ?? [];
  return (
    <Select value={value || "__none__"} onValueChange={v => onChange(v === "__none__" ? "" : v)}>
      <SelectTrigger className="h-7 text-xs border-border/60">
        <SelectValue placeholder="Unassigned" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__none__"><span className="text-muted-foreground italic">Unassigned</span></SelectItem>
        {list.map((u: any) => (
          <SelectItem key={u.id} value={u.name}>{u.name}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function StageNotesPanel({ containerId, stage }: { containerId: number; stage: string }) {
  const { data: notes, isLoading, isError, isFetching, refetch } = useGetStageNotes(containerId);
  const addNote = useAddStageNote();
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const handleAdd = async () => {
    if (!draft.trim() || addNote.isPending) return;
    try {
      await addNote.mutateAsync({ containerId, stage, note: draft.trim() });
      setDraft("");
      toast({ title: "Note added." });
    } catch {
      toast({ variant: "destructive", title: "Failed to add note" });
    }
  };

  const list = Array.isArray(notes) ? notes : [];

  return (
    <div className="border-t border-border/30 pt-3 mt-3">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls={`stage-notes-${containerId}`}
        className="flex items-center gap-2 text-xs font-mono text-muted-foreground hover:text-foreground transition-colors"
      >
        <span className="uppercase tracking-wider">Stage Notes</span>
        {list.length > 0 && (
          <span className="bg-muted/60 text-muted-foreground text-[10px] px-1.5 py-0.5 rounded-full font-semibold">
            {list.length}
          </span>
        )}
        <ChevronDown className={`w-3 h-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={`stage-notes-${containerId}`} className="mt-2 space-y-2">
          {isError && (
            <div role="alert" className="text-xs text-destructive">
              <p>Stage notes could not be refreshed. {list.length > 0 ? "Previously loaded notes are shown below." : "Please try again."}</p>
              <Button type="button" size="sm" variant="outline" onClick={() => void refetch()} disabled={isFetching}>
                Retry stage notes
              </Button>
            </div>
          )}
          {isLoading ? (
            <p className="text-xs text-muted-foreground/50">Loading…</p>
          ) : list.length === 0 ? (
            !isError && <p className="text-xs text-muted-foreground/40 italic">No notes for this container yet.</p>
          ) : (
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {list.map(n => (
                <div key={n.id} className="bg-muted/30 rounded-md px-2.5 py-1.5 text-xs">
                  <p className="text-foreground/90">{n.note}</p>
                  <p className="text-[10px] text-muted-foreground/50 mt-0.5">
                    {n.authorName} · {n.stage} · {new Date(n.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-1.5">
            <Input
              value={draft}
              aria-label="New stage note"
              onChange={e => setDraft(e.target.value)}
              placeholder="Add a note for this stage…"
              className="h-7 text-xs flex-1 border-border/50"
              onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleAdd(); } }}
            />
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              onClick={handleAdd}
              aria-label="Add stage note"
              disabled={addNote.isPending || !draft.trim()}
            >
              {addNote.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentHistoryTab({ containerId }: { containerId: number }) {
  const { data, isLoading } = useGetContainerExpensePayments(containerId);
  const payments = data?.payments ?? [];
  const totalPaid = data?.totalPaid ?? 0;

  if (isLoading) {
    return (
      <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg">
        <CardContent className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg">
      <CardHeader className="border-b border-border/40">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-primary" /> Payment History
          </CardTitle>
          {payments.length > 0 && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Total Paid</p>
              <p className="font-mono font-bold text-base text-red-400">
                -{formatCurrency(totalPaid)}
              </p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6">
        {payments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-12 h-12 rounded-full bg-muted/30 flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-muted-foreground/40" />
            </div>
            <p className="text-sm text-muted-foreground">No expense payments recorded for this container</p>
          </div>
        ) : (
          <div className="space-y-3">
            {payments.map(p => (
              <div
                key={p.id}
                className="flex items-start gap-4 p-4 rounded-lg border border-border/30 bg-muted/10 hover:bg-muted/20 transition-colors"
              >
                <div className="w-9 h-9 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shrink-0">
                  {p.paymentMethod === "bank"
                    ? <Building2 className="w-4 h-4 text-orange-400" />
                    : <Banknote className="w-4 h-4 text-orange-400" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold">{p.categoryName}</p>
                      <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        <span className="text-xs text-muted-foreground">
                          {p.paymentMethod === "bank" ? (p.bankName ?? "Bank") : "Cash"}
                        </span>
                        {p.reference && (
                          <span className="text-xs font-mono text-muted-foreground">· {p.reference}</span>
                        )}
                        {p.recordedByName && (
                          <span className="text-xs text-muted-foreground">· by {p.recordedByName}</span>
                        )}
                      </div>
                      {p.narration && (
                        <p className="text-xs text-muted-foreground italic mt-1">{p.narration}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-bold text-base text-red-400">-{formatCurrency(p.amount)}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {new Date(p.paidAt).toLocaleDateString("en-NG", {
                          year: "numeric", month: "short", day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const createNumberSchema = (keys: string[]) => {
  const shape: Record<string, z.ZodTypeAny> = {};
  keys.forEach(k => { shape[k] = z.coerce.number().optional().default(0); });
  return z.object(shape);
};

const shippingSchema = createNumberSchema(['shippingCompany', 'shippingPaymentVat', 'consignee', 'finalInvoiceShippingCompany', 'telexCharge', 'shippingRunnings', 'shippingDetentionToBePaidByCustomer']);
const customsSchema = createNumberSchema(['duty', 'dutyPaid', 'dutyNotPaid', 'valuation', 'ciu', 'upCountryCustom', 'dciu', 'mdReleasingPackage', 'ocSettlement', 'ocReleaseLocal', 'dcEnforcementForTransire', 'complianceTeam', 'cacSettlement', 'crffn', 'soncap', 'alerts', 'examinationBonus']);
const terminalSchema = createNumberSchema(['terminalCharges', 'terminalAdditions1', 'ikorouduTerminalAdditions2', 'terminalDemurrageToBePaidByCustomer', 'terminalPaymentVat', 'wharfageFeeForNpa', 'sifaxGmtSigning', 'tsDcAdmin', 'tincanBond', 'bond', 'manifest']);
const deliverySchema = createNumberSchema(['passingOfTruck', 'passingOfTruckForEmptyReturn', 'parkingForPullout', 'pullout', 'delivery', 'emptyReturn', 'unchainingTruck', 'emptyCallUp', 'pulloutExpenses', 'transferToIkorodu', 'transportAllowance']);
const operationsSchema = createNumberSchema(['fouBooking', 'fou', 'scanningToPhysical', 'security', 'additionalDeliveryExpenses', 'miscellaneous', 'abandoned', 'agenciesBlocks', 'callUp', 'transireRunnings', 'officePtml', 'freshPayment']);

function CustomSectionForm({
  section, containerId, savedValues, onSaved,
}: {
  section: CustomSectionWithFields;
  containerId: number;
  savedValues: Record<number, string>;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const saveMutation = useSaveCustomFieldValues();
  const [isEditing, setIsEditing] = useState(false);
  const [localValues, setLocalValues] = useState<Record<number, string>>({});

  const fields = (section.fields ?? []) as CustomField[];

  const displayValues = isEditing ? localValues : savedValues;

  const sectionTotal = fields
    .filter(f => f.fieldType === "number" && f.includeInTotal)
    .reduce((sum, f) => sum + (parseFloat(displayValues[f.id] ?? "0") || 0), 0);

  const handleStartEdit = () => {
    const init: Record<number, string> = {};
    for (const f of fields) {
      init[f.id] = savedValues[f.id] ?? (f.defaultValue ?? "");
    }
    setLocalValues(init);
    setIsEditing(true);
  };

  const setValue = (fieldId: number, value: string) =>
    setLocalValues(prev => ({ ...prev, [fieldId]: value }));

  const handleSave = async () => {
    const values = Object.entries(localValues).map(([fieldId, value]) => ({
      fieldId: Number(fieldId),
      value,
    }));
    try {
      await saveMutation.mutateAsync({ containerId, data: { values } });
      toast({ title: "Saved", description: `${section.name} saved.` });
      onSaved();
      setIsEditing(false);
    } catch {
      toast({ variant: "destructive", title: "Failed to save" });
    }
  };

  return (
    <AccordionItem value={`custom-${section.id}`} className="border-border/50 bg-card/20 px-4 rounded-lg mb-4 shadow-sm">
      <AccordionTrigger className="hover:no-underline py-4">
        <div className="flex items-center justify-between w-full pr-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: section.color }} />
            <span className="font-semibold text-base">{section.name}</span>
            {section.isRequired && (
              <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-primary/40 text-primary">Required</Badge>
            )}
          </div>
          <span className="font-mono text-primary font-medium">{formatCurrency(sectionTotal)}</span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pt-2 pb-6">
        {fields.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No fields yet. Add fields via <strong>Edit Sections</strong>.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
              {fields.map((field) => {
                const val = displayValues[field.id] ?? "";
                return (
                  <div key={field.id} className="space-y-1.5">
                    <label className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                      {field.name}
                      {field.isRequired && <span className="text-destructive">*</span>}
                    </label>
                    {field.fieldType === "number" && (
                      <div className="relative">
                        {field.includeInTotal && (
                          <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">₦</span>
                        )}
                        <Input
                          type="number"
                          disabled={!isEditing}
                          value={val}
                          onChange={e => setValue(field.id, e.target.value)}
                          className={`${field.includeInTotal ? "pl-7" : ""} font-mono text-sm h-9`}
                          placeholder={field.placeholder ?? "0"}
                        />
                      </div>
                    )}
                    {field.fieldType === "text" && (
                      <Input
                        disabled={!isEditing}
                        value={val}
                        onChange={e => setValue(field.id, e.target.value)}
                        className="h-9 text-sm"
                        placeholder={field.placeholder ?? ""}
                      />
                    )}
                    {field.fieldType === "textarea" && (
                      <Textarea
                        disabled={!isEditing}
                        value={val}
                        onChange={e => setValue(field.id, e.target.value)}
                        className="text-sm resize-none"
                        rows={2}
                        placeholder={field.placeholder ?? ""}
                      />
                    )}
                    {field.fieldType === "date" && (
                      <Input
                        type="date"
                        disabled={!isEditing}
                        value={val}
                        onChange={e => setValue(field.id, e.target.value)}
                        className="h-9 text-sm"
                      />
                    )}
                    {field.fieldType === "checkbox" && (
                      <div className="flex items-center gap-2 h-9">
                        <Switch
                          disabled={!isEditing}
                          checked={val === "true"}
                          onCheckedChange={v => setValue(field.id, String(v))}
                        />
                        <span className="text-xs text-muted-foreground">{val === "true" ? "Yes" : "No"}</span>
                      </div>
                    )}
                    {field.fieldType === "dropdown" && (() => {
                      let opts: string[] = [];
                      try { opts = JSON.parse(field.dropdownOptions ?? "[]"); } catch { opts = []; }
                      return (
                        <Select
                          disabled={!isEditing}
                          value={val}
                          onValueChange={v => setValue(field.id, v)}
                        >
                          <SelectTrigger className="h-9 text-sm">
                            <SelectValue placeholder={field.placeholder ?? "Select…"} />
                          </SelectTrigger>
                          <SelectContent>
                            {opts.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      );
                    })()}
                    {field.helpText && (
                      <p className="text-xs text-muted-foreground/70">{field.helpText}</p>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end gap-2 mt-5">
              {isEditing ? (
                <>
                  <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                  <Button size="sm" onClick={handleSave} disabled={saveMutation.isPending} className="gap-1.5">
                    {saveMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Save
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={handleStartEdit} className="gap-1.5">
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Button>
              )}
            </div>
          </>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

function RejectSectionDialog({
  open, onClose, onConfirm, isPending,
}: {
  open: boolean; onClose: () => void; onConfirm: (r: string) => void; isPending: boolean;
}) {
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={v => { if (!v) { onClose(); setReason(""); } }}>
      <DialogContent className="border-border/50 bg-card/95 backdrop-blur max-w-md">
        <DialogHeader><DialogTitle className="text-destructive">Reject Section</DialogTitle></DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label>Reason for Rejection <span className="text-destructive">*</span></Label>
            <Textarea placeholder="Explain what needs to be corrected…" value={reason} onChange={e => setReason(e.target.value)} rows={4} className="resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => { onClose(); setReason(""); }}>Cancel</Button>
            <Button variant="destructive" disabled={!reason.trim() || isPending} onClick={() => onConfirm(reason.trim())}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />} Reject
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ExtraLineItems({
  containerId, sectionKey, canEdit,
}: {
  containerId: number;
  sectionKey: string;
  canEdit: boolean;
}) {
  const { toast } = useToast();
  const { data: allExtra = [] } = useGetContainerExtraCharges(containerId);
  const createMutation = useCreateContainerExtraCharge(containerId);
  const updateMutation = useUpdateContainerExtraCharge(containerId);
  const deleteMutation = useDeleteContainerExtraCharge(containerId);
  const reorderMutation = useReorderContainerExtraCharges(containerId);

  const rows = allExtra.filter(r => r.section === sectionKey);

  const handleMove = (idx: number, dir: -1 | 1) => {
    const newRows = [...rows];
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= newRows.length) return;
    [newRows[idx], newRows[swapIdx]] = [newRows[swapIdx], newRows[idx]];
    reorderMutation.mutate(newRows.map((r, i) => ({ id: r.id, sortOrder: i })));
  };

  const [adding, setAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editAmount, setEditAmount] = useState("");

  const handleAdd = () => {
    if (!newLabel.trim()) { toast({ variant: "destructive", title: "Label is required" }); return; }
    createMutation.mutate(
      { section: sectionKey, label: newLabel.trim(), amount: parseFloat(newAmount) || 0 },
      {
        onSuccess: () => { setAdding(false); setNewLabel(""); setNewAmount(""); },
        onError: (err) => toast({ variant: "destructive", title: "Failed to add", description: err instanceof Error ? err.message : "Error" }),
      }
    );
  };

  const handleUpdate = (id: number) => {
    updateMutation.mutate(
      { rowId: id, label: editLabel.trim(), amount: parseFloat(editAmount) || 0 },
      {
        onSuccess: () => setEditingId(null),
        onError: (err) => toast({ variant: "destructive", title: "Failed to update", description: err instanceof Error ? err.message : "Error" }),
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onError: (err) => toast({ variant: "destructive", title: "Failed to delete", description: err instanceof Error ? err.message : "Error" }),
    });
  };

  if (rows.length === 0 && !adding && !canEdit) return null;

  return (
    <div className="mt-4 border-t border-border/30 pt-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Custom Line Items</span>
        {canEdit && !adding && (
          <Button type="button" variant="ghost" size="sm" className="h-7 text-xs gap-1 text-primary hover:text-primary"
            onClick={() => { setAdding(true); setNewLabel(""); setNewAmount(""); }}>
            <Plus className="w-3.5 h-3.5" /> Add Line Item
          </Button>
        )}
      </div>
      <div className="space-y-2">
        {rows.map((row, idx) => (
          <div key={row.id} className="flex items-center gap-2">
            {editingId === row.id ? (
              <>
                <Input
                  aria-label="Extra charge label"
                  value={editLabel}
                  onChange={e => setEditLabel(e.target.value)}
                  placeholder="Label"
                  className="flex-1 h-8 text-xs bg-background/50 border-border/60"
                />
                <div className="relative w-36">
                  <span className="absolute left-2.5 top-1.5 text-muted-foreground text-xs font-mono pointer-events-none">₦</span>
                  <Input
                    aria-label="Extra charge amount"
                    type="text"
                    inputMode="decimal"
                    value={editAmount}
                    onChange={e => setEditAmount(e.target.value)}
                    placeholder="0"
                    className="pl-6 h-8 text-xs font-mono bg-background/50 border-border/60"
                    onFocus={e => e.target.select()}
                  />
                </div>
                <Button type="button" size="sm" aria-label="Save extra charge" className="h-8 text-xs px-3" onClick={() => handleUpdate(row.id)} disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                </Button>
                <Button type="button" variant="ghost" size="sm" aria-label="Cancel edit" className="h-8 text-xs px-2" onClick={() => setEditingId(null)}>
                  <X className="w-3.5 h-3.5" />
                </Button>
              </>
            ) : (
              <>
                {canEdit && rows.length > 1 && (
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Move ${row.label} up`}
                      disabled={idx === 0 || reorderMutation.isPending}
                      onClick={() => handleMove(idx, -1)}
                      className="h-4 w-4 flex items-center justify-center rounded text-muted-foreground/50 hover:text-muted-foreground disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${row.label} down`}
                      disabled={idx === rows.length - 1 || reorderMutation.isPending}
                      onClick={() => handleMove(idx, 1)}
                      className="h-4 w-4 flex items-center justify-center rounded text-muted-foreground/50 hover:text-muted-foreground disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                    >
                      <ChevronDown className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <span className="flex-1 text-sm text-foreground/90">{row.label}</span>
                <span className="font-mono text-sm text-primary">{formatCurrency(row.amount)}</span>
                {canEdit && (
                  <>
                    <Button type="button" variant="ghost" size="sm" aria-label={`Edit ${row.label}`} className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                      onClick={() => { setEditingId(row.id); setEditLabel(row.label); setEditAmount(String(row.amount)); }}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button type="button" variant="ghost" size="sm" aria-label={`Delete ${row.label}`} className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(row.id)} disabled={deleteMutation.isPending}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        ))}
        {adding && (
          <div className="flex items-center gap-2 pt-1">
            <Input
              aria-label="New extra charge label"
              value={newLabel}
              onChange={e => setNewLabel(e.target.value)}
              placeholder="Label (e.g. Demurrage fee)"
              className="flex-1 h-8 text-xs bg-background/50 border-border/60"
              autoFocus
              onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } if (e.key === "Escape") { setAdding(false); } }}
            />
            <div className="relative w-36">
              <span className="absolute left-2.5 top-1.5 text-muted-foreground text-xs font-mono pointer-events-none">₦</span>
              <Input
                aria-label="New extra charge amount"
                type="text"
                inputMode="decimal"
                value={newAmount}
                onChange={e => setNewAmount(e.target.value)}
                placeholder="0"
                className="pl-6 h-8 text-xs font-mono bg-background/50 border-border/60"
                onFocus={e => e.target.select()}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); handleAdd(); } if (e.key === "Escape") { setAdding(false); } }}
              />
            </div>
            <Button type="button" size="sm" className="h-8 text-xs px-3 gap-1" onClick={handleAdd} disabled={createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />} Add
            </Button>
            <Button type="button" variant="ghost" size="sm" className="h-8 text-xs px-2" onClick={() => { setAdding(false); setNewLabel(""); setNewAmount(""); }}>
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}
      </div>
      {rows.length > 0 && (
        <div className="flex justify-end mt-3">
          <span className="text-xs text-muted-foreground font-mono">
            Extras: {formatCurrency(rows.reduce((s, r) => s + r.amount, 0))}
          </span>
        </div>
      )}
    </div>
  );
}

function ExtraBuiltinFieldsSection({
  containerId, extraFields, customValuesMap, canEdit,
}: {
  containerId: number;
  extraFields: BuiltinExtraField[];
  customValuesMap: Record<number, string>;
  canEdit: boolean;
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const saveMutation = useSaveCustomFieldValues();
  const [localValues, setLocalValues] = useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    for (const f of extraFields) init[f.id] = customValuesMap[f.id] ?? "";
    return init;
  });
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const init: Record<number, string> = {};
    for (const f of extraFields) init[f.id] = customValuesMap[f.id] ?? "";
    setLocalValues(init);
    setIsDirty(false);
  }, [JSON.stringify(extraFields.map(f => f.id)), JSON.stringify(customValuesMap)]);

  if (extraFields.length === 0) return null;

  const handleChange = (fieldId: number, value: string) => {
    setLocalValues(prev => ({ ...prev, [fieldId]: value }));
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveMutation.mutateAsync({
        containerId,
        data: { values: extraFields.map(f => ({ fieldId: f.id, value: localValues[f.id] ?? "" })) },
      });
      queryClient.invalidateQueries({ queryKey: getGetCustomFieldValuesQueryKey(containerId) });
      queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
      toast({ title: "Extra fields saved" });
      setIsDirty(false);
    } catch {
      toast({ variant: "destructive", title: "Failed to save extra fields" });
    }
    setSaving(false);
  };

  return (
    <div className="pt-4 border-t border-border/30 mt-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Extra Fields</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
        {extraFields.map(field => {
          const value = localValues[field.id] ?? "";
          return (
            <div key={field.id} className="space-y-1">
              <label className="text-xs text-muted-foreground">{field.name}</label>
              {field.fieldType === "number" ? (
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">₦</span>
                  <Input
                    type="number"
                    disabled={!canEdit || saving}
                    value={value}
                    onChange={e => handleChange(field.id, e.target.value)}
                    className="pl-7 font-mono text-sm bg-background/50 border-border/60 disabled:opacity-70 h-10"
                    onFocus={e => e.target.select()}
                    placeholder={field.placeholder || "0"}
                  />
                </div>
              ) : field.fieldType === "textarea" ? (
                <Textarea
                  disabled={!canEdit || saving}
                  value={value}
                  onChange={e => handleChange(field.id, e.target.value)}
                  placeholder={field.placeholder}
                  className="text-sm bg-background/50 border-border/60 disabled:opacity-70 resize-none h-20"
                />
              ) : (
                <Input
                  type={field.fieldType === "date" ? "date" : "text"}
                  disabled={!canEdit || saving}
                  value={value}
                  onChange={e => handleChange(field.id, e.target.value)}
                  placeholder={field.placeholder}
                  className="text-sm bg-background/50 border-border/60 disabled:opacity-70 h-10"
                />
              )}
            </div>
          );
        })}
      </div>
      {canEdit && isDirty && (
        <div className="flex justify-end mt-3">
          <Button size="sm" onClick={handleSave} disabled={saving} className="gap-1.5 h-8 text-xs">
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Extra Fields
          </Button>
        </div>
      )}
    </div>
  );
}

function ChargeSectionForm({
  containerId, sectionKey, title, schema, initialData, isRecordLocked, isSectionLocked, isEditable, isAdmin,
  approval, onSubmitSection, onApproveSection, onRejectSection, onToggleSectionLock, sectionSettings,
  extraFields, customValuesMap, sectionPayment,
}: {
  containerId: number;
  sectionKey: string;
  title: string;
  schema: z.ZodObject<any>;
  initialData: any;
  isRecordLocked: boolean;
  sectionSettings: Record<string, string>;
  isSectionLocked: boolean;
  isEditable: boolean;
  isAdmin: boolean;
  approval: SectionApproval | undefined;
  onSubmitSection: (section: string) => void;
  onApproveSection: (section: string) => void;
  onRejectSection: (section: string) => void;
  onToggleSectionLock: (section: string, lock: boolean) => void;
  extraFields?: BuiltinExtraField[];
  customValuesMap?: Record<number, string>;
  sectionPayment?: ContainerSectionSummary;
}) {
  const { toast } = useToast();
  const { isSuperAdmin } = useAuth(); // Owner answer Q5: only the Owner unlocks approved costs
  const queryClient = useQueryClient();
  const updateMutation = useUpdateContainerCharges();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: initialData || {},
  });

  const [usdAmount, setUsdAmount] = useState<string>(
    initialData?.usdAmount != null ? String(initialData.usdAmount) : ""
  );
  const [exchangeRate, setExchangeRate] = useState<string>(
    initialData?.exchangeRate != null ? String(initialData.exchangeRate) : ""
  );

  const initialUsd = initialData?.usdAmount != null ? String(initialData.usdAmount) : "";
  const initialRate = initialData?.exchangeRate != null ? String(initialData.exchangeRate) : "";
  const fxDirty = usdAmount !== initialUsd || exchangeRate !== initialRate;
  const isDirty = form.formState.isDirty || fxDirty;

  const FX_TARGET_FIELD: Record<string, string> = {
    shipping: "shippingCompany",
    customs: "duty",
    terminal: "terminalCharges",
    delivery: "delivery",
    operations: "miscellaneous",
  };
  const FX_TARGET_LABEL: Record<string, string> = {
    shipping: "Shipping Company",
    customs: "Customs Duty",
    terminal: "Terminal Charges",
    delivery: "Delivery",
    operations: "Miscellaneous",
  };

  useEffect(() => {
    form.reset(initialData || {});
    setUsdAmount(initialData?.usdAmount != null ? String(initialData.usdAmount) : "");
    setExchangeRate(initialData?.exchangeRate != null ? String(initialData.exchangeRate) : "");
  }, [JSON.stringify(initialData)]);

  useEffect(() => {
    const usd = parseFloat(usdAmount);
    const rate = parseFloat(exchangeRate);
    if (usd > 0 && rate > 0) {
      const target = FX_TARGET_FIELD[sectionKey];
      if (target) {
        form.setValue(target as any, parseFloat((usd * rate).toFixed(2)), { shouldDirty: true });
      }
    }
  }, [usdAmount, exchangeRate, sectionKey]);

  const allFields = Object.keys(schema.shape);
  const fields = allFields.filter(f => !isBuiltInFieldHidden(sectionSettings, sectionKey, f));
  // Duty Paid / Not Paid follow the Duty Payments page only (fixes 21, 34).
  const isDutyStatusLocked = (field: string) => sectionKey === "customs" && isDutyPaymentStatusField(field);
  const baseTotal = fields.filter(isChargeTotalField).reduce((sum, field) => sum + Number(initialData?.[field] || 0), 0);

  const ngnEquivalent =
    usdAmount && exchangeRate && parseFloat(usdAmount) > 0 && parseFloat(exchangeRate) > 0
      ? parseFloat(usdAmount) * parseFloat(exchangeRate)
      : null;
  const { data: allExtraCharges = [] } = useGetContainerExtraCharges(containerId);
  const extraTotal = allExtraCharges.filter(r => r.section === sectionKey).reduce((s, r) => s + r.amount, 0);
  const extraBuiltinTotal = (extraFields ?? [])
    .filter(f => f.fieldType === "number" && f.includeInTotal)
    .reduce((s, f) => s + (parseFloat(customValuesMap?.[f.id] ?? "0") || 0), 0);
  const total = baseTotal + extraTotal + extraBuiltinTotal;

  const approvalStatus = approval?.status ?? "draft";
  const effectivelyLocked = isRecordLocked || isSectionLocked;
  // Admins (admin + super_admin) can always edit regardless of section/record locks or approval status
  const canEdit = isEditable && (isAdmin || (!effectivelyLocked && approvalStatus !== "approved"));
  const canSubmit = isEditable && (isAdmin || !effectivelyLocked) && (approvalStatus === "draft" || approvalStatus === "rejected");

  const onSubmit = (data: any) => {
    const sectionData = {
      ...data,
      usdAmount: usdAmount !== "" ? parseFloat(usdAmount) || null : null,
      exchangeRate: exchangeRate !== "" ? parseFloat(exchangeRate) || null : null,
    };
    updateMutation.mutate(
      { id: containerId, data: { section: sectionKey as UpdateContainerChargesRequestSection, [sectionKey]: sectionData, reason: "Manual UI update" } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
          queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}/audit`] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
          form.reset(data);
          toast({ title: "Charges Updated", description: `${title} section saved.` });
        },
        onError: (err: any) => toast({ variant: "destructive", title: "Update Failed", description: err?.message ?? "Something went wrong" }),
      }
    );
  };

  return (
    <>
      <AccordionItem value={sectionKey} className="border-border/50 bg-card/20 px-4 rounded-lg mb-4 shadow-sm">
        <AccordionTrigger className="hover:no-underline py-4">
          <div className="flex items-center justify-between w-full pr-4">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-base">{title}</span>
              {(isSectionLocked || approvalStatus === "approved") && (
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30 text-[10px] py-0 px-1.5">
                  <ShieldCheck className="w-3 h-3 mr-1" /> Locked
                </Badge>
              )}
              {!isEditable && !isAdmin && !isRecordLocked && !isSectionLocked && approvalStatus !== "approved" && (
                <Badge variant="outline" className="bg-muted/30 text-muted-foreground border-border/50 text-[10px] py-0 px-1.5">
                  <Lock className="w-3 h-3 mr-1" /> View Only
                </Badge>
              )}
              {approval && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${getApprovalStatusColor(approvalStatus)}`}>
                  {getApprovalStatusLabel(approvalStatus)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              {isAdmin && sectionPayment && sectionPayment.paid > 0 && (
                <div className="flex items-center gap-3 text-[11px]">
                  <span className="text-muted-foreground">
                    Paid: <span className="font-mono font-semibold text-emerald-400">{formatCurrency(sectionPayment.paid)}</span>
                  </span>
                  {sectionPayment.outstanding > 0 && (
                    <span className="text-muted-foreground">
                      Due: <span className="font-mono font-semibold text-amber-400">{formatCurrency(sectionPayment.outstanding)}</span>
                    </span>
                  )}
                  {sectionPayment.outstanding === 0 && sectionPayment.charged > 0 && sectionPayment.paid - sectionPayment.charged <= 0.005 && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-semibold">Settled</span>
                  )}
                  {/* Feature Batch 4: paid more than planned */}
                  {sectionPayment.paid - sectionPayment.charged > 0.005 && (
                    <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-400 font-semibold" data-testid="section-over-plan"
                      title={`Planned ${formatCurrency(sectionPayment.charged)}, paid ${formatCurrency(sectionPayment.paid)}`}>
                      Over plan by {formatCurrency(sectionPayment.paid - sectionPayment.charged)}
                    </span>
                  )}
                </div>
              )}
              <span className="font-mono text-primary font-medium">{formatCurrency(total)}</span>
            </div>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pt-2 pb-6">
          {/* Rejection reason banner */}
          {approvalStatus === "rejected" && approval?.rejectionReason && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
              <div>
                <span className="font-semibold text-destructive">Rejected: </span>
                <span className="text-destructive/90">{approval.rejectionReason}</span>
              </div>
            </div>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
                {fields.map((field) => (
                  <FormField key={field} control={form.control} name={field} render={({ field: ff }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground">
                        {getBuiltInFieldLabel(sectionSettings, sectionKey, field)}
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">₦</span>
                          <Input
                            type="number"
                            {...ff}
                            disabled={!canEdit || updateMutation.isPending || isDutyStatusLocked(field)}
                            readOnly={isDutyStatusLocked(field)}
                            className="pl-7 font-mono text-sm bg-background/50 border-border/60 disabled:opacity-70 h-10"
                            onFocus={(e) => e.target.select()}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                ))}
              </div>
              {sectionKey === "customs" && (
                <p className="text-xs text-muted-foreground" data-testid="duty-payments-notice">
                  Duty Paid and Duty Not Paid update automatically. Pay duty on the{" "}
                  <Link href="/duty-payments" className="font-semibold text-amber-400 underline underline-offset-2">Duty Payments page</Link>.
                </p>
              )}
              {/* USD / FX Entry */}
              <div className="mt-2 border-t border-border/30 pt-4">
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-3.5 h-3.5 text-blue-400" />
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">USD Entry (Optional)</span>
                  {(initialData?.usdAmount != null || (usdAmount && parseFloat(usdAmount) > 0)) && (
                    <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-semibold border border-blue-500/20">FX Recorded</span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground font-medium">USD Amount</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">$</span>
                      <Input
                        type="number"
                        disabled={!canEdit || updateMutation.isPending}
                        value={usdAmount}
                        onChange={e => setUsdAmount(e.target.value)}
                        placeholder="0.00"
                        className="pl-7 font-mono text-sm bg-background/50 border-border/60 disabled:opacity-70 h-10"
                        onFocus={e => e.target.select()}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground font-medium">Exchange Rate (₦/$)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">₦</span>
                      <Input
                        type="number"
                        disabled={!canEdit || updateMutation.isPending}
                        value={exchangeRate}
                        onChange={e => setExchangeRate(e.target.value)}
                        placeholder="0.00"
                        className="pl-7 font-mono text-sm bg-background/50 border-border/60 disabled:opacity-70 h-10"
                        onFocus={e => e.target.select()}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-muted-foreground font-medium">NGN Equivalent</label>
                    <div className="h-10 flex items-center px-3 rounded-md border border-border/40 bg-muted/20 font-mono text-sm text-muted-foreground">
                      {ngnEquivalent != null
                        ? <><span className="text-foreground font-semibold">{formatCurrency(ngnEquivalent)}</span></>
                        : <span className="italic text-xs">Enter USD + rate</span>
                      }
                    </div>
                  </div>
                </div>
                {ngnEquivalent != null && ngnEquivalent > 0 && (
                  <p className="text-xs text-blue-400 mt-2 flex items-center gap-1">
                    <DollarSign className="w-3 h-3" />
                    <span>
                      <strong className="font-semibold">{formatCurrency(ngnEquivalent)}</strong> will be saved as the&nbsp;
                      {sectionKey === "shipping" ? "Shipping Company" :
                       sectionKey === "customs" ? "Customs Duty" :
                       sectionKey === "terminal" ? "Terminal Charges" :
                       sectionKey === "delivery" ? "Delivery" : "Miscellaneous"}&nbsp;
                      charge for this section.
                    </span>
                  </p>
                )}
                {usdAmount && exchangeRate && (parseFloat(usdAmount) <= 0 || parseFloat(exchangeRate) <= 0) && (
                  <p className="text-xs text-amber-400 mt-2 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Both USD amount and exchange rate must be greater than zero.
                  </p>
                )}
              </div>
              <ExtraLineItems containerId={containerId} sectionKey={sectionKey} canEdit={canEdit} />
              {(extraFields?.length ?? 0) > 0 && (
                <ExtraBuiltinFieldsSection
                  containerId={containerId}
                  extraFields={extraFields!}
                  customValuesMap={customValuesMap ?? {}}
                  canEdit={canEdit}
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border/40 mt-6">
                <div className="flex items-center gap-2">
                  {/* Admin: approve/reject when submitted */}
                  {isAdmin && approvalStatus === "submitted" && (
                    <>
                      <Button type="button" size="sm" className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                        onClick={() => onApproveSection(sectionKey)}>
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Approve
                      </Button>
                      <Button type="button" size="sm" variant="destructive" className="h-8 text-xs"
                        onClick={() => onRejectSection(sectionKey)}>
                        <XCircle className="w-3.5 h-3.5 mr-1" /> Reject
                      </Button>
                    </>
                  )}
                  {/* Admin: section lock toggle */}
                  {isAdmin && approvalStatus !== "submitted" && (approvalStatus !== "approved" || isSuperAdmin) && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className={`h-8 text-xs ${isSectionLocked || approvalStatus === "approved" ? "border-amber-500/40 text-amber-400 hover:bg-amber-500/10" : ""}`}
                      onClick={() => onToggleSectionLock(sectionKey, !(isSectionLocked || approvalStatus === "approved"))}
                    >
                      {isSectionLocked || approvalStatus === "approved"
                        ? <><Unlock className="w-3 h-3 mr-1" /> Unlock Section</>
                        : <><Lock className="w-3 h-3 mr-1" /> Lock Section</>}
                    </Button>
                  )}
                  {/* Staff: submit for review */}
                  {!isAdmin && canSubmit && (
                    <Button type="button" size="sm" variant="outline" className="h-8 text-xs border-primary/40 text-primary hover:bg-primary/10"
                      onClick={() => onSubmitSection(sectionKey)}>
                      <Send className="w-3.5 h-3.5 mr-1" /> Submit for Review
                    </Button>
                  )}
                </div>
                {/* Save bar — appears only when there are unsaved changes */}
                {canEdit && isDirty && (
                  <div className="flex items-center gap-2 flex-wrap">
                    <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={() => form.reset(initialData)} disabled={updateMutation.isPending}>
                      Discard
                    </Button>
                    <Button type="submit" size="sm" variant="outline" className="h-8 text-xs active:scale-95 transition-transform" disabled={updateMutation.isPending}>
                      {updateMutation.isPending ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Save className="w-3.5 h-3.5 mr-1" />}
                      Save Changes
                    </Button>
                  </div>
                )}
                {!canEdit && approvalStatus !== "submitted" && (
                  <span className="text-xs text-muted-foreground italic">
                    {approvalStatus === "approved" ? "Approved — section locked" : effectivelyLocked ? "Section locked" : "Read-only"}
                  </span>
                )}
              </div>
            </form>
          </Form>
        </AccordionContent>
      </AccordionItem>
    </>
  );
}

function AuditTrail({ containerId }: { containerId: number }) {
  const { data: entries, isLoading } = useGetContainerAuditLog(containerId);
  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  if (!entries?.length) return (
    <div className="text-center py-16 text-muted-foreground">
      <History className="w-10 h-10 mx-auto mb-3 opacity-30" />
      <p className="text-sm">No activity recorded yet.</p>
    </div>
  );
  const ACTION_LABELS: Record<string, string> = {
    update_charges: "Charges Updated",
    update_container: "Container Updated",
    locked: "Container Locked",
    unlocked: "Container Unlocked",
    section_submitted: "Section Submitted",
    section_approved: "Section Approved",
    section_rejected: "Section Rejected",
    section_locked: "Section Locked",
    section_unlocked: "Section Unlocked",
    stage_control: "Desk update",
  };
  // Desk updates are saved as "Stage action: <code> for <desk>"; show them in plain words.
  const STAGE_ACTION_WORDS: Record<string, string> = {
    set_expected_date: "expected date set",
    mark_released: "released",
    record_delay: "delay recorded",
    update_stage_owner: "person in charge changed",
  };
  const plainReason = (reason: string) => {
    const m = /^Stage action: (\w+) for ([^—]+?)(?:\s+—\s+(.*))?$/.exec(reason);
    if (!m) return reason;
    return `${m[2]}: ${STAGE_ACTION_WORDS[m[1]] ?? m[1].replace(/_/g, " ")}${m[3] ? ` (${m[3]})` : ""}`;
  };
  return (
    <div className="space-y-3">
      {entries.map((entry: AuditEntry, i: number) => (
        <div key={i} className="flex gap-4 p-4 bg-card/30 rounded-lg border border-border/40 hover:border-border/60 transition-colors">
          <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
            <History className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {ACTION_LABELS[(entry as any).action] ?? (entry as any).action?.replace(/_/g, " ") ?? "Update"}
                  {(entry as any).section && (entry as any).action !== "stage_control" && <span className="text-muted-foreground text-xs ml-2 capitalize">({String((entry as any).section).replace(/_/g, " ")})</span>}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  by <span className="font-medium text-foreground/80">{(entry as any).userName ?? "System"}</span>
                  {(entry as any).reason && <> — <span className="italic">{plainReason(String((entry as any).reason))}</span></>}
                </p>
              </div>
              <span className="text-xs font-mono text-muted-foreground/60 shrink-0">
                {new Date(entry.createdAt).toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function OperationalInfo({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">{label}</p>
      <div className="text-sm font-medium text-foreground">{value || "—"}</div>
    </div>
  );
}

function formatOperationalDate(value?: string | null, withTime = false) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function OperationalContainerView({
  container,
  containerId,
  backHref,
}: {
  container: any;
  containerId: number;
  backHref: string;
}) {
  const goBack = useGoBack();
  const { toast } = useToast();
  const { user, isAdmin, canAccessFinance } = useAuth();
  const queryClient = useQueryClient();
  const confirmBerthingMutation = useConfirmBerthing();
  const reviseBerthingEtaMutation = useReviseBerthingEta();
  const [berthingConfirmStep, setBerthingConfirmStep] = useState<"idle" | "confirm" | "revise">("idle");
  const [revisedBerthingEta, setRevisedBerthingEta] = useState("");
  const [revisedBerthingNote, setRevisedBerthingNote] = useState("");

  const etaDate = container.eta ? new Date(container.eta) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const etaDay = etaDate ? new Date(etaDate) : null;
  etaDay?.setHours(0, 0, 0, 0);
  const isEtaDue = !!etaDay && etaDay.getTime() <= today.getTime();
  const overdueDays = etaDay ? Math.floor((today.getTime() - etaDay.getTime()) / 86_400_000) : 0;
  const isBusy = confirmBerthingMutation.isPending || reviseBerthingEtaMutation.isPending;
  const berthingOfficerIds = Array.isArray(container.berthingOfficerIds) ? container.berthingOfficerIds : [];
  const isAssignedBerthingOfficer = !!user?.id && berthingOfficerIds.includes(user.id);
  const berthingOfficerLabel = Array.isArray(container.berthingOfficerNames) && container.berthingOfficerNames.length
    ? container.berthingOfficerNames.join(", ")
    : container.berthingOfficerName || "the assigned Berthing Officer";

  async function confirmBerthing(sendWhatsApp: boolean) {
    try {
      const res = await confirmBerthingMutation.mutateAsync({ id: containerId, sendWhatsApp });
      const wa = res.whatsappResult;
      await queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
      toast({
        title: "Berthing Confirmed",
        description: sendWhatsApp
          ? wa?.success
            ? "WhatsApp notification sent to client."
            : `Berthing recorded. WhatsApp failed: ${wa?.error ?? "unknown error"}`
          : "Berthing recorded without client notification.",
      });
      setBerthingConfirmStep("idle");
    } catch (err) {
      toast({ variant: "destructive", title: "Failed", description: err instanceof Error ? err.message : "Could not confirm berthing" });
    }
  }

  async function saveRevisedEta() {
    if (!revisedBerthingEta) {
      toast({ variant: "destructive", title: "Revised ETA required", description: "Select the new ETA or berthing date before saving." });
      return;
    }
    try {
      await reviseBerthingEtaMutation.mutateAsync({
        id: containerId,
        eta: revisedBerthingEta,
        note: revisedBerthingNote.trim() || undefined,
      });
      await queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
      toast({ title: "Revised ETA saved", description: "Berthing reminder rescheduled." });
      setBerthingConfirmStep("idle");
      setRevisedBerthingEta("");
      setRevisedBerthingNote("");
    } catch (err) {
      toast({ variant: "destructive", title: "Failed", description: err instanceof Error ? err.message : "Could not update revised ETA" });
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" className="hover:bg-accent rounded-full" onClick={() => goBack(backHref)} aria-label="Back">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight font-mono truncate">{container.containerNumber}</h1>
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> BL: {container.blNumber || "—"}
          </p>
        </div>
        <Badge variant="outline" className="ml-auto shrink-0">Operational View</Badge>
      </div>

      <ShipmentContainers containerId={container.id} />

      <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
        <CardContent className="p-6 space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <OperationalInfo label="Customer" value={container.customerName} />
            <OperationalInfo label="Vessel" value={container.vessel} />
            <OperationalInfo label="Size / Type" value={[container.size, container.command].filter(Boolean).join(" / ")} />
            <OperationalInfo
              label="Assigned To"
              value={
                <span className="inline-flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-primary" />
                  {container.assignedStaffName || "Unassigned"}
                </span>
              }
            />
            <OperationalInfo
              label="ETA"
              value={
                <span className="inline-flex items-center gap-2">
                  {formatOperationalDate(container.eta)}
                  {container.berthed && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-green-600 bg-green-500/10 border border-green-500/30 rounded-full px-1.5 py-0.5">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Berthed
                    </span>
                  )}
                </span>
              }
            />
            <OperationalInfo label="Consignee" value={container.consignee} />
          </div>

          {container.berthed && (
            <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4">
              <div className="flex items-start gap-3">
                <Anchor className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-green-700 dark:text-green-300">Vessel berthed at the port</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Confirmed {formatOperationalDate(container.berthingConfirmedAt, true)}
                    {container.berthingConfirmedByName ? ` by ${container.berthingConfirmedByName}` : ""}.
                  </p>
                </div>
              </div>
            </div>
          )}

          {!container.berthed && isEtaDue && container.status !== "closed" && (
            <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 space-y-4">
              <div className="flex items-start gap-3">
                <Anchor className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-blue-600 dark:text-blue-300 text-sm">
                    {overdueDays > 0
                      ? `ETA passed ${overdueDays} day${overdueDays === 1 ? "" : "s"} ago — Confirm Berthing`
                      : "Vessel ETA Is Today — Confirm Berthing"}
                  </h4>
                  <p className="text-xs text-muted-foreground mt-1">
                    Has the vessel berthed at the port? Confirm it, notify the client if needed, or save a revised ETA.
                  </p>
                </div>
              </div>

              {berthingOfficerIds.length === 0 ? (
                <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-muted-foreground">
                  {isAdmin
                    ? "Berthing officer is not configured. Super admin must assign one in Settings."
                    : "Berthing officer is not configured yet."}
                </div>
              ) : !isAssignedBerthingOfficer ? (
                <div className="rounded-md border border-blue-500/20 bg-background/50 p-3 text-xs text-muted-foreground">
                  Awaiting berthing confirmation by {berthingOfficerLabel}.
                </div>
              ) : berthingConfirmStep === "idle" ? (
                <Button size="sm" className="gap-1.5" onClick={() => setBerthingConfirmStep("confirm")}>
                  <Anchor className="w-3.5 h-3.5" />
                  Confirm Berthing
                </Button>
              ) : berthingConfirmStep === "confirm" ? (
                <div className="flex flex-wrap items-center gap-2">
                  {container.clientId && (
                    <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white gap-1.5" disabled={isBusy} onClick={() => confirmBerthing(true)}>
                      {confirmBerthingMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                      Yes + Notify Client
                    </Button>
                  )}
                  <Button size="sm" variant="outline" disabled={isBusy} onClick={() => confirmBerthing(false)}>
                    {confirmBerthingMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    {container.clientId ? "Yes, No Notification" : "Yes, Confirm"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-amber-500/40 text-amber-600 hover:bg-amber-500/10 gap-1.5"
                    disabled={isBusy}
                    onClick={() => {
                      setRevisedBerthingEta("");
                      setRevisedBerthingNote("");
                      setBerthingConfirmStep("revise");
                    }}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Not Yet Berthed
                  </Button>
                  <Button size="sm" variant="ghost" disabled={isBusy} onClick={() => setBerthingConfirmStep("idle")}>
                    Cancel
                  </Button>
                </div>
              ) : (
                <div className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 space-y-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">Not yet berthed - update revised ETA</p>
                    <p className="text-xs text-muted-foreground">Use the date provided by the shipping line or terminal.</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
                    <div className="space-y-1.5">
                      <Label htmlFor="field-revised-berthing-eta">Revised ETA / berthing date</Label>
                      <Input
                        id="field-revised-berthing-eta"
                        type="date"
                        value={revisedBerthingEta}
                        onChange={(event) => setRevisedBerthingEta(event.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="field-revised-berthing-note">Note / source (optional)</Label>
                      <Textarea
                        id="field-revised-berthing-note"
                        value={revisedBerthingNote}
                        onChange={(event) => setRevisedBerthingNote(event.target.value)}
                        placeholder="e.g. Shipping line revised ETA"
                        className="min-h-[42px]"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white gap-1.5" disabled={isBusy} onClick={saveRevisedEta}>
                      {reviseBerthingEtaMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      Save Revised ETA
                    </Button>
                    <Button size="sm" variant="ghost" disabled={isBusy} onClick={() => setBerthingConfirmStep("confirm")}>
                      Back
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!container.berthed && !isEtaDue && (
            <div className="rounded-lg border border-border/40 bg-muted/20 p-4 text-sm text-muted-foreground">
              Berthing confirmation will become available when the ETA date arrives.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ContainerDetail() {
  const goBack = useGoBack();
  const { id } = useParams();
  const containerId = Number(id);
  const {
    isAdmin,
    isSecurityUser,
    isTransireUser,
    isShippingUser,
    isTerminalUser,
    isPullOutUser,
    isShippingTerminalUser,
    user,
    canSeeContainerPrices,
    canAccessFinance,
  } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    return tab === "tasks" || tab === "documents" ? tab : "charges";
  });
  const overviewSearch = useSearch();
  useEffect(() => {
    const tab = new URLSearchParams(overviewSearch).get("tab");
    if (tab === "tasks" || tab === "documents") setActiveTab(tab);
  }, [overviewSearch]);
  const [openSection, setOpenSection] = useState<string | undefined>(undefined);
  const [rejectTargetSection, setRejectTargetSection] = useState<string | null>(null);
  const [editingClearing, setEditingClearing] = useState(false);
  const [clearingInput, setClearingInput] = useState("");
  const [linkClientDialog, setLinkClientDialog] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [linkingClient, setLinkingClient] = useState(false);
  const [editingDeliveredAt, setEditingDeliveredAt] = useState(false);
  const [deliveredAtInput, setDeliveredAtInput] = useState("");
  const [editingStageControl, setEditingStageControl] = useState(false);
  const [scOwner, setScOwner] = useState("");
  const [scNextAction, setScNextAction] = useState("");
  const [scDueDate, setScDueDate] = useState("");
  const [scDelayReason, setScDelayReason] = useState("");
  const [editSectionsOpen, setEditSectionsOpen] = useState(false);
  const [invoiceDialog, setInvoiceDialog] = useState(false);
  const [showEditDetails, setShowEditDetails] = useState(false);
  const [berthingConfirmStep, setBerthingConfirmStep] = useState<"idle" | "confirm" | "revise">("idle");
  const [revisedBerthingEta, setRevisedBerthingEta] = useState("");
  const [revisedBerthingNote, setRevisedBerthingNote] = useState("");
  const confirmBerthingMutation = useConfirmBerthing();
  const reviseBerthingEtaMutation = useReviseBerthingEta();
  const [, setLocation] = useLocation();
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingData, setTrackingData] = useState<TrackingResult | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState<string | null>(null);
  const [showEarlyStartDialog, setShowEarlyStartDialog] = useState(false);
  const [earlyStartReason, setEarlyStartReason] = useState("");
  const autoFetchedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sectionParam = params.get("section");
    const tabParam     = params.get("tab");
    if (tabParam)     setActiveTab(tabParam);
    if (sectionParam) {
      setActiveTab("charges");
      setOpenSection(sectionParam);
      setTimeout(() => {
        document.getElementById(`section-anchor-${sectionParam}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 600);
    }
  }, []);

  const { data, isLoading, isError } = useGetContainer(containerId);
  const lockMutation = useLockContainer();
  const updateMutation = useUpdateContainer();
  const submitSectionMutation = useSubmitSection();
  const approveSectionMutation = useApproveSection();
  const rejectSectionMutation = useRejectSection();
  const lockSectionMutation = useLockSection();
  const unlockSectionMutation = useUnlockSection();
  // Fix 9: only ask for data this user may see (avoids hidden "access denied" answers).
  const { data: clientsList } = useListClients(undefined, { enabled: canAccessFinance });
  const linkContainerMutation = useLinkContainerToClient();
  const { data: allInvoices } = useListInvoices({ enabled: canAccessFinance });
  const containerInvoices = (allInvoices ?? []).filter(inv => {
    if (inv.containerId === containerId) return true;
    if (inv.items && inv.items.some(it => it.containerId === containerId)) return true;
    return false;
  });
  const addTimelineEvent = useAddTimelineEvent();
  const updateDeliveredAt = useUpdateDeliveredAt();
  const updateStageControl = useUpdateStageControl();
  const verifyContainerMutation = useVerifyContainer();
  const authorizeEarlyStart = useAuthorizeEarlyStart();
  const revokeEarlyStart = useRevokeEarlyStart();
  const { data: customSectionsRaw } = useGetCustomSections({ containerId });
  const { data: customValuesData } = useGetCustomFieldValues(containerId);
  const { data: sectionSettings } = useGetSettings({ enabled: isAdmin });
  const { data: builtinExtrasMap = {} } = useGetBuiltinExtras();
  const { data: sectionPaymentsData = [] } = useGetContainerExpensePaymentsBySection(isAdmin ? containerId : null);

  useEffect(() => {
    const container = (data as any)?.container;
    if (!container?.containerNumber) return;
    trackRecentItem({
      type: "container",
      id: containerId,
      label: container.containerNumber,
      sub: container.customerName ?? "",
      href: `/operations/${containerId}`,
    });
  }, [(data as any)?.container?.containerNumber]);

  const handleLinkClient = () => {
    if (!selectedClientId) return;
    setLinkingClient(true);
    linkContainerMutation.mutate(
      { clientId: Number(selectedClientId), containerId, confirmShipment: true },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
          setLinkClientDialog(false);
          setSelectedClientId("");
          toast({ title: "Shipment client linked", description: "All containers on this B/L are now linked to the selected client." });
          setLinkingClient(false);
        },
        onError: () => {
          toast({ variant: "destructive", title: "Failed to link client" });
          setLinkingClient(false);
        },
      }
    );
  };

  const handleUnlinkClient = async () => {
    if (!window.confirm("Unlink the client from every container on this B/L? Existing invoices and payments will not be changed.")) return;
    setLinkingClient(true);
    try {
      const res = await fetch(`/api/containers/${containerId}/unlink-client`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json", ...(await getCsrfHeaders()) },
        body: JSON.stringify({ confirmShipment: true }),
      });
      if (!res.ok) throw new Error("Unlink failed");
      queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
      queryClient.invalidateQueries({ queryKey: CLIENTS_QUERY_KEY });
      queryClient.invalidateQueries({ predicate: query => query.queryKey.some(key => typeof key === "string" && (key.startsWith("/api/containers") || key === "containers")) });
      toast({ title: "Shipment client unlinked", description: "All containers on this B/L have been unlinked." });
    } catch {
      toast({ variant: "destructive", title: "Failed to unlink client" });
    } finally {
      setLinkingClient(false);
    }
  };

  // Auto-fetch tracking for Maersk containers — must be before early returns
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const containerNumber = (data as any)?.container?.containerNumber;
    if (!containerNumber || autoFetchedRef.current) return;
    const line = getShippingLine(containerNumber);
    if (line?.isMaersk) {
      autoFetchedRef.current = true;
      setTrackingOpen(true);
      setTrackingLoading(true);
      setTrackingError(null);
      setTrackingData(null);
      fetch(`/api/tracking/${encodeURIComponent(containerNumber)}`, { credentials: "include" })
        .then(res => res.json().then(json => ({ ok: res.ok, json })))
        .then(({ ok, json }) => {
          if (!ok) throw new Error(json.error ?? "Tracking failed");
          setTrackingData(json);
        })
        .catch((err: any) => setTrackingError(err?.message ?? "Could not fetch tracking data"))
        .finally(() => setTrackingLoading(false));
    }
  }, [(data as any)?.container?.containerNumber]);

  if (isLoading) return <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (isError || !data) return <div className="p-12 text-center text-destructive">Failed to load container details.</div>;

  const { container, charges, sectionApprovals = [] } = data as any;
  const verificationOfficerIds = Array.isArray(container.verificationOfficerIds) ? container.verificationOfficerIds : [];
  const berthingOfficerIds = Array.isArray(container.berthingOfficerIds) ? container.berthingOfficerIds : [];
  const isAssignedVerificationOfficer = !!user?.id && verificationOfficerIds.includes(user.id);
  const isAssignedBerthingOfficer = !!user?.id && berthingOfficerIds.includes(user.id);
  const verificationOfficerLabel = Array.isArray(container.verificationOfficerNames) && container.verificationOfficerNames.length
    ? container.verificationOfficerNames.join(", ")
    : container.verificationOfficerName || "Verification Officer";
  const berthingOfficerLabel = Array.isArray(container.berthingOfficerNames) && container.berthingOfficerNames.length
    ? container.berthingOfficerNames.join(", ")
    : container.berthingOfficerName || "the assigned Berthing Officer";

  const isFieldDepartmentUser = !isAdmin && (
    isTransireUser ||
    isShippingUser ||
    isTerminalUser ||
    isPullOutUser ||
    isShippingTerminalUser
  );

  if (isFieldDepartmentUser) {
    const backHref = isTransireUser
      ? "/workspace/transire"
      : isShippingUser || isShippingTerminalUser
        ? "/workspace/shipping"
        : isTerminalUser
          ? "/workspace/terminal-ops"
          : "/workspace/pull-out";
    return <div className="space-y-5"><OperationalContainerView container={container} containerId={containerId} backHref={backHref} /><WorkspaceFollowups containerId={containerId} branchId={container.branchId} /></div>;
  }

  if (isSecurityUser) {
    return (
      <div className="space-y-6 max-w-xl mx-auto pb-16">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="hover:bg-accent rounded-full" onClick={() => goBack("/gate")} aria-label="Back">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight font-mono">{container.containerNumber}</h1>
            <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> BL: {container.blNumber}
            </p>
          </div>
          <div className="ml-auto">
            <span className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider border ${getStatusColor(container.status)}`}>
              {getStatusLabel(container.status)}
            </span>
          </div>
        </div>
        <ShipmentContainers containerId={container.id} />
        <WorkspaceFollowups containerId={containerId} branchId={container.branchId} />
        <Card className="border-border/40 bg-card/40 backdrop-blur-sm">
          <CardContent className="pt-5 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Customer</p>
                <p className="text-sm font-medium">{container.customerName ?? "—"}</p>
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1">Size / Type</p>
                <p className="text-sm font-medium">{[container.size, container.command].filter(Boolean).join(" · ") || "—"}</p>
              </div>
            </div>
            <div className="border-t border-border/30 pt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Gate-In
                </p>
                {container.gateInDate ? (
                  <p className="text-sm font-mono text-emerald-400">
                    {new Date(container.gateInDate).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Not yet recorded</p>
                )}
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold mb-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Gate-Out
                </p>
                {container.gateOutDate ? (
                  <p className="text-sm font-mono text-amber-400">
                    {new Date(container.gateOutDate).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Not yet recorded</p>
                )}
              </div>
            </div>
            {container.earlyStartAuthorized && (
              <div className="border-t border-border/30 pt-4">
                <p className="text-[11px] text-blue-400 uppercase tracking-wider font-semibold mb-1">Early Start Authorised</p>
                <p className="text-xs text-muted-foreground italic">{container.earlyStartReason ?? "Pre-cleared for early processing"}</p>
              </div>
            )}
          </CardContent>
        </Card>
        <p className="text-xs text-center text-muted-foreground/50">Security view — financial details are restricted.</p>
      </div>
    );
  }

  const userSectionPermission: string | null = (user as any)?.sectionPermission ?? null;
  const userSectionPermissions: string | null = (user as any)?.sectionPermissions ?? null;
  const activeSection = STAGE_SECTION[container.status] ?? null;
  const lockedSections: string[] = container.lockedSections ?? [];

  const handleLockToggle = () => {
    lockMutation.mutate(
      { id: containerId, data: { locked: !container.isLocked } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
          toast({ title: container.isLocked ? "Container Unlocked" : "Container Locked" });
        },
      }
    );
  };

  const invalidate = () => {
    invalidateShipmentSummaries(queryClient);
    queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
    queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}/audit`] });
    queryClient.invalidateQueries({ queryKey: ["/api/approvals"] });
  };

  const handleSubmitSection = (section: string) => {
    submitSectionMutation.mutate({ id: containerId, section }, {
      onSuccess: () => { invalidate(); toast({ title: `${section} submitted for review.` }); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const handleApproveSection = (section: string) => {
    approveSectionMutation.mutate({ id: containerId, section }, {
      onSuccess: () => { invalidate(); toast({ title: `${section} approved and locked.` }); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const handleRejectSection = (section: string, reason: string) => {
    rejectSectionMutation.mutate({ id: containerId, section, data: { reason } }, {
      onSuccess: () => { invalidate(); toast({ title: `${section} rejected.` }); setRejectTargetSection(null); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const handleSaveClearingCharges = () => {
    const value = parseFloat(clearingInput);
    if (isNaN(value) || value < 0) {
      toast({ variant: "destructive", title: "Invalid amount", description: "Please enter a valid number." });
      return;
    }
    updateMutation.mutate(
      { id: containerId, data: { clearingCharges: value } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
          queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
          toast({ title: "Clearing charges updated." });
          setEditingClearing(false);
        },
        onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err?.message }),
      }
    );
  };

  const handleSaveDeliveredAt = () => {
    updateDeliveredAt.mutate(
      { id: containerId, deliveredAt: deliveredAtInput || null },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
          queryClient.invalidateQueries({ queryKey: ["analytics", "deliveries"] });
          toast({ title: "Delivery date saved." });
          setEditingDeliveredAt(false);
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Error", description: err instanceof Error ? err.message : "Could not save delivery date" });
        },
      }
    );
  };

  const handleOpenStageControl = () => {
    setScOwner(container.stageOwner ?? "");
    setScNextAction(container.nextAction ?? "");
    setScDueDate(container.nextActionDueDate ? container.nextActionDueDate.slice(0, 10) : "");
    setScDelayReason(container.delayReason ?? "");
    setEditingStageControl(true);
  };

  const handleSaveStageControl = () => {
    const dueDateObj = scDueDate ? new Date(scDueDate) : null;
    const startOfToday = new Date(); startOfToday.setUTCHours(0, 0, 0, 0);
    const isOverdueInput = dueDateObj !== null && dueDateObj.getTime() < startOfToday.getTime() && container.status !== "closed";
    if (isOverdueInput && !scDelayReason.trim()) {
      toast({ variant: "destructive", title: "Delay Reason required", description: "Please explain why this action is overdue before saving." });
      return;
    }
    updateStageControl.mutate(
      {
        id: containerId,
        stageOwner: scOwner || null,
        nextAction: scNextAction || null,
        nextActionDueDate: scDueDate || null,
        delayReason: scDelayReason || null,
      },
      {
        onSuccess: () => {
          toast({ title: "Stage control saved." });
          setEditingStageControl(false);
        },
        onError: (err: Error) => {
          toast({ variant: "destructive", title: "Error", description: err instanceof Error ? err.message : "Could not save stage control" });
        },
      }
    );
  };

  const handleToggleSectionLock = (section: string, lock: boolean) => {
    const mutation = lock ? lockSectionMutation : unlockSectionMutation;
    mutation.mutate({ id: containerId, section }, {
      onSuccess: () => { invalidate(); toast({ title: `${section} section ${lock ? "locked" : "unlocked"}.` }); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const getSectionApproval = (sectionKey: string): SectionApproval | undefined =>
    sectionApprovals.find((a: SectionApproval) => a.section === sectionKey);

  const containerReviewApproval = getSectionApproval("container_review");
  const containerReviewStatus = containerReviewApproval?.status ?? "draft";

  const handleSubmitContainerReview = () => {
    submitSectionMutation.mutate({ id: containerId, section: "container_review" }, {
      onSuccess: () => { invalidate(); toast({ title: "Submitted for Admin Review", description: "The admin has been notified to review this container." }); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const handleApproveContainerReview = () => {
    approveSectionMutation.mutate({ id: containerId, section: "container_review" }, {
      onSuccess: () => { invalidate(); toast({ title: "Container Approved", description: "Container has been approved and marked as completed." }); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const handleRejectContainerReview = (reason: string) => {
    rejectSectionMutation.mutate({ id: containerId, section: "container_review", data: { reason } }, {
      onSuccess: () => { invalidate(); toast({ title: "Review Rejected", description: "Corrections required — staff notified." }); setRejectTargetSection(null); },
      onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
    });
  };

  const fetchTracking = async (containerNumber: string) => {
    setTrackingOpen(true);
    setTrackingLoading(true);
    setTrackingError(null);
    setTrackingData(null);
    try {
      const res = await fetch(
        `/api/tracking/${encodeURIComponent(containerNumber)}`,
        { credentials: "include" }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Tracking failed");
      setTrackingData(json as TrackingResult);
    } catch (err: any) {
      setTrackingError(err?.message ?? "Could not fetch tracking data");
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleTrackLive = async () => {
    if (trackingOpen && trackingData) {
      setTrackingOpen(false);
      return;
    }
    fetchTracking(container.containerNumber);
  };

  const handleSaveEta = async () => {
    if (!trackingData?.eta) return;
    const etaDate = formatTrackingDate(trackingData.eta);
    try {
      const vessel = trackingData.vessel ?? container.vessel ?? undefined;
      const saveVessel = vessel && vessel !== container.vessel;
      if (saveVessel) {
        await updateMutation.mutateAsync({ id: containerId, data: { vessel } });
      }
      const parts: string[] = [`Maersk Live ETA: ${etaDate}`];
      if (vessel) parts.push(`Vessel: ${vessel}`);
      if (trackingData.portOfLoading) parts.push(`POL: ${trackingData.portOfLoading}`);
      if (trackingData.portOfDischarge) parts.push(`POD: ${trackingData.portOfDischarge}`);
      await addTimelineEvent.mutateAsync({
        id: containerId,
        data: {
          title: `ETA recorded from Maersk tracking — ${etaDate}`,
          eventType: "tracking",
          description: parts.join(" · "),
          status: "completed",
        },
      });
      queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}/timeline`] });
      toast({ title: "ETA saved", description: `ETA ${etaDate} recorded on the container timeline.` });
    } catch {
      toast({ variant: "destructive", title: "Could not save ETA" });
    }
  };

  const isSectionEditable = (sectionKey: string) => {
    if (isAdmin) return true;
    if (!container.verifiedAt) return false;
    return canEditSectionGranular(sectionKey, isAdmin, userSectionPermissions, userSectionPermission);
  };

  const sn = (sectionSettings ?? {}) as Record<string, string>;
  const CHARGE_SECTIONS = [
    { key: "shipping",   title: sn.shipping   ?? BUILT_IN_SECTION_DEFAULTS.shipping,   schema: shippingSchema,   data: charges.shipping },
    { key: "customs",    title: sn.customs    ?? BUILT_IN_SECTION_DEFAULTS.customs,    schema: customsSchema,    data: charges.customs },
    { key: "terminal",   title: sn.terminal   ?? BUILT_IN_SECTION_DEFAULTS.terminal,   schema: terminalSchema,   data: charges.terminal },
    { key: "delivery",   title: sn.delivery   ?? BUILT_IN_SECTION_DEFAULTS.delivery,   schema: deliverySchema,   data: charges.delivery },
    { key: "operations", title: sn.operations ?? BUILT_IN_SECTION_DEFAULTS.operations, schema: operationsSchema, data: charges.operations },
  ];

  const sectionPaymentsMap = Object.fromEntries(sectionPaymentsData.map((s: ContainerSectionSummary) => [s.section, s]));

  const customSections = ((customSectionsRaw ?? []) as CustomSectionWithFields[]).filter(s => !s.isArchived);
  const customValuesMap: Record<number, string> = {};
  for (const v of (customValuesData ?? [])) {
    customValuesMap[v.fieldId] = v.value;
  }
  const customTotal = customSections.reduce((sum, section) => {
    return sum + (section.fields as CustomField[])
      .filter(f => f.fieldType === "number" && f.includeInTotal)
      .reduce((s2, f) => s2 + (parseFloat(customValuesMap[f.id] ?? "0") || 0), 0);
  }, 0);

  const combinedExpenses = (charges.totalCost ?? 0) + customTotal;
  const totalDisbursed = (sectionPaymentsData as ContainerSectionSummary[]).reduce((s, p) => s + (p.paid ?? 0), 0);
  const stillToDisburse = Math.max(0, combinedExpenses - totalDisbursed);

  // Revenue: use client's agreedClearingRate if set (that's what invoices use), else fall back to clearingCharges
  const linkedClient = container.clientId
    ? (clientsList ?? []).find(c => c.id === container.clientId)
    : null;
  const clientAgreedRate = linkedClient?.agreedClearingRate != null ? Number(linkedClient.agreedClearingRate) : null;
  const effectiveRevenue = clientAgreedRate !== null ? clientAgreedRate : (charges.clearingCharges ?? 0);
  const hasRateDifference = clientAgreedRate !== null && clientAgreedRate !== (charges.clearingCharges ?? 0);

  const pendingApprovals = sectionApprovals.filter((a: SectionApproval) => a.status === "submitted").length;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-24">
      {/* Header */}
      <div data-testid="container-header" className="flex flex-wrap items-start gap-3 sm:gap-4">
        <Button variant="ghost" size="icon" className="hover:bg-accent rounded-full" aria-label="Back"
          onClick={() => goBack(typeof window !== "undefined" ? (new URLSearchParams(window.location.search).get("from") ?? "/containers") : "/containers")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="break-all">{container.containerNumber}</span>
            {container.isLocked && (
              <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 px-2 py-0.5">
                <Lock className="w-3 h-3 mr-1" /> Locked
              </Badge>
            )}
            {pendingApprovals > 0 && isAdmin && (
              <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/50 text-xs">
                {pendingApprovals} pending
              </Badge>
            )}
          </h1>
          <p className="text-muted-foreground text-sm flex items-start gap-2 mt-1">
            <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" /> <span className="min-w-0 break-all">BL: {container.blNumber}</span>
          </p>
        </div>
        <div className="flex w-full min-w-0 items-center gap-2 flex-wrap lg:ml-auto lg:w-auto lg:max-w-[55%] lg:justify-end">
          <span className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider border ${getStatusColor(container.status)}`}>
            {getStatusLabel(container.status)}
          </span>
          <Link href="/operations">
            <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground hover:text-primary h-7 px-2">
              <Activity className="w-3.5 h-3.5" />
              Manage in Operations →
            </Button>
          </Link>
          {isMaerskContainer(container.containerNumber) && (
            <Button
              variant="outline"
              size="sm"
              className={`gap-1.5 transition-colors ${trackingOpen ? "border-blue-500/60 text-blue-400 bg-blue-500/10" : "border-blue-500/40 text-blue-400 hover:bg-blue-500/10"}`}
              onClick={handleTrackLive}
              disabled={trackingLoading}
            >
              {trackingLoading
                ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                : <ExternalLink className="w-3.5 h-3.5" />}
              {trackingOpen ? "Hide Tracking" : "Track Live"}
            </Button>
          )}
          {/* Retest batch 3 (RT-17): invoice buttons only for users with invoice (finance) rights. */}
          {!canAccessFinance ? null : containerInvoices.length > 0 ? (
            <Link href="/invoices">
              <Button variant="outline" size="sm" className="gap-1.5 border-primary/40 text-primary hover:bg-primary/10">
                <FileText className="w-3.5 h-3.5" />
                {containerInvoices.length} Invoice{containerInvoices.length > 1 ? "s" : ""}
              </Button>
            </Link>
          ) : (
            <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setInvoiceDialog(true)}>
              <PlusCircle className="w-3.5 h-3.5" />
              Create Invoice
            </Button>
          )}
          {isAdmin && !container.isLocked && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowEditDetails(true)}
              className="gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Details
            </Button>
          )}
          {isAdmin && (
            <Button
              variant={container.isLocked ? "outline" : "secondary"}
              size="sm"
              onClick={handleLockToggle}
              disabled={lockMutation.isPending}
              className={container.isLocked ? "border-destructive/50 text-destructive hover:bg-destructive/10" : ""}
            >
              {container.isLocked ? <><Unlock className="w-4 h-4 mr-2" />Unlock</> : <><Lock className="w-4 h-4 mr-2" />Lock</>}
            </Button>
          )}
          {isAdmin && !container.earlyStartAuthorized &&
            ["registered","documentation","duty_assessment","duty_payment"].includes(container.status) && (
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 border-orange-500/40 text-orange-400 hover:bg-orange-500/10"
              onClick={() => setShowEarlyStartDialog(true)}
            >
              <Zap className="w-3.5 h-3.5" /> Early Start
            </Button>
          )}
        </div>
      </div>

      <ShipmentContainers containerId={container.id} />

      {isAdmin && (
        <EditContainerDetailsDialog
          open={showEditDetails}
          onOpenChange={setShowEditDetails}
          container={{
            id: container.id,
            containerNumber: container.containerNumber,
            blNumber: container.blNumber,
            customerName: container.customerName,
            vessel: container.vessel ?? "",
            size: container.size ?? "",
            declaration: container.declaration ?? "",
            clearingCharges: Number(container.clearingCharges) ?? 0,
            eta: container.eta ?? null,
            consignee: container.consignee ?? null,
            shippingFreeDays: (container as any).shippingFreeDays ?? null,
            terminalFreeDays: (container as any).terminalFreeDays ?? null,
          }}
          onSaved={() => {
            invalidateShipmentSummaries(queryClient);
            queryClient.invalidateQueries({ queryKey: [`/api/containers/${containerId}`] });
          }}
        />
      )}

      <HoldPanel containerId={container.id} containerNumber={container.containerNumber} stage={container.status} />

      {container.status === "pending_verification" && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-4 flex items-center gap-4">
          <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="flex-1">
            <h4 className="font-semibold text-amber-400 text-sm">Awaiting Verification</h4>
            <p className="text-xs text-amber-300/70 mt-0.5">
              {container.verificationOfficerName
                ? `Awaiting verification by ${verificationOfficerLabel}.`
                : "Verification officer is not configured. Super admin must assign one in Settings."}
            </p>
          </div>
          {verificationOfficerIds.length > 0 && isAssignedVerificationOfficer ? (
            <Button
              size="sm"
              className="bg-amber-500 hover:bg-amber-600 text-white shrink-0 gap-1.5"
              disabled={verifyContainerMutation.isPending}
              onClick={async () => {
                try {
                  await verifyContainerMutation.mutateAsync({ id: containerId });
                  toast({ title: "Container Verified", description: "Container has been verified and moved to Registered stage." });
                } catch (err) {
                  const msg = err instanceof Error ? err.message : "Verification failed";
                  toast({ variant: "destructive", title: "Verification Failed", description: msg });
                }
              }}
            >
              {verifyContainerMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              Verify Container
            </Button>
          ) : (
            <Badge variant="outline" className="border-amber-500/40 text-amber-400 bg-amber-500/10 shrink-0">
              View only
            </Badge>
          )}
        </div>
      )}

      {container.verifiedAt && (
        <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-lg p-3 flex items-center gap-3">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <p className="text-xs text-emerald-600 dark:text-emerald-400">
            Verified by {container.verifiedByName ?? "Verification Officer"} on{" "}
            {new Date(container.verifiedAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}.
          </p>
        </div>
      )}

      {container.isLocked && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-destructive mt-0.5 shrink-0" />
          <div>
            <h4 className="font-semibold text-destructive text-sm">Record Locked</h4>
            <p className="text-xs text-destructive/80 mt-1">This container's data is locked and cannot be edited.</p>
          </div>
        </div>
      )}

      {/* Early Start banner — visible to everyone when active */}
      {container.earlyStartAuthorized && (
        <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4 flex items-center gap-4">
          <Zap className="w-5 h-5 text-orange-400 shrink-0" />
          <div className="flex-1">
            <h4 className="font-semibold text-orange-400 text-sm">Early Start Authorized</h4>
            <p className="text-xs text-orange-300/80 mt-0.5">
              Operations can begin field work before documentation completes.
              {container.earlyStartReason && <> Reason: <span className="italic">"{container.earlyStartReason}"</span></>}
            </p>
          </div>
          {isAdmin && (
            <Button
              size="sm"
              variant="outline"
              className="border-orange-500/40 text-orange-400 hover:bg-orange-500/10 shrink-0 gap-1.5"
              disabled={revokeEarlyStart.isPending}
              onClick={async () => {
                try {
                  await revokeEarlyStart.mutateAsync({ id: containerId });
                  toast({ title: "Early Start Revoked", description: "Operations workflow returned to standard sequence." });
                } catch (err) {
                  toast({ variant: "destructive", title: "Error", description: (err as Error).message });
                }
              }}
            >
              {revokeEarlyStart.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <X className="w-3.5 h-3.5" />}
              Revoke
            </Button>
          )}
        </div>
      )}

      {/* Early Start authorization dialog */}
      <Dialog open={showEarlyStartDialog} onOpenChange={setShowEarlyStartDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-400" /> Authorize Early Start
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              This allows the operations team to begin field work (Transire, Shipping, Terminal) before documentation and duty payment are complete. A reason is required for audit purposes.
            </p>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Reason <span className="text-red-400">*</span></Label>
              <Textarea
                value={earlyStartReason}
                onChange={e => setEarlyStartReason(e.target.value)}
                placeholder="e.g. Vessel berthing window closes in 48 hours — must begin Transire now"
                rows={3}
                className="text-sm bg-background border-border/60 resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => { setShowEarlyStartDialog(false); setEarlyStartReason(""); }}>
                Cancel
              </Button>
              <Button
                size="sm"
                className="gap-1.5 bg-orange-500 hover:bg-orange-600 text-white"
                disabled={!earlyStartReason.trim() || authorizeEarlyStart.isPending}
                onClick={async () => {
                  try {
                    await authorizeEarlyStart.mutateAsync({ id: containerId, reason: earlyStartReason.trim() });
                    toast({ title: "Early Start Authorized", description: "Operations team can now begin field work." });
                    setShowEarlyStartDialog(false);
                    setEarlyStartReason("");
                  } catch (err) {
                    toast({ variant: "destructive", title: "Error", description: (err as Error).message });
                  }
                }}
              >
                {authorizeEarlyStart.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5" />}
                Authorize
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {container.eta && !container.berthed && container.status !== "closed" && (() => {
        const etaDate = new Date(container.eta);
        const today = new Date(); today.setHours(0, 0, 0, 0);
        const etaDay = new Date(etaDate); etaDay.setHours(0, 0, 0, 0);
        const isEtaArrived = etaDay <= today;
        if (!isEtaArrived) return null;
        const overdueDays = Math.floor((today.getTime() - etaDay.getTime()) / (1000 * 60 * 60 * 24));
        const isBusy = confirmBerthingMutation.isPending || reviseBerthingEtaMutation.isPending;
        return (
          <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4 flex flex-col gap-4">
            <Anchor className="w-5 h-5 text-blue-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold text-blue-400 text-sm">
                {overdueDays > 0
                  ? `ETA passed ${overdueDays} day${overdueDays === 1 ? "" : "s"} ago — Confirm Berthing`
                  : "Vessel ETA Is Today — Confirm Berthing"}
              </h4>
              <p className="text-xs text-blue-300/70 mt-0.5">
                Has the vessel berthed at the port? Confirm to update records
                {container.clientId ? " and optionally notify the client via WhatsApp, or update the revised ETA if it has not berthed." : ", or update the revised ETA if it has not berthed."}
              </p>
            </div>
            {berthingOfficerIds.length === 0 ? (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-muted-foreground">
                {isAdmin
                  ? "Berthing officer is not configured. Super admin must assign one in Settings."
                  : "Berthing officer is not configured yet."}
              </div>
            ) : !isAssignedBerthingOfficer ? (
              <div className="rounded-md border border-blue-500/20 bg-background/50 p-3 text-xs text-muted-foreground">
                Awaiting berthing confirmation by {berthingOfficerLabel}.
              </div>
            ) : berthingConfirmStep === "idle" ? (
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white shrink-0 gap-1.5"
                onClick={() => setBerthingConfirmStep("confirm")}
              >
                <Anchor className="w-3.5 h-3.5" />
                Confirm Berthing
              </Button>
            ) : berthingConfirmStep === "confirm" ? (
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <span className="text-xs text-blue-300">
                  Has this vessel berthed at the port?
                </span>
                {container.clientId && (
                  <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white gap-1.5"
                    disabled={isBusy}
                    onClick={async () => {
                      try {
                        const res = await confirmBerthingMutation.mutateAsync({ id: containerId, sendWhatsApp: true });
                        const wa = res.whatsappResult;
                        toast({
                          title: "Berthing Confirmed",
                          description: wa?.success
                            ? "WhatsApp notification sent to client."
                            : `Berthing recorded. WhatsApp failed: ${wa?.error ?? "unknown error"}`,
                        });
                        setBerthingConfirmStep("idle");
                      } catch (err) {
                        toast({ variant: "destructive", title: "Failed", description: err instanceof Error ? err.message : "Could not confirm berthing" });
                      }
                    }}
                  >
                    {confirmBerthingMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    Yes + Notify Client
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  className="border-blue-500/40 text-blue-400 hover:bg-blue-500/10 gap-1.5"
                  disabled={isBusy}
                  onClick={async () => {
                    try {
                      await confirmBerthingMutation.mutateAsync({ id: containerId, sendWhatsApp: false });
                      toast({ title: "Berthing Confirmed", description: "Berthing recorded without client notification." });
                      setBerthingConfirmStep("idle");
                    } catch (err) {
                      toast({ variant: "destructive", title: "Failed", description: err instanceof Error ? err.message : "Could not confirm berthing" });
                    }
                  }}
                >
                  {confirmBerthingMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  {container.clientId ? "Yes, No Notification" : "Yes, Confirm"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-amber-500/40 text-amber-500 hover:bg-amber-500/10 gap-1.5"
                  disabled={isBusy}
                  onClick={() => {
                    setRevisedBerthingEta("");
                    setRevisedBerthingNote("");
                    setBerthingConfirmStep("revise");
                  }}
                >
                  <Clock className="w-3.5 h-3.5" />
                  Not Yet Berthed
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground"
                  onClick={() => setBerthingConfirmStep("idle")}
                  disabled={isBusy}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <div className="w-full rounded-lg border border-amber-500/25 bg-amber-500/5 p-3 space-y-3">
                <div>
                  <p className="text-sm font-medium text-foreground">Not yet berthed - update revised ETA</p>
                  <p className="text-xs text-muted-foreground">Use the date provided by the shipping line or terminal. The berthing reminder will follow this new ETA.</p>
                </div>
                <div className="grid gap-3 md:grid-cols-[220px_1fr]">
                  <div className="space-y-1.5">
                    <Label htmlFor="revised-berthing-eta">Revised ETA / berthing date</Label>
                    <Input
                      id="revised-berthing-eta"
                      type="date"
                      value={revisedBerthingEta}
                      onChange={(event) => setRevisedBerthingEta(event.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="revised-berthing-note">Note / source (optional)</Label>
                    <Textarea
                      id="revised-berthing-note"
                      value={revisedBerthingNote}
                      onChange={(event) => setRevisedBerthingNote(event.target.value)}
                      placeholder="e.g. Shipping line revised ETA"
                      className="min-h-[42px]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700 text-white gap-1.5"
                    disabled={isBusy}
                    onClick={async () => {
                      if (!revisedBerthingEta) {
                        toast({ variant: "destructive", title: "Revised ETA required", description: "Select the new ETA or berthing date before saving." });
                        return;
                      }
                      try {
                        await reviseBerthingEtaMutation.mutateAsync({
                          id: containerId,
                          eta: revisedBerthingEta,
                          note: revisedBerthingNote.trim() || undefined,
                        });
                        toast({ title: "Revised ETA saved", description: "Berthing reminder rescheduled." });
                        setBerthingConfirmStep("idle");
                        setRevisedBerthingEta("");
                        setRevisedBerthingNote("");
                      } catch (err) {
                        toast({ variant: "destructive", title: "Failed", description: err instanceof Error ? err.message : "Could not update revised ETA" });
                      }
                    }}
                  >
                    {reviseBerthingEtaMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    Save Revised ETA
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground"
                    onClick={() => setBerthingConfirmStep("confirm")}
                    disabled={isBusy}
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Hero Summary */}
      <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <Anchor className="w-48 h-48" />
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-4">
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Customer</p>
              <p className="font-semibold text-foreground text-lg">{container.customerName}</p>
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Vessel</p>
              <p className="font-medium text-foreground">{container.vessel || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Size / Type</p>
              <p className="font-medium text-foreground">{container.size || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Assigned To</p>
              <p className="font-medium text-foreground flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-primary" />
                {container.assignedStaffName || 'Unassigned'}
              </p>
            </div>
          </div>
          {(container.eta || container.consignee) && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-4 pt-4 border-t border-border/20">
              {container.eta && (
                <div>
                  <p className="text-xs font-mono text-muted-foreground uppercase mb-1">ETA</p>
                  <div className="flex items-center gap-1.5">
                    <p className={`font-medium text-sm ${container.berthed ? "text-green-400" : "text-foreground"}`}>
                      {new Date(container.eta).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" })}
                    </p>
                    {container.berthed ? (
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-green-400 bg-green-500/10 border border-green-500/30 rounded-full px-1.5 py-0.5">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Berthed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/30 rounded-full px-1.5 py-0.5">
                        <Anchor className="w-2.5 h-2.5" /> Awaiting
                      </span>
                    )}
                  </div>
                </div>
              )}
              {container.consignee && (
                <div>
                  <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Consignee</p>
                  <p className="font-medium text-foreground text-sm">{container.consignee}</p>
                </div>
              )}
              {container.berthed && container.berthingConfirmedAt && (
                <div className="col-span-2">
                  <p className="text-xs font-mono text-muted-foreground uppercase mb-1">Berthing Confirmed</p>
                  <p className="text-sm text-green-400">
                    {new Date(container.berthingConfirmedAt).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                    {container.berthingConfirmedByName && <span className="text-muted-foreground"> by {container.berthingConfirmedByName}</span>}
                  </p>
                </div>
              )}
            </div>
          )}
          {/* Delivery Date Row */}
          <div className="border-t border-border/30 pt-4 mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Truck className="w-4 h-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase mb-0.5">Date Delivered</p>
                {editingDeliveredAt ? (
                  <div className="flex items-center gap-2 mt-1">
                    <Input
                      type="date"
                      value={deliveredAtInput}
                      onChange={e => setDeliveredAtInput(e.target.value)}
                      className="h-7 text-xs w-40 border-border/60"
                    />
                    <Button size="sm" className="h-7 text-xs px-2 gap-1" onClick={handleSaveDeliveredAt} disabled={updateDeliveredAt.isPending}>
                      {updateDeliveredAt.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setEditingDeliveredAt(false)}>Cancel</Button>
                    {deliveredAtInput && (
                      <Button size="sm" variant="ghost" className="h-7 text-xs px-2 text-destructive" onClick={() => setDeliveredAtInput("")}>Clear</Button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    {container.deliveredAt ? (
                      <>
                        <span className="text-sm font-semibold text-emerald-400">
                          {new Date(container.deliveredAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                        {container.deliveredAtEstimated && (
                          <span className="text-[10px] text-amber-400 border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 rounded-full font-medium">estimated</span>
                        )}
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">Not yet recorded</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            {!editingDeliveredAt && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => {
                  setDeliveredAtInput(container.deliveredAt ? container.deliveredAt.slice(0, 10) : "");
                  setEditingDeliveredAt(true);
                }}
              >
                <Pencil className="w-3 h-3" /> {container.deliveredAt ? "Edit Date" : "Set Delivery Date"}
              </Button>
            )}
          </div>

          <div className="border-t border-border/30 pt-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Users className="w-4 h-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs font-mono text-muted-foreground uppercase mb-0.5">Linked Client</p>
                {container.clientId ? (
                  <Link href={`/clients/${container.clientId}`}>
                    <span className="font-semibold text-primary hover:underline cursor-pointer">{container.clientName || "Unknown Client"}</span>
                  </Link>
                ) : (
                  <p className="text-sm text-muted-foreground">No client linked</p>
                )}
              </div>
            </div>
            {isAdmin && (
              <div className="flex items-center gap-2">
                {container.clientId ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs border-destructive/30 text-destructive hover:bg-destructive/10"
                    onClick={handleUnlinkClient}
                    disabled={linkingClient}
                  >
                    {linkingClient ? <Loader2 className="w-3 h-3 animate-spin" /> : <Unlink className="w-3 h-3" />} Unlink Client
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs"
                    onClick={() => setLinkClientDialog(true)}
                  >
                    <LinkIcon className="w-3 h-3" /> Link to Client
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Stage Control */}
          {(() => {
            const startOfToday = new Date(); startOfToday.setUTCHours(0, 0, 0, 0);
            const dueDate = container.nextActionDueDate ? new Date(container.nextActionDueDate) : null;
            const isOverdue = dueDate !== null && dueDate.getTime() < startOfToday.getTime() && container.status !== "closed";
            return (
              <div className="border-t border-border/30 pt-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-muted-foreground uppercase mb-2">Stage Control</p>
                    {editingStageControl ? (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label className="text-[10px] text-muted-foreground mb-1 block">Stage Owner</Label>
                            <StageOwnerSelect value={scOwner} onChange={setScOwner} />
                          </div>
                          <div>
                            <Label className="text-[10px] text-muted-foreground mb-1 block">Next Action Due Date</Label>
                            <Input
                              type="date"
                              value={scDueDate}
                              onChange={e => setScDueDate(e.target.value)}
                              className="h-7 text-xs border-border/60"
                            />
                          </div>
                        </div>
                        <div>
                          <Label className="text-[10px] text-muted-foreground mb-1 block">Next Action</Label>
                          <Input
                            value={scNextAction}
                            onChange={e => setScNextAction(e.target.value)}
                            placeholder="e.g. Submit SON certificate to terminal"
                            className="h-7 text-xs border-border/60"
                          />
                        </div>
                        <div>
                          {(() => {
                            const d = scDueDate ? new Date(scDueDate) : null;
                            const needsReason = d !== null && d < new Date() && container.status !== "closed";
                            return (
                              <>
                                <Label className={`text-[10px] mb-1 block ${needsReason ? "text-destructive font-semibold" : "text-muted-foreground"}`}>
                                  Delay Reason{needsReason ? " *required (overdue)" : ""}
                                </Label>
                                <Input
                                  value={scDelayReason}
                                  onChange={e => setScDelayReason(e.target.value)}
                                  placeholder="e.g. Awaiting customs valuation"
                                  className={`h-7 text-xs ${needsReason && !scDelayReason.trim() ? "border-destructive" : "border-border/60"}`}
                                />
                              </>
                            );
                          })()}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Button size="sm" className="h-7 text-xs px-2 gap-1" onClick={handleSaveStageControl} disabled={updateStageControl.isPending}>
                            {updateStageControl.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />} Save
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 text-xs px-2" onClick={() => setEditingStageControl(false)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                        <div>
                          <span className="text-[10px] text-muted-foreground/70 block">Owner</span>
                          <span className={container.stageOwner ? "text-foreground font-medium" : "text-muted-foreground/50 italic text-xs"}>
                            {container.stageOwner || "Not assigned"}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-muted-foreground/70 block">Due Date</span>
                          <span className={`font-medium ${isOverdue ? "text-destructive" : dueDate ? "text-amber-400" : "text-muted-foreground/50 italic text-xs"}`}>
                            {dueDate
                              ? dueDate.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })
                              : "Not set"}
                            {isOverdue && <span className="ml-1.5 text-[10px] font-bold uppercase tracking-wider">OVERDUE</span>}
                          </span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-[10px] text-muted-foreground/70 block">Next Action</span>
                          <span className={container.nextAction ? "text-foreground" : "text-muted-foreground/50 italic text-xs"}>
                            {container.nextAction || "None recorded"}
                          </span>
                        </div>
                        {container.delayReason && (
                          <div className="col-span-2">
                            <span className="text-[10px] text-muted-foreground/70 block">Delay Reason</span>
                            <span className="text-amber-400 text-xs">{container.delayReason}</span>
                          </div>
                        )}
                      </div>
                    )}
                    <StageNotesPanel containerId={container.id} stage={container.status} />
                  </div>
                </div>
                {!editingStageControl && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 text-xs shrink-0"
                    onClick={handleOpenStageControl}
                  >
                    <Pencil className="w-3 h-3" /> Edit Control
                  </Button>
                )}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Feature Batch 2: time per desk */}
      <DeskTimeStrip container={container} />

      {/* Feature Batch 3: free-days countdown */}
      <FreeDaysBox container={container} />

      {/* Live Tracking Panel (Maersk) */}
      {trackingOpen && (
        <Card className="border border-blue-500/30 bg-blue-950/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-blue-500/20 flex items-center justify-center">
                  <ExternalLink className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-blue-200">Maersk Live Tracking</h3>
                  <p className="text-xs text-blue-400/70">{container.containerNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`https://www.maersk.com/tracking/${container.containerNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button variant="ghost" size="sm" className="gap-1.5 text-blue-400 hover:text-blue-300 text-xs">
                    <ExternalLink className="w-3 h-3" /> Open on Maersk.com
                  </Button>
                </a>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
                  onClick={() => { setTrackingOpen(false); setTrackingData(null); setTrackingError(null); }}
                >
                  ✕
                </Button>
              </div>
            </div>

            {trackingLoading && (
              <div className="flex items-center justify-center gap-2 py-8 text-blue-400/70">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="text-sm">Fetching live tracking data from Maersk…</span>
              </div>
            )}

            {trackingError && !trackingLoading && (
              <div className="rounded-lg border border-red-500/30 bg-red-900/20 px-4 py-3 text-sm text-red-300">
                {trackingError}
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-3 h-auto py-0 text-xs text-red-400 hover:text-red-300"
                  onClick={() => { setTrackingData(null); setTrackingError(null); handleTrackLive(); }}
                >
                  Retry
                </Button>
              </div>
            )}

            {trackingData && !trackingLoading && (
              <div className="space-y-4">
                {/* Key info row */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 px-3 py-2.5">
                    <p className="text-[10px] font-medium text-blue-400/60 uppercase tracking-wider mb-0.5">ETA</p>
                    <p className="text-sm font-semibold text-blue-200">
                      {trackingData.eta ? formatTrackingDate(trackingData.eta) : "—"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 px-3 py-2.5">
                    <p className="text-[10px] font-medium text-blue-400/60 uppercase tracking-wider mb-0.5">Vessel</p>
                    <p className="text-sm font-semibold text-blue-200 truncate">{trackingData.vessel ?? "—"}</p>
                  </div>
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 px-3 py-2.5">
                    <p className="text-[10px] font-medium text-blue-400/60 uppercase tracking-wider mb-0.5">Port of Loading</p>
                    <p className="text-sm font-semibold text-blue-200 truncate">{trackingData.portOfLoading ?? "—"}</p>
                  </div>
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 px-3 py-2.5">
                    <p className="text-[10px] font-medium text-blue-400/60 uppercase tracking-wider mb-0.5">Port of Discharge</p>
                    <p className="text-sm font-semibold text-blue-200 truncate">{trackingData.portOfDischarge ?? "—"}</p>
                  </div>
                </div>

                {/* Events */}
                {trackingData.events.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-blue-400/60 uppercase tracking-wider mb-2">Recent Events</p>
                    <div className="space-y-1.5">
                      {trackingData.events.map((ev, i) => (
                        <div key={i} className={`flex items-start gap-3 px-3 py-2 rounded-md text-sm ${i === 0 ? "bg-blue-500/10 border border-blue-500/20" : "bg-muted/30"}`}>
                          <span className={`mt-0.5 w-1.5 h-1.5 rounded-full shrink-0 ${i === 0 ? "bg-blue-400" : "bg-muted-foreground/40"}`} />
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium truncate ${i === 0 ? "text-blue-200" : "text-muted-foreground"}`}>
                              {ev.description || ev.type || "Event"}
                            </p>
                            {ev.location && (
                              <p className="text-xs text-muted-foreground/70 mt-0.5">
                                {ev.location}{ev.country ? `, ${ev.country}` : ""}
                              </p>
                            )}
                          </div>
                          <span className="text-xs text-muted-foreground/50 shrink-0">
                            {formatTrackingDateTime(ev.dateTime)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {trackingData.events.length === 0 && (
                  <p className="text-sm text-muted-foreground/60 text-center py-2">No events available yet.</p>
                )}

                {trackingData.eta && (
                  <div className="flex justify-end pt-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-xs border-blue-500/40 text-blue-400 hover:bg-blue-500/10"
                      onClick={handleSaveEta}
                      disabled={addTimelineEvent.isPending || updateMutation.isPending}
                    >
                      {(addTimelineEvent.isPending || updateMutation.isPending)
                        ? <Loader2 className="w-3 h-3 animate-spin" />
                        : <CheckCircle2 className="w-3 h-3" />
                      }
                      Save ETA to Timeline
                    </Button>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabs */}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <TabsList className="bg-card/40 border border-border/50 flex-wrap h-auto">
            <TabsTrigger value="charges" className="gap-2">
              <Calculator className="w-4 h-4" /> Charges
            </TabsTrigger>
            <TabsTrigger value="timeline" className="gap-2">
              <Clock className="w-4 h-4" /> Timeline
            </TabsTrigger>
            <TabsTrigger value="tasks" className="gap-2">
              <CheckSquare className="w-4 h-4" /> Tasks
            </TabsTrigger>
            <TabsTrigger value="documents" className="gap-2">
              <FileText className="w-4 h-4" /> Documents
            </TabsTrigger>
            {isAdmin && (
              <TabsTrigger value="payments" className="gap-2">
                <CreditCard className="w-4 h-4" /> Payment History
              </TabsTrigger>
            )}
            <TabsTrigger value="audit" className="gap-2">
              <History className="w-4 h-4" /> Audit Trail
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="gap-2 text-muted-foreground" onClick={() => setEditSectionsOpen(true)}>
              <Layers className="w-3.5 h-3.5" /> Edit Sections
            </Button>
            <a href={`/containers/${containerId}/print`} target="_blank" rel="noopener noreferrer">
              <Button size="sm" variant="outline" className="gap-2 text-muted-foreground">
                <Printer className="w-3.5 h-3.5" /> Print Summary
              </Button>
            </a>
          </div>
        </div>

        <TabsContent value="charges" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 space-y-2">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-primary" /> Breakdown of Charges
              </h3>
              {!isAdmin && (userSectionPermission || userSectionPermissions) && (
                <div className="mb-4 px-4 py-3 rounded-lg bg-primary/5 border border-primary/20 text-sm flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-muted-foreground">
                    Submit sections for admin review when your entries are complete.
                    {activeSection && <> Current workflow stage: <span className="font-semibold text-foreground capitalize">{activeSection}</span>.</>}
                  </span>
                </div>
              )}
              <Accordion type="single" collapsible className="w-full" value={openSection} onValueChange={setOpenSection}>
                {CHARGE_SECTIONS.map(s => (
                  <div key={s.key} id={`section-anchor-${s.key}`}>
                    <ChargeSectionForm
                      containerId={containerId}
                      sectionKey={s.key}
                      title={s.title}
                      schema={s.schema}
                      initialData={s.data}
                      isRecordLocked={container.isLocked}
                      isSectionLocked={lockedSections.includes(s.key)}
                      isEditable={isSectionEditable(s.key)}
                      isAdmin={isAdmin}
                      approval={getSectionApproval(s.key)}
                      onSubmitSection={handleSubmitSection}
                      onApproveSection={handleApproveSection}
                      onRejectSection={(section) => setRejectTargetSection(section)}
                      onToggleSectionLock={handleToggleSectionLock}
                      extraFields={builtinExtrasMap[s.key] ?? []}
                      customValuesMap={customValuesMap}
                      sectionSettings={sn}
                      sectionPayment={sectionPaymentsMap[s.key]}
                    />
                  </div>
                ))}
                {customSections.map(section => (
                  <CustomSectionForm
                    key={section.id}
                    section={section}
                    containerId={containerId}
                    savedValues={customValuesMap}
                    onSaved={() => queryClient.invalidateQueries({ queryKey: getGetCustomFieldValuesQueryKey(containerId) })}
                  />
                ))}
              </Accordion>

              {/* Submit for Admin Review panel */}
              {!container.isLocked && container.status !== "closed" && (
                <div className={`mt-6 rounded-xl border p-5 ${
                  containerReviewStatus === "approved"
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : containerReviewStatus === "submitted"
                    ? "bg-amber-500/10 border-amber-500/30"
                    : containerReviewStatus === "rejected"
                    ? "bg-destructive/10 border-destructive/30"
                    : "bg-primary/5 border-primary/20"
                }`}>
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex items-start gap-3">
                      <ClipboardCheck className={`w-5 h-5 mt-0.5 shrink-0 ${
                        containerReviewStatus === "approved" ? "text-emerald-400"
                        : containerReviewStatus === "submitted" ? "text-amber-400"
                        : containerReviewStatus === "rejected" ? "text-destructive"
                        : "text-primary"
                      }`} />
                      <div>
                        <p className="font-semibold text-sm text-foreground">
                          {containerReviewStatus === "approved"
                            ? "Container Approved"
                            : containerReviewStatus === "submitted"
                            ? "Pending Admin Review"
                            : containerReviewStatus === "rejected"
                            ? "Review Rejected — Corrections Required"
                            : "Submit for Admin Review"}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {containerReviewStatus === "approved"
                            ? "All entries have been reviewed and approved by the admin."
                            : containerReviewStatus === "submitted"
                            ? "Your submission is awaiting admin review. Check My Tasks for updates."
                            : containerReviewStatus === "rejected"
                            ? containerReviewApproval?.rejectionReason
                              ? `Reason: "${containerReviewApproval.rejectionReason}". Please make corrections and resubmit.`
                              : "Please make corrections and resubmit."
                            : "Once all entries are complete, submit this container for admin review and approval."}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {/* Admin: approve/reject */}
                      {isAdmin && containerReviewStatus === "submitted" && (
                        <>
                          <Button
                            size="sm"
                            className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
                            onClick={handleApproveContainerReview}
                            disabled={approveSectionMutation.isPending}
                          >
                            {approveSectionMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-8 text-xs gap-1.5"
                            onClick={() => setRejectTargetSection("container_review")}
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </Button>
                        </>
                      )}
                      {/* Submit / Resubmit button */}
                      {(containerReviewStatus === "draft" || containerReviewStatus === "rejected") && (
                        <Button
                          size="sm"
                          className="h-8 text-xs gap-1.5"
                          onClick={handleSubmitContainerReview}
                          disabled={submitSectionMutation.isPending}
                        >
                          {submitSectionMutation.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                          {containerReviewStatus === "rejected" ? "Resubmit for Review" : "Submit for Admin Review"}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="lg:sticky top-24">
              <Card className="border-primary/20 bg-card/60 backdrop-blur shadow-xl overflow-hidden relative">
                <div className="absolute h-1 w-full bg-gradient-to-r from-primary via-indigo-500 to-purple-500 top-0 left-0" />
                <CardHeader className="pb-4 border-b border-border/40">
                  <CardTitle className="text-lg font-bold flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-primary" /> Accounting Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-1">Total Expenses</p>
                    <p className="text-2xl font-mono font-bold text-foreground">{formatCurrency(combinedExpenses)}</p>
                    {isAdmin && (
                      <div className="mt-2.5 space-y-1.5 border-t border-border/30 pt-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[11px] text-muted-foreground">Disbursed (Paid Out)</span>
                          <span className={`font-mono text-xs font-semibold ${totalDisbursed > 0 ? "text-red-400" : "text-muted-foreground/50"}`}>
                            {totalDisbursed > 0 ? formatCurrency(totalDisbursed) : "—"}
                          </span>
                        </div>
                        {stillToDisburse > 0 ? (
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] text-muted-foreground">Still to Disburse</span>
                            <span className="font-mono text-xs font-semibold text-amber-400">{formatCurrency(stillToDisburse)}</span>
                          </div>
                        ) : totalDisbursed > 0 ? (
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span className="text-[11px] text-emerald-400 font-semibold">All expenses disbursed</span>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                  {/* Fix 14 (owner D2): price and profit only for users with container price access. */}
                  {!canSeeContainerPrices ? (
                    <div className="rounded-lg border border-border/50 bg-secondary/20 px-3 py-2 text-sm text-muted-foreground" data-testid="container-price-hidden">
                      Clearing charges and profit: <span className="font-medium text-foreground">Hidden</span>
                    </div>
                  ) : <>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-muted-foreground">
                        {clientAgreedRate !== null ? "Revenue (Client Agreed Rate)" : "Agreed Clearing Charges"}
                      </p>
                      {isAdmin && !container.isLocked && !editingClearing && (
                        <button
                          onClick={() => { setClearingInput(String(charges.clearingCharges ?? 0)); setEditingClearing(true); }}
                          className="text-xs text-primary/60 hover:text-primary flex items-center gap-1 transition-colors"
                        >
                          <Pencil className="w-3 h-3" /> Edit
                        </button>
                      )}
                    </div>
                    {editingClearing ? (
                      <div className="space-y-2">
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-mono">₦</span>
                          <Input
                            type="number"
                            value={clearingInput}
                            onChange={e => setClearingInput(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") handleSaveClearingCharges(); if (e.key === "Escape") setEditingClearing(false); }}
                            className="pl-7 font-mono text-sm"
                            autoFocus
                            onFocus={e => e.target.select()}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="h-7 text-xs flex-1" onClick={handleSaveClearingCharges} disabled={updateMutation.isPending}>
                            {updateMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Save"}
                          </Button>
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => setEditingClearing(false)}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-2xl font-mono font-bold text-primary">{formatCurrency(effectiveRevenue)}</p>
                        {hasRateDifference && (
                          <p className="text-[11px] text-muted-foreground mt-1">
                            Container rate: {formatCurrency(charges.clearingCharges ?? 0)} · Client agreed rate applied
                          </p>
                        )}
                      </>
                    )}
                  </div>
                  <div className="pt-6 border-t border-border/40">
                    {(() => {
                      const combinedProfit = effectiveRevenue - combinedExpenses;
                      return (
                        <>
                          <p className="text-sm font-medium text-muted-foreground flex justify-between mb-2">
                            <span>Gross Profit/Loss</span>
                            {combinedProfit >= 0 ? (
                              <Badge className="bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border-0">PROFIT</Badge>
                            ) : (
                              <Badge className="bg-destructive/10 text-destructive hover:bg-destructive/20 border-0">LOSS</Badge>
                            )}
                          </p>
                          <p className={`text-4xl font-mono font-black tracking-tighter ${combinedProfit >= 0 ? 'text-emerald-500' : 'text-destructive'}`}>
                            {formatCurrency(combinedProfit)}
                          </p>
                        </>
                      );
                    })()}
                  </div>
                  </>}
                  {containerInvoices.length > 0 && (() => {
                    const totalInvoiced = containerInvoices.reduce((s, inv) => s + (inv.total ?? 0), 0);
                    const totalCollected = containerInvoices.reduce((s, inv) => s + (inv.totalPaid ?? 0), 0);
                    const totalOutstanding = containerInvoices.reduce((s, inv) => s + (inv.outstanding ?? 0), 0);
                    const cashPnL = totalCollected - totalDisbursed;
                    return (
                      <div className="pt-4 border-t border-border/40 space-y-2">
                        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Client Collections</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Invoiced</span>
                          <span className="font-mono text-sm font-semibold text-foreground">{formatCurrency(totalInvoiced)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Collected</span>
                          <span className="font-mono text-sm font-semibold text-emerald-400">{formatCurrency(totalCollected)}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted-foreground">Client Owes</span>
                          <span className={`font-mono text-sm font-bold ${totalOutstanding > 0 ? "text-amber-400" : "text-muted-foreground"}`}>
                            {formatCurrency(totalOutstanding)}
                          </span>
                        </div>
                        {totalDisbursed > 0 && totalCollected > 0 && (
                          <div className="flex justify-between items-center border-t border-border/30 pt-2 mt-1">
                            <span className="text-xs text-muted-foreground">Cash P&L (Collected − Disbursed)</span>
                            <span className={`font-mono text-xs font-bold ${cashPnL >= 0 ? "text-emerald-400" : "text-destructive"}`}>
                              {formatCurrency(cashPnL)}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                  {containerInvoices.length === 0 && isAdmin && (
                    <div className="pt-4 border-t border-border/40 flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground/80">Client Invoicing</p>
                        <p className="text-[10px] text-muted-foreground/50">No invoice raised yet</p>
                      </div>
                      <Button variant="outline" size="sm" className="h-7 text-xs gap-1 shrink-0" onClick={() => setInvoiceDialog(true)}>
                        <PlusCircle className="w-3 h-3" /> Raise Invoice
                      </Button>
                    </div>
                  )}
                  {charges.customs?.dutyNotPaid !== undefined && charges.customs.dutyNotPaid > 0 && (
                    <div className="p-3 bg-amber-500/10 rounded border border-amber-500/20 flex justify-between items-center">
                      <span className="text-xs font-semibold text-amber-500">Unpaid Duty:</span>
                      <span className="font-mono text-sm font-bold text-amber-500">{formatCurrency(charges.customs.dutyNotPaid)}</span>
                    </div>
                  )}
                  {/* Section Approval Status */}
                  {sectionApprovals.length > 0 && (
                    <div className="pt-4 border-t border-border/40 space-y-2">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">Section Status</p>
                      {sectionApprovals.map((a: SectionApproval) => (
                        <div key={a.section} className="flex items-center justify-between">
                          <span className="text-xs capitalize text-foreground/70">{a.section}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold uppercase border ${getApprovalStatusColor(a.status)}`}>
                            {getApprovalStatusLabel(a.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="timeline" className="mt-6">
          <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="border-b border-border/40">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" /> Operations Timeline
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <TimelineTab containerId={containerId} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="mt-6">
          <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="border-b border-border/40">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-primary" /> Task Manager
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <TasksTab containerId={containerId} branchId={container.branchId ?? undefined} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="mt-6">
          <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="border-b border-border/40">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" /> Document Attachments
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <DocumentsTab containerId={containerId} />
            </CardContent>
          </Card>
        </TabsContent>

        {isAdmin && (
          <TabsContent value="payments" className="mt-6">
            <PaymentHistoryTab containerId={containerId} />
          </TabsContent>
        )}

        <TabsContent value="audit" className="mt-6">
          <Card className="border-border/50 bg-card/40 backdrop-blur shadow-lg">
            <CardHeader className="border-b border-border/40">
              <CardTitle className="text-lg font-bold flex items-center gap-2">
                <History className="w-5 h-5 text-primary" /> Audit Trail
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <AuditTrail containerId={containerId} />
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* Edit Sections Modal */}
      <Dialog open={editSectionsOpen} onOpenChange={setEditSectionsOpen}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] flex flex-col border-border/50 bg-card/95 backdrop-blur p-0">
          <DialogHeader className="px-6 py-4 border-b border-border/40 flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <Layers className="w-5 h-5 text-primary" /> Edit Cost Sections
              </DialogTitle>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-full" onClick={() => setEditSectionsOpen(false)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </DialogHeader>
          <div className="overflow-y-auto flex-1 p-6">
            <EditSectionsTab containerId={containerId} isAdmin={isAdmin} />
          </div>
        </DialogContent>
      </Dialog>

      {/* Global reject dialog */}
      <RejectSectionDialog
        open={!!rejectTargetSection}
        onClose={() => setRejectTargetSection(null)}
        onConfirm={(reason) => {
          if (!rejectTargetSection) return;
          if (rejectTargetSection === "container_review") {
            handleRejectContainerReview(reason);
          } else {
            handleRejectSection(rejectTargetSection, reason);
          }
        }}
        isPending={rejectSectionMutation.isPending}
      />

      {/* Link Client dialog */}
      <Dialog open={linkClientDialog} onOpenChange={v => { if (!v) { setLinkClientDialog(false); setSelectedClientId(""); } }}>
        <DialogContent className="border-border/50 bg-card/95 backdrop-blur max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><LinkIcon className="w-4 h-4 text-primary" /> Link Shipment to Client</DialogTitle>
            <p className="text-sm text-muted-foreground">This changes the client for every container on this B/L in this branch. Existing invoices and payments are not changed.</p>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Select Client</Label>
              <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                <SelectTrigger className="h-9"><SelectValue placeholder="Choose a client…" /></SelectTrigger>
                <SelectContent>
                  {(clientsList ?? []).map((c: any) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => { setLinkClientDialog(false); setSelectedClientId(""); }}>Cancel</Button>
              <Button disabled={!selectedClientId || linkingClient} onClick={handleLinkClient} className="gap-2">
                {linkingClient ? <Loader2 className="w-4 h-4 animate-spin" /> : <LinkIcon className="w-4 h-4" />} Link Client
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Invoice dialog */}
      <CreateInvoiceDialog
        open={invoiceDialog}
        onClose={() => setInvoiceDialog(false)}
        preselectedClientId={container?.clientId ?? null}
        preselectedContainerId={containerId}
      />
    </div>
  );
}
