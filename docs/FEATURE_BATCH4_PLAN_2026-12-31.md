# Feature Batch 4: Planned vs Real Cost (C1) + Client Summary and Statement (C6) (APPROVED and LIVE, PR 67)

Owner said "Proceed to plan 4" (2026-12-31). Live pages and code checked read-only as Owner
(0 saving calls, 0 page errors). Part of `docs/FEATURE_PLAN_A_TO_Z_2026-12-30.md`.

## What already exists (much of the idea is already built)
- **Disbursement Reconciliation** report (Reports page): planned ("budgeted") vs really paid
  ("disbursed") and the difference, per section and per container, with date/status/branch filters
  and CSV. Live, all 39 containers: Shipping planned N370,000 / paid N390,309.50 (+N20,309.50 over);
  Customs equal; Terminal N183,000 / N98,107.50 (N84,892.50 under); Delivery +N1; Operations equal.
- **Container page**: each cost section shows "Paid / Due / Settled" (Admin) and an Accounting
  Summary with "Disbursed (Paid Out)" and "Cash P&L".
- **Client page**: total containers, total revenue (clearing charges), sizes, client wallet,
  accounts receivable (invoiced / collected / outstanding, payment history), client info, containers.
- **Client Statement** (printable, "Print / Save PDF"): every invoice with each payment under it,
  totals and balance; opened from Reports and Accounts Receivable, **but not from the client page**.

## What is missing
- Planned vs paid **by client** and **by month** (today only by container/section).
- On the container page, a section that was **paid more than planned** is not flagged.
- On the client page: **no profit** (cost, gross profit, average profit per job), **no clearing time**,
  **no slowest jobs**, and **no "Download statement" button**.

## Plan
**A. Planned vs real**
1. Disbursement Reconciliation: a "Show by" switch - Container (as today) | Client | Month - with the
   same Planned / Paid / Difference columns, over-plan in red, and CSV for each view.
2. Container page: under each section's "Paid", show "Over plan by NX" in red when paid is more than
   planned (same people who see "Paid" today). Nothing else on the page changes.

**B. Client page**
1. A "Statement" button (date from / to) that opens the existing Client Statement for this client,
   ready to Print / Save as PDF.
2. A "Jobs and profit" row: jobs active / closed, planned cost, gross profit, average profit per job,
   average clearing days (verification to delivery, Lagos days - the Batch 2 rule).
3. "Slowest jobs": the 3 open jobs that have taken the longest, with links.
- Profit figures follow today's price rule: only users who may see container prices see them.

No database change. Figures come from records the app already keeps.

## Owner questions
1. Statement: it already lists each payment under its invoice. Keep that layout? (Recommended: yes.)
2. "By month" in the report: group by **payment date** (matches the report's existing date filter,
   recommended) or by the month the job was entered?
3. The statement will show the Company Profile, which is still blank on the live site (launch task).
   OK to leave it blank for now? (Recommended: yes; it fills itself once the profile is entered.)

## Tests
- Unit tests for the client/month grouping and the over-plan check.
- Typecheck, build, all server tests.
- Preview against live data, read-only: groups add up to the container view's totals; client cards
  checked by hand for RT1225 Steady Importers Ltd; statement opens with the right client and dates;
  phone view. Nothing saved on the live site.

## Built (2026-12-31)
- Owner accepted all 3 recommendations. Live in PR 67 (`8f5875d`).
- Month view is paid-only (planned cost belongs to a job, not a month); plan vs paid stays in the Container and Client views.
