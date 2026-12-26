# Fix plan from the real-life retest (written 2026-12-25, 23:40 WAT)

This plan puts the faults from section 4 of `docs/REAL_LIFE_RETEST_REPORT_2026-12-25.md`
(and the matching RT numbers in `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`) into **batches**,
so they can be fixed **one batch at a time**.

It is a plan only: **no code has been changed.** The owner asked on 2026-12-25 for the work to
be "programmed" batch by batch. Owner rules still apply. Explain first, wait for the owner's
"yes", then change.

## How every batch is done (the same recipe as before)

1. **Explain** the batch in plain words: what is broken, what will change, and which files.
2. **Owner "yes"** to build it. No "yes", no change.
3. **Build** on the work branch `claude/adoring-turing-j560dj` only.
4. **Check before going live:**
   - run `pnpm run typecheck`, the build, and the automated tests for that area;
   - add a small automated test for each fix where possible.
5. **Owner "yes" to go live:** merge into `master` through a pull request. Railway rebuilds the site.
6. **Retest live:**
   - repeat the exact retest steps that failed;
   - the test users and branches are turned on only for the retest, then turned off again.
7. **Update the records:**
   - fix list status FIXED with the commit;
   - PROJECT_STATE, session summary, test register and evidence.

Then move to the next batch. One batch goes live at a time, so if something goes wrong
we know exactly which change caused it.

## Already settled while checking the code (no fix needed)

| RT | What the retest saw | Why it is not a fault |
| --- | --- | --- |
| RT-55 | The Terminal Manager's container list shows prices | Owner decision D2 (2026-12-22): Admins, **Terminal Managers** and Accounts see prices by default. The code does exactly this. Marked **BY DESIGN**. |
| RT-54 | Prints say "Company details are not set" | Not code. The owner types the company details in Settings → Company Profile before launch. |

## Owner questions (ANSWERED 2026-12-26 00:27 WAT: owner accepted all six recommendations and approved building and going live batch by batch)

| # | Question | My recommendation | Batch |
| --- | --- | --- | --- |
| Q1 | When an invoice is made, should the customs duty the company paid for that container be **added automatically** as a "no VAT" line? | **Yes, add it automatically, marked "no VAT, reimbursable"**. Staff can remove it. | 1 |
| Q2 | If the price typed on the container differs from the customer's agreed rate, which goes on the invoice? | **The container price.** The agreed rate only fills the container price when it is first entered (this already works). | 1 |
| Q3 | Repeated customer name in the same branch: refuse it or only warn? | **Refuse** an exact repeat in the same branch, with a clear message. | 2 |
| Q4 | Should the **Accounts Officer** be able to: (a) pay container costs, (b) add customer deposits, (c) reverse an invoice payment? | (a) **Yes**, (b) **Yes**, (c) **No**. Keep reversals with the Branch Admin/Owner, so two people are involved. | 3 |
| Q5 | Should the Branch Admin be able to **unlock costs that were already approved** (RT-28)? | **No, Owner only**. An approved cost should be hard to change. | 5 |
| Q6 | Reimbursable duty in the books: post it to "Recoverable client disbursements" instead of income and expense (RT-51)? | **Yes.** Then income shows only the real fees. | 6 |

## Batch 1: Invoice money and VAT (highest: wrong tax figures)

| RT | Fault | What will change |
| --- | --- | --- |
| RT-37 | VAT is charged on duty passed back to the customer | Each invoice line gets a **"no VAT"** mark. VAT is worked out only on lines without it. |
| RT-36 | Duty paid is not on the invoice | Duty paid for each container is added as a "no VAT, reimbursable" line (if Q1 = yes). |
| RT-38 | Print shows "VAT (2.0%)" | The print shows the real rate (7.5%) and which lines are VAT-free. |
| RT-44 | VAT summary for FIRS counts duty as taxable and shows 2.4% | Taxable turnover = only the lines that carry VAT. Duty is shown separately as "outside VAT". |
| RT-43 | Invoice silently uses the agreed rate instead of the container price | Use the container price (if Q2 = container price), or show a clear message when they differ. |

- **Where:**
  - database: one new yes/no column on invoice lines, added safely, with old lines treated as "VAT applies";
  - `routes/invoices.ts`;
  - the invoice screen and invoice print;
  - the VAT summary report;
  - the accounting invoice posting, so its per-line tax code follows the new mark.
- **Size:** large.
- **Retest:** steps 125, 126, 128, 138, 142, with a new invoice.

## Batch 2: Repeats that should be refused, and "Server error" messages

| RT | Fault | What will change |
| --- | --- | --- |
| RT-18 | Same duty payment reference used on two containers | Refused: "This reference is already used" (same rule as customer deposits). |
| RT-30 | Same container cost payment reference used twice | Refused, as above. |
| RT-41 | Same invoice payment reference used twice | Refused, as above. |
| RT-5 | Repeated user email gives "Server error" | Clear message: "This email is already used" (any capital letters). |
| RT-34 | Repeated overhead category gives "Server error" | Clear message: "This category already exists". |
| RT-9, RT-10 | Same customer name accepted (by hand and by Excel) | Refused in the same branch (Q3); the Excel upload lists it under "duplicates". |
| RT-2 | Two branches with the same short code | Refused: short codes must be different. |

- **Where:** duty-payments, container-expenses, invoices, users, overhead-expenses, clients and branches routes.
- **Size:** medium.
- **Retest:** steps 6, 14, 38, 44, 76, 110, 121, 134.

## Batch 3: Who can do what

| RT | Fault | What will change |
| --- | --- | --- |
| RT-12 | Branch Admin has no "Add Container" button | Button shown to the Branch Admin (the server already allows it). |
| RT-26 | Branch Admin cannot enter costs | Branch Admin may edit cost sections. |
| RT-35 | Branch Admin is sent away from Container Payments, Overhead and Approvals | These screens open for the Branch Admin (the server already allows them). |
| RT-39 | Branch Admin lacks Apply Deposit, Credit Note and Apply Credit buttons | Buttons shown to the Branch Admin (the server already allows them). |
| RT-13 | Upload page sends the Branch Admin away unless "can upload" is ticked | The sidebar hides "Upload Data" when it is not allowed, so there is no dead link. |
| RT-29, RT-40 | Accounts Officer cannot pay container costs, add deposits or reverse payments | As answered in Q4. |
| RT-56 | Every desk user sees fees and revenue on the delivery figures | Money figures are removed for users who cannot see prices; they still see the deliveries. |
| RT-17 | Documentation user sees a "Create Invoice" button | Button hidden for users without invoice rights (the server already refuses them). |

- **Where:** `App.tsx` page guards, the sidebar, the containers, invoice and client pages, `routes/analytics.ts`, and the container-expenses and clients route guards.
- **Size:** medium.
- **Retest:** steps 46, 47, 68, 103, 108, 123, 130, 133, 136, 173.

## Batch 4: Container uploads

| RT | Fault | What will change |
| --- | --- | --- |
| RT-16 | Uploaded containers get price 0 | Price filled from the customer's agreed rate (the same rule as the hand form), or from a price column if given. |
| RT-15 | "General" CSV mode does not link containers to the named customer | The customer name is matched, ignoring capitals and spaces. Unmatched names are listed. |
| RT-14 | A repeated row in Excel loses both copies | The first copy is kept; the repeat is listed under "duplicates". |
| RT-11 | Customer upload template has no rate column | "Agreed clearing rate" column added. |

- **Where:** the container and client upload routes, the upload page and the templates.
- **Size:** medium.
- **Retest:** steps 45, 51, 53, 54.

## Batch 5: Cost sections, timeline and small server fixes

| RT | Fault | What will change |
| --- | --- | --- |
| RT-27 | An empty cost section can be submitted and approved | Refused: "Enter at least one amount before submitting". |
| RT-28 | Branch Admin can unlock approved costs | As answered in Q5. |
| RT-23 | The Timeline tab shows 1 event; the Audit Trail has 24 | The Timeline also shows duty, desk releases, gate and delivery events. |
| RT-31 | Paying more than the cost budget gives no warning | Warning shown ("This is ₦20,000 over the budget"); the payment is still allowed. |
| RT-57 | Edit-branch with "off" said OK but changed nothing | The edit either switches the branch off properly or says "use Deactivate". |

- **Size:** small to medium.
- **Retest:** steps 90, 104, 107, 112, 179.

## Batch 6: Accounting books rules

| RT | Fault | What will change |
| --- | --- | --- |
| RT-48 | An invoice adjusted before posting can never be posted | For branches inside an accounting book: no credit note or write-off until the invoice is posted, with a clear message. |
| RT-49 | Delivery and operations container costs cannot be posted | Delivery and Operations expense lines are added to the posting mapping, like Shipping and Terminal. |
| RT-47, RT-8 | No way to add a line for each new bank | An accountant screen to add a bank line to the chart (two-person rule applies). |
| RT-4, RT-7 | No way to add a new branch to an accounting book | An Owner screen to link a branch to a book. |
| RT-51 | Duty billed sits in income | As answered in Q6. |

- **Size:** large. This touches the protected accounting part, so the existing accounting tests must all pass.
- **Retest:** steps 12, 30, 145, 150, 152, 160.

## Batch 7: The posting screen (known fix 28, RT-46)

- **What is wrong:** there is no screen to put day-to-day items into the books. The retest posted them through the app's server.
- **What will change:**
  - an accountant screen lists items waiting to be posted (deposits, receipts, transfers, invoices, duty, costs, overheads);
  - one accountant prepares, a second accountant checks and posts, or returns the item with a reason.
- **Size:** very large. It will be planned on its own, with screen sketches, before building.
- **Retest:** as promised, **rerun Part M of the retest on screen**.

## Batch 8: Small notes (the owner picks which ones to do)

| RT | Note |
| --- | --- |
| RT-3 | Empty settings tabs still show a Save button |
| RT-6 | Bank cards do not show the balance |
| RT-19 | No warning on the desk when duty is reversed and unpaid |
| RT-20 | "Stage owner" Save sent no request |
| RT-21 | Transire desk lists an idle container that has no papers |
| RT-22 | No real Hold button at examination |
| RT-24 | My Tasks is empty for desk staff |
| RT-25 | "Negative profit" alerts count duty as a loss |
| RT-32 | Payment Schedules page looks empty until a tab is clicked |
| RT-33 | "Requested by: Unknown" after approve or pay |
| RT-42 | A customer who pays too much cannot be recorded in one go |
| RT-45 | Old links /ar and /credit-notes give 404 |
| RT-52 | Cash flow names a payment reversal "transfer" |
| RT-53 | P&L mixes budgeted cost with actual revenue |
| RT-1 | Empty trial balance at the start (book had no lines yet) |

## Suggested order and why

1. **Batch 1 (VAT and invoice price) first.** Wrong tax figures could mislead a FIRS filing.
2. **Batch 2 (repeats)** stops double payments and confusing "Server error" messages.
3. **Batch 3 (who can do what)** lets each person do their real job.
4. **Batches 4 and 5:** uploads and small server fixes.
5. **Batches 6 and 7:** the accounting work, the biggest. Batch 6 comes before 7 so the posting screen is built on the right rules.
6. **Batch 8:** the notes the owner chooses.
7. After all the batches: a short **retest of every failed step**, then the test-data tidy-up and the launch steps.

## Progress

| Batch | Status |
| --- | --- |
| 1 | LIVE 196661c and retested (2026-12-26 00:45 WAT) |
| 2 | LIVE 879af84 and retested (2026-12-26 01:00 WAT) |
| 3 | LIVE 05bf38b and retested (2026-12-26 19:18 WAT) |
| 4 | LIVE 3df8881 and retested (2026-12-26 20:43 WAT) |
| 5 | LIVE 80fe404 and retested (2026-12-26 21:03 WAT) |
| 6 | LIVE 602b13a and retested (2026-12-26 21:29 WAT) |
| 7 | LIVE 905037f and retested (2026-12-26 21:47 WAT) |
| 8 | Batch 8 programmed and tested: small notes (2026-12-26 21:53 WAT) |
