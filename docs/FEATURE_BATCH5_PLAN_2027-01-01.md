# Feature Batch 5: Monthly Owner Pack (APPROVED and LIVE, PR 68 + 69)

Owner said "Plan Batch 5" (2027-01-01). Reports and live figures checked read-only as Owner.
Part of `docs/FEATURE_PLAN_A_TO_Z_2026-12-30.md` (N6).

## What already exists
Printable reports (each with "Print / Save PDF"): Profit & Loss (planned or real-paid cost),
Cash Flow, Invoice Aging, Delivery Report, VAT Summary, Client Statement, Branch Comparison.
There is **no single one-page month summary**; today the owner opens 4-5 reports.

## Live figures a December 2026 pack would show (read 2027-01-01)
- Profit & Loss, December: revenue N10,259,522.42 (8 invoices, 11 jobs).
  - Planned cost N7,778,000 -> gross profit N2,481,522.42 -> after overheads N1,107,500 -> net N785,272.42.
  - Real paid cost N7,713,002 -> gross profit N2,546,520.42 -> net N850,270.42.
- Cash Flow, December: opening N32,301,669.50, in N16,089,151, out N10,370,502, closing N38,020,318.50.
- Money owed (Invoice Aging, today): N4,135,250 (current N548,500; 1-30 days N3,585,750; over 90 days N1,000).
- Top clients by revenue: Bank Payer Foods N3,590,000; Steady Importers N3,300,000; Bad Payer
  Traders N1,689,522.42; Over Payer Pharma N1,400,000; FULLTEST client N280,000.

## Plan
**A "Monthly pack" card on the Reports page**: pick a month, press "Open pack". A one-page report opens,
ready to Print / Save as PDF (same style as the other printable reports, with the Company Profile at
the top once it is filled in).

**On the page (one A4 page)**
1. Jobs: entered this month, delivered this month, still open at month end.
2. Money in / money out / closing bank balance (from Cash Flow for the month).
3. Profit: revenue, cost, gross profit, overheads, net profit, shown twice side by side:
   **planned** cost and **really paid** cost (from Profit & Loss for the month).
4. Money owed by customers and how late (from Invoice Aging).
5. Top 5 clients by revenue for the month.
6. 5 slowest open jobs (days since verification, the Batch 2 rule).
7. Free days: containers that went over their free days during the month and by how many days
   (from Batch 3; shows "No free days set yet" until free days are typed on jobs).
8. A footer saying where each figure comes from, so it can be checked.

**How it works**: the pack reads the same reports the app already has (Profit & Loss, Cash Flow,
Invoice Aging) for the chosen month, plus one small new read-only list for jobs, slowest jobs and
free days. So every number matches the report it comes from. No database change.

## Owner questions
1. Who may open the pack? Recommended: **Super Admin (Owner) only**, like Branch Comparison.
2. Money owed: the app keeps today's ageing, not a past month-end. Show **"as of the day you print"**
   (recommended, clearly labelled), or leave it out for past months?
3. Anything else you want on the page? (Keep to one page, recommended.)

## Tests
- Unit tests for the new jobs/slowest/free-days list (month edges in Lagos time).
- Typecheck, build, all server tests.
- Preview and live check, read-only: every pack figure for December 2026 equals the Profit & Loss,
  Cash Flow and Invoice Aging reports for the same month; prints on one page; Admin (non-super)
  refused if option 1 is chosen.

## Built (2027-01-01)
- Owner accepted the 3 recommended answers. Live in PR 68 (`4b567b4`) and PR 69 (`4abf7e9`, plain stage names).
