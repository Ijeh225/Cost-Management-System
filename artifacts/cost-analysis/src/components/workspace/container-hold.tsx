import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import { Hand, Loader2, Unlock, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

/**
 * Hold button (RT-22, owner approved 2026-12-28). Customs can stop a container at
 * Examination. "Put on Hold" records why; while held, the job cannot go on to
 * Final Release. "Lift Hold" records what fixed it. Every hold is kept as history.
 */

export type ContainerHold = {
  id: number; containerId: number; containerNumber: string | null; reason: string; reasonLabel: string; note: string;
  expectedRelease: string | null; placedAt: string; placedByName: string | null;
  liftedAt: string | null; liftedByName: string | null; liftNote: string | null; days: number;
};
type HoldInfo = { open: ContainerHold | null; history: ContainerHold[]; canHold: boolean; reasons: Record<string, string> };

export const OPEN_HOLDS_KEY = ["container-holds", "open"];
const holdKey = (id: number) => ["container-holds", id];

/** Open holds this person can see, by container id (for the ON HOLD labels). */
export function useOpenHolds() {
  const query = useQuery<ContainerHold[]>({
    queryKey: OPEN_HOLDS_KEY,
    queryFn: () => customFetch<ContainerHold[]>("/api/container-holds/open"),
    refetchInterval: 60_000,
  });
  const byContainer = new Map<number, ContainerHold>();
  for (const hold of query.data ?? []) byContainer.set(hold.containerId, hold);
  return byContainer;
}

const dayText = (days: number) => `${days} day${days === 1 ? "" : "s"}`;
const date = (iso: string | null) => iso ? new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

export function HoldChip({ hold }: { hold?: ContainerHold | null }) {
  if (!hold) return null;
  return (
    <span
      data-testid="on-hold-chip"
      title={`${hold.reasonLabel}: ${hold.note}`}
      className="inline-flex items-center gap-1 text-[10px] font-bold border rounded-full px-2 py-0.5 text-red-700 dark:text-red-400 bg-red-500/10 border-red-500/40"
    >
      <Hand className="w-2.5 h-2.5" /> ON HOLD · {dayText(hold.days)}
    </span>
  );
}

function useHoldActions(containerId: number) {
  const client = useQueryClient();
  const { toast } = useToast();
  const refresh = () => {
    client.invalidateQueries({ queryKey: ["container-holds"] });
    client.invalidateQueries({ predicate: q => String(q.queryKey[0] ?? "").includes("/containers") });
  };
  const post = (path: string, body: object) => customFetch<ContainerHold>(`/api/containers/${containerId}${path}`, {
    method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" },
  });
  const fail = (e: unknown) => toast({ variant: "destructive", title: "Not saved", description: (e as Error).message });
  const place = useMutation({
    mutationFn: (body: { reason: string; note: string; expectedRelease: string | null }) => post("/hold", body),
    onSuccess: () => { toast({ title: "Put on hold" }); refresh(); }, onError: fail,
  });
  const lift = useMutation({
    mutationFn: (note: string) => post("/hold/lift", { note }),
    onSuccess: () => { toast({ title: "Hold lifted" }); refresh(); }, onError: fail,
  });
  return { place, lift };
}

export function useContainerHolds(containerId: number) {
  return useQuery<HoldInfo>({ queryKey: holdKey(containerId), queryFn: () => customFetch<HoldInfo>(`/api/containers/${containerId}/holds`) });
}

/** The "Put on Hold" / "Lift Hold" buttons and their small forms. */
export function HoldButtons({ containerId, containerNumber, stage, compact = false }: { containerId: number; containerNumber: string; stage: string; compact?: boolean }) {
  const info = useContainerHolds(containerId);
  const { place, lift } = useHoldActions(containerId);
  const [placing, setPlacing] = useState(false);
  const [lifting, setLifting] = useState(false);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [expected, setExpected] = useState("");
  const [liftNote, setLiftNote] = useState("");
  if (!info.data?.canHold) return null;
  const open = info.data.open;
  if (!open && stage !== "examination") return null;
  const size = compact ? "h-8 text-xs" : "";

  return (
    <>
      {open ? (
        <Button size="sm" variant="outline" className={`gap-1 ${size}`} onClick={() => { setLiftNote(""); setLifting(true); }} data-testid="lift-hold">
          <Unlock className="w-3 h-3" /> Lift Hold
        </Button>
      ) : (
        <Button size="sm" variant="destructive" className={`gap-1 ${size}`} onClick={() => { setReason(""); setNote(""); setExpected(""); setPlacing(true); }} data-testid="put-on-hold">
          <Hand className="w-3 h-3" /> Put on Hold
        </Button>
      )}

      <Dialog open={placing} onOpenChange={setPlacing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Put {containerNumber} on hold</DialogTitle>
            <DialogDescription>Use this when Customs stops the container. It cannot go to Final Release until the hold is lifted.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>Why is it held?</Label>
              <Select value={reason} onValueChange={setReason}>
                <SelectTrigger data-testid="hold-reason"><SelectValue placeholder="Choose a reason" /></SelectTrigger>
                <SelectContent>
                  {Object.entries(info.data.reasons).map(([code, label]) => <SelectItem key={code} value={code}>{label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Short note</Label>
              <Textarea value={note} onChange={e => setNote(e.target.value)} placeholder="For example: DN raised ₦450,000, client told" data-testid="hold-note" />
            </div>
            <div className="space-y-1">
              <Label>Expected release date (if known)</Label>
              <Input type="date" value={expected} onChange={e => setExpected(e.target.value)} data-testid="hold-expected" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPlacing(false)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={!reason || !note.trim() || place.isPending}
              onClick={() => place.mutate({ reason, note: note.trim(), expectedRelease: expected || null }, { onSuccess: () => setPlacing(false) })}
              data-testid="hold-save"
            >
              {place.isPending && <Loader2 className="w-3 h-3 animate-spin" />} Put on Hold
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={lifting} onOpenChange={setLifting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Lift the hold on {containerNumber}</DialogTitle>
            <DialogDescription>{open ? `Held ${dayText(open.days)}: ${open.reasonLabel}.` : ""} Say what fixed it.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1">
            <Label>What fixed it?</Label>
            <Textarea value={liftNote} onChange={e => setLiftNote(e.target.value)} placeholder="For example: DN paid, Customs released" data-testid="lift-note" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLifting(false)}>Cancel</Button>
            <Button disabled={!liftNote.trim() || lift.isPending} onClick={() => lift.mutate(liftNote.trim(), { onSuccess: () => setLifting(false) })} data-testid="lift-save">
              {lift.isPending && <Loader2 className="w-3 h-3 animate-spin" />} Lift Hold
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** The hold box for the container page: the open hold, the buttons and the history. */
export function HoldPanel({ containerId, containerNumber, stage }: { containerId: number; containerNumber: string; stage: string }) {
  const info = useContainerHolds(containerId);
  const data = info.data;
  if (!data || (data.history.length === 0 && !(data.canHold && stage === "examination"))) return null;
  const open = data.open;
  const past = data.history.filter(h => h.liftedAt);
  return (
    <div
      data-testid="hold-panel"
      className={`rounded-xl border p-4 space-y-3 ${open ? "border-red-500/40 bg-red-500/5" : "border-border"}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Hand className={`w-4 h-4 ${open ? "text-red-600 dark:text-red-400" : "text-muted-foreground"}`} />
        <h3 className="text-sm font-semibold">{open ? "On hold" : "Hold"}</h3>
        <HoldChip hold={open} />
        <span className="ml-auto flex gap-2"><HoldButtons containerId={containerId} containerNumber={containerNumber} stage={stage} compact /></span>
      </div>
      {open ? (
        <div className="text-sm space-y-0.5">
          <p className="font-medium">{open.reasonLabel}</p>
          <p className="text-muted-foreground">{open.note}</p>
          <p className="text-xs text-muted-foreground">
            Put on by {open.placedByName ?? "someone"} on {date(open.placedAt)}
            {open.expectedRelease ? ` · Expected release ${date(open.expectedRelease)}` : ""}. Final Release waits until the hold is lifted.
          </p>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Not on hold. If Customs stops this container, press Put on Hold.</p>
      )}
      {past.length > 0 && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground inline-flex items-center gap-1"><History className="w-3 h-3" /> Past holds ({past.length})</summary>
          <ul className="mt-2 space-y-2" data-testid="hold-history">
            {past.map(h => (
              <li key={h.id} className="border-l-2 border-border pl-2">
                <span className="font-medium">{h.reasonLabel}</span> · {dayText(h.days)} ({date(h.placedAt)} to {date(h.liftedAt)})
                <br />Held: {h.note} ({h.placedByName ?? "someone"})
                <br />Lifted: {h.liftNote} ({h.liftedByName ?? "someone"})
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
