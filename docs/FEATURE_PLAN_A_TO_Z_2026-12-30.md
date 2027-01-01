# Feature Plan A to Z: 6 New Features and 6 Changes (PROPOSED, 2026-12-30)

Owner asked 2026-12-30: plan all the new features and changes "from A to Z", arranged so we
can take them batch by batch. This is a plan only: nothing is built. Ideas list:
`docs/IDEAS_NEW_FEATURES_AND_CHANGES_2026-12-30.md`. Launch-period work is bookmarked there
and is NOT in this plan.

## How every batch is done (same recipe as before)
1. Owner says "start Batch X". I answer that batch's owner questions with them first.
2. Check the live pages and code again; show a short plan with pictures; wait for "yes".
3. Build. Typecheck, build, all server tests, plus new tests for the new rules.
4. Preview against live data (read-only) on laptop and phone.
5. Go live (PR, merge, Railway, health check) and check on the live site as Owner.
6. Records: project status, session summary, register, proof pictures. Send the picture.
- Database changes only ADD new tables or columns; nothing existing is removed or renamed.
- Nothing touches the accounting books unless the batch says so and the owner agrees.
- Test data is never deleted.

## The order and why
| Batch | Contains | Why in this place | Size | New database parts |
| --- | --- | --- | --- | --- |
| 1 (LIVE PR 64) | C2 Approve several at once + 2 payment lines on 'Needs your attention' (replaces the C3 strip) | Small, used every day, no new tables | Small | None |
| 2 (LIVE PR 65) | C4 Same date style + time per stage, C5 Phone-friendly desks | Fixes the date base that Batches 3 and 4 need | Small-Medium | None (dates tidied) |
| 3 (LIVE PR 66) | N1 Free-days countdown (demurrage and storage) | Saves real money; needs Batch 2 dates | Medium | Few new container columns + defaults per shipping line |
| 4 (LIVE PR 67) | C1 Planned vs real cost + C6 Client summary and statement | Uses the money figures we already have | Medium | None |
| 5 (LIVE PR 68) | N6 Monthly owner pack (PDF) | Uses Batches 1-4 figures | Small | None |
| 6 | N3 Field cash (imprest) with receipt photos | New money flow; needs owner rules | Medium | New float and float-payment tables |
| 7 | N2 Quotations | New flow that feeds new jobs | Medium | New quote tables |
| 8 | N5 Trucks and haulage | Builds on deliveries and payments | Medium-Big | New truck, driver, trip tables |
| 9 | N4 Client tracking link | Public link: done last, with extra safety checks | Medium | New link table |

Each batch goes live on its own. We can stop after any batch.

---

## Batch 1: Approve several at once (C2) + "Owner today" strip (C3)
**What the owner sees**
- Approvals page: a tick box on each item and "Approve selected (n)". Rejecting stays one at
  a time because each rejection needs a reason.
- Dashboard top: a thin "Owner today" strip with 4 counters, each a link: approvals waiting,
  payments due today, overdue money owed by clients, jobs past their next-action date.
**How it works**
- Approving several runs the existing approve action for each item one after another, so all
  the current checks (who may approve, bank balance, branch) still apply. A list at the end
  says which passed and which were refused and why.
- The strip only counts things the app already knows; it respects branch access.
**Who can use it**: the same people who can approve today; the strip shows only what that
person may see.
**Owner questions**: (a) Should payment approvals also be bulk, or only cost-section
approvals? (Recommended: both, with a confirm box showing the total money.) (b) Which 4
counters on the strip? (Recommended: the four above.)
**Tests**: approve 3 at once (one not allowed is refused, the others pass); counters match
the pages they link to; Branch Admin sees only their branch.

## Batch 2: Same date style + time per stage (C4), phone-friendly desks (C5)
**What the owner sees**
- Container page: a small "Time per stage" line, e.g. Gate-in to Exam 2 days, Exam to
  Release 1 day, Release to Delivery 0 days; slow stages in amber.
- Reports/Analytics: average days per stage per branch.
- Gate, Delivery and Pull-Out desks on a phone: bigger buttons, the most used fields first,
  one-tap "Today" for dates.
**How it works**: all day-counts use whole calendar days in Lagos time (the PR 63 rule) from
one shared helper, so every page agrees. Existing saved dates are not changed.
**Owner questions**: which stages to show (recommended: Arrival/berthing, Gate-in, PAAR,
Exam/Release, Delivery, Empty return).
**Tests**: day-count helper unit tests (same day = 0, across midnight, Lagos vs UTC); desks
usable at 390 px wide with no sideways scroll.

## Batch 3: Free-days countdown (N1)
**What the owner sees**
- Each container: "Shipping line free days: 4 left" and "Terminal free days: 2 left"; amber
  at 3 days or fewer, red at 0 with "Charges running: N days".
- Dashboard strip (Batch 1) gets a 5th counter: "Running out of free days".
- A "Free days" list (in Operations) sorted by fewest days left.
- Settings: default free days per shipping line and per terminal (e.g. 7 and 3), which a
  user can change on a single container when the agreement differs.
**How it works**: shipping-line days count from discharge/berthing (or ETA if not yet
confirmed) until empty return; terminal days count from discharge until gate-out. Stops when
the container is returned/out. Uses the existing empty-return dates already in the app.
**New database parts**: on containers: shippingFreeDays, terminalFreeDays, freeDaysStart
(optional override). New small table: free-day defaults per shipping line/terminal.
**Owner questions**: (a) What starts the clock for shipping line and for terminal in your
work? (b) Your usual free days per shipping line/terminal. (c) Show the estimated Naira
charge per day? (Needs daily rates; recommended later.)
**Tests**: countdown sums for same day, weekends, returned containers; list order; branch
access.

## Batch 4: Planned vs real cost (C1) + Client summary and statement (C6)
**What the owner sees**
- Container page and Reports: "Planned", "Real (paid)" and "Difference" side by side for
  each cost section; over-plan in red.
- Reports: a "Planned vs real" tab by client and by month.
- Client page (already has Wallet, Summary, Accounts Receivable, Client Info): add jobs
  count, average profit per job, slowest jobs, and "Download statement (PDF)" for a date
  range (invoices, payments, credit notes, balance).
**How it works**: planned = the charges typed per container; real = paid container
payments/expenses already recorded. No new money is created; figures come from existing
records.
**Owner questions**: (a) Statement layout: show each payment, or only totals per invoice?
(b) Statement should carry the Company Profile (filled at launch).
**Tests**: figures match the existing P&L and AR pages for the same dates; statement
balance = Accounts Receivable balance.

## Batch 5: Monthly owner pack (N6)
**What the owner sees**: Reports: "Monthly pack" button: pick a month, download a one-page
PDF: jobs opened/closed, money in, money out, profit (planned and real), money owed and
overdue, slowest jobs, free-days losses (from Batch 3), top 5 clients.
**Owner questions**: anything else on the page? Who may download (recommended: Owner and
Super Admin only).
**Tests**: every figure matches the page it comes from for the same month.

## Batch 6: Field cash / imprest (N3)
**What the owner sees**
- New "Field cash" page: give a staff member a float from a bank (e.g. N200,000).
- The staff member, on a phone, records each port payment: container, what for, amount,
  photo of the receipt. Their balance goes down.
- A manager checks the payments, then tops up or closes the float. Payments missing a
  receipt photo are flagged.
**How it works**: giving a float moves money out of a bank like an expense payment today
(bank checks stay). Each field payment is linked to a container cost section, so container
real costs (Batch 4) include it.
**New database parts**: floats table and float-payments table (with receipt file).
**Owner questions (important)**: (a) Who may hold a float and the largest float allowed?
(b) Must a manager approve each field payment, or only check them at top-up? (c) Should
these post to the accounting books now, or later with the accountant? (Recommended: books
later, after the accountant agrees the accounts.)
**Tests**: float cannot go below zero; bank checks; receipt upload size/type; branch access;
totals match.

## Batch 7: Quotations (N2)
**What the owner sees**
- New "Quotations" page: create a quote for a client (container type, charges per section,
  VAT), print/PDF it, mark Sent, Accepted or Rejected, with an expiry date.
- "Turn into job" on an accepted quote creates the container with the quoted charges.
- Reports: quote vs real profit per job (with Batch 4).
**New database parts**: quotes and quote-lines tables; a link from container to quote.
**Owner questions**: (a) Quote number style (e.g. QT-2027-0001)? (b) Who may make and
approve quotes? (c) Standard price lists per client? (Recommended later.)
**Tests**: VAT sums match invoice VAT rules; a quote turns into a job only once; printed
quote shows Company Profile.

## Batch 8: Trucks and haulage (N5)
**What the owner sees**
- Lists of transporters, trucks and drivers.
- On delivery: pick the truck/driver; record the trip cost; it shows as a delivery cost for
  that container.
- Transporter balances: trips owed vs paid (payments go through the existing Payment
  Schedule so approvals and bank checks stay).
**New database parts**: transporters, trucks, drivers, trips tables.
**Owner questions**: own trucks, hired trucks, or both? Pay per trip or per month?
**Tests**: trip cost appears once on the container; transporter balance matches payments.

## Batch 9: Client tracking link (N4)
**What the owner sees**: on a container, "Share tracking link": a private web link the
client opens without logging in, showing only container number, stage and key dates (no
money, no staff names). The link can be switched off and stops working after the job closes.
**Safety**: long random link, no money shown, cannot be guessed or used to see other
containers, rate-limited, every view logged. Reviewed against the app's security rules
before going live.
**Owner questions**: which dates the client may see; should it switch off automatically
after delivery?
**Tests**: a wrong or switched-off link shows nothing; no money fields in the public answer;
other containers are not reachable.

---

## What I recommend
- Approve this order, then start Batch 1 when you are ready.
- Take one batch at a time: each goes live and is checked before the next starts.
- Batches 1-5 need no new money rules. Batches 6-9 add new kinds of records, so their owner
  questions should be answered before building.
