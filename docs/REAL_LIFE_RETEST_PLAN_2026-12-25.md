# Real-Life Full Retest Plan (2026-12-25)

Status: PLAN, waiting for the owner's yes. Nothing has been run yet.

## What this test is

The owner asked for a retest that is "like real life work": use the app the way a clearing
and forwarding company would on a normal working week, with a user for each department,
real-looking customers, money, containers, papers, payments, invoices and reports. Every
feature and every page must be used, and every money figure must be checked by hand.

It is bigger than the first test (91 steps, 2026-12-21). This plan has 16 parts and
about 180 steps.

## The pretend company week

- **Branch:** a new test branch `RT1225 Apapa` (so all retest records sit together and are
  easy to remove at the tidy-up). Its own banks, users, customers and books.
- **Staff (one user for each department):**
  Branch Admin, Documentation, Transire, Shipping, Terminal desk, Pull-out, Terminal
  Manager, Gate Security, Delivery, Accounts (preparer), Accountant 2 (approver, so one
  person prepares and a different person approves).
- **Banks:** Operating account, Duty account, Petty cash.
- **Customers, each with its own story:**
  - Customer A "Steady Importer": agreed rate, puts money in the wallet first, invoices
    are paid from the wallet.
  - Customer B "Bank Payer": no deposit, pays each invoice by bank transfer, in parts.
  - Customer C "Over Payer": pays more than the invoice, so a credit balance is left.
  - Customer D "Bad Payer": pays late, gets a credit note, the rest is written off.
- **Containers (about 12):** 4 typed by hand, about 8 by spreadsheet upload (one Excel,
  one CSV, with a repeated row and a bad row on purpose, to see they are refused).
  20ft and 40ft, several containers on one bill of lading, one container that gets held
  at examination, one sent back to the previous desk, one left idle to trigger aging alerts.
- **Labels:** every record starts with `RT1225`. Test emails end in `example.com`.

## How it runs

- One part at a time, in order. After each part: results written in this file and the
  test register, records pushed, and a short plain report to the owner.
- Before each money step, the expected result is worked out on paper first, then
  compared with the app.
- A fault is written down with proof and the test goes on, unless the fault blocks
  the next steps (then I stop and ask).
- No code changes during the test. Faults go to a new fix list afterwards.
- Real browser screens are used for the main work (as a real user would), with API
  checks to confirm the numbers.
- No passwords in any file. Test users and the test branch are turned off at the end.
- Email, WhatsApp and AI stay on hold (owner decision 2026-12-25), so they are not tested.

## How everything is documented (owner: "everything should always be documented")

- **Every step** gets a row in this file's results table (to be added when the test starts):
  step number, what was done, by which test user, what was expected, what the app showed,
  PASS / FAIL / NOTE, and the record IDs created.
- **Every money step** gets the hand working (paper sum) next to the app figure, in
  `docs/evidence/2026-12-25-retest-paper-totals.md`.
- **Proof** (numbers read from the app, record IDs, short screen notes) goes in
  `docs/evidence/2026-12-25-retest-part-<letter>.json` for each part. No passwords or
  secrets in any proof file.
- **Every fault** goes in a new list `docs/FIX_LIST_FROM_RETEST_2026-12-25.md` with what
  happened, how to repeat it and how serious it is.
- **After each part:** `docs/PROJECT_STATE.md` (and its START HERE box), the session
  summary and its index, and `docs/LIVE_E2E_TEST_REGISTER.md` are updated and pushed,
  then the owner gets a short plain report.
- **At the end:** a full report `docs/REAL_LIFE_RETEST_REPORT_2026-12-25.md` listing
  every result, every fault and every test record made.

## Parts and steps

| Part | What happens | Steps |
| --- | --- | --- |
| A. Start | Health check; write down all counts, bank balances and book totals before starting | 1-4 |
| B. Company set-up | Create branch RT1225 Apapa; Branch Settings; company details check; settings tabs (aging, documentation, workflow, notifications) | 5-12 |
| C. Staff | Create the 11 users with the right desks and rights; each one signs in and sees only their own desk; container-price switch on/off; accounting rights for the 2 accountants | 13-28 |
| D. Banks | Create 3 banks; add funds; transfers; refuse a repeated reference; refuse a payment that would take a bank below zero; bank statements add up | 29-38 |
| E. Accounting start | Opening balances for the new branch (prepare, review, approve by a different person); check the book is ready | 39-44 |
| F. Customers and wallets | Create customers A-D with agreed rates; edit; deposits into the wallet; refuse a repeated deposit reference; wallet figures checked by hand | 45-54 |
| G. Containers in | 4 by hand (price fills from the customer's rate); Excel and CSV upload (repeated and bad rows refused); edit; verification; print; search finds them | 55-68 |
| H. Papers (Documentation) | PAAR, duty assessment, declaration, upload documents (PDF/photo), Form M and other papers; send one back for correction; aging alert on the idle one | 69-80 |
| I. Duty and desk work | Accounts pays duty from the Duty bank; reversal and re-pay; Transire, Shipping (DO), Terminal (TDO), Pull-out; one container held at examination then released; Terminal Manager steps; job timeline and My Tasks at every step | 81-100 |
| J. Gate, delivery, empty return | Gate-in, gate-out, delivery with date, empty return with EIR number; delivery report shows them | 101-110 |
| K. Costs and approvals | Container costs (shipping, terminal, transport, agency); submit, approve, reject with reason, resubmit; container payments from banks; payment schedules (create, approve, part pay, full pay, overdue card); office expenses (rent, salary, fuel) and prints | 111-128 |
| L. Invoices and money in | Invoice per container and one multi-container invoice; VAT by hand; pay from wallet (A); part payments by bank (B); overpayment and credit balance (C); credit note and write-off (D); delete a draft; prints; receivables and aging | 129-148 |
| M. Accounting books | Transaction review: post each money event (prepare by Accounts, approve by Accountant 2); manual journal and its reversal; trial balance, general ledger, management accounts, balance sheet all match the paper totals; VAT set-up and statement of affairs | 149-160 |
| N. Reports | Dashboard, Operations, Pipeline, Analytics, Branch Comparison, Cash Flow, P&L, VAT summary, client statements, invoice aging, delivery report, disbursement reconciliation; every print and download; numbers match the paper | 161-172 |
| O. Safety and access | Each user tries pages they must not open; Branch Admin sees only its branch; desk users do not see prices; turned-off user cannot sign in; notifications and alerts; phone-size screens for the main desks | 173-180 |
| P. Finish | Compare counts and balances with Part A (differences = only what was added); turn off test users and branch; final report; update all records | 181-184 |

## Not in this test

Email, WhatsApp, AI assistant (on hold). Real company details (owner to type them).
The test-data tidy-up comes after this test, just before launch.
