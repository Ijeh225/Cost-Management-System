import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";

/**
 * Feature Batch 1 (owner approved 2026-12-30): approve several items at once.
 * The box lists what was ticked (and the total money, if any) before anything happens.
 * On "Approve all" it runs the page's normal approve action for each item, one after
 * another, so every existing check still applies. Then it shows which passed and which
 * were refused, with the reason.
 */
export type BulkItem = { key: string; label: string; sub?: string; amount?: number };
type Result = { key: string; ok: boolean; message?: string };

export function BulkApproveDialog({
  open, title, items, onApproveOne, onClose, onFinished,
}: {
  open: boolean;
  title: string;
  items: BulkItem[];
  onApproveOne: (key: string) => Promise<unknown>;
  onClose: () => void;
  onFinished?: (approvedKeys: string[]) => void;
}) {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);
  // Keep the list as it was when the box opened, so it stays on screen after approving.
  const [list, setList] = useState<BulkItem[]>(items);
  useEffect(() => { if (open) { setResults(null); setRunning(false); setList(items); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasMoney = list.some(i => typeof i.amount === "number");
  const total = list.reduce((t, i) => t + (i.amount ?? 0), 0);
  const resultFor = (key: string) => results?.find(r => r.key === key);

  const runAll = async () => {
    setRunning(true);
    const out: Result[] = [];
    for (const item of list) {
      try {
        await onApproveOne(item.key);
        out.push({ key: item.key, ok: true });
      } catch (err) {
        out.push({ key: item.key, ok: false, message: err instanceof Error ? err.message.replace(/^HTTP \d+[^:]*:\s*/, "") : "Refused" });
      }
      setResults([...out]);
    }
    setRunning(false);
    onFinished?.(out.filter(r => r.ok).map(r => r.key));
  };

  const done = results !== null && !running;
  const okCount = results?.filter(r => r.ok).length ?? 0;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o && !running) onClose(); }}>
      <DialogContent className="border-border/50 bg-card/95 max-w-lg" data-testid="bulk-approve-dialog">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">
          {done
            ? `${okCount} of ${list.length} approved.`
            : `Please check the list${hasMoney ? " and the total" : ""} before approving.`}
        </p>
        <div className="max-h-72 overflow-y-auto rounded-lg border border-border/50 divide-y divide-border/40">
          {list.map(item => {
            const r = resultFor(item.key);
            return (
              <div key={item.key} className="flex items-center gap-2 px-3 py-1.5 text-sm" data-testid="bulk-approve-item">
                {r ? (r.ok
                  ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" aria-label="Approved" />
                  : <XCircle className="w-4 h-4 shrink-0 text-destructive" aria-label="Refused" />)
                  : running ? <Loader2 className="w-4 h-4 shrink-0 animate-spin text-muted-foreground" /> : <span className="w-4 shrink-0" />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium" title={item.label}>{item.label}</p>
                  {(item.sub || (r && !r.ok)) && (
                    <p className={`truncate text-xs ${r && !r.ok ? "text-destructive" : "text-muted-foreground"}`} title={r && !r.ok ? r.message : item.sub}>
                      {r && !r.ok ? `Refused: ${r.message}` : item.sub}
                    </p>
                  )}
                </div>
                {typeof item.amount === "number" && <span className="shrink-0 tabular-nums text-sm">{formatCurrency(item.amount)}</span>}
              </div>
            );
          })}
        </div>
        {hasMoney && (
          <div className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2 text-sm font-semibold" data-testid="bulk-approve-total">
            <span>Total ({list.length})</span><span className="tabular-nums">{formatCurrency(total)}</span>
          </div>
        )}
        <div className="flex justify-end gap-2">
          {done ? (
            <Button onClick={onClose}>Close</Button>
          ) : (
            <>
              <Button variant="outline" onClick={onClose} disabled={running}>Cancel</Button>
              <Button onClick={runAll} disabled={running || list.length === 0} className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white" data-testid="bulk-approve-confirm">
                {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Approve all ({list.length})
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
