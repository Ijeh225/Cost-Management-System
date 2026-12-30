import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { customFetch } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, KeyRound, Trash2 } from "lucide-react";

// Fix 28 (owner approved 2026-12-22): owner-only screen to give and remove
// named accounting rights. The server records every change with its reason.
type Branch = { id: number; name: string };
type Book = { id: number; name: string; currency: string; status: string; branches: Branch[] };
type Grant = { bookId: number; branchId: number; userId: number; userName: string; userEmail: string; userActive: boolean; permission: string; reason: string; grantedByName: string };
type Person = { id: number; name: string; email: string; branchId: number | null; authorityLevel: string; jobFunction: string };
type History = { id: number; bookId: number; branchId: number | null; action: string; reason: string; createdAt: string; actorName: string };
type Period = { id: number; bookId: number; name: string; from: string; to: string; status: "open" | "closed" };
type BankLine = { bookId: number; bankId: number; bankName: string; branchId: number; branchName: string; accountId: number | null; accountCode: string | null; accountName: string | null;
  appBalance: string; booksBalance: string | null; gap: string | null; waiting: number };
type LedgerLine = { id: number; bookId: number; code: string; name: string };
type AccessData = { status: "active" | "inactive"; permissions: string[]; books: Book[]; grants?: Grant[]; users?: Person[]; history?: History[]; periods?: Period[]; branches?: { id: number; name: string; bookId: number | null }[];
  accounts?: LedgerLine[]; bankLines?: BankLine[] };
const naira = (v: string | null) => v == null ? "-" : `₦${Number(v).toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const RIGHT_HELP: Record<string, string> = {
  read: "See the book and its reports",
  prepare: "Write entries (drafts) for someone else to check",
  post: "Check another person's draft and put it into the book",
  reverse: "Undo a posted entry with a correcting entry",
  configure: "Set up accounts and tax settings",
  close: "Lock a finished month",
  reopen: "Unlock a locked month",
};
const field = "h-9 w-full rounded-md border bg-background px-2 text-sm";

function describeHistory(h: History) {
  try {
    const r = JSON.parse(h.reason) as { targetUserId?: number; permission?: string; evidence?: string; reason?: string };
    return { permission: r.permission ?? "", targetUserId: r.targetUserId, note: r.evidence ?? r.reason ?? "" };
  } catch { return { permission: "", targetUserId: undefined, note: h.reason }; }
}

export default function AccountingAccessPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data, isLoading, error } = useQuery<AccessData>({
    queryKey: ["/api/accounting/access"],
    queryFn: () => customFetch<AccessData>("/api/accounting/access"),
    retry: false,
  });
  const [bookId, setBookId] = useState<number | null>(null);
  const [branchId, setBranchId] = useState<number | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [rights, setRights] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [newBranchId, setNewBranchId] = useState<number | null>(null);
  const [linkReason, setLinkReason] = useState("");
  const [lineBankId, setLineBankId] = useState<number | null>(null);
  const [lineAccountId, setLineAccountId] = useState<number | null>(null);
  const [lineReason, setLineReason] = useState("");

  const book = data?.books.find(b => b.id === (bookId ?? data?.books[0]?.id)) ?? null;
  const branch = book?.branches.find(b => b.id === (branchId ?? book?.branches[0]?.id)) ?? null;
  const grants = useMemo(() => (data?.grants ?? []).filter(g => g.bookId === book?.id && g.branchId === branch?.id), [data, book, branch]);
  const people = useMemo(() => (data?.users ?? []).filter(u => u.branchId === branch?.id || ["admin", "super_admin"].includes(u.authorityLevel)), [data, branch]);
  const names = useMemo(() => new Map((data?.users ?? []).map(u => [u.id, u.name])), [data]);
  const history = (data?.history ?? []).filter(h => h.bookId === book?.id && (h.branchId === null || h.branchId === branch?.id)).slice(0, 20);

  const refresh = () => qc.invalidateQueries({ queryKey: ["/api/accounting/access"] });
  const send = (path: string, body: object) => customFetch(path, { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" } });

  const give = useMutation({
    mutationFn: async () => {
      for (const permission of rights) await send("/api/accounting/access/grant", { bookId: book!.id, branchId: branch!.id, userId, permission, reason: reason.trim() });
    },
    onSuccess: () => { toast({ title: "Accounting rights given", description: rights.join(", ") }); setRights([]); setReason(""); refresh(); },
    onError: (e: Error) => { toast({ variant: "destructive", title: "Could not give the right", description: e.message }); refresh(); },
  });
  // Retest batch 6 (RT-4/RT-7): the Owner adds a branch that is in no book yet.
  const freeBranches = (data?.branches ?? []).filter(b => b.bookId === null);
  const link = useMutation({
    mutationFn: () => send(`/api/accounting/access/books/${book!.id}/branches`, { branchId: newBranchId, reason: linkReason.trim() }),
    onSuccess: () => { toast({ title: "Branch added to the book", description: "Next: give people rights in it and enter its opening balances." }); setNewBranchId(null); setLinkReason(""); refresh(); },
    onError: (e: Error) => toast({ variant: "destructive", title: "Could not add the branch", description: e.message }),
  });
  // Bank lines fix (owner approved 2026-12-27): link each bank to its own ledger line, once.
  const bankLines = (data?.bankLines ?? []).filter(l => l.bookId === book?.id);
  const takenLines = new Map(bankLines.filter(l => l.accountId != null).map(l => [l.accountId!, l.bankName]));
  const freeLines = (data?.accounts ?? []).filter(a => a.bookId === book?.id && (!takenLines.has(a.id) || bankLines.find(l => l.bankId === lineBankId)?.accountId === a.id));
  const linkLine = useMutation({
    mutationFn: () => send(`/api/accounting/access/books/${book!.id}/bank-lines`, { bankId: lineBankId, accountId: lineAccountId, reason: lineReason.trim() }),
    onSuccess: () => { toast({ title: "Bank linked to its ledger line", description: "Its payments will now go to this line in the books." }); setLineBankId(null); setLineAccountId(null); setLineReason(""); refresh(); },
    onError: (e: Error) => toast({ variant: "destructive", title: "Could not link the bank", description: e.message }),
  });
  const periods = (data?.periods ?? []).filter(p => p.bookId === book?.id);
  const openNext = useMutation({
    mutationFn: () => customFetch<{ name: string }>("/api/accounting/access/periods/open-next", { method: "POST", body: JSON.stringify({ bookId: book!.id, branchId: branch!.id }), headers: { "Content-Type": "application/json" } }),
    onSuccess: r => { toast({ title: "Month opened", description: r.name }); refresh(); },
    onError: (e: Error) => toast({ variant: "destructive", title: "Could not open the month", description: e.message }),
  });
  const changeMonth = useMutation({
    mutationFn: (v: { period: Period; action: "close" | "reopen"; reason: string }) => send(`/api/accounting/access/periods/${v.period.id}/${v.action}`,
      v.action === "close" ? { bookId: book!.id, reason: v.reason, allItemsReviewed: true, banksReconciled: true } : { bookId: book!.id, reason: v.reason }),
    onSuccess: (_r, v) => { toast({ title: v.action === "close" ? "Month closed" : "Month reopened", description: v.period.name }); refresh(); },
    onError: (e: Error) => toast({ variant: "destructive", title: "Could not change the month", description: e.message }),
  });
  const askClose = (p: Period) => {
    if (!window.confirm(`Close ${p.name}?\n\nOnly close when:\n- every money item for this month has been reviewed and posted, and\n- the bank balances match the bank statements.\n\nAfter closing, nothing more can be posted into this month until it is reopened.`)) return;
    const why = window.prompt(`Reason for closing ${p.name}:`); if (why && why.trim()) changeMonth.mutate({ period: p, action: "close", reason: why.trim() });
  };
  const askReopen = (p: Period) => { const why = window.prompt(`Why reopen ${p.name}?`); if (why && why.trim()) changeMonth.mutate({ period: p, action: "reopen", reason: why.trim() }); };

  const remove = useMutation({
    mutationFn: (g: Grant & { why: string }) => send("/api/accounting/access/revoke", { bookId: g.bookId, branchId: g.branchId, userId: g.userId, permission: g.permission, reason: g.why }),
    onSuccess: () => { toast({ title: "Accounting right removed" }); refresh(); },
    onError: (e: Error) => toast({ variant: "destructive", title: "Could not remove the right", description: e.message }),
  });

  if (isLoading) return <div className="p-8 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;
  if (error) return <div className="p-8 text-sm text-destructive">{(error as Error).message}</div>;
  if (!data || data.status === "inactive") return <div className="p-8 text-sm text-muted-foreground">The account book is not switched on yet, so there are no accounting rights to manage.</div>;
  if (!book) return <div className="p-8 text-sm text-muted-foreground">No accounting book has been set up yet.</div>;

  const canGive = !!branch && !!userId && rights.length > 0 && reason.trim().length > 0 && !give.isPending;

  return (
    <div className="p-6 space-y-5 max-w-5xl">
      <div className="flex items-center gap-2">
        <KeyRound className="w-5 h-5 text-primary" />
        <h1 className="text-xl font-semibold">Accounting Access</h1>
      </div>
      <p className="text-sm text-muted-foreground">Give or remove rights in the account book. Only the owner can do this. Every change needs a reason and is kept in the accounting history. The person who prepares an entry can never post the same entry.</p>

      <Card className="p-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm space-y-1">Accounting book
          <select aria-label="Accounting book" className={field} value={book.id} onChange={e => { setBookId(Number(e.target.value)); setBranchId(null); setUserId(null); }}>
            {data.books.map(b => <option key={b.id} value={b.id}>{b.name} ({b.currency}{b.status === "draft" ? ", draft" : ""})</option>)}
          </select>
        </label>
        <label className="text-sm space-y-1">Branch
          <select aria-label="Accounting branch" className={field} value={branch?.id ?? ""} onChange={e => { setBranchId(Number(e.target.value)); setUserId(null); }}>
            {book.branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
      </Card>

      <Card className="p-4 space-y-3" data-testid="accounting-bank-lines">
        <h2 className="text-sm font-semibold">Banks and their ledger lines</h2>
        <p className="text-xs text-muted-foreground">Each bank needs its own line in the books, so the books can be matched to each bank statement. Payments from a bank go to its line by themselves. A bank with no line cannot be posted. Once a bank has entries on its line, the link cannot change.</p>
        {bankLines.length === 0 ? <p className="text-sm text-muted-foreground">No banks in this book's branches.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[44rem] text-sm">
            <thead><tr className="text-left text-xs text-muted-foreground border-b"><th className="py-2 pr-2">Bank</th><th className="pr-2">Ledger line</th><th className="pr-2 text-right">Money in the app</th><th className="pr-2 text-right">Money in the books</th><th className="pr-2 text-right">Gap</th><th className="text-right">Not posted yet</th></tr></thead>
            <tbody>{bankLines.map(l => <tr key={l.bankId} className="border-b border-border/40 align-top" data-testid={`bank-line-${l.bankId}`}>
              <td className="py-1 pr-2"><div className="font-medium">{l.bankName}</div><div className="text-xs text-muted-foreground">{l.branchName}</div></td>
              <td className="pr-2">{l.accountId == null ? <span className="text-destructive">Not linked yet</span> : `${l.accountCode} ${l.accountName}`}</td>
              <td className="pr-2 text-right whitespace-nowrap">{naira(l.appBalance)}</td>
              <td className="pr-2 text-right whitespace-nowrap">{naira(l.booksBalance)}</td>
              <td className={`pr-2 text-right whitespace-nowrap ${l.gap != null && Number(l.gap) !== 0 ? "text-amber-600 dark:text-amber-400 font-semibold" : ""}`}>{l.gap == null ? "-" : Number(l.gap) === 0 ? "None" : naira(l.gap)}</td>
              <td className="text-right">{l.waiting > 0 ? `${l.waiting} item${l.waiting === 1 ? "" : "s"}` : "None"}</td>
            </tr>)}</tbody>
          </table></div>
        )}
        <p className="text-xs text-muted-foreground">A gap is normal while items are not posted yet. If there is a gap and nothing is waiting, check the bank's entries in the General Ledger.</p>
        {bankLines.length > 0 && <div className="grid gap-3 sm:grid-cols-4 items-end">
          <label className="text-sm space-y-1">Bank
            <select aria-label="Bank to link" className={field} value={lineBankId ?? ""} onChange={e => { setLineBankId(Number(e.target.value) || null); setLineAccountId(null); }}>
              <option value="">Choose a bank</option>
              {bankLines.map(l => <option key={l.bankId} value={l.bankId}>{l.bankName}{l.accountId != null ? " (linked)" : ""}</option>)}
            </select>
          </label>
          <label className="text-sm space-y-1">Its ledger line
            <select aria-label="Ledger line for the bank" className={field} value={lineAccountId ?? ""} onChange={e => setLineAccountId(Number(e.target.value) || null)}>
              <option value="">Choose a line</option>
              {freeLines.map(a => <option key={a.id} value={a.id}>{a.code} {a.name}</option>)}
            </select>
          </label>
          <label className="text-sm space-y-1">Reason
            <input aria-label="Reason for linking the bank" className={field} maxLength={2000} value={lineReason} onChange={e => setLineReason(e.target.value)} />
          </label>
          <Button disabled={!lineBankId || !lineAccountId || !lineReason.trim() || linkLine.isPending} onClick={() => linkLine.mutate()}>Link Bank</Button>
        </div>}
        <p className="text-xs text-muted-foreground">No line for a bank yet? Add one on the VAT and Direct Expenses page with "Add a Ledger Line" (an asset line, for example 1015 GTBank).</p>
      </Card>

      <Card className="p-4 space-y-3" data-testid="accounting-add-branch">
        <h2 className="text-sm font-semibold">Add a branch to this book</h2>
        <p className="text-xs text-muted-foreground">A branch can be in one book only. After adding it, give people rights in it here and enter its opening balances.</p>
        {freeBranches.length === 0 ? <p className="text-sm text-muted-foreground">Every active branch is already in a book.</p> : (
          <div className="grid gap-3 sm:grid-cols-3 items-end">
            <label className="text-sm space-y-1">Branch to add
              <select aria-label="Branch to add" className={field} value={newBranchId ?? ""} onChange={e => setNewBranchId(Number(e.target.value) || null)}>
                <option value="">Choose a branch</option>
                {freeBranches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <label className="text-sm space-y-1">Reason
              <input aria-label="Reason for adding the branch" className={field} maxLength={2000} value={linkReason} onChange={e => setLinkReason(e.target.value)} />
            </label>
            <Button disabled={!newBranchId || !linkReason.trim() || link.isPending} onClick={() => link.mutate()}>Add Branch to Book</Button>
          </div>
        )}
      </Card>

      <Card className="p-4 space-y-3">
        <h2 className="text-sm font-semibold">Who has rights here</h2>
        {grants.length === 0 ? <p className="text-sm text-muted-foreground">Nobody has rights in this book and branch yet.</p> : (
          <div className="overflow-x-auto"><table className="w-full min-w-[36rem] text-sm" data-testid="accounting-grants">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Person</th><th>Right</th><th>Reason</th><th>Given by</th><th /></tr></thead>
            <tbody>
              {grants.map(g => (
                <tr key={`${g.userId}-${g.permission}`} className="border-t">
                  <td className="py-2">{g.userName}<div className="text-xs text-muted-foreground">{g.userEmail}{g.userActive ? "" : " (switched off)"}</div></td>
                  <td><span className="font-medium">{g.permission}</span><div className="text-xs text-muted-foreground">{RIGHT_HELP[g.permission]}</div></td>
                  <td className="text-xs max-w-[16rem] break-words">{g.reason}</td>
                  <td className="text-xs">{g.grantedByName}</td>
                  <td className="text-right">
                    <Button size="sm" variant="ghost" className="text-destructive gap-1" disabled={remove.isPending} aria-label={`Remove ${g.permission} from ${g.userName}`}
                      onClick={() => { const why = window.prompt(`Why remove "${g.permission}" from ${g.userName}?`); if (why && why.trim()) remove.mutate({ ...g, why: why.trim() }); }}>
                      <Trash2 className="w-3 h-3" /> Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </Card>

      <Card className="p-4 space-y-3">
        <h2 className="text-sm font-semibold">Give rights</h2>
        <label className="text-sm space-y-1 block">Person
          <select aria-label="Person" className={field} value={userId ?? ""} onChange={e => setUserId(e.target.value ? Number(e.target.value) : null)}>
            <option value="">Choose a person</option>
            {people.map(p => <option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
          </select>
          <span className="text-xs text-muted-foreground">Only people in this branch, or administrators, can be chosen.</span>
        </label>
        <div className="grid gap-2 sm:grid-cols-2">
          {data.permissions.map(p => (
            <label key={p} className="flex items-start gap-2 text-sm">
              <input type="checkbox" aria-label={`Right ${p}`} checked={rights.includes(p)} onChange={e => setRights(r => e.target.checked ? [...r, p] : r.filter(x => x !== p))} className="mt-1" />
              <span><span className="font-medium">{p}</span><span className="block text-xs text-muted-foreground">{RIGHT_HELP[p]}</span></span>
            </label>
          ))}
        </div>
        <div className="space-y-1">
          <Label htmlFor="access-reason" className="text-sm">Reason (required)</Label>
          <Input id="access-reason" value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. New accountant for Lagos, approved by the owner on 22 Dec 2026" />
        </div>
        <Button onClick={() => give.mutate()} disabled={!canGive} className="gap-1.5">
          {give.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />} Give rights
        </Button>
      </Card>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Accounting months</h2>
          <Button size="sm" variant="outline" disabled={openNext.isPending || !branch} onClick={() => openNext.mutate()} data-testid="open-next-month">
            {openNext.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : null} Open next month
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">Entries can only be posted into an open month. Open the next month when it starts; close a month when its work is finished and checked. Closing and reopening need their own rights and a reason.</p>
        {periods.length === 0 ? <p className="text-sm text-muted-foreground">No months yet.</p> : (
          <table className="w-full text-sm" data-testid="accounting-months">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1">Month</th><th>From</th><th>To</th><th>Status</th><th /></tr></thead>
            <tbody>
              {periods.map(p => (
                <tr key={p.id} className="border-t">
                  <td className="py-2">{p.name}</td><td>{p.from}</td><td>{p.to}</td>
                  <td><span className={p.status === "open" ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground"}>{p.status === "open" ? "Open" : "Closed"}</span></td>
                  <td className="text-right">
                    {p.status === "open"
                      ? <Button size="sm" variant="ghost" disabled={changeMonth.isPending} onClick={() => askClose(p)} aria-label={`Close ${p.name}`}>Close</Button>
                      : <Button size="sm" variant="ghost" disabled={changeMonth.isPending} onClick={() => askReopen(p)} aria-label={`Reopen ${p.name}`}>Reopen</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>

      <Card className="p-4 space-y-2">
        <h2 className="text-sm font-semibold">Recent changes</h2>
        {history.length === 0 ? <p className="text-sm text-muted-foreground">No changes recorded yet.</p> : (
          <ul className="text-xs space-y-1" data-testid="accounting-access-history">
            {history.map(h => { const d = describeHistory(h); return (
              <li key={h.id}>{new Date(h.createdAt).toLocaleString("en-NG")}: {h.actorName} {h.action === "access_granted" ? "gave" : h.action === "access_revoked" ? "removed" : h.action === "period_created" ? "opened a month" : h.action === "period_closed" ? "closed a month" : h.action === "branch_linked" ? "added this branch to the book" : h.action === "account_created" ? "added a ledger line" : h.action === "bank_line_linked" ? "linked a bank to its ledger line" : "reopened a month"} <b>{d.permission}</b>{d.targetUserId ? ` ${h.action === "access_granted" ? "to" : "from"} ${names.get(d.targetUserId) ?? `user ${d.targetUserId}`}` : ""}{d.note ? ` (${d.note})` : ""}</li>
            ); })}
          </ul>
        )}
      </Card>
    </div>
  );
}
