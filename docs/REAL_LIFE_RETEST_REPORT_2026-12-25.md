# Real-life full retest – final report (25 December 2026)

Written 25 Dec 2026, 23:20 WAT. Live app: https://donclimaxmanagementapp.com (running version `98258bb`).
All data used is TEST data with the label `RT1225`. No code was changed during the test.

Full step-by-step results: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md` (results table).
Proof files: `docs/evidence/2026-12-25-retest-part-A.json` to `...-part-P.json`, and the hand workings in
`docs/evidence/2026-12-25-retest-paper-totals.md`.
Every fault and note, numbered: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.

## 1. What I did (the short story)

I used the app like a real Lagos clearing office for one full day, from start to finish:

- **Set-up:** made a new branch, 12 staff (one for each desk), 3 banks (Operating, Duty, Petty Cash),
  put owner money in and moved money between banks.
- **Customers:** made 4 customers (one who pays well, one who pays part by bank, one who pays too much,
  one who does not pay), plus a bulk Excel upload. Customers A and C put money into their wallets.
- **Containers:** 10 containers. 5 typed by hand and 5 uploaded from Excel and CSV. All were checked by the
  Verification Officer.
- **Desks:** Documentation entered PAAR and duty. Accounts paid the duty from the Duty bank (including one
  mistake reversed and paid again). Then the work went through Transire, Shipping (DO), Terminal (TDO),
  Pull-out, Terminal Manager (one container held at examination), Gate In and Out, Delivery, and empty
  return with the container card (EIR).
- **Costs:** desk staff entered costs. Approvals were done, including one sent back and corrected. I paid
  container costs, ran payment schedules (full, part, refused, overdue) and paid office expenses.
- **Invoices:** 7 made and 1 draft deleted. Customer A paid from the wallet plus the bank. Customer B paid
  part, and a bounced payment was reversed. Customer C paid too much (kept as credit). Customer D got a
  credit note, paid part, and the rest was written off.
- **Accounting books:** one accountant prepared about 55 items and a second accountant posted them. I
  also made a manual journal, a wrong journal and its reversal, and pulled the trial balance, ledger,
  balance sheet, management accounts and tax register.
- **Reports and safety:** opened 32 report and print pages. I checked what each desk user can and cannot
  see, a user switched off while logged in, and phone-size screens.
- **Finish:** switched off the 12 test users and the 2 test branches. Nothing was deleted.

## 2. Score

**180 steps: 123 PASS, 29 FAIL, 28 NOTE.**

| Part | What | PASS | FAIL | NOTE |
| --- | --- | --- | --- | --- |
| A | Start | 3 | 0 | 1 |
| B | Branches and settings | 5 | 2 | 1 |
| C | Users | 8 | 1 | 0 |
| D | Banks and money in | 6 | 0 | 1 |
| E | Books and opening | 5 | 1 | 1 |
| F | Customers and wallets | 8 | 2 | 1 |
| G | Containers in | 11 | 4 | 1 |
| H | Documentation | 6 | 0 | 1 |
| I | Duty and desks | 16 | 2 | 6 |
| J | Gate, delivery, empty return | 8 | 0 | 0 |
| K | Costs, approvals, payments | 13 | 6 | 4 |
| L | Invoices and money in | 10 | 6 | 4 |
| M | Accounting books | 12 | 3 | 3 |
| N | Reports and prints | 5 | 0 | 3 |
| O | Access and phone | 5 | 2 | 0 |
| P | Finish | 2 | 0 | 1 |

## 3. Did the money add up? (checked by hand)

Yes, every figure the app could record matched my hand workings.

- **Banks:** Operating 4,999,500, Duty 150,000 and Petty Cash 85,000. Each one equals my running sum.
  - Duty: 7,000,000 − 6,850,000 duty = 150,000.
- **Duty:** 9 containers, 6,850,000 in total. The app's "outstanding" went to 0.
- **Container 48 cost:** 1,438,000 (1,200,000 duty + 120,000 + 58,000 + 45,000 + 15,000). This matches.
- **Delivery report:** fees 3,150,000. This matches.
- **Money still owed (receivables):** 4,134,250.
  - "Current": 1,517,250.
  - "1–30 days late": 2,617,000.
  - This matches.
- **Trial balance for 25 Dec:** all 28 accounts equal my hand figures, and debits = credits (42,597,250).
- **Cash flow:** each bank's movement plus its transfers equals the real bank balance.
- **The book's bank is ₦190,000 different from the real Operating bank.** That is exactly Customer D's
  300,000 receipt minus 110,000 of delivery costs. Both could not be posted (fix-list RT-48 and RT-49; points 4 and 5 below).

## 4. The most important faults (fix before launch)

Put simply: the day's work can be done, but some things would hurt a real office.

**Money and tax**
1. **VAT is charged on customs duty you pass back to the customer.** An invoice line cannot be marked
   "no VAT". You must fix VAT by hand, and then:
   - the printed invoice shows a strange rate (2.0%);
   - the VAT report for FIRS counts duty as taxable sales (steps 126, 128, 142).
   The accounting part already does this correctly, with a tax code for each line.
2. **The same payment reference can be used twice** for duty, container costs and invoice payments
   (steps 76, 110, 134). Customer deposits already refuse it.
3. **Invoices quietly use the customer's agreed rate instead of the container price** typed by staff
   (step 138).
4. **An invoice can get a credit note or write-off before it is posted to the books, and then it can
   never be posted** (step 150). Its payment cannot be posted either.
5. **Delivery and operations container costs cannot be posted to the books** (step 152).
6. **There is still no screen for posting to the books** (step 144, known fix 28). I posted through the
   app's server. You asked me to remember to rerun this on screen once that screen is built.

**Who can do what**

7. **The Branch Admin is stuck in many places:**
   - cannot add a container by hand;
   - cannot enter costs;
   - is sent away from the Container Payments, Overhead and Approvals screens;
   - has no Apply Deposit, Credit Note or Apply Credit buttons;
   - yet the server lets them do most of these (steps 46, 103, 123, 130).
8. **The Accounts Officer cannot pay container costs, reverse an invoice payment or add a customer
   deposit** (steps 108, 133, 136).
9. **Prices leak:**
   - the Terminal Manager's container list shows prices although "see prices" is off;
   - the delivery figures page gives every desk user the fees and total revenue (steps 172, 173).

**Uploads and duplicates**

10. **Uploaded containers:**
    - get price 0;
    - "General" mode does not link them to customers with the same name;
    - a repeated row in Excel loses both copies (steps 51, 53, 54).
11. **Repeated names:** a repeated email (user) or overhead category name gives "Server error" (500).
    Repeated customer names and repeated branch short codes are accepted (steps 6, 14, 38, 44, 121).
12. **An empty cost section can be submitted and approved.** It then locks and has to be unlocked
    (step 104).
13. **The container Timeline tab shows almost nothing.** The Audit Trail has everything (step 90).
14. **The books cannot take new branches or new banks:** there is no screen to add a branch to a book or
    a bank line to the chart (steps 12, 30, 145).

The full list, with all 57 faults and notes numbered RT-1 to RT-57, is in
`docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.

## 5. What worked very well

- The desks run in the right order and refuse wrong steps:
  - the wrong desk gets 403;
  - pull-out is refused before TDO;
  - nothing can be released twice;
  - gate-out stays greyed out until Delivery;
  - a job cannot close without the EIR, both on screen and on the server.
- Bank safety: no payment can take a bank below zero (duty, container costs, transfers).
- Payment schedules:
  - only the MD approves;
  - payment before approval is refused;
  - paying more than approved is refused;
  - overdue schedules show in their own group.
- Accounting:
  - the two-person rule works (the preparer cannot post);
  - items can be returned and corrected;
  - unbalanced journals are refused;
  - reversals work once only;
  - reports show honest warnings and a list of what is missing.
- Alerts: "empty return overdue by 5 days" fired. Switching a user off ends their session at once.
- Phone screens fit. Every report and print opened without an error.

## 6. Notes for the owner to decide (not faults yet)

- Duty billed to customers goes into income, and the duty paid sits in expenses. The totals are right,
  but both look bigger. Should duty go to "recoverable disbursements" instead (step 160)?
- "Negative profit" alerts count duty as a loss until the customer is invoiced (step 92).
- There is no real "Hold" button at examination (step 89). My Tasks is empty for desk staff (step 91).
- A customer who pays too much cannot be recorded in one go. Staff must split it into invoice payment
  plus wallet deposit (step 135).
- The Payment Schedules page first looks empty until a tab is clicked (step 117).
- Every print still says "Company details are not set". The owner needs to type the company details
  before launch.

## 7. What is left after this test

- The owner decides which faults to fix, and in what order. Nothing is fixed yet.
- Rerun the posting on screen once the posting screen (fix 28) is built.
- Test-data tidy-up before launch (clean start with a backup), which needs owner approval.
- Email, WhatsApp and AI stay on hold.

## 8. State of the live app after the test

- Test users 26–37 are **off**. Test branches 6 (RT1225 Apapa) and 7 (RT1225 Duplicate Code) are **off**.
- All RT1225 customers, containers, invoices, payments and journals are still there as test records.
  Nothing was deleted.
- Container RTCU1225009 is still at Delivery (empty not returned, on purpose). RTCU1225010 is still
  Registered (idle, on purpose).
- No passwords or secrets were written to any file.
