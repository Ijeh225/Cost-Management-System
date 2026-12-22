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
| 15 | Test Part D | To check | Bank fund additions and transfers did not show in the TEST ONLY accounting book | Accounting posting / bank mapping | EXPLAINED in Part N: by design nothing posts by itself; every item waits in Transaction Review for a preparer and a different reviewer (see 28) |
| 16 | Restore check | Low | Logout request returned 403 once (seen 2026-12-21, not looked at yet) | Logout | TO CHECK |
| 17 | Test step 42 | High | A fully released job gets stuck: the Terminal Manager button "Submit to Examination" is refused (403) and the Gate screen's "Record Gate-In" is greyed out. Only an Admin can move it | `containers.ts` pipeline (gate_in copy marked status `gate_in`), `pages/workspace/terminal.tsx` handleSubmit, `pages/gate/index.tsx` canGateIn, `canAdvanceFromStage` (no rule for `transire_processing`) | OPEN |
| 18 | Test step 48 | Decision | A bank payment can take a bank account below zero (Bank One went to -212,500.50 after paying 250,000 with 37,499.50 in it) | Duty payment / bank balance check | OWNER DECISION |
| 19 | Test step 42 | Low | The Terminal Manager button says "Submit to Examination" when the job is not yet at Gate-In (wrong words) | `pages/workspace/terminal.tsx` label | OPEN (with 17) |
| 20 | Test step 31 | Low | The client's agreed clearing rate (150,000) is not filled in automatically when creating a container for that client (the client page says it is used on new invoices) | New Container dialog | TO CHECK |
| 21 | Test step 36 | Low | Stored "duty not paid" was 0 while duty was 250,000 and unpaid; the Duty page worked it out correctly, but other lists read the stored 0 | `customs_charges.dutyNotPaid` when documentation saves duty | TO CHECK |
| 22 | Test step 47 | Low | The notification bell does not keep a history for a job: each stage move deletes the older messages, so only the latest stays (the job history page still has everything) | `containers.ts` status advance deletes `workflowNotifications` for the container | TO CHECK |
| 23 | Test step 60a | Medium | A client deposit can be saved twice with the same reference (my test script clicked twice; both were kept). Bank screens refuse a repeated reference, but client deposits do not | `POST /clients/:id/deposits` (no duplicate-reference check). Extra test deposit id 7 (50,000, unused) waits for owner decision | OPEN |
| 24 | Test step 60b | Low | The client wallet "balance" shows -61,250 even though the client paid the invoice in full and still has 50,000 unused deposit; the number seems to compare deposits with invoice totals only, ignoring bank payments | `GET /clients/:id/wallet-summary`, client page wallet card | TO CHECK |
| 25 | Test steps 56, 63 | Low | Invoice print wording: it says "computer-generated receipt" on an invoice, and shows the payment method as raw text "credit_note" | `invoices/print/[id].tsx` | OPEN |
| 26 | Test step 52 | High | Duty paid on the Duty Payments page is not counted as money paid out for the container: container page says "Still to Disburse 250,000", Container Payments says customs "Due 250,000", the reconciliation shows customs disbursed 0, and "Cash P&L" shows +41,250 when the true figure is -208,750. "Disbursed" also shows with a minus sign (-120,000) | Container accounting summary, Container Payments, `/containers/:id/reconciliation` and `/expense-payments/by-section` (they read container expense payments only, not duty payment transactions) | OPEN |
| 27 | Test step 52 | Medium | Staff (Accounts) view adds "Duty" and "Duty Paid" together, so the customs box shows 500,000 instead of 250,000 (the Owner view hides the Duty Paid field and shows 250,000) | Container page section total for customs (`dutyPaid` counted as a charge) | OPEN |
| 28 | Test step 68-69 | High | There is no screen to give a staff member accounting rights (prepare / post). The code exists (`grantAccess` in `lib/native-accounting.ts`) but no route or page uses it. Only two old test users (15, 16) have rights, so a real accountant cannot be set up and nothing can be posted with two people | Accounting grants (`accounting_grants` table) | OPEN |
| 29 | Test step 81 | High | Disbursement reconciliation budget is wrong: container 1 shows 620,010 instead of 370,000. Customs adds Duty and Duty Paid (500,002) and every section gets an extra 2 (likely the branch number counted as money) | `GET /reports/disbursement-reconciliation` (`routes/reports.ts` near line 1917) | OPEN |
| 30 | Test step 79 | Medium | Taking a job through Delivery and Closed on the desks never saves the "date delivered" (container 41: deliveredAt empty, deliveryStatus pending), so the Delivery Report and delivery counts miss it | Delivery desk / close step vs `deliveredAt` | OPEN |
| 31 | Test step 77 | Low | VAT summary header says "VAT collected (4.0%)", an average over all sales, which looks like a wrong VAT rate (the rate is 7.5%) | `reports/vat-summary/print.tsx` | OPEN |
