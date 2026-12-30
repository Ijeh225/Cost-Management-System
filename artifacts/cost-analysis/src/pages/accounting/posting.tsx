import { useMemo, useState } from "react";
import { useAccountingCatalog, useSourceReviewWorkspace, useTaxWaiting, formatAccountingMoney, type SourceReviewRef } from "@workspace/api-client-react";
import { useAuth } from "@/components/layout/auth-provider";
import { useBranchScope } from "@/components/layout/branch-provider";
import { Button } from "@/components/ui/button";
import { Workspace, type TaxPreset } from "./tax";
import type { SourcePreset } from "./source-review";
import { useBookChoice } from "./use-book-choice";

// Retest batch 7 (known fix 28, RT-46): one screen that lists everything in a book branch
// that is not in the books yet, and opens it in the existing, tested review panels:
// one accountant prepares, a second accountant checks and posts (or returns it).
const field = "w-full min-w-0 rounded-lg border bg-background px-3 py-2 text-sm";
const KIND_NAMES: Record<string, string> = {
  invoice: "Invoice", duty_payment: "Duty payment", container_payment: "Container cost payment",
  client_deposit: "Customer deposit", invoice_payment: "Invoice receipt", credit_note: "Credit note",
  client_credit_application: "Customer credit used", invoice_writeoff: "Invoice write-off", overhead: "Overhead bill",
  overhead_topup: "Overhead top-up", expense_payment: "Bill payment", schedule_payment: "Payment schedule payment",
  bank_funding: "Money added to bank", bank_transfer: "Bank transfer",
};
type Row = { key: string; family: "tax" | "source"; kind: string; id: number; label: string; amount: string | null; date: string;
  status: string; action: string; journalId?: number | null; reviewId?: number };
function Notice({ children, bad = false }: { children: React.ReactNode; bad?: boolean }) {
  return <div role={bad ? "alert" : "status"} className={`rounded-xl border p-4 text-sm ${bad ? "border-destructive/30 bg-destructive/5" : "bg-muted/30"}`}>{children}</div>;
}
const message = (e: unknown) => e instanceof Error ? e.message : "Unable to load items waiting for the books";

function Waiting({ scope, userId }: { scope: { userId: number; activeBranchId: number | "all"; bookId?: number; branchId: number | "all" }; userId: number }) {
  const tax = useTaxWaiting(scope), source = useSourceReviewWorkspace(scope);
  const [taxPreset, setTaxPreset] = useState<TaxPreset>(), [sourcePreset, setSourcePreset] = useState<SourcePreset>();
  const [show, setShow] = useState<"all" | "prepare" | "check">("all");
  // Items dated before the book start are covered by the opening balances and can never be posted.
  const cutover = source.data?.book.cutoverDate ?? "";
  const beforeStart = (source.data?.sources ?? []).filter(s => !s.journalId && cutover && s.date < cutover).length;
  const rows = useMemo(() => {
    const list: Row[] = [];
    for (const t of tax.data?.items ?? []) list.push({ key: `t:${t.kind}:${t.id}`, family: "tax", kind: t.kind, id: t.id, label: t.label, amount: t.amount, date: t.date,
      journalId: t.journalId,
      status: t.journalStatus === "draft" ? (t.preparedBy === userId ? "Prepared by you; waiting for a second accountant" : "Prepared; waiting for a second accountant to check and post") : "Not in the books yet",
      action: t.journalStatus === "draft" ? (t.preparedBy === userId ? "View" : "Check and Post") : "Prepare" });
    const reviews = source.data?.reviews ?? [];
    for (const s of source.data?.sources ?? []) {
      if (s.journalId || (cutover && s.date < cutover)) continue;
      const review = reviews.find(r => r.source.kind === s.kind && r.source.id === s.id && ["draft", "submitted", "returned"].includes(r.state));
      const status = !review ? "Not in the books yet" : review.state === "submitted" ? (review.preparedBy === userId ? "Sent by you; waiting for a second accountant" : "Sent; waiting for a second accountant to check and post")
        : review.state === "returned" ? `Returned: ${review.reason ?? "fix and send again"}` : "Prepared, not sent for checking yet";
      const action = !review ? "Prepare" : review.state === "submitted" && review.preparedBy !== userId ? "Check and Post" : review.state === "returned" ? "Fix" : "View";
      list.push({ key: `s:${s.kind}:${s.id}`, family: "source", kind: s.kind, id: s.id, label: s.label, amount: s.amount, date: s.date, status, action, reviewId: review?.id });
    }
    return list.sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind) || a.id - b.id);
  }, [tax.data, source.data, userId, cutover]);
  const visible = rows.filter(r => show === "all" || (show === "prepare" ? r.action === "Prepare" || r.action === "Fix" : r.action === "Check and Post"));
  const open = (r: Row) => {
    const nonce = Date.now();
    if (r.family === "tax") setTaxPreset({ kind: r.kind as TaxPreset["kind"], id: r.id, nonce, journalId: r.action === "Prepare" ? null : r.journalId });
    else setSourcePreset({ kind: r.kind as SourceReviewRef["kind"], id: r.id, nonce });
  };
  const loading = tax.isLoading || source.isLoading, failed = tax.error ?? source.error;
  return <div className="space-y-5 min-w-0">
    <section className="rounded-xl border bg-card p-4 space-y-3 min-w-0" data-testid="posting-waiting">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-lg">Waiting for the Books ({rows.length})</h2>
        <div className="flex flex-wrap gap-2">
          {(["all", "prepare", "check"] as const).map(k => <Button key={k} size="sm" variant={show === k ? "default" : "outline"} onClick={() => setShow(k)}>
            {k === "all" ? "Show All" : k === "prepare" ? `To Prepare (${rows.filter(r => r.action === "Prepare" || r.action === "Fix").length})` : `To Check and Post (${rows.filter(r => r.action === "Check and Post").length})`}</Button>)}
          <Button size="sm" variant="outline" onClick={() => { void tax.refetch(); void source.refetch(); }}>Refresh</Button>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">Step 1: one accountant presses Prepare, chooses the ledger lines and saves. Step 2: a different accountant presses Check and Post, checks the lines and posts, or returns it with a reason. Nothing here receives or pays money again.</p>
      {loading && <Notice>Loading items...</Notice>}{failed && <Notice bad>{message(failed)}</Notice>}
      {(tax.data?.truncated || source.data?.truncated) && <Notice>Only the most recent items are listed. Older items can be found by their number in the panels below.</Notice>}
      {beforeStart > 0 && <p className="text-xs text-muted-foreground">{beforeStart} older item(s) dated before the book start ({cutover}) are not listed: the opening balances already cover them.</p>}
      {!loading && !failed && visible.length === 0 && <Notice>Nothing is waiting here.</Notice>}
      {visible.length > 0 && <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
        <thead><tr className="text-left text-muted-foreground"><th className="p-2">Date</th><th className="p-2">Item</th><th className="p-2">Details</th><th className="p-2 text-right">Amount</th><th className="p-2">Status</th><th className="p-2"></th></tr></thead>
        <tbody>{visible.map(r => <tr key={r.key} className="border-t align-top">
          <td className="p-2 whitespace-nowrap">{r.date}</td><td className="p-2">{KIND_NAMES[r.kind] ?? r.kind} #{r.id}</td><td className="p-2">{r.label}</td>
          <td className="p-2 text-right whitespace-nowrap">{r.amount === null ? "-" : formatAccountingMoney(r.amount)}</td><td className="p-2">{r.status}</td>
          <td className="p-2"><Button size="sm" variant={r.action === "Check and Post" || r.action === "Prepare" ? "default" : "outline"} onClick={() => open(r)}>{r.action}</Button></td>
        </tr>)}</tbody></table></div>}
    </section>
    <Workspace scope={scope} userId={userId} preset={taxPreset} sourcePreset={sourcePreset} postingOnly />
  </div>;
}

function Page({ userId, activeBranchId }: { userId: number; activeBranchId: number | "all" }) {
  const [bookId, setBookId] = useState<number | undefined>(), [branchId, setBranchId] = useState<number | "all">(activeBranchId);
  const scope = { userId, activeBranchId, bookId, branchId };
  const catalog = useAccountingCatalog(scope), books = [...new Map((catalog.data?.books ?? []).map(b => [b.id, b])).values()];
  useBookChoice({books:books,catalogBooks:catalog.data?.books??[],bookId,setBookId,branchId,setBranchId,activeBranchId});
  const onlyBook = books.length === 1 ? books[0]!.id : undefined, chosenBook = bookId ?? onlyBook;
  const chosen = { ...scope, bookId: chosenBook };
  return <div className="space-y-6 min-w-0 p-1">
    <header><h1 className="text-2xl font-bold">Post to the Books</h1><p className="text-muted-foreground">Everything recorded in the app that is not in the accounting books yet: invoices, receipts, deposits, duty, container costs, overheads, bank transfers and more.</p></header>
    {catalog.isLoading ? <Notice>Checking your accounting books...</Notice> : catalog.error ? <Notice bad>{message(catalog.error)}</Notice> : catalog.data?.status === "inactive" ? <Notice>The accounting books are not switched on yet.</Notice> : <>
      <div className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
        <label className="text-sm">Accounting book<select aria-label="Accounting book" className={field} value={chosenBook ?? ""} onChange={e => { setBookId(Number(e.target.value) || undefined); setBranchId(activeBranchId); }}><option value="">Choose a book</option>{books.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select></label>
        <label className="text-sm">Branch<select aria-label="Posting branch" className={field} value={branchId} disabled={activeBranchId !== "all"} onChange={e => setBranchId(Number(e.target.value) || "all")}><option value="all">Choose one branch</option>{catalog.data?.books.filter(b => b.id === chosenBook).map(b => <option key={b.branchId} value={b.branchId}>{b.branchName}</option>)}</select></label>
      </div>
      {chosenBook && branchId !== "all" ? <Waiting key={`${chosenBook}:${branchId}`} scope={chosen} userId={userId} /> : <Notice>Choose a book and one branch. Each branch is posted on its own.</Notice>}
    </>}
  </div>;
}
export default function PostingPage() { const { user } = useAuth(); const { activeBranchId } = useBranchScope(); return user ? <Page key={`${user.id}:${activeBranchId}`} userId={user.id} activeBranchId={activeBranchId} /> : null; }
