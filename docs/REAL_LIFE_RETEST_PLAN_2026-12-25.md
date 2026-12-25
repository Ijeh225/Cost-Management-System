# Real-Life Full Retest Plan (2026-12-25)

Status: RUNNING (owner said run all parts A to P without stopping). Last update 2026-12-25 22:52 WAT.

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

## Results (filled in as the test runs)

| # | Part | Step | Who | Expected | What the app showed | Result | Record IDs | Time |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | A | Health check and Owner sign-in | Owner | health 200; owner signs in as super_admin | health 200; me 200 role super_admin | **PASS** |  | 2026-12-25 21:19 WAT |
| 2 | A | Write down record counts | Owner | all lists open (200) | {"/branches": [200, 5], "/users": [200, 25], "/banks": [200, 7], "/clients": [200, 10], "/containers?limit=1000": [200, 29], "/invoices?limit=1000": [200, 19], "/credit-notes": [200, 7], "/overhead-expenses": [200, 10], "/payment-schedules": [200, 19], "/banks/transfers": [200, 6], "/duty-payments": [200, 29], "/approvals": [200, 6]} | **PASS** |  | 2026-12-25 21:19 WAT |
| 3 | A | Write down every bank balance | Owner | bank list with balances | {"2": ["chris Bank", null, 1], "3": ["E2E-20260901 Lagos Test Bank", null, 2], "4": ["E2E-20260903 Lagos Transfer Destination", null, 2], "7": ["FULLTEST-20261221 Bank One", null, 2], "8": ["FULLTEST-20261221 Bank Two", null, 2], "5": ["STEP12 TEST ONLY Bank 20261014", null, 2], "6": ["STEP12 TEST ONLY second bank20261014", null, 2]} | **PASS** |  | 2026-12-25 21:19 WAT |
| 4 | A | Write down accounting book totals | Owner | trial balance opens, debit = credit | {} | **NOTE** |  | 2026-12-25 21:19 WAT |
| 5 | B | Create branch RT1225 Apapa (name, code, address, email, phone) on the Branches screen | Owner | 201, branch saved | {"http": 201, "id": 6, "code": "RT1225A", "wa": "head_office", "email": "head_office"} | **PASS** | {"branch": 6} | 2026-12-25 21:24 WAT |
| 6 | B | Try a second branch with the same short code RT1225A | Owner | refused (codes should be unique) | {"http": 201, "id": 7} | **FAIL** | {"branch": 7} | 2026-12-25 21:24 WAT |
| 7 | B | Edit the branch phone; reload | Owner | saved and kept | {"http": 200, "phone": "+2340000001226", "kept": true} | **PASS** |  | 2026-12-25 21:24 WAT |
| 8 | B | Branch switcher lists the new branch; open Branch Settings for it; change location; reload | Owner | switcher shows it; settings save and stay | {"switcher": ["All branches", "Don Climax (Head Office)", "E2E-20260901-Lagos", "E2E-20260901-Abuja", "RT1225 Apapa Branch", "RT1225 Duplicate Code Branch"], "save": {"http": 200, "loc": "RT1225 test office, Apapa (edited in Branch Settings)"}, "kept": "RT1225 test office, Apapa (edited in Branch Settings)"} | **PASS** |  | 2026-12-25 21:24 WAT |
| 9 | B | Company Profile tab opens with the company details form | Owner | form shows |  / Company Profile / Your company details, typed once. Every printed paper and the app name use them. Only the owner can change them. / Company name / Printed at the top of every invoice, credit note, | **PASS** |  | 2026-12-25 21:24 WAT |
| 10 | B | Settings tabs Container Aging, Documentation sections, Workflow officers, Email Alerts, AI Governance open | Owner | each tab opens with its controls | {"Company Profile": " / Company Profile / Your company details, typed once. Every printed paper and the app name use them. Only the owner can", "General": " / General Settings / System-wide controls will appear here as they are added. / There are no general settings to config", "Container Aging": " / Container Aging / Set the lead time for due-date reminders and the thresholds used for clearing an... | **PASS** |  | 2026-12-25 21:24 WAT |
| 11 | B | Empty settings tabs have no Save button (fix 12 rule) | Owner | no Save on empty tabs | General 0 (fixed); Notifications 1 and Other Settings 1 still show a Save button but have nothing to save | **NOTE** |  | 2026-12-25 21:24 WAT |
| 12 | B | Accounting book check for a new branch | Owner | a way to add the branch to an accounting book | Only the TEST book exists, linked to Lagos and Abuja by a set-up script. No screen or API to create a book or add a branch (createDraftBook is not exposed). New branches (and Head Office) cannot get books from the app. | **FAIL** |  | 2026-12-25 21:24 WAT |
| 13 | C | Create the 12 staff users on the Users screen (11 Lagos desks + Apapa Branch Admin) | Owner | each 201 with the right desk and branch | [{"email": "rt.badmin@example.com", "http": 201, "id": 26, "authority": "branch_admin", "job": "general_staff", "branchId": 2, "workspaces": "[]"}, {"email": "rt.docs@example.com", "http": 201, "id": 27, "authority": "staff", "job": "documentation", "branchId": 2, "workspaces": "[\"documentation\"]"}, {"email": "rt.transire@example.com", "http": 201, "id": 28, "authority": "staff", "job": "operati... | **PASS** | {"users": "26-37"} | 2026-12-25 21:26 WAT |
| 14 | C | Try to create a user with an email already in use (same and capital letters) | Owner | refused both | {"same": [500, "Server error"], "capitals": [500, "Server error"]} | **FAIL** | {"created_by_mistake": []} | 2026-12-25 21:27 WAT |
| 15 | C | Each user signs in and lands on their own desk; sidebar shows only their desk | each staff user | own desk only; Branch Admins see their branch menus | {"rt.badmin": "/", "rt.docs": "/documentation", "rt.transire": "/workspace/transire", "rt.shipping": "/workspace/shipping", "rt.terminal": "/workspace/terminal-ops", "rt.pullout": "/workspace/pull-out", "rt.tmanager": "/workspace/terminal", "rt.security": "/gate", "rt.delivery": "/workspace/delivery", "rt.accounts": "/workspace/accounts", "rt.accounts2": "/workspace/accounts", "rt.apapa": "/"} | **PASS** |  | 2026-12-25 21:26 WAT |
| 16 | C | Wrong password refused | rt.docs | 401, stays on login | {"http": 401, "stillOnLogin": true} | **PASS** |  | 2026-12-25 21:26 WAT |
| 17 | C | Container prices: who sees them by default | each user | Branch Admin, Terminal Manager, Accounts yes; desks no | {"rt.badmin": true, "rt.docs": false, "rt.transire": false, "rt.tmanager": true, "rt.accounts": true, "rt.delivery": false, "rt.security": false} | **PASS** |  | 2026-12-25 21:26 WAT |
| 18 | C | Turn the Delivery user off; sign-in refused; turn back on; sign-in works | Owner / rt.delivery | off -> 401; on -> 200 | {"off": 200, "loginWhenOff": 401, "on": 200, "loginWhenOn": 200} | **PASS** |  | 2026-12-25 21:26 WAT |
| 19 | C | Edit a user's name and check it is kept | Owner | 200; new name in list | {"http": 200, "name": ["RT1225 Documentation Officer (Ada)"]} | **PASS** |  | 2026-12-25 21:26 WAT |
| 20 | C | Give accounting rights: Accounts Officer prepares/reverses; Senior Accountant posts/configures/closes (TEST book, Lagos) | Owner | 201 each | {"rt.accounts:read": 201, "rt.accounts:prepare": 201, "rt.accounts:reverse": 201, "rt.accounts2:read": 201, "rt.accounts2:post": 201, "rt.accounts2:configure": 201, "rt.accounts2:close": 201, "rt.accounts2:reopen": 201} | **PASS** |  | 2026-12-25 21:26 WAT |
| 21 | C | Workflow: add the Lagos Branch Admin as Verification Officer and Berthing Officer | Owner | saved; both listed | {"http": 200, "verification": "[\"1\", \"26\"]", "berthing": "[\"1\", \"26\"]"} | **PASS** |  | 2026-12-25 21:27 WAT |
| 22 | D | Create 3 banks on the Banks screen (Lagos): Operating (Zenith), Duty Account (GTBank), Petty Cash | Owner | 201 each, branch Lagos | {"Operating": 9, "Duty": 10, "Petty": 11} | **PASS** | {"banks": [9, 10, 11]} | 2026-12-25 21:31 WAT |
| 23 | D | Add funds: Operating 5,000,000 (RT1225-FUND-001); Duty 1,000,000 (RT1225-FUND-002) | Owner | balances go up by the exact amount | Operating statement credit 5,000,000; Duty credit 1,000,000 | **PASS** |  | 2026-12-25 21:31 WAT |
| 24 | D | Add funds again with the same reference RT1225-FUND-001 | Owner | refused | {"error":"A bank movement with reference \"RT1225-FUND-001\" already exists in this branch."} | **PASS** |  | 2026-12-25 21:31 WAT |
| 25 | D | Transfer 2,000,000 Operating -> Duty (RT1225-TRF-001) and 150,000 Operating -> Petty Cash (RT1225-TRF-002) | Owner | 201 each | [["RT1225-TRF-001", 201], ["RT1225-TRF-002", 201]] | **PASS** |  | 2026-12-25 21:31 WAT |
| 26 | D | Try to transfer 999,999 out of Petty Cash (balance 150,000) | Owner | refused: not enough money | {"error":"Not enough money in RT1225 Petty Cash: balance ₦150,000.00, payment ₦999,999.00.","code":"INSUFFICIENT_BANK_FUNDS"} | **PASS** |  | 2026-12-25 21:31 WAT |
| 27 | D | Bank statements: opening + in - out = closing for all 3 banks | Owner | Operating 0+5,000,000-2,150,000=2,850,000; Duty 0+3,000,000=3,000,000; Petty 150,000 | {"RT1225 Operating Bank (Zenith)": "Closing Balance ₦2,850,000.00 Opening: ₦0.00 Total Credits ₦5,000,000.00 Payments + Deposits + Transfers In Total Debits ₦2,150,000.00 Transfers Out Transactions 3 ", "RT1225 Duty Account (GTBank)": "Closing Balance ₦3,000,000.00 Opening: ₦0.00 Total Credits ₦3,000,000.00 Payments + Deposits + Transfers In Total Debits ₦0.00 Transfers Out Transactions 2 ", "RT12... | **PASS** |  | 2026-12-25 21:31 WAT |
| 28 | D | Bank cards on the Banks list show the balance | Owner | balance visible on each card | Cards show name, account number and code only; balance only on the statement page and the dashboard strip | **NOTE** |  | 2026-12-25 21:31 WAT |
| 29 | E | Lagos opening balances: check the book is ready for new work | Owner | opening balances verified; book ready | Version 1 verified (prepared by user 15, reviewed by user 16, 14 Oct 2026); ready=true; 28 accounts | **PASS** |  | 2026-12-25 21:33 WAT |
| 30 | E | Try opening balances for the new branch RT1225 Apapa | Owner | branch can be set up in a book | 400 'Branch is outside this book' (no way to add it, see step 12) | **FAIL** |  | 2026-12-25 21:33 WAT |
| 31 | E | Accounting periods: December 2026 is open for the test week | Owner | December open | Periods Oct, Nov, Dec 2026 all 'open' | **PASS** |  | 2026-12-25 21:33 WAT |
| 32 | E | Senior Accountant opens Opening Balances and Trial Balance; sees only the Lagos book scope | rt.accounts2 | pages open; book listed | Both pages open with the TEST book; no API errors | **PASS** |  | 2026-12-25 21:33 WAT |
| 33 | E | Accounts Officer can read book options; Documentation user is refused | rt.accounts / rt.docs | accounts 200; docs 403 | accounts 200 (Lagos only); docs 403 | **PASS** |  | 2026-12-25 21:33 WAT |
| 34 | E | Accounting Access screen lists the new grants with reasons | Owner | RT1225 grants visible with reason and giver | Screen opens, lists rights per person with reason and 'given by' | **PASS** |  | 2026-12-25 21:33 WAT |
| 35 | E | Chart of accounts has a place for each new bank | Owner | each bank can map to a bank account in the book | Chart has 1010 'Bank accounts (one subaccount per bank)' and 1011 for an older test bank only; no sub-accounts for banks 9/10/11 yet. Checked again in Part M when posting. | **NOTE** |  | 2026-12-25 21:33 WAT |
| 36 | F | Branch Admin creates 4 customers with agreed rates (Steady 450k, Bank Payer 380k, Over Payer 300k, Bad Payer 250k) | rt.badmin | 201 each, Lagos, rates saved | {"RT1225 Steady Importers Ltd": [14, 450000], "RT1225 Bank Payer Foods Ltd": [15, 380000], "RT1225 Over Payer Pharma Ltd": [16, 300000], "RT1225 Bad Payer Traders": [17, 250000]} | **PASS** | {"clients": [14, 15, 16, 17]} | 2026-12-25 21:57 WAT |
| 37 | F | Add Client button now opens a menu (single form, bulk Excel, template) | rt.badmin | form opens | Menu: Add New Client / Bulk Upload Excel / Download Template; form opens from the first choice | **PASS** |  | 2026-12-25 21:57 WAT |
| 38 | F | Create a second customer with exactly the same name 'RT1225 Steady Importers Ltd' | rt.badmin | refused or warned (two customers with one name cause mix-ups) | {"http": 201, "id": 18} | **FAIL** | {"client": 18} | 2026-12-25 21:57 WAT |
| 38b | F | Rename the duplicate customers so the dropdown is usable (real-office workaround) | Owner | 200 | {"18": 200, "21": 200} | **PASS** |  | 2026-12-25 22:17 WAT |
| 39 | F | Edit customer A's phone on the client page (inline edit) and reload | rt.badmin | saved and kept | {"http": 200, "phone": "+2348000012299", "kept": true} | **PASS** |  | 2026-12-25 21:57 WAT |
| 40 | F | Wallet deposits: A 1,500,000 + 500,000 by transfer into Operating; C 200,000 | rt.badmin | 201 each; bank goes up | [["RT1225-DEP-A1", 201], ["RT1225-DEP-A2", 201], ["RT1225-DEP-C1", 201]] | **PASS** |  | 2026-12-25 21:57 WAT |
| 41 | F | Deposit again with reference RT1225-DEP-A1 | rt.badmin | refused | {"error":"A deposit with reference \"RT1225-DEP-A1\" already exists in this branch.","code":"DUPLICATE_DEPOSIT_REFERENCE"} | **PASS** |  | 2026-12-25 21:57 WAT |
| 42 | F | Wallet figures by hand: A deposited 2,000,000, unused 2,000,000, owes 0; C 200,000; B and D 0 | Owner | match | {"14": [2000000, 2000000, 0, 2000000], "15": [0, 0, 0, 0], "16": [200000, 200000, 0, 200000], "17": [0, 0, 0, 0]} | **PASS** |  | 2026-12-25 21:57 WAT |
| 43 | F | Operating bank after deposits = 2,850,000 + 2,200,000 | Owner | 5,050,000 | 5050000 | **PASS** |  | 2026-12-25 21:57 WAT |
| 44 | F | Bulk upload customers from Excel (2 new rows, 1 repeated row, 1 row with no name) | rt.badmin | 2 created, repeated row skipped, no-name row refused | {"upload": "{\"created\":3,\"duplicates\":[],\"errors\":[]}", "created": [[21, "RT1225 Bulk Client One Ltd"], [20, "RT1225 Bulk Client Two Ltd"], [19, "RT1225 Bulk Client One Ltd"]]} | **FAIL** | {"clients": [21, 20, 19]} | 2026-12-25 21:57 WAT |
| 45 | F | Bulk upload template has a column for the agreed clearing rate | rt.badmin | rate column | Template columns: CLIENT NAME, CONTACT PERSON, EMAIL, PHONE, ADDRESS, NOTES (no rate) | **NOTE** |  | 2026-12-25 21:57 WAT |
| 46 | G | Branch Admin looks for 'Add Container' on the Containers page | rt.badmin | Branch manager can register a container by hand | No Add Container button: only Owner/Admin (isAdmin) can add by hand; Branch Admin can only upload, and only after the Owner turns on 'can upload' | **FAIL** |  | 2026-12-25 22:38 WAT |
| 47 | G | Branch Admin opens Upload Data from the sidebar | rt.badmin | page opens | Sidebar shows Upload Data but the page sends the Branch Admin back to the dashboard until the Owner turns on 'can upload' on the user; after turning it on, the page opens | **NOTE** |  | 2026-12-25 22:38 WAT |
| 48 | G | Owner adds 5 containers by hand in Lagos; choosing the customer fills the price from the agreed rate; one price typed over (260,000) | Owner | 201 each; price = customer rate unless typed | {"RTCU1225001": [48, "450000", 450000], "RTCU1225002": [49, "450000", 450000], "RTCU1225003": [50, "380000", 380000], "RTCU1225004": [51, "250000", 260000], "RTCU1225010": [52, "450000", 450000]} | **PASS** | {"containers": [48, 49, 50, 51, 52]} | 2026-12-25 22:38 WAT |
| 49 | G | Two containers on one bill of lading (RTBL1225A: RTCU1225001 + 002) | Owner | both saved under one B/L | Both created, same B/L, same shipment | **PASS** |  | 2026-12-25 22:38 WAT |
| 50 | G | Add a container number that already exists under the same B/L | Owner | refused | [409, "{'error': 'This container already exists under this B/L. Open the existing visit instead.'}"] | **PASS** |  | 2026-12-25 22:38 WAT |
| 51 | G | Excel upload, Customer-Linked mode (client B): 2 new, 1 repeated row, 1 existing container, 1 row with no container number | rt.badmin | 2 new created; repeat, existing and bad rows skipped | {"preview": "row1 and row3 both marked 'Duplicate in file'; existing and no-number rows skipped", "result": "{\"created\":1,\"duplicates\":[],\"errors\":[]}"} | **FAIL** |  | 2026-12-25 22:38 WAT |
| 52 | G | Re-upload the lost container RTCU1225005 on its own | rt.badmin | created | created (container 58) | **PASS** | {"container": 58} | 2026-12-25 22:38 WAT |
| 53 | G | CSV upload, General mode (customers by name): 3 containers for Over Payer and Bad Payer | rt.badmin | 3 created and linked to the named customers | {"result": "{\"created\":3,\"duplicates\":[],\"errors\":[]}", "linked": "No: clientId empty although the names match existing customers exactly"} | **FAIL** | {"containers": [55, 56, 57]} | 2026-12-25 22:38 WAT |
| 54 | G | Uploaded containers take the customer's agreed rate | rt.badmin | price = agreed rate (as in the hand form, fix 20) | All uploaded containers saved with price 0 (Customer-Linked mode too); each had to be edited by hand | **FAIL** |  | 2026-12-25 22:38 WAT |
| 55 | G | Owner links an uploaded container to its customer (Link to Client); the other container on the same B/L follows | Owner | linked | {"ui": "200 updatedContainers 2 (55+56)", "57": "linked 200"} | **PASS** |  | 2026-12-25 22:38 WAT |
| 56 | G | Edit Details: change price and vessel; reload | Owner | saved and kept | container 54 price 380,000, vessel 'V. 12A' kept after reload | **PASS** |  | 2026-12-25 22:38 WAT |
| 57 | G | Fix remaining upload prices (56 300k, 57 250k, 58 380k) | Owner | 200 | {"56": 200, "57": 200, "58": 200} | **PASS** |  | 2026-12-25 22:38 WAT |
| 58 | G | Documentation user tries to verify a container | rt.docs | refused (only Verification Officer) | [403, "{'error': 'Only an assigned Verification Officer (christian ifeanyi, RT1225 Branch Admin Lagos) can verify this container.'}"] | **PASS** |  | 2026-12-25 22:38 WAT |
| 59 | G | Verification Officer (Branch Admin) verifies all 10 containers (one on screen with 'Verify Container') | rt.badmin | each moves to Registered | {"49": "registered", "50": "registered", "51": "registered", "52": "registered", "54": "registered", "55": "registered", "56": "registered", "57": "registered", "58": "registered", "48": "200 (screen)"} | **PASS** |  | 2026-12-25 22:38 WAT |
| 60 | G | Container print page | Owner | prints details | Prints; header says 'Your company name - Company details are not set' (owner still to type company details) | **PASS** |  | 2026-12-25 22:38 WAT |
| 61 | G | Search containers by B/L on the list | Owner | finds the B/L's containers | RTBL1225A -> RTCU1225001, 002 (and 010 on RTBL1225A2) | **PASS** |  | 2026-12-25 22:38 WAT |
| 62 | H | Documentation desk lists all 10 new containers for the Documentation Officer | rt.docs | all 10 listed | All 10 RTCU1225 containers listed as Registered with 0 days | **PASS** |  | 2026-12-25 22:41 WAT |
| 63 | H | Save progress without a PAAR number (stage owner, PAAR ETA, delay reason) on RTCU1225009 | rt.docs | saved; job stays on the desk | {"http": 200, "stillActive": true} | **PASS** |  | 2026-12-25 22:41 WAT |
| 64 | H | Enter PAAR number, release date and duty assessment for 9 containers ('Save & Submit') | rt.docs | each 200; job moves to duty payment | {"RTCU1225001": [200, "1200000"], "RTCU1225002": [200, "1200000"], "RTCU1225003": [200, "650000"], "RTCU1225004": [200, "500000"], "RTCU1225005": [200, "900000"], "RTCU1225006": [200, "900000"], "RTCU1225007": [200, "400000"], "RTCU1225008": [200, "400000"], "RTCU1225009": [200, "700000"]} | **PASS** |  | 2026-12-25 22:41 WAT |
| 65 | H | Idle container RTCU1225010 left on the desk (for aging alerts) | rt.docs | stays Active | Still listed as Active (Registered) | **PASS** |  | 2026-12-25 22:41 WAT |
| 66 | H | Container status after documentation | Owner | duty payment stage | {"RTCU1225009": ["duty_payment", "PAAR/RT1225/0009", null], "RTCU1225008": ["duty_payment", "PAAR/RT1225/0008", null], "RTCU1225007": ["duty_payment", "PAAR/RT1225/0007", null], "RTCU1225006": ["duty_payment", "PAAR/RT1225/0006", null], "RTCU1225005": ["duty_payment", "PAAR/RT1225/0005", null], "RTCU1225004": ["duty_payment", "PAAR/RT1225/0004", null], "RTCU1225003": ["duty_payment", "PAAR/RT1225/... | **PASS** |  | 2026-12-25 22:41 WAT |
| 67 | H | Upload a PDF and a photo on the container's Documents tab (Documentation Officer and Branch Admin) | rt.docs / rt.badmin | 201 each; files listed | 4 uploads 201 (documents 17-20) on container 48; readiness checklist says 'Not configured' | **PASS** | {"documents": [17, 18, 19, 20]} | 2026-12-25 22:41 WAT |
| 68 | H | Documentation Officer can open the full container page | rt.docs | desk users see only what they need | Opens /containers/48 with a 'Create Invoice' button visible (prices hidden). Checked again in Part O. | **NOTE** |  | 2026-12-25 22:41 WAT |
| 69 | I | Owner adds 2,000,000 capital to Operating and moves 4,000,000 to the Duty Account | Owner | Operating 5,050,000+2,000,000-4,000,000=3,050,000; Duty 3,000,000+4,000,000=7,000,000 | {"fund": 201, "transfer": 201, "balances": {"10": 7000000, "9": 3050000, "11": 150000}} | **PASS** |  | 2026-12-25 22:42 WAT |
| 70 | I | Accounts Officer pays duty on the Duty Payments screen from the Duty Account for 9 containers (one paid in two parts: 400,000 + 250,000) | rt.accounts | 200 each; outstanding falls to 0 | [["RTCU1225001", "1200000", 200], ["RTCU1225002", "1200000", 200], ["RTCU1225003", "400000", 200], ["RTCU1225003", "250000", 200], ["RTCU1225004", "500000", 200], ["RTCU1225005", "900000", 200], ["RTCU1225006", "900000", 200], ["RTCU1225007", "400000", 200], ["RTCU1225008", "400000", 200], ["RTCU1225009", "700000", 200]] | **PASS** |  | 2026-12-25 22:44 WAT |
| 71 | I | Try to pay 700,000 duty from Petty Cash (balance 150,000) | rt.accounts | refused: not enough money | {"error":"Not enough money in RT1225 Petty Cash: balance ₦150,000.00, payment ₦700,000.00."} | **PASS** |  | 2026-12-25 22:44 WAT |
| 72 | I | Containers move to the Transire desk by themselves once duty is fully paid | system | all 9 at transire_processing | All 9 at transire_processing; idle RTCU1225010 still registered | **PASS** |  | 2026-12-25 22:44 WAT |
| 73 | I | Duty Account after duty: 7,000,000 - 6,850,000 | Owner | 150,000 | 150,000 | **PASS** |  | 2026-12-25 22:44 WAT |
| 74 | I | Pay more duty on a fully paid container | rt.accounts | refused | {'error': 'Duty is already fully paid for this container.'} | **PASS** |  | 2026-12-25 22:44 WAT |
| 75 | I | Reverse the RTCU1225002 duty payment with a reason (wrong account) | rt.accounts | 200; bank +1,200,000; original kept | {"http": 200, "duty account": "150,000 -> 1,350,000"} | **PASS** |  | 2026-12-25 22:44 WAT |
| 76 | I | Re-pay RTCU1225002 using a reference already used on RTCU1225001 | rt.accounts | refused (repeated reference) | [200, "{'containerId': 49, 'containerNumber': 'RTCU1225002', 'blNumber': 'RTBL1225A', 'customerName': 'RT1225 Steady Importers Ltd', 'status': 'transire_processing', 'duty': 1200000, 'dutyPaid': 1200000, 'du"] | **FAIL** |  | 2026-12-25 22:44 WAT |
| 77 | I | Re-pay RTCU1225002 with a new reference (after step 76) | rt.accounts | not needed: step 76 already re-paid it; app should refuse for lack of money | 409 'Not enough money in Duty Account: balance 150,000' - correct, because step 76 had already re-paid the duty. Duty Account 150,000 matches paper (7,000,000 - 6,850,000 - 1,200,000 + 1,200,000) | **PASS** |  | 2026-12-25 22:45 WAT |
| 78 | I | Container stage after a duty reversal | system | job held or warned while duty is unpaid | RTCU1225002 stayed at Transire while its duty showed 'unpaid' (no warning on the desk); re-paid straight after | **NOTE** |  | 2026-12-25 22:44 WAT |
| 79 | I | Transire, Shipping (DO), Terminal (TDO) and Pull-out officers each open their desk, add a delay note and release RTCU1225001 on screen | 4 desk users | each 200 | {"/workspace/transire": {"listed": 1, "delay": 200, "release": 200}, "/workspace/shipping": {"listed": 1, "delay": 200, "release": 200}, "/workspace/terminal-ops": {"listed": 1, "delay": 200, "release": 200}, "/workspace/pull-out": {"listed": 1, "delay": 200, "release": 200}} | **PASS** |  | 2026-12-25 22:50 WAT |
| 80 | I | 'Stage owner' Save on the desks | desk users | saves who is responsible | The Save next to 'Officer or staff name' sent no request my script could see (no stage-action call). Owner name not confirmed saved. | **NOTE** |  | 2026-12-25 22:50 WAT |
| 81 | I | Desk releases for the other 8 containers (4 desks each) | desk users | 200 each | {"49": [200, 200, 200, 200], "50": [200, 200, 200, 200], "51": [200, 200, 200, 200], "58": [200, 200, 200, 200], "54": [200, 200, 200, 200], "55": [200, 200, 200, 200], "56": [200, 200, 200, 200], "57": [200, 200, 200, 200]} | **PASS** |  | 2026-12-25 22:50 WAT |
| 82 | I | Wrong desk: Shipping user releases Transire; Documentation user releases DO | rt.shipping / rt.docs | refused 403 | {"shipping_on_transire": [403, "{'error': 'You do not have access to this operational workspace.'}"], "docs_on_shipping": [403, "{'error': 'You do not have access to this operational workspace.'}"]} | **PASS** |  | 2026-12-25 22:50 WAT |
| 83 | I | Pull-out before TDO is released; Transire released twice | rt.pullout / rt.transire | refused 409 | {"pullout_before_tdo": [409, "{'error': 'Pull-Out cannot be submitted until Terminal/TDO is submitted.'}"], "transire_twice": [409, "{'error': 'Transire has already been released.'}"]} | **PASS** |  | 2026-12-25 22:50 WAT |
| 84 | I | Transire desk shows the idle container RTCU1225010 (no papers, no duty yet) | rt.transire | desk works in parallel for verified jobs | Listed. Page says 'Manage Transire work independently for verified jobs' so this is by design | **NOTE** |  | 2026-12-25 22:50 WAT |
| 85 | I | Gate Security tries Gate-Out before the job reaches Delivery | rt.security | button disabled | blocked: Record Gate-Out disabled | **PASS** |  | 2026-12-25 22:50 WAT |
| 86 | I | Terminal Manager and Gate Security take RTCU1225001 on screen: Move to Gate-In, Record Gate-In, Examination, Final Release, Confirm Final Release, Delivery, Record Gate-Out | rt.tmanager / rt.security | each 200; job at Delivery with gate-in, release and gate-out dates | {"tmMoveToGateIn": "Move to Gate-In 200", "secGateIn": "Record Gate-In 200", "tmSubmitExam": "Submit to Examination 200", "tmSubmitFinal": "Submit to Final Release 200", "tmConfirmFinal": "Confirm Final Release 200", "tmSubmitDelivery": "Submit to Delivery 200", "secGateOut": "Record Gate-Out 200"} | **PASS** |  | 2026-12-25 22:50 WAT |
| 87 | I | Same chain for 7 more containers; Gate Security tries the Terminal Manager's stage move | rt.tmanager / rt.security | 200s; security refused | {"chains": {"49": [["gate_in status", 200], ["gate-in", 200], ["exam", 200], ["final", 200], ["confirm", 200], ["delivery", 200], ["gate-out", 200]], "50": [["gate_in status", 200], ["gate-in", 200], ["exam", 200], ["final", 200], ["confirm", 200], ["delivery", 200], ["gate-out", 200]], "51": [["gate_in status", 200], ["gate-in", 200], ["exam", 200], ["final", 200], ["confirm", 200], ["delivery", ... | **PASS** |  | 2026-12-25 22:50 WAT |
| 88 | I | Hold RTCU1225005 at Examination (Customs 100% exam), then release it | rt.tmanager | held, reason recorded, then released | {"held_at": "examination", "reason": 200, "release": [["final", 200], ["confirm", 200], ["delivery", 200], ["gate-out", 200]]} | **PASS** |  | 2026-12-25 22:50 WAT |
| 89 | I | A real 'Hold' button at Examination | rt.tmanager | a clear hold/unhold control | No hold button: the hold was shown only by leaving the job at Examination and recording a delay reason. Stage notes API PUT does not exist (404). | **NOTE** |  | 2026-12-25 22:50 WAT |
| 90 | I | Container Timeline tab after the whole journey | Owner | shows each step (duty, desks, gate) | Timeline has only 1 event ('Stage owner set'); the Audit Trail has all 24 events (duty, desks, gate-in/out, releases) | **FAIL** |  | 2026-12-25 22:50 WAT |
| 91 | I | My Tasks for Terminal Manager and Delivery | rt.tmanager / rt.delivery | jobs waiting for them | My Tasks opens but 'dailyQueue' and 'assignedContainers' are empty although jobs were waiting on their desks | **NOTE** |  | 2026-12-25 22:50 WAT |
| 92 | I | Profit alerts after duty is paid | system | duty counted as money to collect from the customer, not a loss | {"alerts": ["Negative profit: RTCU1225003 (RT1225 Bank Payer Foods Ltd) — ₦-270,000.00", "Negative profit: RTCU1225009 (RT1225 Bad Payer Traders) — ₦-450,000.00", "Negative profit: RTCU1225005 (RT1225 Bank Payer Foods Ltd) — ₦-520,000.00", "Negative profit: RTCU1225001 (RT1225 Steady Importers Ltd) — ₦-750,000.00"], "explain": "Clearing fee minus duty = negative profit. Checked again in Part L (do... | **NOTE** |  | 2026-12-25 22:50 WAT |
| 93 | J | Delivery officer opens Operations for RTCU1225001 and fills Delivery Execution (driver, phone, truck, dispatch officer, time, location, offloading, delivered date, empty-return due date) | rt.delivery | saved 200 | 200 'Delivery execution saved' | **PASS** |  | 2026-12-25 22:52 WAT |
| 94 | J | Mark as Closed before the empty return date and container card (EIR) are entered | rt.delivery | not allowed | Button disabled on screen; API close refused 409: '{'error': 'This job cannot be closed yet. Record the date the empty container was returned to the shipping lin' | **PASS** |  | 2026-12-25 22:52 WAT |
| 95 | J | Enter return date, 'returned from Delivery place' and EIR number, then Mark as Closed on the Delivery desk | rt.delivery | saved and closed; shows under Closed | save 200, close 200, listed under Closed | **PASS** |  | 2026-12-25 22:52 WAT |
| 96 | J | Deliver, enter EIR and close 7 more containers (2 returned from Terminal) | rt.delivery | 200 each; status closed | {"49": [200, 200, ""], "50": [200, 200, ""], "51": [200, 200, ""], "54": [200, 200, ""], "55": [200, 200, ""], "56": [200, 200, ""], "58": [200, 200, ""]} | **PASS** |  | 2026-12-25 22:52 WAT |
| 97 | J | Gate Security records Empty Gate-In and Empty Gate-Out to Port for RTCU1225004 (returned via terminal) | rt.security | 200 each | [200, 200] | **PASS** |  | 2026-12-25 22:52 WAT |
| 98 | J | RTCU1225009 delivered but empty not returned, due date 20 Dec passed | system | overdue alert | Empty container return overdue by 5 days: RTCU1225009 (RT1225 Bad Payer Traders) — empty return not yet recorded | **PASS** |  | 2026-12-25 22:52 WAT |
| 99 | J | Delivery report (analytics deliveries): 9 RT1225 rows; clearing fees total | Owner | paper 450+450+380+260+380+300+300+250+380 = 3,150,000 | {"rows": 9, "total": 3150000.0} | **PASS** |  | 2026-12-25 22:52 WAT |
| 100 | J | Delivery officer tries invoices and banks | rt.delivery | refused 403 | [403, 403] | **PASS** |  | 2026-12-25 22:52 WAT |
