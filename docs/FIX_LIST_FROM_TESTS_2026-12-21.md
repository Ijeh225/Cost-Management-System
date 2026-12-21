# Fix List from the 2026-12-21 Review and Full Live Test

This list collects every fault or issue found, so it can be fixed **after** the test.
Nothing here is fixed yet. Each fix needs the owner's "yes" before any code changes (owner rules 1 and 2).
Newest finds are added at the bottom. Status values: OPEN, TO CHECK, OWNER DECISION, FIXED.

| # | Found in | Size | Problem (plain words) | Where | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | Review | High | Printed papers show four different made-up company names and no Don Climax details | `invoices/print/[id].tsx`, `reports/pl/print.tsx`, `credit-notes/print/[id].tsx`, `containers/print/[id].tsx`, `overhead-expenses/print/[id].tsx`, `login.tsx`; also the client statement print (seen in test step 30) | OPEN (needs company details from Don Climax) |
| 2 | Review | Medium | A written-off invoice prints the word "DRAFT" | `invoices/print/[id].tsx` lines 135-140 (no `written_off` label) | OPEN |
| 3 | Test step 8 | Medium | Branch Settings says "No branch assigned" for the Owner even after picking a branch (works for Branch Admin) | `pages/branch-settings/index.tsx` own fetch helper does not send `X-Branch-Id` | OPEN |
| 4 | Review | Medium | Payment Schedule card says 16 overdue but the tab says 2 | Payment Schedule page | TO CHECK |
| 5 | Review | Low | Operations shows "13 approved jobs" but "50 need attention / 50 stuck" | Operations page | TO CHECK |
| 6 | Review | Low | Big money figures wrap onto two lines inside cards | Dashboard/KPI cards | OPEN |
| 7 | Review | Low | Branch Comparison chart axis shows "N0.0M" on every line | Branch Comparison report | OPEN |
| 8 | Review | Low | VAT / Direct Expenses page took about 12 seconds in the review, but about 5 seconds in test step 27 | Tax configuration page | TO CHECK |
| 9 | Review | Low | Desk staff on container pages cause hidden "not allowed" (403) calls to clients, invoices and settings | Container pages | OPEN |
| 10 | Test step 19 | Low | Branch Admin causes a hidden 403 call to `/api/branches` | Branch list redirect / switcher | OPEN |
| 11 | Review | Low | Duplicate or redirecting desk pages (terminal vs terminal-ops; operations goes to transire; shipping-terminal goes to shipping) | Workspace routes | OPEN |
| 12 | Review | Low | Settings "General" tab is empty but has a Save button | Settings page | OPEN |
| 13 | Review | Low | Long declaration text makes table rows very tall | Container tables | OPEN |
| 14 | Review | Decision | Operations desk staff can open the container list by URL and see clearing charges (prices) | Containers page access | OWNER DECISION |
| 15 | Test Part D | To check | Bank fund additions and transfers did not show in the TEST ONLY accounting book | Accounting posting / bank mapping | TO CHECK (Part N) |
| 16 | Restore check | Low | Logout request returned 403 once (seen 2026-12-21, not looked at yet) | Logout | TO CHECK |
