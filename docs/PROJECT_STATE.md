# Project State

## START HERE - Plain-language status (kept up to date; last updated 2027-01-01 15:02 WAT)

Read this box first. The dated entries below it are the detailed diary, newest
first. Every section further down that is marked "Historical" is old history.

**What the app is.** "Cost Analysis Per Container" is a web app for a Nigerian
port clearing and logistics company. It tracks clients, containers and jobs,
every cost in Naira, documents, deliveries, staff roles and approvals,
dashboards and reports. It also has a full accounting module: books,
chart of accounts, journals, General Ledger, Trial Balance, Management Accounts,
Statement of Affairs, VAT, credit notes and bad debts, with PDF downloads.

**Where it lives.**
- Live site: https://donclimaxmanagementapp.com (Railway project "Cost-Management-System").
- Code: GitHub `Ijeh225/Cost-Management-System`. Railway deploys from `master`.
- Running version: `4abf7e9` (PR 69, Feature Batch 5 monthly pack).

**Who uses it now.** Nobody outside the company yet: the app is NOT launched.
All records in it are **test data**. The accounting book is labelled
"STEP12 TEST ONLY - NOT OFFICIAL COMPANY BOOKS". The production accounting
switches `NATIVE_ACCOUNTING_ENABLED` and `NATIVE_ACCOUNTING_SCHEMA_ENABLED` are
currently `true` (read 2026-12-21) for this test rehearsal.
**Goal now (2026-12-21):** the client company is interested again, so finish
everything needed for hand-over and launch.

**What is finished and tested.** The core container, cost, staff, branch and
document features, and the full accounting build (Steps 1-12), including live
acceptance tests and printed or PDF reports. The last test results (14 Oct 2026,
book 1, all branches): 28 accounts, 75 entries, Dr = Cr 13,322.84, profit 230.50.
These were re-checked and unchanged on 2026-12-21.

**Latest review (2026-12-21).** A full app review found 12 problems (1 High:
printed documents do not show Don Climax's name and details). See the app review
report and launch checklist docs linked in the newest dated entry.

**Launch bookmark (2026-12-30).** Owner chose to do these in the launch period: fill in Company Profile and check a printed invoice, the client company items below, sign-off, and the on-hold features. List: `docs/IDEAS_NEW_FEATURES_AND_CHANGES_2026-12-30.md`.

**What is NOT done yet (needed before real company launch).**
1. The company must approve its real chart of accounts, entity setup and tax (VAT) rules.
2. Enter the real opening balances.
3. Collect evidence for three old unknown money sources (do not guess them).
4. Independently reconcile against real bank and company records.
5. Train the staff.
6. Owner signs off the launch. Only then are the test data and switches handled,
   and only with the owner's explicit approval.

**Known risks.**
- On 2026-11-12, Railway stopped everything after the plan lapsed. The owner knew and
  left it on purpose while the client was not interested. It was restored on 2026-12-21.
  Keep billing current now that the client is interested again.
- Backups run nightly (02:00 WAT) to a Railway bucket. A full restore test on 2026-12-21
  PASSED (77 tables, 14 Oct totals match). Backups were missing from 22 Oct to 20 Dec 2026.
  A site-down alarm is optional (not set up).
- These records are very long, and many older lines squash words together.
  Trust the newest dated entry if anything disagrees.

**Rules for any developer.** See `AGENTS.md`: ask the owner before changing any
code or working module, check the app before adding anything, explain simply,
and update these records after every piece of work.

**Next step.** Real-life retest FINISHED 2026-12-25 (180 steps; report `docs/REAL_LIFE_RETEST_REPORT_2026-12-25.md`). Fixes run batch by batch from `docs/FIX_PLAN_FROM_RETEST_2026-12-25.md` (owner standing yes 2026-12-25). Latest: Feature Batch 5: monthly owner pack LIVE (PR 68 + 69). Next: Owner looks at the pack and says when to plan Batch 6 (N3 field cash / imprest).

**Retest owed: none from Stage 3 (steps 68-73 retested 2026-12-23).

## 2027-01-01 15:02 WAT - Feature Batch 5: monthly owner pack LIVE (PR 68 + 69)
- Owner: "Yes proceed" (3 recommended answers: Super Admin only; money owed as of the day printed; one page). Code `9576b25` (PR 68, merged `4b567b4`) and stage-label fix `d38bf03` (PR 69, merged `4abf7e9`), Railway SUCCESS, healthz ok. Reports 'Monthly Owner Pack' card (Super Admin only, default last month) opens one printable A4 page: jobs entered/delivered/open at month end, money in/out/banks (Cash Flow), profit planned vs really paid (P&L), money owed (Invoice Aging, day printed), top 5 clients, 5 slowest open jobs, free-day overruns, sources footer. New read-only GET /reports/monthly-pack (Super Admin; `lib/monthly-pack.ts`, 6 tests). No database change. Live check Dec 2026 (Owner, read-only, 0 saving calls, 0 page errors): all money figures equal the source reports (in N16,089,151; out N10,370,502; banks N38,020,318.50; net N785,272.42 planned / N850,270.42 real; owed N4,135,250); jobs 17/10/25 match a hand count of the containers list; prints on 1 page. Found and fixed live: raw stage codes in Slowest jobs (PR 69). Not tested live: Admin refused (same check as Branch Comparison); free-day overruns with real free days (none set; unit-tested). Evidence `docs/evidence/2027-01-01-feature-batch5-live-check.json`, BATCH5_live_* files.
- Next action: Owner looks at the pack and says when to plan Batch 6 (N3 field cash / imprest).

## 2027-01-01 14:42 WAT - Feature Batch 5 (monthly owner pack): checked plan (proposed)
- Owner: "Plan Batch 5". Read-only check: printable P&L (planned or real-paid cost), Cash Flow, Invoice Aging, Delivery, VAT, Client Statement and Branch Comparison exist; no one-page month summary. Live December 2026 figures read: revenue N10,259,522.42; net N785,272.42 planned / N850,270.42 real paid; cash in N16,089,151, out N10,370,502, closing N38,020,318.50; money owed N4,135,250. Plan in `docs/FEATURE_BATCH5_PLAN_2027-01-01.md`: Reports 'Monthly pack' card, one printable page (jobs, money in/out, profit planned vs real, money owed, top 5 clients, slowest jobs, free-days overruns, sources footer) built from the existing reports plus one small read-only list; no database change. Owner questions: Super Admin only; money owed 'as of the day you print'; anything else. Nothing built.
- Next action: Owner answers the 3 questions and says yes (or changes) to the Batch 5 plan.

## 2026-12-31 23:38 WAT - Feature Batch 4: LIVE (PR 67)
- Owner: "Yes, build Batch 4 with your recommendations". Code `49938da`, PR 67, merged `8f5875d`, Railway SUCCESS, healthz ok. Disbursement Reconciliation 'Show by Container/Client/Month' (+CSV): client view groups planned/paid/difference by linked client (else typed name), most over plan first (`lib/plan-vs-paid.ts`); month view = money paid each month by payment date (Lagos), paid-only by design. Container sections paid more than planned show 'Over plan by NX'. Client page: Statement button (dates) opening the existing Client Statement; 'Jobs and profit' (open/closed, avg days to clear, planned cost, profit, avg profit per job; money only with container-price access, `lib/client-summary.ts`); 3 slowest open jobs. No database change. Checks: typecheck, builds, 550 server tests (10 new). Live (Owner, read-only, 0 saving calls, 0 page errors): client view 14 clients/39 jobs sums to container totals (planned N9,778,608.50, paid N9,714,026.50); 4 months sum to paid total; RT1225 Steady Importers planned N2,638,000 matches report, revenue N1,350,000; over-plan flags on RTCU1225007 (shipping N20,001, delivery N1) match the report; statement opens for the right client; phone OK. Not tested live: client page for a user without price access (unit-tested). Evidence `docs/evidence/2026-12-31-feature-batch4-live-check.json`, BATCH4_live_* pictures.
- Next action: Owner looks at it and says when to plan Batch 5 (N6 monthly owner pack).

## 2026-12-31 21:25 WAT - Feature Batch 4: checked plan (proposed)
- Owner: "Proceed to plan 4". Read-only check (Owner, 0 saving calls, 0 page errors) found much already built: Disbursement Reconciliation report (planned vs paid per section/container, CSV; live all-time Shipping +N20,309.50 over, Terminal N84,892.50 under), container section Paid/Due/Settled, client page totals/wallet/AR, and a printable Client Statement (each payment under its invoice) not linked from the client page. Missing: by-client and by-month views, over-plan flag on container sections, client profit/clearing time/slowest jobs, statement button. Plan in `docs/FEATURE_BATCH4_PLAN_2026-12-31.md`: A) 'Show by Container/Client/Month' on the reconciliation + 'Over plan by NX' on container sections; B) client page Statement button, Jobs-and-profit row (price rule respected), slowest 3 jobs. No database change. Owner questions: keep statement layout; month by payment date; leave Company Profile blank for now. Before pictures BATCH4_before_*. Nothing built.
- Next action: Owner answers the 3 questions and says yes (or changes) to the Batch 4 plan.

## 2026-12-31 17:14 WAT - Feature Batch 3: LIVE (PR 66)
- Owner: "Yes, build Batch 3 that way" (free days typed per job). Code `4f8bbfb`, PR 66, merged `8e52f61`, Railway SUCCESS, healthz ok; additive migration `container_free_days_v1` added `shipping_free_days` and `terminal_free_days` (optional INTEGER) to containers. Boxes on New container, Edit container details and Upload Data (2 optional columns + template). Clocks in `api-server/src/lib/free-days.ts`: shipping line from berthing (ETA until confirmed) to empty return; terminal from gate-in to gate-out; whole Lagos days; >7 green, 4-7 amber, <=3 red, then 'N days over'. Shown: container 'Free days' box, labels on containers list/Delivery/Gate, dashboard line (new `GET /api/containers/free-days-watch`), notifications (low = warning, over = critical). Rule: anyone who can edit fills an empty box; changing a set number is Admin-only (server-enforced) and audited (no 'created by' field exists, so creator check not possible). Checks: typecheck, builds, 540 server tests (14 new). Live check (Owner, read-only, 0 saving calls, 0 page errors): watch list 200 with 0 items, 0 containers have free days, box shows 'Not set', form boxes present. Countdown seen only in preview with made-up numbers in the test browser. Not tested live: real countdown, non-Admin refusal, free-days notifications. Evidence `docs/evidence/2026-12-31-feature-batch3-live-check.json`, BATCH3_* pictures.
- Next action: Owner types free days on a test container to try the countdown, and says when to plan Batch 4 (C1 + C6).

## 2026-12-31 16:55 WAT - Feature Batch 3: owner idea - free days typed per job
- Owner asked how free days would work as every shipping line and terminal differs, and suggested typing them when the container is entered. Agreed and plan revised: 2 optional boxes on New container, Edit container details and Upload Data; empty = no countdown; no Settings defaults or shipping-line list; proposed that only Admin or the job's creator changes them afterwards (audit trail). Nothing built.
- Next action: Owner says yes to the revised Batch 3 plan (and the who-can-change rule).

## 2026-12-31 10:10 WAT - Feature Batch 3 (free-days countdown): checked plan (proposed)
- Owner: "Plan Batch 3". Read-only check: app already has custody days from gate-in (fixed 14/21-day warnings), a hand-typed empty-return-due date with an overdue alert, and demurrage only as a cost typed afterwards; no free-days numbers, countdown or early warning, and no shipping-line field. Live (39 containers): ETA 20, berthing confirmed 4, gate-in 14, gate-out 13, empty-return-due 10. Plan in `docs/FEATURE_BATCH3_PLAN_2026-12-31.md`: two clocks (shipping-line free days from berthing/ETA to empty return; terminal free days from gate-in to gate-out), defaults in Settings plus per-container change (2 new optional columns), red at 3 days or fewer, shown on container page, lists/desks, dashboard attention line and notifications; suggest empty-return-due when blank. Owner questions: real free-day numbers (defaults 0 = not set until given); one default vs per shipping line (recommend one + per container); money estimate (recommend later). Nothing built.
- Next action: Owner answers the 3 questions and says yes (or changes) to the Batch 3 plan.

## 2026-12-31 03:52 WAT - Feature Batch 2: LIVE (PR 65)
- Owner: "start building batch 2 ... proceed with your recommendation ... okay to fix the analytic chart part B". Code `6afe6a0`, PR 65, merged `e8bdad0`, Railway SUCCESS, healthz ok. A) Container page 'Time per desk' strip (`components/containers/desk-time-strip.tsx`): 8 desks with release date and days, or 'Waiting N days', from verification (fallback: job entered), whole Lagos days, amber past expected; saved dates only. B) Analytics Stage Turnaround now measures each desk from verification to its own release (desks run side by side); 'Customs' renamed 'Transire'; note under chart; shared `api-server/src/lib/desk-days.ts` + 7 tests. Live chart after: Documentation 0.2 (17), Transire 0.1 (16), Shipping 0.1 (17), Terminal 0.1 (18), Pull-Out 0.1 (17), Delivery 0.2 (13) - matches a hand count exactly (before: 0.3/0/0/0/0/0.2). C) Phones: Gate log cards (tap to pick), bigger date boxes/buttons, Today filter; Delivery Quick Start folds to one line (66 px); Gate/Delivery/Documentation 0 controls under 36 px, no sideways scroll; Today buttons on Documentation PAAR release and Terminal release dates. Laptop unchanged; no database change. Checks: typecheck, build, 526 server tests. Live check (Owner, read-only, 0 saving calls, 0 page errors). Not built from plan: red 'on hold' colour; Today on shared desk form (it only has an expected date). Terminal buttons still 32 px (outside plan). Evidence `docs/evidence/2026-12-31-feature-batch2-live-check.json`, BATCH2_live_* pictures.
- Next action: Owner looks at it and says when to plan Batch 3 (N1 free days / demurrage countdown).

## 2026-12-31 03:04 WAT - Feature Batch 2: checked plan (proposed)
- Owner: "Plan Batch 2". Read-only check (Owner, 0 page errors). Found: Analytics already has a Stage Turnaround chart but counts desks one-after-another though Transire/Shipping/Terminal/Pull-Out run side by side; container page has no time-per-desk view; on a 390 px phone Gate's table is cut off with 32 under-size controls, Delivery's Quick Start box fills the top and Expenses buttons are 26 px, Documentation tabs 31 px; other desks fine. Plan in `docs/FEATURE_BATCH2_PLAN_2026-12-31.md`: A) time-per-desk strip on the container page (from verification, whole Lagos days, nothing new saved); B) fix the Analytics chart to count each desk the same way (change to a working module, needs owner OK); C) phone cards and big buttons on Gate, folded Quick Start and bigger buttons on Delivery/Documentation, 'Today' buttons on desk dates. Owner questions: count from verification? OK to change the Analytics chart? Before picture BATCH2_before_desks_phone.png. Nothing built.
- Next action: Owner answers the 2 questions and says yes (or changes) to the Batch 2 plan.

## 2026-12-30 21:55 WAT - Feature Batch 1: LIVE (PR 64)
- Owner: "Proceed with building batch one with those two lines". Code `821851a`, PR 64, merged `c8c207b`, Railway SUCCESS, healthz ok. 'Needs your attention' (dashboard and My Tasks, `components/dashboard/today-panel.tsx`) now shows payments waiting for MD approval and approved payments due today or late, with totals and links. Approvals and Payment Schedule have tick boxes, Select all and Approve selected; new shared `components/bulk-approve-dialog.tsx` lists items and total first, runs the existing approve action one by one, and shows approved/refused with reasons. Payment Schedule reads ?status= and notes payments on other date tabs. No server/database change. Checks: typecheck, build, 519 server tests. Live check (Owner, read-only, Cancel pressed, 0 approve calls sent): lines show 2 waiting N80,000 and 3 due N105,001; link, ticks, total and box correct; phone OK; 0 page errors. Approve-all and refusal tested in preview with faked answers. Not tested live: a real bulk approval (owner may try), Approvals bar (0 waiting), Branch Admin view. Evidence `docs/evidence/2026-12-30-feature-batch1-live-check.json`, BATCH1_live_* pictures.
- Next action: Owner tries it (optional: approve the 2 test payments together) and says when to plan Batch 2 (time per stage + phone-friendly desks).

## 2026-12-30 20:33 WAT - Feature Batch 1: checked plan (proposed)
- Owner: "Start Batch 1". Read-only check (Owner, 0 page errors). Found the dashboard/My Tasks 'Needs your attention' list (`components/dashboard/today-panel.tsx`) already shows verification, section approvals, past-due money (N2,618,000, 4 invoices) and smart alerts, so a new 'Owner today' strip would repeat it. Missing: payments waiting for MD approval (2 live) and approved payments due/late (3 live). Changed plan in `docs/FEATURE_BATCH1_PLAN_2026-12-30.md`: add those 2 lines to the existing list; tick boxes + 'Approve selected' on Approvals (sections) and Payment Schedule (MD approvers, confirm box with total); each runs the existing approve action, so all checks stay. No server/database change. Before pictures BATCH1_before_*. Nothing built.
- Next action: Owner says yes (or changes) to the checked Batch 1 plan.

## 2026-12-30 18:54 WAT - Feature plan A to Z written (proposed)
- Owner asked for an A-to-Z plan of all 6 new features and 6 changes, arranged batch by batch. Checked the code first (container dates incl. eta, berthing, empty-return due; approve actions in containers.ts and payment-schedules.ts; client page already has Wallet, Summary, AR, Client Info; container upload already exists; migrations run additively in api-server index.ts). Plan in `docs/FEATURE_PLAN_A_TO_Z_2026-12-30.md`: Batch 1 bulk approvals + Owner today strip; 2 same date style, time per stage, phone desks; 3 free-days countdown; 4 planned vs real + client summary/statement; 5 monthly owner pack; 6 field cash; 7 quotations; 8 trucks and haulage; 9 client tracking link. Each batch: owner questions, tests, additive database changes only. Proposal only; nothing built.
- Next action: Owner approves the order (or changes it) and says when to start Batch 1.

## 2026-12-30 18:48 WAT - Launch steps bookmarked; feature ideas proposed
- Owner: leave the launch steps for the launch period and bookmark them; asked for new feature ideas and changes to existing features. Bookmark and ideas written in `docs/IDEAS_NEW_FEATURES_AND_CHANGES_2026-12-30.md` (checked against the code to avoid repeats). New: N1 free-days/demurrage countdown, N2 quotations, N3 field cash (imprest) with receipt photos, N4 client tracking link, N5 haulage and trucks, N6 monthly owner pack. Changes: C1 planned vs actual, C2 bulk approvals, C3 'Owner today' strip, C4 consistent dates and per-stage turnaround, C5 phone-friendly desks, C6 client summary. Recommended first: N1, then C2+C3, then N3. Proposals only; nothing built.
- Next action: Owner picks which idea(s) to plan first. LAUNCH BOOKMARK: Company Profile + print check, client company launch items, sign-off, holds (see ideas doc).

## 2026-12-30 18:36 WAT - Owner asked what next: recommendation given
- Owner asked "what next?". All retest fix batches 1-8 are LIVE; page tidies done (latest PR 59-63). Recommended order: (1) owner fills in Company Profile in Settings (seen blank on the live site 2026-12-30; printed invoices and papers take the company name and details from it; no code needed); (2) get from the client company the launch items still open: real chart of accounts and VAT rules, opening balances, evidence for the 3 unknown money sources, bank reconciliation, staff training, owner sign-off, then handle test data and switches with explicit approval; (3) optional: site-down alarm, keep Railway billing current; (4) Email, WhatsApp and AI stay on hold until the owner says. Proposal only; nothing changed.
- Next action: Owner picks the next step (recommended: fill in Company Profile, then a print check).

## 2026-12-30 18:13 WAT - Branch Comparison turnaround fix: LIVE (PR 63)
- Owner: "Proceed". `api-server/src/routes/reports.ts` now counts turnaround in whole calendar days between gate-in and delivery, never below 0, like Analytics (code `808f487`, PR 63, merged `c42f4af`, Railway SUCCESS, healthz ok). Checks: typecheck, server build, 519 unit tests pass (3 skipped). Live check as Owner (read-only): Lagos -0.8d now 0.0d, Head Office and Abuja 0.0d, 0 page errors. No saved data changed. Evidence `docs/evidence/2026-12-30-branch-turnaround-fix-live-check.json`, BRANCHCMP_turnaround_fixed.png.
- Next action: Wait for the owner's next request.

## 2026-12-30 18:05 WAT - Branch Comparison -0.8 days turnaround: cause found, fix proposed
- Owner: "Yes, look into it". Read-only check of code and live data. Cause: Branch Comparison (`api-server/src/routes/reports.ts` about line 2537) subtracts gate-in (saved with time, e.g. 22:48) from delivery (saved as day only = midnight); 11 same-day Lagos test containers therefore count as about -0.9 days, average -0.8. Data is fine; the sum is wrong. Analytics already counts whole calendar days (never below 0). Proposed fix in `docs/BRANCH_TURNAROUND_FINDING_2026-12-30.md`: use the same whole-day count. Server code, so waiting for owner permission. Nothing changed.
- Next action: Owner says yes (or no) to the turnaround fix.

## 2026-12-30 17:19 WAT - Branch Comparison page smaller: LIVE (PR 62)
- Owner: "Proceed". Built in `pages/reports/branch-comparison/index.tsx` (code `ee22088`, PR 62, merged `67e2281`, Railway SUCCESS, healthz ok): one-line period filter (154 to 78 px), shorter chart, branch table shows all 11 columns on a laptop (3 were hidden) with 30 px one-line rows and no cut figures. Page 1317 to 925 px. Live check as Owner (read-only) PASS on laptop and phone, 0 page errors. Seen, not changed: Lagos test branch average turnaround shows -0.8 days (likely a test container with finish date before start date). Picture sent to owner (owner prefers pictures without a look-check question).
- Next action: Wait for the owner's next request. Optional, only if asked: look into the -0.8 day turnaround on Branch Comparison.

## 2026-12-30 17:06 WAT - Branch Comparison page smaller: plan (proposed)
- Owner asked to make the Branch Comparison page cards smaller. Read-only live check (Owner, 0 page errors): filter box 154 px, chart 382 px, branch table 11 columns too wide for a laptop (last 3 columns hidden), rows 77-97 px from wrapped names and figures. Plan in `docs/BRANCH_COMPARISON_SMALLER_PLAN_2026-12-30.md`: one-line filter, shorter chart, table that fits with all columns and one-line rows. Looks only. Before picture BRANCHCMP_before_sheet.png. Nothing changed.
- Next action: Owner says yes (or changes) to the Branch Comparison plan.

## 2026-12-30 17:04 WAT - Owner decision: send pictures, no look-check question
- Owner asked what "does it look right" meant; told them it is only about the look (size, spacing, cut-off text), never the figures, which do not change in these UI tidies. Owner decided: "Just send the picture". From now on, after a look-only change goes live, send the picture and do not ask whether it looks right; the owner speaks up only if something looks wrong. No reply counts as no change asked, not as a formal acceptance. Plans for new changes still need the owner's yes before building (AGENTS.md rules 1-2 unchanged). Analytics page (PR 61) is live with no change asked.
- Next action: Wait for the owner's next request.

## 2026-12-30 16:43 WAT - Analytics page smaller: LIVE (PR 61)
- Owner: "Proceed". Built in `pages/analytics/index.tsx` (code `a098cb3`, PR 61, merged `6d1bb7e`, Railway SUCCESS, healthz ok): all number boxes 76 px (second row was 93), shorter charts with less padding, vessel chart key moved above, Loss-Making Containers one line (32 px), Staff Productivity one line per person with all columns fitting. Page 2751 to 2125 px. Live check as Owner (read-only) PASS on laptop and phone, 0 page errors. Evidence `docs/evidence/2026-12-30-analytics-page-live-check.json`, ANALYTICS_live_* pictures.
- Next action: Owner looks at the new Analytics page and says if anything should change.

## 2026-12-30 16:16 WAT - Analytics page smaller: plan (proposed)
- Owner asked to make the Analytics page cards smaller. Read-only live check (Owner, 0 page errors): page about 2750 px, second-row boxes 93 px (first row 76 px from PR 58), charts 358-418 px, Loss-Making list and Staff Productivity 710 px each (names wrap, last column cut). Plan in `docs/ANALYTICS_PAGE_SMALLER_PLAN_2026-12-30.md`: matching boxes, shorter charts, one-line lists. Looks only. Before picture ANALYTICS_before_sheet.png. Nothing changed.
- Next action: Owner says yes (or changes) to the Analytics page plan.

## 2026-12-30 16:15 WAT - Owner accepted the Settings page (PR 60)
- Owner reply after seeing the live Settings page: "Is okay". No changes asked. Running version stays `f637c1a`.
- Next action: Wait for the owner's next request.

## 2026-12-30 15:48 WAT - Settings page smaller: LIVE (PR 60)
- Owner: "Proceed". Built in `pages/settings/index.tsx` and `components/company/CompanyProfileSettings.tsx` (code `36b0e4d`, PR 60, merged `f637c1a`, Railway SUCCESS, healthz ok): Email Alerts one line per alert type (2282 to 1243 px), Company Profile 3 fields per row and fits one laptop screen (1010 to 737 px), less padding on Aging/Documentation/Workflow, AI Governance unchanged. Live check as Owner (read-only, nothing saved) PASS on all 6 tabs and phone, 0 page errors. Evidence `docs/evidence/2026-12-30-settings-page-live-check.json`, SETTINGS_live_* pictures.
- Next action: Owner looks at the new Settings page and says if anything should change.

## 2026-12-30 15:35 WAT - Settings page smaller: plan (proposed)
- Owner asked to make the Settings page smaller. Read-only live check (Owner, 0 page errors): Company Profile 1010 px, Email Alerts 2282 px (12 big alert cards), Container Aging/Documentation/Workflow already fit, AI Governance 3074 px (left alone, AI on hold). Plan in `docs/SETTINGS_PAGE_SMALLER_PLAN_2026-12-30.md`: Email Alerts one line per alert type (about 800 px), Company Profile 3 fields per row (about 550 px), small padding on the others. Looks only. Before pictures SETTINGS_before_*. Nothing changed.
- Next action: Owner says yes (or changes) to the Settings page plan.

## 2026-12-30 15:33 WAT - Owner accepted the Reports page (PR 59)
- Owner reply after seeing the live Reports page: "Is okay". No changes asked. Running version stays `e3149f7`.
- Next action: Wait for the owner's next request.

## 2026-12-30 15:29 WAT - Reports page smaller: LIVE (PR 59)
- Owner: "Proceed". Built in `pages/reports/index.tsx` (code `6c3120a`, PR 59, merged `e3149f7`, Railway SUCCESS, healthz ok): filters on one line, number boxes 91 to 55 px, container rows 49 to 29 px (10 on a laptop screen, was 5; table at 374 px, was 498) with BL, full titles, status and date on hover; other tabs' rows 33-35 px. Live check as Owner (read-only) PASS on all 5 tabs and phone, 0 page errors. Evidence `docs/evidence/2026-12-30-reports-page-live-check.json`, REPORTS_live_* pictures. Figures, filters and exports unchanged.
- Next action: Owner looks at the new Reports page and says if anything should change.

## 2026-12-30 15:10 WAT - Reports page smaller: plan (proposed)
- Owner asked to make the Reports page cards smaller. Read-only live check (Owner, 0 page errors): filter box 154 px, number boxes 91 px, container table starts at 498 px with 49 px rows (5 on screen); Client Report 55 px, Monthly 45 px, Operations/Financial 41 px rows. Plan in `docs/REPORTS_PAGE_SMALLER_PLAN_2026-12-30.md`: filters on one line, boxes about 58 px, smaller tabs, one-line container rows about 34 px (about 12 on screen), other tabs tighter. Looks only. Before pictures REPORTS_before_*. Nothing changed.
- Next action: Owner says yes (or changes) to the Reports page plan.

## 2026-12-30 15:09 WAT - Owner accepted Tidy Part 4 (PRs 56-58)
- Owner reply after seeing the tidied money, accounting, report and admin pages: "Is okay". No changes asked. Running version stays `0795cc2`.
- Next action: Wait for the owner's next request.

## 2026-12-30 15:02 WAT - Tidy Part 4C live: Analytics, Branch Comparison, admin rows (PR 58); Tidy Part 4 done
- Built (code `6af41a0`, PR 58, merged `0795cc2`, Railway SUCCESS, healthz ok): Analytics number boxes 182 to 76 px, Branch Comparison boxes 99 to 63 px and rows 92 to 84, Users rows 57 to 53, Branches 60 to 52, Accounting Access bank rows 56 to 48. Live check as Owner (read-only) PASS, 0 page errors, no sideways scroll. Reports and Settings left as they were. Tidy Part 4 (A PR 56, B PR 57, C PR 58) is complete. Evidence `docs/evidence/2026-12-30-tidy4c-live-check.json`, TIDY4C_* pictures.
- Next action: Owner looks at the tidied money, accounting, report and admin pages and says if anything should change.

## 2026-12-30 14:56 WAT - Tidy Part 4B live: clearer accounting book pages (PR 57)
- Built (code `9f3972e`, PR 57, merged `6dbb960`, Railway SUCCESS, healthz ok): only book chosen automatically and last branch remembered on all accounting pages; reports open by themselves from the book start date; short report top with 'Books add up' badge and 'N items not in the books yet' link; warnings, snapshot codes and source coverage folded into 'Notes for the accountant' (still printed and in CSV/PDF); plain page lines and Dr/Cr help; General Ledger plain source words; rows about 29 px (were 57-66), Trial Balance table at 552 px (was 905). Live check as Owner (read-only) PASS, 0 page errors. Evidence `docs/evidence/2026-12-30-tidy4b-live-check.json`, TIDY4B_* pictures. No figure, posting rule or right changed.
- Next action: Build Tidy Part 4C (reports and admin pages), already approved in the plan.

## 2026-12-30 14:43 WAT - Tidy Part 4A live: Overhead Expenses, banks, recent payments (PR 56)
- Owner said "Proceed" to the Tidy Part 4 plan. Part A built (code `c148ffe`, PR 56, merged `0466446`, Railway SUCCESS, healthz ok): Overhead Expenses one line per expense (about 60 to 40 px, 8 on screen), icon buttons named on hover, details on hover, phones 3 lines, slimmer summary boxes; bank cards two lines (name + balance, then branch, account and buttons); recent container payments two lines (93 to 46 px). Live check as Owner (read-only) PASS, 0 page errors. Evidence `docs/evidence/2026-12-30-tidy4a-live-check.json`, TIDY4A_live_* pictures. No money, permission or data change.
- Next action: Build Tidy Part 4B (accounting books pages), already approved in the plan.

## 2026-12-30 14:19 WAT - Tidy Part 4 plan and plain accounting guide (proposed)
- Owner asked to tidy Overhead Expenses, Bank Management, everything under Accounting books, Reports and Admin, and to check the accounting books in plain words. Read-only check of 19 live pages (laptop and phone, 0 page errors). Accounting check on the TEST book (Lagos): Trial Balance equal (44,580,603.84 each side), Balance Sheet equation holds; 17 Lagos items wait in Post to the Books (two-person rule); duty for clients goes to 1120 as decided; TEST book only, Head Office in no book, manual journals locked until the chart review. Problems: book must be chosen each visit, long warnings and computer codes push tables about 900-1400 px down, rows 57-66 px. Wrote `docs/ACCOUNTING_BOOKS_PLAIN_GUIDE_2026-12-30.md` and `docs/TIDY_PART4_PLAN_2026-12-30.md` (Parts A money pages, B accounting books, C reports/admin; looks and words only). Before pictures BOOKS_before_*, TIDY4_before_*. Nothing changed.
- Next action: Owner says yes (or changes) to Tidy Part 4; then build Part A first.

## 2026-12-30 13:59 WAT - Owner accepted the Payment Schedule page (PR 55)
- Owner reply after seeing the live Payment Schedule page: "Is okay". No changes asked. Pages made smaller today: Clients (PR 51), Invoices (PR 52), Accounts Receivable (PR 53), Duty Payments (PR 54), Payment Schedule (PR 55), all live and checked. Running version stays `8d2fd98`.
- Next action: Wait for the owner's next request.

## 2026-12-30 12:42 WAT - Payment Schedule page smaller: LIVE (PR 55)
- Owner: "Yes build it". Built in `pages/payment-schedules/index.tsx` (code `ebdd442`, PR 55, merged `8d2fd98`, Railway SUCCESS, healthz ok). Count boxes 146 to 59 px; tabs on one line; vendor, client, amount and date filters behind a More filters button that stays open while used and closes on Clear; branch counts beside the schedule count (filter area 233 to 113 px); one line per schedule under column titles (rows 129-149 to 40 px), priority shown only when not normal, overdue days as a small red label by the date, branch/client/overhead source on hover; phones 3 short lines (80 px, was 310-359). 9 schedules on a laptop screen (was 1). Live check as Owner (read-only) PASS: Completed and Overdue tabs, nothing cut off, More filters behaviour, Details opens, 0 page errors. Amounts and all buttons unchanged. Evidence `docs/evidence/2026-12-30-payment-schedule-live-check.json`, PAYSCHED_live_* pictures.
- Next action: Owner looks at the new Payment Schedule page and says if anything should change.

## 2026-12-30 12:33 WAT - Payment Schedule page smaller: checked and PROPOSED (not built)
- Owner: "Make the Payment Schedule page cards smaller too". Read-only check of live /payment-schedules (`pages/payment-schedules/index.tsx`) as Owner: 26 schedules (Completed tab 19). Laptop: 5 count boxes 146 px (one title wraps to 2 lines); tabs, 9 filters and the branch line take 233 px; so the first schedule starts at 556 px and only 1 fits on the screen; each schedule is 129-149 px (name, description, 5 figure boxes, buttons stacked). Phone: boxes 450 px, filters 545 px, schedules 310-359 px each. No errors, no side scroll. Plan: (1) slim count boxes, about 60 px, titles on one line; (2) smaller tabs on one line; search, staff and status always shown, the other 6 filters (vendor, client, min/max amount, dates) behind a 'More filters' button that opens by itself when one is in use; branch counts on the same line as the schedule count; (3) one line per schedule on a laptop under column titles (Vendor / description, Status, Schedule date, Requested by, Requested, Paid, Balance, buttons), about 44 px; branch, client and the overhead-expense source shown on hover; (4) phone: 3 short lines per schedule. Expect about 8-9 schedules on a laptop screen instead of 1. Unchanged: all amounts, tabs and counts, every filter, New Schedule, Details, Approve, Reject, Pay, Comment, the review section below. Pictures `docs/evidence/PAYSCHED_before_*.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the Payment Schedule page plan.

## 2026-12-30 11:33 WAT - Duty Payments page smaller: LIVE (PR 54)
- Owner: "Proceed". Built in `pages/duty-payments/index.tsx` (code `2663a2f`, PR 54, merged `c508e1e`, Railway SUCCESS, healthz ok). One line per container (rows 53 to 37 px), BL and branch on hover of the container number, stage name on hover, History and Record as icon buttons with names on hover, short date with full date on hover; table fits the laptop box (1480 to 1044 px) so Status and the buttons are always visible; total boxes 86 to 68 px; smaller title. 11 rows on a laptop screen (was 7), 20 on 1920. Phone: boxes 282 to 224 px, table scrolls inside its box. Live check as Owner (read-only) PASS: nothing cut off, search by BL works, History window opens (nothing recorded), 0 page errors. Amounts, filters, download, pages, Record and Reverse unchanged. Evidence `docs/evidence/2026-12-30-duty-payments-live-check.json`, DUTY_live_* pictures.
- Next action: Owner looks at the new Duty Payments page and says if anything should change.

## 2026-12-30 10:15 WAT - Duty Payments page smaller: checked and PROPOSED (not built)
- Owner: "Make the Duty Payments page cards smaller too". Read-only check of live /duty-payments (`pages/duty-payments/index.tsx`) as Owner: 39 containers (25 per page, 2 pages). Laptop: 3 total boxes 86 px; rows 53 px (container number and BL on 2 lines); 7 rows on screen; the table is 1480 px wide in a 1044 px box, so Status, Last Updated and the History/Record buttons are hidden off to the right until you scroll sideways. Phone: boxes 282 px, table scrolls inside its box. No errors. Plan: (1) slimmer total boxes (about 56 px); (2) one line per container: BL and branch name shown when you hover the container number (not on their own line/badge), History and Record as small icon buttons with names on hover, shorter date; table fits the laptop box with no sideways scroll; rows about 38 px; about 10-11 rows on a laptop screen; (3) slightly smaller page title. Unchanged: all amounts and totals, search (still finds BL), status filter, More dates, Download Excel/PDF, pages, History, Record, Reverse, clicking a container to open it. Pictures `docs/evidence/DUTY_before_*.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the Duty Payments page plan.

## 2026-12-30 10:05 WAT - Accounts Receivable page smaller: LIVE (PR 53)
- Owner: "Yes build it". Built in `pages/ar/index.tsx` (code `29aae28`, PR 53, merged `cdc7dd1`, Railway SUCCESS, healthz ok). Laptop: money boxes 264 to 173 px, Aging Analysis as one thin strip 149 to 57 px, client table fits with no sideways scroll (1569 to 1042 px), rows 53 to 37 px, 6 clients on screen (was 1). Invoice count is a small number beside the name (hover text), Statement is a printer icon, unallocated deposits and credit balances are small lines under Outstanding when not zero (Unalloc., Credit Bal., Actions columns folded in). Phone: money boxes 2 across (816 to 256 px), aging 463 to 190 px; table still scrolls inside its box. Live check as Owner (read-only) PASS: no cut amounts, client expand shows invoices with Pay buttons (not clicked), search, Statement opens in a new tab, 0 page errors. All amounts and totals unchanged. Evidence `docs/evidence/2026-12-30-accounts-receivable-live-check.json`, AR_live_* pictures.
- Next action: Owner looks at the new Accounts Receivable page and says if anything should change.

## 2026-12-30 09:36 WAT - Accounts Receivable page smaller: checked and PROPOSED (not built)
- Owner: "Make the Accounts Receivable page cards smaller too". Read-only check of live /ar (`pages/ar/index.tsx`) as Owner: 9 clients. Laptop: 6 money boxes take 264 px (2 rows of 3), Aging Analysis box 149 px, so the client table starts at 670 px and only 1 client shows on screen; the table is 1569 px wide in a 1044 px box, so it scrolls sideways (13 columns). Phone: money boxes 816 px and aging 463 px before the table. Wide 1920 screen: all 9 fit. No errors. Plan: (1) slimmer money boxes (title and icon on one line, number, small note), about 72 px each, 3 across on laptop, 2 across on phone; (2) Aging Analysis as one thin strip without its own title box, about 60 px; (3) client table fits the laptop box with no sideways scroll: '2 invoices' beside the name, smaller money text, Unalloc. and Credit Bal. shown as a small line under Outstanding only when not zero, Statement button as an icon with its name on hover; rows about 40 px. Expect about 6 clients on a laptop screen instead of 1. Unchanged: every amount and total, search, date filters, Export CSV, opening a client's invoices, Record Payment, Statement, Written Off section, amber/red row colours. Pictures `docs/evidence/AR_before_*.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the Accounts Receivable page plan.

## 2026-12-30 09:27 WAT - Invoices page smaller rows: LIVE (PR 52)
- Owner: "Yes build it". Built in `pages/invoices/index.tsx` (code `72de3e0`, PR 52, merged `f5ba661`, Railway SUCCESS, healthz ok). Laptop: one line per invoice under column titles Invoice, Client, Due, Total, Outstanding, Status; rows 55 to 40 px; 10 on a 1366x768 screen (was 7), 16 on 1920x1080; container numbers and amount paid on hover. Phone: 3 short lines; rows 201 to 72 px. Money boxes and search slightly slimmer. Live check as Owner (read-only) PASS: no cut amounts or status labels, search, opening an invoice, phone view, 0 page errors. Unchanged: search, filter, New Invoice, admin delete, Written Off/Cancelled sections. Evidence `docs/evidence/2026-12-30-invoices-page-live-check.json`, INVOICES_live_* pictures.
- Next action: Owner looks at the new Invoices page and says if anything should change.

## 2026-12-30 08:49 WAT - Invoices page smaller rows: checked and PROPOSED (not built)
- Owner: "Make the Invoices page cards smaller too". Read-only check of live /invoices (`pages/invoices/index.tsx`) as Owner: 22 invoices; laptop rows 55 px (2 lines each), only 7 on screen because the 5 money boxes, note, and search sit above them; phone rows 201 px, only 1 invoice on the first screen. No errors, no side scroll. Plan: (1) laptop: one line per invoice with a small header row (Invoice, Client, Due, Total, Outstanding, Status) instead of the words 'Total'/'Outstanding' under each number; container numbers on hover; about 38 px per row, about 11 on screen; (2) phone: number and status on line 1, client and due date on line 2, total and outstanding on line 3, about 90 px; (3) money boxes and search a little slimmer. Unchanged: search, status filter, New Invoice, admin delete, tapping an invoice, Written Off and Cancelled sections, all amounts. Pictures `docs/evidence/INVOICES_before_*.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the Invoices page plan.

## 2026-12-30 08:20 WAT - Clients page cards and list with switch: LIVE (PR 51)
- Owner: "Build both with the switch". Built in `pages/clients/index.tsx` (code `51b91ad`, PR 51, merged `e40e9b5`, Railway SUCCESS, healthz ok). Cards: 235 to 111 px, 12 clients on a laptop screen (was 6), 4 across on extra-wide screens; icon beside name, branch and owed below, contact+phone and email+place on single lines. List: Client, Branch (all-branches view only), Contact, Phone, Email, Place, Owed, rows 41 px, fits the box. Cards/List switch remembered; phones always cards. Live check as Owner (read-only) PASS: both styles, switch, remembered choice, search, card and row open the client, phone view, 0 page errors. Names cut on a laptop: 17 to 6 (full name on hover). Unchanged: search, Add Client, bulk upload, admin delete. Evidence `docs/evidence/2026-12-30-clients-page-live-check.json` and CLIENTS_live_* pictures.
- Next action: Owner looks at the new Clients page and says if anything should change.

## 2026-12-30 08:10 WAT - Clients page: two style drafts made (A smaller cards, B one-line list), not built
- Owner: "draft another style for me". Drew two drafts on the live /clients page in a test browser only with the real 18 test clients (nothing saved): Option A smaller cards about 115 px, 12 on a laptop screen; Option B list with columns Client, Branch, Contact, Phone, Email, Place, Owed, about 35 px rows, 14 on screen, most names in full (phones would use A cards). Also offered A+B with a switch like Operations. Container counts are not in the client list today, so not shown. Draft `docs/CLIENTS_PAGE_DESIGN_DRAFT_2026-12-30.md`; pictures `docs/evidence/CLIENTS_draft_option_A_cards.png`, `..._B_list.png`.
- Next action: Owner picks Option A, Option B, or both with a switch.

## 2026-12-30 01:39 WAT - Clients page smaller cards: checked and PROPOSED (not built)
- Owner asked "Did u work on d client page": no, it was in the 'looks fine' group. Owner: "Yes" to checking it. Read-only check of live `/clients` (`pages/clients/index.tsx`) as Owner: 18 clients; cards about 235 px tall (correction: earlier estimate of 120 px was wrong), 3 per row, only 6 on a laptop screen (2 on a phone); 17 of 18 names cut short on a laptop, partly because the branch label sits on the same line as the name; a big empty icon row at the top and an empty arrow row at the bottom of each card. No errors, no side scroll. Plan: icon beside the name (not above it), branch label and money owed on the line under the name, contact person and phone on one line, email and place on one line, no empty arrow row (the whole card still opens the client), full name on hover, 4 per row on wide screens. Target about 110 px per card, about 12-15 clients on a laptop screen. Search, Add Client, bulk upload and delete unchanged. Picture `docs/evidence/CLIENTS_before_laptop.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the Clients page plan.

## 2026-12-29 20:15 WAT - Page tidy Part 3 (Payment Schedule, Invoices, Banks, Overhead), LIVE (ad3d4d2, PR 50); all 11 pages done
- Code 0835b68. Live check as Owner (laptop 1366): Payment Schedule cards 247 to 149 px; Invoices money boxes in one row, rows 63 to 55 px; Banks page 768 to 1046 px wide, two banks per row, 6 on screen (was 4); Overhead Expenses 1024 to 1046 px (was already nearly full width; mainly less top space). 0 page errors, no page side scroll. Not changed: small 3-row review table lower on Payment Schedule (rows about 237 px). All 11 survey pages now tidied (PRs 48, 49, 50). Evidence `docs/evidence/2026-12-29-page-tidy-part3-live-check.json`.
- Next action: Owner picks what to do next (for example: the Payment Schedule review table, or fixing the old smoke scripts cap01, cap02, notification-branch, branch-dashboard).

## 2026-12-29 20:06 WAT - Page tidy Part 2 (Branches, User Management, Reports), LIVE (6fef264, PR 49)
- Code 7fd696d: Branches (code beside name, created date under it), User Management (access summary under authority label, created date under status), Reports (columns folded like Containers). Live check as Owner (laptop 1366): all three tables exactly fit the 1044 px box (Branches was 1166, Users 1238); rows Branches 134 to 60 px, Users 71 to 57, Reports 92 to 49; User buttons now visible without sideways scroll; 0 page errors. Phones: tables still scroll inside their box as before. Evidence `docs/evidence/2026-12-29-page-tidy-part2-live-check.json`.
- Next action: Build Part 3 (Payment Schedule, Invoices, Banks, Overhead Expenses).

## 2026-12-29 19:54 WAT - Page tidy Part 1 (Gate, Duty Payments, AR, Notifications), LIVE (854b7f9, PR 48)
- Owner: "Yes tidy all 11". Code 0152a34: Gate short one-line dates (full on hover); Duty Payments B/L under container, customer one line; Accounts Receivable client one line, money boxes 3 across so numbers never break; Notifications one-line alerts, wider page. Live check as Owner (laptop 1366): rows Gate 89 to 53 px, Duty 79 to 53, AR 128 to 53, Notifications 98 to 60; phone no side scroll; 0 page errors. Smoke scripts notification-branch (looks for menu link 'Notifications 3') and branch-dashboard (assertion) already fail the same way before this change; not fixed here. Evidence `docs/evidence/2026-12-29-page-tidy-part1-live-check.json`.
- Next action: Build Part 2 (Branches, User Management, Reports), then Part 3.

## 2026-12-29 19:42 WAT - Whole-app page tidy survey: checked and PROPOSED (not built)
- Owner: "look at the pages that we have and tidy them". Read-only check of 31 not-yet-tidied pages on live as Owner, laptop and phone: 0 page errors, no sideways scroll. 11 pages untidy (Gate, Duty Payments, Accounts Receivable, Branches, User Management, Reports, Notifications, Payment Schedule, Invoices, Banks, Overhead Expenses): tall rows (71 to 237 px), text wrapping to 3-4 lines, cut-off columns, narrow page strips. 20 pages fine. Plan in 3 parts in `docs/PAGE_TIDY_SURVEY_2026-12-29.md`; pictures `docs/evidence/PAGE_SURVEY_sheet1-3.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the 3-part page tidy plan.

## 2026-12-29 17:47 WAT - Approval Queue smaller rows, LIVE (38d514a, PR 47)
- Owner: "Yes build it". `pages/approvals/index.tsx` (code 995de59): smaller section headers; empty Pending message now one line (was about 200 px box); pending rows on one line on laptops (about 49 px), buttons below on phones; reviewed rows 45 to 36 px, long rejection notes cut to one line with hover text. Approve, Reject, View and the reject box unchanged. Live check as Owner (laptop 1366): 9 of 9 reviewed rows on screen (was 5), first row 471 to 315 px from top, phone no side scroll, 0 page errors. No live pending items today, so pending rows were checked in preview with 3 sample rows added only inside the test browser. Evidence `docs/evidence/2026-12-29-approval-queue-live-check.json`.
- Next action: Owner picks the next page to tidy, or asks to fix the two old smoke scripts (cap01, cap02).

## 2026-12-29 17:41 WAT - Approval Queue smaller rows: checked and PROPOSED (not built)
- Owner: "Make the Approval Queue cards smaller too". Read-only check of live `/approvals` (`pages/approvals/index.tsx`) as Owner, laptop 1366: Pending Review empty today but its empty box is about 200 px tall; Recently Reviewed rows 45 px, rows with a long rejection note wrap to about 70 px; 9 reviewed rows, 5 on screen; first row starts 471 px down. Plan: (1) smaller section headers and a one-line empty message; (2) Pending rows on one line on laptops (container, customer, section chip, who/when, Approve/Reject/View), about 72 to about 44 px, phones wrap with buttons below; (3) Reviewed rows tighter (about 45 to 36 px) with a long rejection note cut to one line, full text on hover. Approve/Reject/View and the reject box unchanged. No pending items exist today, so the pending rows can only be checked with a sample in preview, not with live data. Picture `docs/evidence/APPROVALS_before_laptop.png`. Waiting for owner yes.
- Next action: Owner says yes or no to the Approval Queue plan.

## 2026-12-29 17:39 WAT - Other desks: one line per job, LIVE (3f2804e, PR 46)
- Owner: "Yes do other desks". Code c596407: shared desk layout (Transire, Shipping, Terminal Ops, Pull-Out), completed-jobs list, Terminal, Delivery and Accounts pages now show each job on one line on bigger screens and use the free page width. Forms, buttons, hold notes and duty figures unchanged. Live check as Owner (laptop 1366): Transire/Shipping/Terminal Ops/Pull-Out rows 98 to 43 px (3 to 6-7 jobs on screen); Terminal 73 to 50; Delivery 73 to 54; Accounts had no jobs to measure. Phone no side scroll; 0 page errors. Typecheck and build pass. Note: cap01 (task button 'Complete task 7') and cap02 ('Document readiness' label) smoke scripts already stop at older non-desk steps before this change; not fixed here. Evidence `docs/evidence/2026-12-29-desks-one-line-live-check.json`.
- Next action: Owner picks the next page to tidy, or asks to fix the two old smoke scripts (cap01, cap02).

## 2026-12-29 17:21 WAT - Documentation desk: one line per job and wider page, LIVE (ef8fa49, PR 45)
- Owner: "Yes build it". `pages/workspace/documentation.tsx` (code 9510410): job rows about 68 to 41 px on tablets and laptops (number, B/L, days and PAAR chips, customer, stage on one line; phones wrap the customer below); page widened from a narrow middle strip to the free width; Submitted rows tighter; form, Save/Submit, search, stage filter and Download unchanged. Checks: typecheck, build, review-ui-smoke Documentation PASS (local browser). Live check as Owner: 41 px rows, 9 of 10 jobs on a laptop screen (was about 5), form opens, Submitted tab 27 rows, phone no side scroll, 0 page errors. Evidence `docs/evidence/2026-12-29-documentation-desk-live-check.json`. Other desks (Transire, Shipping, Terminal and so on) still use the older bigger cards.
- Next action: Owner says whether the other desks should get the same one-line rows.

## 2026-12-29 17:14 WAT - Documentation desk (My Jobs): owner asked for smaller cards (checked; plan proposed, nothing changed)
- Owner: "Make the Documentation page cards smaller too". The menu item opens the Documentation desk (`pages/workspace/documentation.tsx`, 'My Jobs', Active/Submitted tabs), where staff open a card and fill the documentation form. Read-only check on the live site (1366x768): cards are about 68 px tall with 8 px gaps, two lines each (number, B/L, days and PAAR chips; customer under); the page is held to a narrow middle strip (max-w-4xl) with empty space on both sides; about 5 jobs fit on screen. Plan proposed: one line per job (number, B/L, customer, days and PAAR chips, stage on the right) about 44 px tall with smaller gaps; page widened to use the free space; the Submitted tab list gets the same look; the open-card form, buttons, search, stage filter and Download unchanged. Waiting for the owner's yes.
- Next action: Owner says yes (or changes) to the Documentation desk plan.

## 2026-12-29 16:55 WAT - Pipeline Board: smaller cards and empty stages hidden, LIVE (b6467ec, PR 44)
- Owner: "Yes and hide empty". `pages/pipeline/index.tsx` (code 02222aa): cards 138 to 76 px (number and days, customer, person; B/L on hover); Advance floats over the card on hover (the shared button style forced it to keep its space, so it is set to float for this button only); stages with no containers hidden, with 'No containers to show.' when nothing matches; owner filter, Refresh, colours and stage order unchanged. Live check as Owner on 1366x768: 76 px cards, 10 columns none empty, Advance shows on hover, phone no side scroll, 0 page errors. Evidence `docs/evidence/2026-12-29-pipeline-board-live-check.json`.
- Next action: Owner looks at the Pipeline Board and says what to tune.

## 2026-12-29 16:46 WAT - Pipeline Board: owner asked for smaller cards (checked; plan proposed, nothing changed)
- Owner: "Make the Pipeline Board cards smaller too". Read-only check on the live site (1366x768): each card is about 138 px tall with an empty band at the bottom, because the Advance button is invisible until hover but still takes its space; B/L, customer and person each use a line; about 3½ cards fit in a column; empty stages (Assessment 0, Duty Pmt 0) still take full columns. Plan proposed (`pages/pipeline/index.tsx` only): cards about 70 px (number and days, then customer, then a small person line; B/L on hover); Advance shows on hover over the card without reserving space; same columns and order; optional: hide empty stages like the Operations page. Waiting for the owner's yes.
- Next action: Owner says yes (and whether to hide empty stages) for the Pipeline Board.

## 2026-12-29 16:30 WAT - Containers page: 7 columns that fit the screen, money included, LIVE (d6736ca, PR 43)
- Owner: "Yes fold into 7". `pages/containers/index.tsx` (code f368acd): Container (number, B/L, branch line), Customer (name, declaration), Arrival (vessel/size, shipping line, ETA day+month with full date on hover; 'Unknown' line hidden), Status (stage + days, then PAAR/duty/hold), Control (person, due date), Charges, Cost, Profit; fixed column widths so the table always equals the screen width; long text ends in '…' with full text on hover; Declaration sort removed. Live check as Owner: width 1044/1044 at 1366, 958/958 at 1280, 1438/1438 at 1920; full money amounts visible; rows 69 px in All branches view (55-60 px without the branch line); tablet and phone no side scroll; 0 page errors. Evidence `docs/evidence/2026-12-29-containers-7-columns-live-check.json`.
- Next action: Owner looks at the Containers page and says what to tune.

## 2026-12-29 16:13 WAT - Containers page: owner asked for the money columns to fit without sideways scroll (measured; plan proposed, nothing changed)
- Owner: "Make the money columns fit without scrolling sideways". Measured live: the table is 1909 px wide, but a 1366 laptop has 1044 px (a 1920 screen 1438 px), so it is about 865 px too wide; shrinking the money columns alone cannot fix it. Widest: Status 320, Container/BL 255 (the long branch label), ETA 177, Vessel 170. Plan proposed: 12 columns into 7 by pairing related facts in one cell on two short lines (Customer + Declaration; Vessel/size + Shipping line + ETA as 'Arrival'; Status stage then small chips; Control; Container with a shorter branch label), money as Charges, Cost and Profit kept as 3 narrow columns; rows stay about 55 px; every fact kept, full text on hover; sorting kept on Container, Customer, Status and the money columns (Declaration sort dropped). Waiting for the owner's yes.
- Next action: Owner says yes (or changes) to the 7-column Containers table.

## 2026-12-29 16:12 WAT - Containers page: smaller rows and phone cards, LIVE (9d96db4, PR 42)
- Owner: "Yes build it". `pages/containers/index.tsx` (code dc49a1b): rows 111 to 53 px on tablets and laptops (one line per cell, full text on hover, status chips side by side, ETA overdue in the chip, tighter padding); phones show one small card per container (number, branch, days, customer, B/L, stage, hold, owner; tap opens the job; admin tick box kept) instead of the sideways table. All 12 columns, search, filters, download and Add Container kept. Live check as Owner: 53 px rows, about 11 rows seen on a laptop screen (was 3), tablet and phone no side scroll, 15 phone cards, tap opens the job, 0 page errors. Still true: on a laptop the right-hand money columns need a sideways scroll. Evidence `docs/evidence/2026-12-29-containers-page-live-check.json`.
- Next action: Owner looks at the Containers page and says what to tune.

## 2026-12-29 16:03 WAT - Containers page: owner asked for smaller container rows (checked; plan proposed, nothing changed)
- Owner: "Make the container cards on the Containers page smaller too". Read-only check on the live site (1366x768): the page is a table, each row about 111 px tall, only 3 rows fit; long text wraps onto 3 lines (vessel, B/L), status chips stack, and the last column (Control) is cut off at the right. On a phone the same table scrolls sideways. Plan proposed: rows about 60 px (B/L under the container number on one line, vessel and size on one line, status chips in one row, less padding, no wrapping), keep every column and filter; on phones show one small card per container instead of the sideways table. Waiting for the owner's yes.
- Next action: Owner says yes (or changes) to the Containers page plan.

## 2026-12-29 15:53 WAT - Tighter top and bottom space on every page, LIVE (65967e9, PR 41)
- Owner: "Tighten all pages". Shared frame `components/layout/app-layout.tsx` (code 085fbbf): laptops 16 px top and bottom (was 32), extra bottom space 16 px on tablets and laptops (was 48); phones unchanged so the bottom tab bar never covers content; the Operations page's own pull-up removed. Live check on 15 main pages at 1366/820/390 wide: laptop top gap 16 px on all 15, no side scroll, 0 page errors; Operations board 406 to 470 px tall. Evidence `docs/evidence/2026-12-29-page-spacing-live-check.json`.
- Next action: Owner looks at the pages and says what to tune next.

## 2026-12-29 15:42 WAT - Operations page: empty space above the title removed, LIVE (a12ab3d, PR 40)
- Owner: "Yes, fix the empty space above the title". The gap came from the shared frame (32 px on laptops) plus the page's own 20 px. Fixed on the Operations page only (code c0dab99), so other pages are untouched. Live check on a 1366x768 laptop: gap 52 to 16 px, board starts 36 px higher; phone unchanged; 0 page errors. Evidence `docs/evidence/2026-12-29-operations-top-space-live-check.json`. Seen but not changed: the shared frame also leaves empty space at the bottom of pages (about 80 px on laptops).
- Next action: Owner says whether to tighten the shared frame's top and bottom space on all pages.

## 2026-12-29 15:35 WAT - Operations page redesign LIVE (e82283e, PR 39): smaller cards, List view, Board/List switch, stage filter with counts
- Owner: "Yes, build both with the switch" and asked to confirm a stage filter exists (it did; kept and now shows counts and stuck warnings). Built in commit 3791084, frontend only (`pages/operations/index.tsx`, smoke script button names in `scripts/cap04-ui-smoke.mjs`). Cards 173 to 91 px with one 'person · next action' line; empty stages hidden; Active bar and note bar merged; List view one row per container, longest stuck first, desk stage plus '+N'; choice remembered per computer; phones keep stacked cards. Checks: typecheck, build, Operations smoke PASS (the earlier container-page part of cap04 already fails before this change on old wording, and it needs Chrome; not caused by this work). Live check on 1366x768 and phone: 0 page errors, filter works, list remembered; evidence `docs/evidence/2026-12-29-operations-page-live-check.json`, OPS_live_*.png. Note: the app shell leaves a blank band above the page title (not part of this page).
- Next action: Owner looks at the new Operations page and says what to tune.

## 2026-12-29 15:09 WAT - Operations page: containers have too little room (measured; 2 designs drafted, nothing changed)
- Owner photo: container area too narrow. Measured live on a 1366x768 laptop: board area 322 px tall, cards 173 px (Assigned/Owner/Next action each a line), 12 columns of 224 px including empty stages; about 1.5 cards visible per column. Drafted `docs/OPERATIONS_PAGE_DESIGN_DRAFT_2026-12-29.md` with sample pictures: Option A tidy board (one stage bar with counts, smaller cards, empty stages hidden, full height); Option B list (one row per container, longest stuck first). Recommended both with a Board/List switch. Nothing changed.
- Next action: Owner picks A, B or both for the Operations page.

## 2026-12-29 14:59 WAT - Menu folder and theme box fix LIVE (PR 38, `9d53119`)
- Owner said 'Yes, fix both' after the video. The side-menu folder that holds the open page can now be closed (it shows again when you go to another page), and the theme box closes by itself once a theme is chosen. Code `dc41c25`, PR 38 merged `9d53119`, Railway SUCCESS, health ok. Checks: type check, build, preview and live check as Owner on a laptop-size screen: Home folder closed on Dashboard and reopened; after leaving and coming back it shows open again; theme box closed right after choosing Clean light; set back to Glass; 0 page errors. Evidence: `docs/evidence/2026-12-29-menu-theme-live-check.json`.
- Next action: Owner tries the menu and theme box. Then: real launch data (opening balances, link real banks, chris Bank branch in a book, close checked months) and the final check.

## 2026-12-29 14:46 WAT - Owner video: side-menu folder will not close; theme box should close by itself (proposal, nothing changed)
- Owner sent a 47-second video (laptop, dashboard). Heard it after the owner approved adding Hugging Face download hosts (huggingface.co, cdn-lfs.huggingface.co, cas-bridge.xethub.hf.co, cas-server.xethub.hf.co, us.aws.cdn.hf.co) to the Default environment for a speech-to-text model; ElevenLabs is not a connector in this session. Two asks: (1) the side-menu folder holding the open page cannot be closed; cause: app-sidebar.tsx renderFolder forces isOpen when the folder has the active page. (2) Theme box stays open after choosing a theme until X; cause: theme-picker.tsx only sets the theme on click. Proposed: (1) let a click close that folder too; it opens again by itself when you go to another page; (2) close the theme box straight after a theme is chosen. Nothing changed; waiting for the owner's yes.
- Next action: Owner says yes or no to the two small menu/theme fixes.

## 2026-12-29 14:21 WAT - Tasks fix LIVE (PR 37, `55d1082`): only managers give tasks; My Tasks for everyone
- Owner said yes with the recommended answers. Only the Owner, Admin or Branch Admin gives, moves or deletes tasks (server refuses others); staff add reminders for themselves only; the person given a task changes only its status (Pending, In Progress, Completed) and note; the giver gets a 'Task done' alert; task created/moved/done/deleted go on the job history; My Tasks in every staff menu with an open count; Tasks box has quick titles, 'Give to a person', 'Given by', and is also on the job page. Code `f10cc74`, PR 37 merged `55d1082`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 225 database tests (6 new). Live on TEST job 31: Owner gave 'Verify this job' to the test delivery officer; test accountant could not give, change or delete it but could add and delete her own reminder; task showed only in the delivery officer's My Tasks (menu count 1); title change and cancel refused for her; she marked it Done on screen; Owner got 'Task done' alert; Owner job page box checked; test task deleted; users 34/35 switched back off. Evidence: `docs/evidence/2026-12-29-tasks-fix-live-check.json`, `docs/evidence/TASKS_live_*.png`.
- Next action: Owner tries giving a task. Then: real launch data (opening balances, link real banks, chris Bank branch in a book, close checked months) and the final check.

## 2026-12-29 14:06 WAT - Tasks check: giving a job to a named person (read only, draft)
- Owner asked how tasks work and wants Owner/Admin/Branch Admin to give a job to a named person that shows only on that person's My Tasks. Checked code: this exists on the container page Tasks tab (Assigned To list for admins; alert; shows only in that person's My Tasks). Found: staff menus have no My Tasks link; the server lets any staff member create, reassign or delete any task (only the screen hides it); tasks only on the container page, no quick titles. Draft `docs/TASKS_ASSIGN_DRAFT_2026-12-29.md` with 5 proposals and 3 questions. Nothing changed.
- Next action: Owner answers the 3 questions and says yes or no to the tasks proposal.

## 2026-12-28 22:07 WAT - Hold button LIVE (PR 36, `96eac9c`): Put on Hold / Lift Hold at Examination
- Owner said yes with the recommended answers (Examination only; block Final Release; warn after 3 days; reason list as drafted). Put on Hold (reason, note, optional expected date) and Lift Hold (note) for the Terminal Manager desk, Admins and the Owner; Final Release, Delivery and Close refused while held; red ON HOLD label with days on the desk, job pages, container list and Pipeline; hold history; app alerts to the Owner and branch Admins; Home warns after 3 days or a passed expected date. New table container_holds (start-up, no old data changed). Code `b5b7aba`, PR 36 merged `96eac9c`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 219 database tests (8 new). Live on TEST job 31 E2ER260907 (moved Gate-In to Examination by the test Terminal Manager): hold put on, second hold and empty note refused, Final Release refused for the Terminal Manager and the Owner, label on all 5 screens with 0 errors, lifted with the on-screen button, history and both app alerts seen; job left at Examination; user 32 switched back off. Home 3-day warning covered by a database test only. Evidence: `docs/evidence/2026-12-28-hold-button-live-check.json`, `docs/evidence/HOLD_live_*.png`.
- Next action: Owner tries the Hold button. Then: real launch data (opening balances, link real banks, chris Bank branch in a book, close checked months) and the final check.

## 2026-12-28 20:49 WAT - Hold button (RT-22) drafted (proposal, nothing changed)
- Owner asked for the draft. Checked code: at Examination the Terminal Manager desk has only 'Submit to Final Release'; holds are not stored, only a typed delay reason. Draft `docs/HOLD_BUTTON_DRAFT_2026-12-28.md`: Put on Hold (reason list, required note, optional expected date), red ON HOLD with days on desk, container page, list and Pipeline; Final Release blocked while held; Lift Hold with note; full history; app alerts to Owner/Admin; Home warning after 3 days. New table, no old data changed. 4 owner questions.
- Next action: Owner answers the 4 questions and says yes or no to the Hold button.

## 2026-12-28 17:54 WAT - Owner decided: leave the other 6 test banks unlinked
- Owner said: 'Leave them, they are test banks.' Nothing changed. Banks 3, 4, 5, 6, 7 and 8 stay unlinked in the TEST book, so their items cannot be posted (expected). The real book will link every bank before the first posting.
- Next action: Remaining launch items: real opening balances, close checked months, post waiting items, add the chris Bank branch to a book; then Hold button or launch data.

## 2026-12-27 21:51 WAT - Bank lines fix LIVE (PR 35, `f5a7708`): one ledger line per bank
- Owner said yes with the 3 recommended answers. The Owner links each bank to its own line on Accounting Access (reason, audited, no sharing, no VAT/duty lines, locked once used); bank payments fill that line by themselves and any other line is refused; a bank with no line cannot be prepared; reversals of older entries keep their original lines; a books-against-banks table shows each bank's app money, books money, gap and items not posted. New table accounting_bank_links (start-up, no old data changed). Code `1588a14`, PR 35 merged `f5a7708`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 211 database tests (3 new). Live on the TEST book: banks 9/10/11 linked to 1012/1013/1014; shared line, VAT line, empty reason and wrong line refused; a N1 Zenith deposit (deposit 13) posted by two test accountants (review 56, journal 124) landed on 1012. Old test money stays on 1010, so gaps show; accountants 35/36 switched back off. Evidence: `docs/evidence/2026-12-27-bank-lines-live-check.json`, `docs/evidence/BANKLINES_access_box_live.png`.
- Next action: Owner looks at the new box; link the other test banks only if wanted. Remaining launch items: real opening balances, close checked months, post waiting items, add the chris Bank branch to a book; then Hold button or launch data.

## 2026-12-27 21:29 WAT - Bank lines fix drafted (proposal, nothing changed)
- Owner asked for a draft. Cause found in code: the app never remembers which ledger line belongs to which bank; the accountant picks it by hand each time from all asset lines (box says only 'Bank #9 ledger head'), so 1010 was picked for bank 9. Draft `docs/BANK_LINES_FIX_DRAFT_2026-12-27.md`: Owner links each bank to one line once (audited, no sharing, locked after posting); the line fills itself and the server refuses a different one; no link means no posting; a books-against-banks table. Posted history unchanged. 3 owner questions.
- Next action: Owner answers the 3 questions and says yes or no to the bank lines fix.

## 2026-12-27 21:22 WAT - Owner asked to check every accounting book page (read-only, nothing changed)
- All 10 book pages open with no errors. General Ledger agrees with Trial Balance on all 33 accounts; all 123 journals balance; Balance Sheet and Management Accounts agree; all 7 manual journals and every posted item are in the ledger; VAT page agrees with the ledger. Points: opening balances were checked but are all zero and never posted; Statement of Affairs is a separate valuation (by design); no month closed yet; payments from the new banks go into one general bank line (confirmed); branch 1 is in no book; items still wait to be posted. Evidence: `docs/evidence/2026-12-27-accounting-all-book-pages-check.json`.
- Next action: Owner decides: posting reminder, books-vs-banks check, one ledger line per bank; then Hold button or launch data.

## 2026-12-27 21:16 WAT - Owner asked: are the accounting books in step and working like real accounting? (read-only check, nothing changed)
- Live read-only check of the TEST book: Trial Balance balances (44.58M each side); Balance Sheet balances (assets 9.69M = liabilities 0.40M + equity 8.66M + profit 0.63M); receivables in the books match the open invoices. The books do NOT fill by themselves: each item waits until one accountant prepares it and a second posts it (Post to the Books). Now 14 Lagos items wait plus 3 old ones needing review, so the books show 177k less bank money than the bank pages. Bank lines 1012-1014 show 0 (money goes to the general 1010 line). Branch 1 (chris Bank, 42.5M) is in no book. Proposed (not done): a 'waiting to post' reminder for accountants, a 'books vs banks' check per bank, and launch setup with every branch and one line per bank. Evidence: `docs/evidence/2026-12-27-accounting-books-health-check.json`.
- Next action: Owner decides on the proposed accounting reminders and books-vs-banks check; then Hold button or launch data.

## 2026-12-27 20:57 WAT - Phone Money tab opens Banks LIVE (PR 34, `b44b360`)
- Owner said yes: the phone Money button opens Bank Management instead of Invoices; anyone who cannot open Banks gets Invoices, then the first money page. Phone bar only; side menu unchanged. Code `2c85110`, PR 34 merged `b44b360`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests; live Owner PASS; Delivery and Accounts staff have no Money tab (unchanged), 0 errors, both switched back off. Evidence: `docs/evidence/2026-12-27-money-tab-live-check.json`, `docs/evidence/UIG_money_tab_opens_banks.png`.
- Next action: Owner tries the Money button on the phone; then next unfinished item (Hold button RT-22, real launch data, final check).

## 2026-12-27 20:45 WAT - Owner decided: leave the AI Assistant page (and AI settings tab) as they are for now
- Owner said: 'For now, leave the AI assistant page.' Nothing changed; AI stays on hold and its pages stay visible with their current words.
- Next action: Owner reviews the new words on the phone; then next unfinished item (Hold button RT-22, real launch data, final check). Smart upgrade ideas wait in docs/SMART_UPGRADE_IDEAS.md.

## 2026-12-27 20:27 WAT - Batch UI-F LIVE (PR 33, `c3d3dec`): plain words on every page
- Owner said yes: fix the wording, remove what is not useful. Changed words and small layout only (no money, data or permission change) per `docs/WORDING_REVIEW_2026-12-27.md`: My Tasks rewritten (plain words, no clutter when empty, Owner/Admin see 'Needs your attention', right link names); container page developer notes removed and plain labels; desk updates shown as 'Transire: person in charge changed'; Home long notes folded; Users migration box removed and roles in words; empty Settings tabs hidden; accounting, report, finance and desk pages given plain top lines with long notes folded; old UI check scripts updated. AI pages untouched (owner decision pending). Code `4b3f1b7`, PR 33 merged `c3d3dec`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests; live Owner 13/13 PASS; live Delivery staff PASS (user 34 on, checked, off). Evidence: `docs/evidence/2026-12-27-uif-words-live-check.json`, `docs/evidence/UIF_preview_phone_words.png`.
- Next action: Owner reviews the new words on the phone; decide whether to hide the AI Assistant page and AI settings tab while AI is on hold; then next unfinished item (Hold button RT-22, real launch data).

## 2026-12-27 20:08 WAT - Wording review of every page written (owner: pages say things that don't fit our work); waiting for yes
- Owner said many pages, like My Tasks, show words that don't fit the business, and that the earlier review missed this. Accepted: the earlier review checked function, not wording. Read every sentence on all 50 pages and their tabs on the live app as Owner (694 lines). Wrote `docs/WORDING_REVIEW_2026-12-27.md`: old words beside plain replacements. Worst: My Tasks, Container page (e.g. 'Stage action: update_stage_owner for Transire', 'A shared snapshot...'), Dashboard accounting notes, Users (developer migration notes, 'staff | operations | Shipping'), Settings (empty tabs, 'server clock'), AI pages (AI on hold), accounting/report top lines. Owner decision asked: hide AI Assistant page and AI settings tab while AI is on hold. Nothing changed.
- Next action: Owner says yes to the wording fixes (with My Tasks), and yes/no to hiding the AI pages while AI is on hold.

## 2026-12-27 20:01 WAT - My Tasks page problems found from owner's phone screenshots; fix proposed, waiting for yes
- Owner sent 2 phone screenshots of My Tasks and asked what the issue is. Checked the page (pages/my-tasks/index.tsx) and how tasks are made (only on a container's Tasks tab, assigned by hand). Problems: (1) for the Owner it is always empty (all 0) even while 11 containers wait for verification and payment schedules wait for approval, because it lists only hand-made tasks assigned to you; it looks broken; (2) hard words: 'assigned task records, ordered by overdue work, today, undated work...', 'Department owner names do not automatically assign tasks', 'No recorded blockers only (verify readiness in the workspace)', 'This does not mean all jobs are complete'; (3) 'My department workspace' link for the Owner, who has no department (goes to the Operations Board); (4) a search box, a tick box and 5 filter buttons fill the screen even when there is nothing to show. Proposed (looks and words only, no data or permission change): plain short words; hide search/filters when there are no tasks and say how to give someone a task; for Owner/Admin show 'Waiting for you' using the same list as the dashboard 'Needs your attention'; link named 'Operations Board' for Owner, 'My desk' for staff. No code changed. Evidence: docs/evidence/MYTASKS_owner_phone.jpg.
- Next action: Owner says yes or no to the My Tasks fix.

## 2026-12-27 19:49 WAT - Batch UI-E LIVE (PR 32, `43391ec`): back arrow goes back to where you came from
- Owner said yes, and stressed: back must return to whichever page you came from, not one fixed page. Built `lib/back-nav.ts` (numbers each page change, so the app knows if there is an earlier page; if not, e.g. opened from a link, it goes one step up; leaving sign-in starts fresh), a back arrow in the top bar of every page (hidden on the home page when there is nowhere to go back to), and switched the 6 existing in-page arrows (bank, client, invoice, container, job, cash flow) to the same behaviour. Code `9001bb1`, PR 32 merged `43391ec`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests pass; 12 phone journeys PASS on preview and live (incl. the owner's video path Home -> bank -> back -> Home, opened-from-link, after reload); Delivery staff live PASS (test user 34 on, checked, off). Evidence: `docs/evidence/2026-12-27-uie-back-arrow-live-check.json`, `docs/evidence/UIE_preview_back_arrow.png`, `docs/evidence/BACK_owner_video_frames.png`.
- Next action: Owner tries the back arrow on the phone. Then name the next unfinished thing (Hold button RT-22, real launch data, final check). Smart upgrade ideas wait in docs/SMART_UPGRADE_IDEAS.md.

## 2026-12-27 19:34 WAT - Back arrow problem found from owner's phone video; fix proposed, waiting for yes
- Owner sent a phone video: Dashboard 'Money in the banks' -> chris Bank detail -> tapped the back arrow -> landed on Bank Management (not the dashboard), and Bank Management has no back arrow at all. Checked the code: only 6 detail pages have a back arrow (bank, client, container, invoice, operations job, cash flow) and each always goes to one fixed page (e.g. bank detail always -> /banks), not where you came from; list pages and most others have none. Proposed (Batch UI-E, looks/navigation only): (A) one Back arrow in the top bar on every page except Home, going back to the page you came from, or to the page's parent if there is none (e.g. opened from a shared link); (B) the 6 existing in-page arrows do the same. Frames from the video: docs/evidence/BACK_owner_video_frames.png. No code changed.
- Next action: Owner says yes or no to the back arrow fix (A and B).

## 2026-12-27 19:33 WAT - Smart upgrade ideas saved and put ON HOLD (owner: finish other things first)
- Owner said hold on, save the list as the coming upgrade, and finish some other things first. Saved the 8 ideas in `docs/SMART_UPGRADE_IDEAS.md` (status ON HOLD; draft and owner yes needed before any build).
- Next action: Owner says which unfinished things to finish first. Known open items: Hold button (RT-22); bank name squeezed on bank detail on phone was fixed in UI-D; real launch data and clean-up of test data when real data is ready; final check and launch. Smart upgrade ideas wait in docs/SMART_UPGRADE_IDEAS.md.

## 2026-12-27 19:05 WAT - Smarter existing features: 8 ideas listed for the owner to choose (proposal only)
- Owner said yes to a list. Checked the app first: it already has intelligence alerts (loss, low margin, high terminal/delivery cost, unpaid duty, 30-day delay, overdue next action, overdue task, stale approval), an empty-return due date on containers, and a duplicate check on container upload. Ideas, all building on these and none needing AI, email or WhatsApp (still on hold): 1 Empty-return countdown (days left, warning 3 days before); 2 Profit check before an invoice is saved; 3 Mistake catcher when entering payments/expenses (looks like a repeat, or far above the usual amount for that charge); 4 Tidier alerts (one line per job, biggest money risk first, 'I am handling it' snooze); 5 Late-job warning by each desk's normal time instead of a fixed 30 days; 6 Client payment habits on the client page plus a reminder message to copy; 7 'Since yesterday' summary on the dashboard; 8 Bank statement matching (bigger, later). Recommended first: 1, 2, 3 (stop money leaking), then 4, 5. Nothing built.
- Next action: Owner picks which ideas to build; then a short plan and draft for those, and wait for yes before any code.

## 2026-12-27 16:22 WAT - New look Batch UI-D LIVE (PR 31, `9b84102`): phone fixes for overlapping words and numbers
- Owner said proceed. Looks only. Dashboard Berthing Overview: ETA date on its own line on phones (it was printed over the client name); VAT box full width. Bank list: buttons under the bank on phones. Reports: branch badge on one line. Client wallet: 2 boxes per row. Reports and Cash Flow amounts smaller on phones. Bank detail: CSV/Print under the name. Code `0edd47e`, PR 31 merged `9b84102`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests pass; 50-page phone sweep on preview; live phone check of 6 pages PASS (no text spilling; remaining flags are '...' names and scroll boxes). 2 extra live screenshot sign-ins timed out (likely sign-in rate guard); stopped. Evidence: `docs/evidence/2026-12-27-uid-live-check.json`, `docs/evidence/UID_*`.
- Next action: Owner reviews the phone view. Then: make existing features smarter (owner's wish), starting with a short list for the owner to choose from.

## 2026-12-27 14:54 WAT - Phone check for overlapping words and numbers (owner asked); fixes proposed, waiting for yes
- Owner said some words and numbers overlap on a phone. Checked all 50 pages on the live app at phone size (390 px wide) with a new automatic check for text running into other text, text spilling out of its box and numbers cut short, then looked at each flagged spot. Real problems: (1) Dashboard Berthing Overview: client name runs under the ETA date; (2) Bank Management list: bank name cut to 'chris Ba' by the 5 small buttons, balance wraps; (3) Reports container list: branch badge breaks over 3 lines and its border cuts through the words; (4) Client page wallet: 5 money boxes squeezed in one row; (5) Big money amounts on Cash Flow and Reports fill their box edge to edge (a larger amount would spill); (6) Bank detail: bank name squeezed beside CSV/Print. Not problems: long names shortened with '...' on purpose, wide tables and the Pipeline board that slide sideways. No code changed. Evidence: docs/evidence/UID_phone_overlap_check_*.png.
- Next action: Owner says yes or no to the 6 phone fixes (Batch UI-D, looks only). Then the smart-upgrade of existing features.

## 2026-12-27 14:32 WAT - New look Batch UI-C LIVE and checked (PR 30, `8894a36`); new look finished
- Looks only. Light themes: page status colours made for dark backgrounds (amber-400, emerald-400, zinc-400 ...) swap to Tailwind's darker shades in one place (`index.css`, `html.light` only). Phone: Delivery and Terminal Manager job cards put buttons under the details; Documentation header wraps; Accounting Access table scrolls; Reports ledger cards wrap and stay inside the screen; bank detail amounts no longer cut off. Code `00a1f4c`, PR 30 merged `8894a36`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests pass; automatic sweep of 50 pages (Clean light computer, Glass phone) with nothing cut off and no faint text left on Clean light; Warm on 4 pages. Live: Owner Clean light 5 pages and phone 4 pages PASS; Delivery and Terminal Manager phone PASS (test users 34, 32 switched on, checked, switched off). Small remaining: bank name squeezed beside buttons on the bank detail page on phone. Evidence: `docs/evidence/2026-12-27-uic-live-check.json`, `docs/evidence/UIC_*`.
- Next action: New look done (UI-A, UI-B, UI-C live). Owner reviews it. Then choose: the smart-feature plan (late-job warning, return countdown, payment reminder drafts, bank statement matching, profit check before invoicing, morning summary), the Hold button (RT-22), or real launch data.

## 2026-12-27 14:07 WAT - New look Batch UI-B LIVE and checked (PR 29, `7bcf972`)
- Looks only (no server, database, money or permission change). Dashboard: greeting with first name; 'Needs your attention' (verification for branch members, approvals for managers, money past its due date only with finance access, then top alerts); 'Where the jobs are' stage bars with a note that one job can be at several desks at once; 'Money in the banks' heading; all old dashboard cards and views kept below. Phone bottom bar from the same menu rules. Code `cdd8338`, PR 29 merged `7bcf972`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests pass. Live: Owner desktop and phone PASS; Accounts staff bar My desk/Books/More and Delivery staff bar My desk/More PASS (test users 35, 34 switched on, checked, switched off). Found for UI-C: Delivery desk job card buttons overflow on phone. Evidence: `docs/evidence/2026-12-27-uib-live-check.json`, `docs/evidence/UIB_*`.
- Next action: Owner looks at the new dashboard and phone bar live and says go for Batch UI-C (every page tidy-up: shared status colours for the light themes, phone layout fixes such as the Delivery job card buttons).

## 2026-12-27 13:49 WAT - New look Batch UI-A LIVE and checked (PR 28, `3ee8758`)
- Looks only (no server, database, money or permission change). Four themes with Glass as default and a theme picker; 7-folder menu with every access rule copied unchanged (`use-nav.ts`); smaller search (Ctrl K) that also opens pages by name; Glass login; tables and form boxes on a darker panel in Glass; printed pages stay white. Code `db1108f`, PR 28 merged `3ee8758`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests all pass; local preview in all 4 themes and phone. Live: Owner menu, picker and page search PASS; staff Delivery, Accounts, Terminal Manager menus match today's rules (test users 34, 35, 32 switched on, checked, switched off). Known: some yellow text pale on the 2 light themes, fixed in UI-C. Evidence: `docs/evidence/2026-12-27-uia-live-check.json`, `docs/evidence/UIA_*`.
- Next action: Owner looks at the new look live and says go for Batch UI-B (new dashboard and phone bottom bar), then UI-C (every page tidy-up).

## 2026-12-27 00:42 WAT - Batch 9 live and retested: four bigger fixes pass on the live site
- PR 27 merged (a6d928b); Railway deploy SUCCESS; health ok. RT-19: with N1 unpaid duty put on the idle test job RTCU1225010 (container 52), the Transire desk card showed a red 'Duty not paid: N1' chip; duty then set back to 0 (pipeline dutyNotPaid 0 again). RT-24: Terminal Manager (rt.tmanager) My Tasks now shows 'Jobs waiting on your desks: Terminal Manager desk 2 waiting' (two old E2E jobs at gate in); Delivery (rt.delivery) shows 'Delivery desk 2 waiting' (FTCU1222003, RTCU1225009). Both users switched off again. RT-42: on old test invoice 15 (balance N400) a N500 payment without the tick was refused with the new message; a N401 payment with the tick paid the invoice (paid, N1,000) and saved N1 as customer deposit #13 (RT1227-B9-OVERPAY-CREDIT, RT1225 Operating Bank). RT-53: P&L print opens on Actual Paid with the short 'How to read this' note; Dec 2026 all branches: net revenue 10,259,522.42, cost of sales 7,713,002.00, gross profit 2,546,520.42, net 850,270.42. LIMIT: the live RT1225 invoices 26-32 were made before batch 1 with hand-typed duty lines (VAT charged), so they still count as sales and their duty stays as Customs cost (7,100,000 in Dec); standard no-VAT duty lines are left out, proven by the integration test, not observable live without a new invoice. Small wording note: the refusal says tick 'Keep the extra as customer credit' while the box reads 'If the customer paid more than the balance, keep the extra as the customer's credit'. Screens: docs/evidence/B9_duty_chip.png, B9_pl_print.png, B9_mytasks_tmanager.png, B9_mytasks_delivery.png. Evidence: `docs/evidence/2026-12-26-batch9-live-retest.json`.
- Next action: Owner: decide whether old hand-typed duty lines should also count as duty in the P&L (or leave them, since test data will be cleared); Hold button (RT-22) later; test-data clean-up before real data.

## 2026-12-27 00:37 WAT - Batch 9 programmed and tested: the four bigger fixes the owner chose
- Owner chose fixes 1-4 ('build 1 to 4'); the Hold button (RT-22) stays for later. RT-53 Profit and Loss: customs duty billed back to customers (invoice duty lines) is left out of revenue, and the matching duty paid is left out of cost of sales, per container up to the amount billed; duty never billed back stays as a Customs cost; new figures dutyBilledExcluded, dutyPassThroughExcluded, dutyNotBilled, dutyBilledNotYetPaid. The Reports page and the P&L print now use Actual Paid costs by default (Budgeted still selectable), and the print opens with a short plain 'How to read this' note (long notes folded under 'More detail'). The Financial Dashboard uses the same P&L, so it follows. RT-24 My Tasks: new 'Jobs waiting on your desks' section for staff with desk workspaces (Transire, Shipping, Terminal, Pull-out, Terminal Manager, Delivery), from the same desk lists the workspace pages use; assigned tasks unchanged. RT-19: every desk card (Transire, Shipping, Terminal, Pull-out, Terminal Manager, Delivery) shows a red 'Duty not paid: N...' chip while duty is unpaid, e.g. after a duty reversal. RT-42: the invoice payment forms (invoice page and Accounts Receivable) have a 'keep the extra as the customer's credit' tick box; with it, a payment above the balance pays the invoice and saves the extra as a customer deposit in the same bank (reference + '-CREDIT'), in one step; without it the old refusal stays, now telling staff about the tick box; finance staff only. New integration tests (2) fail on the old code and pass now. Unit 519 passed; integration 208 passed; typecheck and build pass. Not live yet.
- Next action: Put Batch 9 live and check each fix on the live site.

## 2026-12-26 21:58 WAT - Batch 8 live and retested: all small notes pass
- PR 26 merged (f4d3251); Railway deploy SUCCESS; health ok. Live checks (Owner, Lagos): RT-45 /ar and /credit-notes open /accounts-receivable. RT-32 Payment Schedules opened straight on 'Overdue Schedules (3)' with the list showing (Today has 0). RT-33 a N1 test schedule (#26, created and cancelled straight away by me) answered with the requester's real name on create and on cancel, not 'Unknown'. RT-6 bank cards show 'Balance: N...' (5 cards checked). RT-3 Notifications and Other Settings show no Save button; Workflow still has one. RT-25 'Negative profit' alerts: none now (before: four RT1225 containers flagged only because duty was counted as a loss). RT-52 cash flow lists the bounced-cheque reversal (100,000) under 'Payment reversal'. RT-20 stage owner save confirmed earlier (200, shown on the Transire desk). Screens: docs/evidence/B8_schedules.png, B8_banks.png. Still for the owner to decide: RT-19, RT-21, RT-22, RT-24, RT-42, RT-53, RT-1. Evidence: `docs/evidence/2026-12-26-batch8-live-retest.json`.
- Next action: Owner: decide on the bigger leftovers and say yes/no to the test-data tidy-up (morning).

## 2026-12-26 21:53 WAT - Batch 8 programmed and tested: small notes
- Done (safe, small): RT-45 old links /ar and /credit-notes now open Accounts Receivable instead of a 404. RT-32 Payment Schedules opens the first tab that has schedules (Overdue, Today, Tomorrow, Upcoming, Completed) instead of an empty Today tab. RT-33 answers after approve/pay/cancel etc. now carry the requester's real name instead of 'Unknown'. RT-6 each bank card on the Banks page shows its balance (red if below zero). RT-3 Notifications and Other Settings tabs no longer show a Save button (only tabs that can save do). RT-25 'Negative profit' alerts (notifications and intelligence) leave out customs duty, which is billed back to the customer (owner Q1/Q6). RT-52 a reversed customer payment in the cash flow is labelled 'Payment reversal' instead of 'transfer'. RT-20 checked live, no code change: saving 'RT1226 Transire officer' as stage owner on RTCU1225010 answered 200 and the Transire desk list shows it (other desks unchanged); the first retest script simply did not catch the call. Left for the owner to decide (bigger or by design): RT-19 duty-reversal warning on desks, RT-22 a real Hold button, RT-24 My Tasks for desk staff, RT-42 overpayment kept as customer credit in one go, RT-53 P&L basis redesign, RT-21 (by design), RT-1 (book had no lines at the start). Unit 519 passed; integration 206 passed; typecheck and build pass. Not live yet.
- Next action: Put Batch 8 live and check each fix on the live site.

## 2026-12-26 21:47 WAT - Batch 7 live and retested on screen: Post to the Books works with two accountants
- PR 24 (2585159) and follow-up PR 25 (905037f) merged; Railway deploy SUCCESS. Part M rerun on screen with the new 'Post to the Books' page (Lagos, TEST book): the Accounts Officer saw 'Waiting for the Books (18)' (25 older items before the book start hidden with a note). Accountant 1 pressed Prepare on Container cost payment #15 (N1 shipping), chose version #3, Exempt, 1.00 and bank line 1010: preview showed 5020 Shipping Dr 1.00 / 1010 Cr 1.00; prepared journal #122. Accountant 1 pressed Prepare on Bank transfer #6 (N1, banks 4 and 3 mapped to 1011 and 1010), previewed, saved and submitted it (review #55). The list then showed both items as waiting for a second accountant. The Senior Accountant pressed 'To Check and Post' (2 items), checked and posted journal #122 and review #55 (journal #123). List went from 18 to 16 waiting. Trial balance (Lagos, 2026-10-14 to 2026-12-31) still balanced: Dr = Cr 44,580,602.84. Limits: this is a sample of Part M (one item from each review family), not all 17 Part M steps; invoices 25 and 31 (adjusted before posting, the old RT-48 cases) and the four 25-Dec delivery/operations payments stay on the list because they can never be posted; the old receipt 44 depends on invoice 31. Screens: docs/evidence/B7_*.png. Test accountants switched off again. Evidence: `docs/evidence/2026-12-26-batch7-live-retest.json`.
- Next action: Batch 8: the small notes (owner said to do them tonight; only safe ones).

## 2026-12-26 21:41 WAT - Batch 7 follow-up: hide items dated before the book start
- On the live Post to the Books list, 22 old test items dated before the book start (2026-10-14) appeared as waiting, though they can never be posted (opening balances cover them). The page now hides them and shows a one-line note with their count. Frontend only; typecheck and build pass.
- Next action: Put the follow-up live, then rerun Part M on screen.

## 2026-12-26 21:36 WAT - Batch 7 programmed and tested: Post to the Books screen
- Code: new page 'Post to the Books' (/accounting/posting, in the finance menu above General Ledger). It lists everything in one book branch that is not in the books yet, from the book start date: invoices, duty payments and Shipping/Terminal/Delivery/Operations cost payments (new server list GET .../tax-configuration/waiting, which first checks the user's read right), plus deposits, receipts, credit notes, write-offs, overheads, bill payments, schedule payments, bank funding and transfers (existing transaction-review list). Each row shows its status (not in the books yet / prepared, waiting for a second accountant / returned with the reason) and one button: Prepare, Check and Post, Fix or View. The button opens the item in the existing, already-tested review panels on the same page (the VAT page panels are reused; tax setup parts are hidden here), so the two-person rule, audit and posting checks are unchanged. Filters: Show All / To Prepare / To Check and Post. New batch7-waiting.integration.test.ts (1 test). Unit 519 passed; integration 206 passed; typecheck and build pass. Not live yet.
- Next action: Put Batch 7 live, then rerun Part M on screen (prepare and post items through the new page with two accountants).

## 2026-12-26 21:29 WAT - Batch 6 live and retested: all 6 steps pass (one data note)
- PR 23 merged (602b13a); Railway deploy SUCCESS. Live retest on the TEST book (book 1). Step 145 (RT-47/RT-8): Owner added ledger lines 1012/1013/1014 (one per new bank 9/10/11) and 5040 Test Delivery expense, 5050 Test Operations expense (ids 29-33); a repeated code 1010 answered 409; the Senior Accountant (no configure right in Abuja) was refused. PASS. Step 152 (RT-49): with the old version the delivery payment now says 'This delivery cost needs a Delivery expense head. Approve a new VAT and cost setup version that names it'. A new VAT and cost version #3 (from 2026-12-26; Delivery 5040, Operations 5050, recoverable duty 1120) was prepared by the Owner, self-approval refused, approved by the Senior Accountant. A first attempt dated 2026-12-25 (version #2) was refused by the existing rule 'Choose a future effective date; posted history cannot be overwritten' and was cancelled. A N1 delivery payment (container RTCU1225007, bank 9, reference RT1226-B6-DELIVERY-POST-CHECK, payment id 16) was posted by two accountants to 5040 Test Delivery expense (journal 121). PASS. DATA NOTE: the four older delivery/operations test payments dated 2026-12-25 (ids 9, 10, 11, 13; 125,000 total) stay unposted: no version can start on that day because shipping costs were already posted on it, and the transaction-review path does not cover container payments. In real use, set the lines up before paying. Step 150 (RT-48): on a temporary test invoice (id 35, container RTCU1225001, then cancelled) a credit note and a write-off were refused with 'This invoice is not in the accounting books yet. Ask the accountant to post the invoice first'; posted invoice 32 passed the new check (refused only for the too-large test amount). PASS. Step 160 (RT-51, owner Q6): preview of invoice 35 under version #3 credits the N1,200,000 duty line to 1120 Recoverable client disbursements and only the N450,000 fee to 4000 income (nothing posted). Earlier duty already posted as expense stays as it was (history is not rewritten). PASS. Steps 12 and 30 (RT-4/RT-7): Owner added test branch RT1225 Apapa (id 6) to the TEST book (empty reason refused, second add refused 'already in this book', audit shows branch_linked); after giving the Owner a read right there, its opening balances page opens (before: 'Branch is outside this book'). PASS. Screens: Owner Access page shows 'Add a branch to this book'; VAT page shows 'Add a Ledger Line' and version #3 with the three new lines (screenshots docs/evidence/B6_*.png). Test accountants 35/36 switched on for the retest and off again. Evidence: `docs/evidence/2026-12-26-batch6-live-retest.json`.
- Next action: Batch 7: the posting screen (fix 28, RT-46), then rerun Part M on screen.

## 2026-12-26 21:21 WAT - Batch 6 programmed and tested: accounting book rules
- Code: (1) RT-48 credit notes and write-offs are refused with 'This invoice is not in the accounting books yet. Ask the accountant to post the invoice first' when the invoice's branch is in an approved book, the invoice is dated on/after the book start, and its invoice entry is not posted (new lib/invoice-book-guard.ts). (2) RT-49 the VAT and cost setup can name optional Delivery and Operations expense lines; once an approved version names them, those container payments post like Shipping and Terminal; without them the message says to approve a version that names them. (3) Owner Q6 / RT-51: an optional 'duty paid for customers' asset line (e.g. 1120 Recoverable client disbursements); when set, duty payments post to it instead of Duty expense, and the invoice's reimbursable duty line clears it instead of going to income. Versions without the new lines behave exactly as before. (4) RT-47/RT-8 'Add a Ledger Line' form on the VAT and Direct Expenses page (needs the configure right in every branch of the book; recorded in the accounting audit; repeated codes refused). Note: the plan said 'two-person rule'; adding a line uses the existing configure right plus audit, not a second approver; the lines only become active in postings through a two-person approved VAT/cost version. (5) RT-4/RT-7 'Add a branch to this book' card on the Owner's Accounting Access page (Owner only, reason required, one book per branch, audited). Tests: 5 new accounting database tests (3 fail on the old code; the other 2 check behaviour that already held); 519 unit and 205 database tests pass; typecheck and build pass. Not live yet.
- Next action: Put Batch 6 live, then retest steps 12, 30, 145, 150, 152, 160 on the live site.

## 2026-12-26 21:03 WAT - Batch 5 live and retested: all 5 steps pass
- PR 22 merged (80fe404); Railway deploy SUCCESS. Live retest (Lagos). Container RTCU1225001's Timeline now shows 28 steps instead of 1: verified, duty paid, the four desk releases, gate-in, final release, gate-out, stage moves and cost approvals (step 90 PASS). Submitting the empty Operations section on RTCU1225010 was refused with 'Enter at least one amount...' (step 104 PASS). With the Branch Admin switched on briefly (then off again), unlocking the approved Shipping costs on RTCU1225001 was refused: 'Only the Owner can unlock costs that were already approved'; shipping and terminal stay locked (step 107 PASS). A 1 naira shipping payment on RTCU1225007 (reference RT1226-B5-OVERBUDGET-CHECK, payment id 15) was recorded with the warning '... N20,001 over the budget (budget N80,000, paid N100,001)' (step 112 PASS). This 1 naira test payment stays in the test data. Editing branch 6 with isActive=true answered 'use the Reactivate action' and the branch stayed off (step 179 PASS). Note: one retest call first failed with 'Session expired' because a second Owner sign-in ends the first (the app allows one session at a time); it was redone. Evidence: `docs/evidence/2026-12-26-batch5-live-retest.json`.
- Next action: Batch 6 (accounting books rules, owner Q6) is next. It is the largest batch, so start it in a fresh step.

## 2026-12-26 20:59 WAT - Batch 5 built (sections, timeline, small fixes)
- Built and tested, not live yet. An empty cost section cannot be sent for approval: 'Enter at least one amount in this section before submitting it for approval' (RT-27). Owner Q5: approved costs can only be unlocked by the Owner; the Unlock button is hidden from others on approved sections (RT-28). The Container Payments answer now warns when a section is paid above its budget ('... is now N20,000 over the budget'), or when no budget was entered; the payment is still recorded, and the screen shows the warning (RT-31). The Timeline tab also shows the main steps from the Audit Trail: verified, duty paid, desk releases, stage moves (now with from/to stage names), gate-in/out, costs approved, sent back or unlocked. No money amounts are shown, and these rows cannot be deleted (RT-23). Also fixed: the Timeline answered for containers in other branches; it now checks the branch. Editing a branch with isActive=false now says 'use the Deactivate action' instead of answering OK and changing nothing (RT-57). The section sums moved unchanged into lib/section-charges.ts so both checks use them. New batch5-sections.integration.test.ts (5 tests) fails on the old code and passes on the new. Unit 519 passed / 3 skipped; integration 200 passed; typecheck and build pass.
- Next action: Put Batch 5 live and retest steps 90, 104, 107, 112, 179.

## 2026-12-26 20:43 WAT - Batch 4 live and retested: all 4 steps pass
- PR 21 merged (3df8881); Railway deploy SUCCESS. Live retest as Owner (Lagos). Customer-Linked upload for RT1225 Bad Payer Traders (agreed rate 250,000), 3 rows with one repeat: 2 created, the repeat listed as a duplicate. The container without a file price got 250,000; the one with 275,000 in the file kept it (steps 51 and 54 PASS). General upload: '  rt1225 over payer   PHARMA ltd ' linked to RT1225 Over Payer Pharma Ltd with its 300,000 rate; 'RT1226 Nobody Ltd' came back as not matched and was left unlinked at 0 (step 53 PASS). Upload page preview (nothing imported): first copy 'New', the later copy 'Duplicate in file', '2 new · 1 duplicate detected'. Customer template download has the AGREED CLEARING RATE column, and the upload help text names it (step 45 PASS). The 4 test containers (ids 59, 60, 62, 63) were deleted straight after; none left. Evidence: `docs/evidence/2026-12-26-batch4-live-retest.json`.
- Next action: Start Batch 5 (cost sections, timeline and small server fixes; owner Q5).

## 2026-12-26 20:39 WAT - Batch 4 built (uploads)
- Built and tested, not live yet. Container upload: price follows the hand-form rule. A price in the file is used when the uploader may set prices; otherwise the customer's agreed clearing rate (RT-16). General mode links each row to the branch customer whose name matches, ignoring capitals and spaces; unmatched names come back and are shown on the page (RT-15). Customer-Linked mode also fills the customer name. The preview keeps the first copy of a repeated row and marks only later copies 'Duplicate in file' (RT-14). The customer template and upload carry an AGREED CLEARING RATE column; a rate that is not a number is listed as an error (RT-11). New batch4-uploads.integration.test.ts (3 tests) fails on the old code and passes on the new. Unit 519 passed / 3 skipped; integration 195 passed; typecheck and build pass.
- Next action: Put Batch 4 live and retest steps 45, 51, 53, 54.

## 2026-12-26 19:18 WAT - Batch 3 live and retested: all 10 steps pass
- PR 20 merged (05bf38b); Railway deploy SUCCESS. The Branch Admin menu now shows Upload Data once, and the upload page opens. Test users 26, 27, 34 and 35 were switched off again (all four answered isActive false). Batch 3 is complete: all 10 retest steps PASS live. Evidence: `docs/evidence/2026-12-26-batch3-live-retest.json`.
- Next action: Start Batch 4 (container uploads).

## 2026-12-26 19:15 WAT - Batch 3 live (a990c09): all 10 steps pass; double menu link fixed
- PR 19 merged (a990c09); Railway deploy SUCCESS. Test users 26, 27, 34 and 35 were switched on for the retest. Nothing was saved: each check sent one empty field, so 400 means 'allowed', 403 means 'refused'. Branch Admin: shipping and terminal costs reached the 'Label is required' check (step 103 PASS); screens show Add Container (46), Container Payments, Overhead Expenses and Approvals stay open (123), invoice INV-202612-004 shows Raise Credit Note, Apply Deposit and Apply Credit (130); Upload Data opens (47). Accounts Officer: container-cost payment reached validation and its three data screens answered 200 (108); deposit reached validation (136); reversing a payment on INV-202612-004 refused 403, paid total unchanged at 510,000 (133); sidebar shows Container Payments and the page opens. Delivery user: paying refused 403; delivery figures show 12 deliveries with no clearing fee and no total revenue, Owner still sees money (173). Documentation user: container 48 has no Create Invoice button (68). All 10 steps PASS. Small flaw found: the Branch Admin menu listed Upload Data twice (the user also has 'can upload' on); fixed in the code, typecheck and build pass. Evidence: `docs/evidence/2026-12-26-batch3-live-retest.json`.
- Next action: Put the menu fix live, check it, switch the four test users off again, then start Batch 4 (uploads).

## 2026-12-26 19:08 WAT - Batch 3 built (who can do what)
- Built and tested, not live yet. Branch Admin: Add Container button shown (RT-12); may enter costs in every section of the branch (RT-26, server rule changed from Admin to Branch Admin); Container Payments, Overhead Expenses and Approvals screens open (RT-35); Apply Deposit, Apply Credit, Raise Credit Note and Reverse Payment buttons shown on invoices, and the Apply-to-invoice button on customer deposits (RT-39). Sidebar shows Upload Data only to people the upload page lets in (RT-13). Owner Q4: Accounts Officer may pay container costs (payment screen and its data opened to finance access, link added to the Accounts sidebar) and record customer deposits; removing deposits and reversing payments stay with the Branch Admin and above (RT-29, RT-40). Delivery figures hide the clearing fee and total revenue from users without price access (RT-56). Create Invoice and invoice links on the container page show only to users with finance (invoice) rights (RT-17). New batch3-access.integration.test.ts (4 tests) fails on the old code and passes on the new. Unit 519 passed / 3 skipped; integration 192 passed; typecheck and build pass.
- Next action: Put Batch 3 live and retest steps 46, 47, 68, 103, 108, 123, 130, 133, 136, 173.

## 2026-12-26 01:00 WAT - Batch 2 live and retested: all 8 steps pass
- PR 18 merged (879af84), Railway deploy SUCCESS. Retest as Owner (Lagos): a repeated customer name typed with different capitals and spaces was refused 409 (step 38 PASS). The bulk upload listed both repeated names as duplicates and created none (step 44 PASS). No new customers were made. With steps 6, 14, 76, 110, 121 and 134 already passing on e363382, all 8 Batch 2 steps PASS live. Note: the earlier retest created two customers by mistake (ids 22 and 23); both were deleted at once, and neither had containers or money. Lesson: tests for name checks now use names with 's' and extra spaces. Evidence: `docs/evidence/2026-12-26-batch2-live-retest.json`.
- Next action: Start Batch 3 (who can do what: owner Q4, hide money on the deliveries screen, Create Invoice button, Branch Admin screens).

## 2026-12-26 00:57 WAT - Batch 2 live (e363382): 6 of 8 pass; customer-name check fixed
- PR 17 merged (e363382); live in about 2.5 minutes. Live retest as Owner, every refusal before anything was saved: duty reference reused on RTCU1225010 refused 409 naming RTCU1225002 (step 76 PASS, no duty entry made); cost reference RT1225-CP-001 refused (step 110 PASS); invoice reference rt1225-rcpt-b1 refused naming INV-202612-004 (step 134 PASS); email RT.DOCS@EXAMPLE.COM refused 409 (step 14 PASS); repeated overhead category refused 409 (step 121 PASS); branch code rt1225a refused 409 (step 6 PASS). FAIL: a repeated customer name was still accepted by hand (step 38) and in the bulk upload (step 44). The two customers made by mistake (ids 22 and 23, no containers or money) were deleted straight away. Cause: in the database check, the space pattern was written so that it became the letter 's'; the local test name had no 's' in the compared part, so it passed. Fixed with a plain space pattern; the test now uses 'Steady Importers' and was shown to fail on the slip and pass on the fix. Unit 519 passed / 3 skipped; integration 188 passed; build passes.
- Next action: Put the customer-name fix live and retest steps 38 and 44.

## 2026-12-26 00:51 WAT - Batch 2 built (repeats refused, clear messages)
- Built and tested, not live yet. (1) Repeated bank reference refused (409 with a clear message) for duty payments (RT-18), container cost payments (RT-30) and invoice payments (RT-41), per branch, capitals and spaces ignored. A reference frees up again if its earlier payment was reversed, and one cost payment may still cover several containers in the same batch (new lib/payment-reference.ts). (2) The 'already exists' check was missed in 8 places because the database library wraps the error; new lib/db-errors.ts fixes users, branches, customer upload, overhead and container cost categories and the setup screen. So a repeated email (RT-5) or overhead category (RT-34) now gets a clear 409, not 'Server error'. (3) Owner Q3: a repeated customer name in a branch is refused by hand and on rename; the bulk upload lists names repeated in the file or already saved as duplicates (RT-9, RT-10). (4) Branch short codes must differ (RT-2). (5) Print tidy-up: the duty line no longer says '(no VAT)' twice. Tests: new batch2-duplicates.integration.test.ts (7 pass). Unit 519 passed / 3 skipped; integration 188 passed, 0 failed; typecheck and build pass.
- Next action: Put Batch 2 live and retest steps 2/6, 14, 38, 44, 76, 110, 121, 134 live.

## 2026-12-26 00:45 WAT - Batch 1 live (196661c) and retested
- PR 16 merged; Railway rebuilt in about 2.5 minutes. Live retest as Owner in Lagos: new draft for RTCU1225001 got the clearing line 450,000 (VAT) and a duty line 1,200,000 marked no VAT; VAT 33,750 = 7.5% of fees only; total 1,683,750 (step 126 PASS). Print and invoice page show 'Fees (VAT applies)', 'Reimbursable (no VAT)' and 'VAT (7.5%)' (step 128 PASS). Draft for RTCU1225004 used the container price 260,000, not the client rate 250,000 (step 138 PASS). After issuing the test invoice, the VAT summary for 26 Dec showed taxable 450,000, outside VAT 1,200,000, rate 7.5% on screen (step 142 PASS). Both test invoices removed afterwards (INV-202612-009 cancelled, the draft deleted); the 26 Dec VAT summary is back to 0. Small cosmetic slip found: the print shows '(no VAT)' twice on the duty line; fix goes with Batch 2. Evidence: `docs/evidence/2026-12-26-batch1-live-retest.json`.
- Next action: Batch 2 (repeated references and names, clear messages) plus the print tidy-up.

## 2026-12-26 00:40 WAT - Batch 1 built (invoice VAT and price)
- Batch 1 built (invoice VAT and price; RT-36, 37, 38, 43, 44). Each invoice line can be marked 'no VAT' (new column invoice_items.vat_exempt, plus invoices.vat_rate keeping the chosen rate; startup migration invoice_line_vat_exempt_v1 adds both safely, old lines count as taxable). New invoices add customs duty already paid as a separate 'reimbursable, no VAT' line (owner Q1; 'Add customs duty paid' tick on the Create Invoice box, on by default). VAT is worked out on taxable lines only; the invoice page, print and VAT rate show the true rate (7.5%) with 'Fees (VAT applies)' and 'Reimbursable (no VAT)'. The container price goes on the invoice; the agreed rate is used only when a container has no price (owner Q2). VAT summary and quarterly VAT reports keep no-VAT lines out of taxable turnover. Accounting: when no per-line codes are chosen, a 'no VAT' line takes the approved exempt code. Edit Line Item now loads the chosen line's values and has a 'No VAT on this line' tick. Tests: new invoice-vat.test.ts (5) and a duty-line integration test; the old price-rule integration test updated to the owner's new rule; two test tidy-up fixes (shipments) and the accounting test table gets the new column. Unit 519 passed / 3 skipped; integration 181 passed, 0 failed (local test database); typecheck and build pass. Not live yet.
- Next action: Put Batch 1 live (merge to master), then retest steps 125, 126, 128, 138, 142 live.

## 2026-12-26 00:27 WAT - Owner decisions Q1-Q6; batch work approved
- Owner accepted Q1-Q6 as recommended (duty auto-added as a no-VAT line; container price goes on the invoice; refuse repeated customer names in a branch; Accounts Officer may pay container costs and add deposits but not reverse payments; only the Owner unlocks approved costs; reimbursable duty goes to recoverable disbursements in the books) and gave a standing yes to build, check, put live and retest each batch in turn. Starting Batch 1.
- Next action: Build Batch 1 (invoice VAT and price), run checks, put live, retest steps 125, 126, 128, 138, 142.

## 2026-12-25 23:50 WAT - Batch fix plan from the retest
- Owner asked for the section-4 faults to be planned so they are done batch by batch. Code checked (read only, no change). Batch plan written: `docs/FIX_PLAN_FROM_RETEST_2026-12-25.md` - Batch 1 invoice VAT and price; 2 repeated references and names; 3 who can do what; 4 uploads; 5 cost sections, timeline, small server fixes; 6 accounting book rules; 7 posting screen (fix 28, then rerun Part M on screen); 8 small notes the owner picks. 6 owner questions (Q1-Q6) with recommendations. RT-55 closed as BY DESIGN (owner decision D2: Terminal Managers see prices). RT-54 is an owner task (company details).
- Next action: Owner answers Q1 and Q2 and says yes to Batch 1 (invoice VAT and price); then build, check, go live (with owner yes), retest, and move to Batch 2.

## 2026-12-25 23:18 WAT - Real-life retest Parts P done
- Part P: record counts compared with the start (only test records added); 12 test users and 2 test branches switched off (nothing deleted); final report written (docs/REAL_LIFE_RETEST_REPORT_2026-12-25.md). Whole retest: 180 steps, 123 PASS, 29 FAIL, 28 NOTE. All money the app could record matches the hand workings; the trial balance matches on all 28 accounts.
- Running totals so far: 123 PASS, 29 FAIL, 28 NOTE (180 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Owner reads the final report and fix list, then chooses which faults to fix first (each fix needs the owner's yes).

## 2026-12-25 23:16 WAT - Real-life retest Parts O done
- Part O: All 8 desk users are refused invoices, banks, users, customers, accounting, settings, overheads, schedules and P&L, and cannot create invoices; the Apapa user cannot see Lagos data; a user turned off mid-session is cut off at once; phone screens fit. Faults: Terminal Manager's container list shows prices although 'see prices' is off; delivery analytics gives every desk user the fees and revenue.
- Running totals so far: 121 PASS, 29 FAIL, 27 NOTE (177 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part P (finish: compare with baseline, turn off test users and test branches, final report), without stopping.

## 2026-12-25 23:14 WAT - Real-life retest Parts N done
- Part N: All 32 report, print, accounting and desk pages opened without errors. Client statement, delivery report, aging and cash flow agree with the work done and with the real bank balances. Notes: cash flow labels a reversal as 'transfer', P&L mixes budgeted cost with actual revenue, prints still say company details not set.
- Running totals so far: 116 PASS, 27 FAIL, 27 NOTE (170 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part O (access checks, price hiding, turned-off user, phone size), then P (finish), without stopping.

## 2026-12-25 23:10 WAT - Real-life retest Parts M done
- Part M: Accounts Officer prepared and the second accountant posted 50+ items (capital, transfers, deposits, receipts, 5 invoices with per-line tax codes, 11 duty payments incl. reversal, shipping/terminal costs, overheads, schedule payments) plus a manual accrual and a reversed journal. Two-person rule and return-for-correction work. Trial balance for 25 Dec matches paper on all 28 accounts and balances (42,597,250). Faults: no posting screen (known fix 28); invoice D adjusted before posting can never be posted; delivery/operations container costs cannot be posted; no way to add bank lines; duty billed sits in income.
- Running totals so far: 111 PASS, 27 FAIL, 24 NOTE (162 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part N (every report and print), then O and P, without stopping.

## 2026-12-25 23:04 WAT - Real-life retest Parts L done
- Part L: Invoices for all 4 customers. A paid from wallet + bank; B part-paid with a bounced payment reversed; C overpaid (app refused, split by hand into invoice + 55,000 wallet credit); D got a credit note, part-paid and was written off; a draft was deleted; receivables and aging match paper (4,134,250 owed; Operating bank 4,999,500). Faults: VAT charged on reimbursable duty (no 'no VAT' line) so prints show 2.0%/2.6% and the VAT report is wrong; invoice silently uses customer rate over container price; Branch Admin lacks Apply Deposit/Credit Note buttons; repeated payment reference accepted.
- Running totals so far: 99 PASS, 24 FAIL, 21 NOTE (144 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part M (accounting books: source review posting, manual journal, reversal, trial balance, GL, MA, BS against paper, tax, statement of affairs), then N onwards, without stopping.

## 2026-12-25 22:57 WAT - Real-life retest Parts K done
- Part K: Desk users entered section costs line by line; approve, reject with reason, correct and resubmit all worked; container 48 total 1,438,000 matches paper. Branch Admin paid container costs (Accounts Officer could not); payment schedules (approve, part-approve, reject, part and full pay, overdue) and overhead expenses (pay, part pay, top-up, schedule) all correct; banks match paper (Operating 1,522,000, Petty 85,000). Faults: Branch Admin cannot enter costs; empty sections can be submitted and approved; Accounts cannot pay container costs; repeated payment reference accepted; repeated category name gives Server error; Branch Admin is sent away from Container Payments, Overhead and Approvals screens.
- Running totals so far: 89 PASS, 18 FAIL, 17 NOTE (124 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part L (invoices and money in: wallet, bank part-pay, overpay credit, credit note, write-off, multi-container invoice, VAT, prints, receivables), then M onwards, without stopping.

## 2026-12-25 22:52 WAT - Real-life retest Parts J done
- Part J: Delivery officer filled delivery details, could not close any job without the empty return date and container card (EIR) (screen and server both block it), then closed 8 jobs; Gate Security recorded empty gate-in/out; RTCU1225009 left with empty overdue and the 'overdue by 5 days' alert fired; delivery report total 3,150,000 matches paper; delivery user blocked from invoices and banks. No new faults.
- Running totals so far: 76 PASS, 12 FAIL, 13 NOTE (101 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part K (container costs and approvals, container payments, payment schedules, overhead expenses), then L onwards, without stopping.

## 2026-12-25 22:50 WAT - Real-life retest Parts I done
- Part I: Accounts paid duty from the Duty Account (6,850,000 for 9 containers, one in two parts); Petty Cash refused for lack of money; reversal and re-pay worked and the bank came back to 150,000, matching paper. Transire, DO, TDO and Pull-out desks released all 9; wrong desks and out-of-order steps were refused. Terminal Manager and Gate Security took all 9 to Delivery with gate-in, examination (RTCU1225005 held, then released), final release and gate-out. Faults: duty reference reused on another container was accepted; Timeline tab shows almost nothing (Audit Trail has it all). Notes: no Hold button, My Tasks empty, negative-profit alerts count duty as cost.
- Running totals so far: 68 PASS, 12 FAIL, 13 NOTE (93 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part J (delivery, empty return with EIR, delivery report), then K onwards, without stopping.

## 2026-12-25 22:41 WAT - Real-life retest Parts H done
- Part H: Documentation Officer saved progress without PAAR (job stayed), then entered PAAR, release date and duty for 9 containers (all moved to duty payment, total duty 6,850,000); idle container left; PDF and photo uploaded to the Documents tab. Note: desk user can open the full container page with a Create Invoice button (checked in Part O).
- Running totals so far: 52 PASS, 10 FAIL, 7 NOTE (69 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part I (duty payment and desk work), then J onwards, without stopping.

## 2026-12-25 22:38 WAT - Real-life retest Parts G done
- Part G: 10 containers in Lagos (5 typed by the Owner, 5 uploaded by the Branch Admin from Excel and CSV), all linked to customers, priced, and verified by the Branch Admin as Verification Officer; repeated container refused; edit, print and B/L search work. Faults: Branch Admin cannot add containers by hand; Excel upload skips both copies of a repeated row (a container was lost until re-uploaded); General-mode upload does not link containers to customers with matching names; uploaded containers get price 0 instead of the customer's rate. Workarounds used: rename duplicate customers, link and price containers by hand.
- Running totals so far: 46 PASS, 10 FAIL, 6 NOTE (62 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part H (Documentation desk), then I onwards, without stopping.

## 2026-12-25 21:58 WAT - Real-life retest Parts E, F done
- Parts E-F: Lagos TEST book ready (opening balances verified, December open); accountants can open their pages; Apapa branch cannot get a book (same blocker as step 12). 4 customers with agreed rates created by the Branch Admin; wallet deposits and repeated-reference refusal correct; wallet A 2,000,000 and Operating bank 5,050,000 match paper. Faults: same customer name accepted twice; bulk Excel upload created a repeated row (says 0 duplicates). Notes: bulk template has no rate column; new banks have no sub-accounts in the chart yet.
- Running totals so far: 34 PASS, 6 FAIL, 5 NOTE (45 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part G (containers in), then H onwards, without stopping.

## 2026-12-25 21:32 WAT - Real-life retest Parts A, B, C, D done
- Parts A-D: baseline taken; test branch RT1225 Apapa (id 6) made and set up; 12 staff users (ids 26-37) each land on their own desk; accounting rights given; 3 Lagos banks (9, 10, 11) funded and transferred, statements match paper. Faults: repeated branch short code accepted (step 6); no way to add a branch to an accounting book (step 12, launch blocker); repeated user email gives 'Server error' instead of a clear message (step 14). Notes: empty Notifications/Other Settings tabs still show Save; bank cards do not show balances.
- Running totals so far: 22 PASS, 3 FAIL, 3 NOTE (28 steps). Results table: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md`; proof: `docs/evidence/2026-12-25-retest-part-*.json`; faults: `docs/FIX_LIST_FROM_RETEST_2026-12-25.md`.
- Next action: Part E (accounting start) then F onwards, without stopping.

## 2026-12-25 21:16 WAT - Real-life full retest planned (not started)
- **Owner:** "Yes, do a full retest first" (tidy-up comes last, before launch). The retest must be detailed, like real work: users for every department, customers and wallets, money in, containers uploaded and taken through every desk, every feature used. **"Everything should always be documented."**
- Plan written: `docs/REAL_LIFE_RETEST_PLAN_2026-12-25.md` (16 parts A-P, about 184 steps; new test branch `RT1225 Apapa`, 11 staff users, 3 banks, 4 customer stories, about 12 containers; documentation rules for every step).
- Email, WhatsApp, AI stay on hold. Creating users/jobs sends no email; the owner's daily alert emails may mention test jobs.
- Next action: owner yes to the plan (new test branch; note faults and continue), then Part A.

## 2026-12-25 21:11 WAT - Stage 8 step 1 ON HOLD; step 2 (test-data tidy-up) checked
- **Owner decision:** leave email and WhatsApp for now; put step 1 (email/WhatsApp/AI) on hold and move to the next phase. AI test question not run.
- Step 2 check (read-only; counts in `docs/evidence/2026-12-25-stage8-test-data-counts.json`): 5 branches, 25 users, 7 banks, 10 clients, ~29 containers, 19 invoices, 19 payment schedules, 10 overhead expenses, 6 bank transfers, 7 credit notes, plus deposits, duty payments and accounting test entries. All TEST.
- Finding: the app has almost no delete buttons for money records (on purpose: money history must not vanish). Only invoices have a delete. So a real tidy-up cannot be done screen by screen; it needs a planned clean start of the database (backup first, keep the owner account and settings, remove test records), which cannot be undone.
- Finding: step 3 (full 91-step retest) will create new test data again.
- Proposal: swap the order: run step 3 (full retest) first, then do the tidy-up once, right before launch (backup, clean start, then real opening balances).
- Next action: owner decision on the order.

## 2026-12-25 19:12 WAT - Stage 8 step 1 checked (email, WhatsApp, AI); read-only
- **Owner:** "Proceed". Nothing changed, nothing sent. Evidence `docs/evidence/2026-12-25-stage8-step1-check.json` (names only; no secret values).
- **Email (Resend): set up and sending.** Key and sender (no-reply@donclimaxmanagementapp.com) are on Railway. Daily alert emails "Clearing delays", "Inactive jobs" and "Financial exceptions" were accepted by Resend today at 09:00 WAT (the app records the time only when the send succeeds). Owner to confirm they arrived (check spam too).
- **AI (OpenAI): connected.** Status says model connected, read-only, actions need confirmation, Super Admin only, ₦100,000 monthly budget. Note: cost-per-million prices are 0, so the budget tracker cannot count spending yet. Real test = one question (tiny cost) with owner yes.
- **WhatsApp (Meta): not set up.** No Meta access token, phone number ID or message templates on Railway. Also Head Office branch "WhatsApp Sender" is "own", which the app refuses (only the head-office number works); other branches are fine. Needs the owner's Meta WhatsApp Business account, or a decision to leave WhatsApp until after launch.
- Next action: owner confirms the 09:00 emails; yes for one AI test question; decision on WhatsApp.

## 2026-12-25 17:06 WAT - Stage 7 live (PR 15, merge 98258bb) and live check PASS
- Owner: "Yes, put Stage 7 live and check the screens". PR 15 merged (`98258bb`); Railway SUCCESS. Running version is now `98258bb`.
- Live check (look only; evidence `docs/evidence/2026-12-25-stage7-live-check.json`):
  - 7.1 PASS: Branch Comparison cards each on one line, "-₦15,935,043.00" keeps its sign, no overflow.
  - 7.2 PASS: axis labels -₦150K, ₦0, ₦150K, ₦300K, ₦450K.
  - 7.4 PASS: no Save button on General; Save still shows on Container Aging.
  - 7.5 PASS: declarations at most 2 lines (full text on hover); tallest row 123 px (was 161; rest is the status badges).
- Stages 1-7 of the fix plan are done. Next action: Stage 8 check (see FIX_PLAN_2026-12-22.md). Still open: ₦1 TEST transfer 6, company details, broken orval codegen, email/WhatsApp/AI tests, test-data tidy-up, full retest.

## 2026-12-25 16:08 WAT - Stage 7 fixes built (screen only, not live)
- **Owner:** "Yes, make the 4 Stage 7 fixes".
- 7.1 fix 6: Branch Comparison summary cards keep the sign with the number (no wrap); long figures use a smaller size; full value on hover.
- 7.2 fix 7: new `formatCompactNaira` (lib/format.ts) for the chart axis: ₦125K, ₦1.5M, -₦40K.
- 7.4 fix 12: Settings hides the Save button on the empty General tab.
- 7.5 fix 13: container list shows declarations in at most 2 lines, full text on hover.
- Frontend only (no server, data or schema change). Typecheck, unit tests (514 passed) and build pass.
- Next action: owner yes to go live, then live look at the 4 screens.

## 2026-12-24 19:15 WAT - Stage 7 checked (read-only); plan proposed
- **Owner:** "Proceed". Nothing changed. Evidence `docs/evidence/2026-12-24-stage7-check.json` (screenshots taken, not stored).
- 7.1 fix 6 PARTLY: Dashboard cards fit on one line at desktop width; Branch Comparison "Net Profit after Overhead" breaks the minus sign onto its own line ("-" then "₦15,935,043.00"). Plan: keep the sign with the number (no line break) and shrink long figures slightly.
- 7.2 fix 7 STILL UNTIDY: axis labels are `₦x.xM` with one decimal, so small values show ₦0.0M / ₦0.1M / ₦0.3M (uneven, rounded). Plan: short money labels (₦125K, ₦1.5M).
- 7.3 fix 11 BY DESIGN: `/workspace/terminal` (Terminal Manager) and `/workspace/terminal-ops` (terminal desk staff) are different pages for different jobs; `/workspace/operations` and `/workspace/shipping-terminal` just send old links to the right desk. No change.
- 7.4 fix 12 PARTLY: General tab now explains it has nothing yet, but a "Save General" button still shows. Plan: hide the Save button on that tab.
- 7.5 fix 13 REAL: long declaration text makes container rows up to 161 px tall. Plan: show at most 2 lines; full text on hover.
- Next action: owner yes for 7.1, 7.2, 7.4, 7.5 (7.3 no change).

## 2026-12-24 18:38 WAT - Stage 6 live (PR 14, merge 8553ac3) and live retest PASS
- Owner: "Yes, put Stage 6 live and retest". PR 14 merged (`8553ac3`); Railway SUCCESS. Running version is now `8553ac3`.
- Live retest (read-only; evidence `docs/evidence/2026-12-24-stage6-live-retest.json`):
  - 6.1 PASS: overdue card = tab (all branches 2 = 2, was 16; Lagos screen card shows 1 = tab 1); no paid schedule shows overdue days.
  - 6.2 PASS: Operations Lagos header "10 approved jobs in pipeline · 6 need attention" (old count would have been 22); all branches 13 unique.
  - 6.3 PASS: FULLTEST client wallet now ₦50,000.00 unused deposit, still owed ₦0.00 (was -61,250 "Overdrawn"); E2E Lagos client shows ₦1,000 owed (correct partial).
  - 6.4 PASS: New Container, choosing FULLTEST client fills price 150000; dialog cancelled, nothing saved.
  - 6.8: all 179 local integration tests pass (no app change).
- Next action: Stage 7 tidy-ups (fixes 6, 7, 11, 12, 13) with a read-only check first. Still open: ₦1 TEST transfer 6 (tidy-up decision).

## 2026-12-24 18:30 WAT - Stage 6 fixes built and tested locally (not live)
- **Owner:** "Yes, fix all and auto-fill the client rate".
- 6.1 fix 4: `payment-schedules.ts` "paid" no longer counts as open/overdue; the card uses the same "overdue" bucket as the tab.
- 6.2 fix 5: Operations page counts each stuck container once (unique ids).
- 6.3 fix 24: wallet summary adds `stillOwed` (active invoice totals minus all recorded payments, the same sum as the client list) and `balance` = unused deposits + credit - still owed. Client page label: "(Client owes)" with a line explaining the sum.
- 6.4 fix 20: New Container fills the price box with the client's agreed rate when the box is empty (editable; price-allowed users only).
- 6.8 fix 35: test 6A accepts BOOK_NOT_APPROVED or OPENING_REQUIRED (both refuse); test 6C builds its old-style index over its own book only.
- Tests: new `stage6-counts.integration.test.ts` (3 pass). Unit 514 passed / 3 skipped; integration **179 passed, 0 failed** (6A/6C now pass); typecheck and build pass.
- Not live yet. Next action: owner yes to go live, then live retest (overdue card 16 -> 2, stuck 49 -> 13, FULLTEST client wallet no longer -61,250, auto-fill).

## 2026-12-24 16:32 WAT - Stage 6 checked (read-only); plan proposed
- **Owner:** "Proceed" (Stage 6 check). Nothing changed. Live numbers: `docs/evidence/2026-12-24-stage6-check-live-numbers.json`.
- 6.1 fix 4 REAL: Payment Schedule card counts "paid" schedules with a past date as overdue (`OPEN_STATUSES` includes "paid"); the tab puts them in Completed. Live: card 16 (14 paid + 2 approved) vs tab 2. Plan: card uses the same rule as the tab; no overdue badge on paid rows.
- 6.2 fix 5 REAL: Operations "stuck" counts each copy of a container (a container sits in several desk columns), "approved jobs" counts each once. Live: 17 jobs, 49 counted stuck, really 13 containers. Plan: count each container once.
- 6.3 fix 24 REAL: wallet Net Balance = deposits - all invoices ever issued; ignores direct bank/cash payments, credit notes and write-offs. Live: FULLTEST client -61,250 (deposited 100,000, invoiced 161,250). Plan: Net = unused deposits + credit balance - amount still owed on invoices; clear labels.
- 6.4 fix 20 GAP (owner choice): choosing a client in New Container fills only the name, not the price; container list/dashboard then show 0 price/profit though invoices use the client's agreed rate. Plan option: fill the price box with the client's agreed rate when empty (still editable; price-allowed users only).
- 6.5 fix 22 BY DESIGN: bell shows open problems only; older ones are kept in Notifications > History (Resolved filter). No change.
- 6.6 fix 16 NOT A FAULT: the old 403 came from my own test script (no CSRF header). Real browser logout: 200, back to /login. No change.
- 6.7 fix 8 FINE NOW: VAT / Direct Expenses page loads in ~1.3 s (3 tries), no slow calls. No change.
- 6.8 fix 35 TESTS ONLY: 6A expects "book not approved" but the engine now first says "opening balances required" (still refused); 6C builds an old-style index that fails when earlier tests left data in the shared test database (passes alone). Plan: update both tests; no app change.
- Next action: owner yes for 6.1, 6.2, 6.3, 6.8, and choice on 6.4.

## 2026-12-24 16:05 WAT - Stage 5 Branch Admin live retest passed
- Owner: "Yes, switch Branch One on briefly and retest". Branch One (id 4) switched on, ft.badmin (19) on, retest, then both switched off again (branch 4 isActive=false confirmed).
- 5.4 PASS: Branch Admin opens Duty Payments (API 200; page shows the table, not "access required"; sidebar link present); Overhead Expenses 200; sees container prices; "Can see container prices" switch shown in Add User.
- 5.5 PASS: no 403 responses in the browser for Branch Admin (dashboard, duty, overhead, users, containers); `/branches` itself stays Owner-only (403 when asked directly).
- Stage 5 fully live-retested. Still open: TEST transfer 6 (₦1, my retest mistake) for owner decision in tidy-up.
- Next action: Stage 6 (TO CHECK items, fix 35 old tests 6A/6C) with a read-only check first.

## 2026-12-24 10:32 WAT - Stage 5 live (PR 13, merge 2a8b482) and live retest
- Owner allowed the go-live command; PR 13 merged (`2a8b482`); Railway SUCCESS 2a8b482. Running version is now `2a8b482`.
- Live retest (evidence `docs/evidence/2026-12-24-stage5-safety-live-retest.json`):
  - 5.1 PASS: repeating deposit reference FT1221-DEPO-001 (with spaces, lower case) refused 409, nothing saved.
  - 5.2 PASS: transfer of 1.00 from a bank holding 0.00 refused 409 "Not enough money ...", balance unchanged. **Mistake to report:** my first attempt assumed a Lagos bank was still below zero (none is now); the script picked bank 4 (balance 1.00) and moved 1.00 to bank 3. That exact-fit transfer was rightly allowed and is now a real TEST transfer (id 6, ref S5-LIVE-TR-1). Left in place for the owner to decide.
  - 5.3 PASS: desk user ft.ops gets no price/profit on container list (22 x "Hidden"), detail, dashboard; owner's tick on shows the price, tick off hides it again; owner sees prices.
  - 5.5 PASS for desk user: no hidden 403 on container list/detail pages.
  - 5.4 and the Branch Admin part of 5.5 NOT tested live: ft.badmin's branch (FULLTEST-20261221 Branch One, id 4) is switched off, so sign-in is refused. Needs owner OK to switch that branch on briefly, or a later retest. Local tests cover it.
- Test users ft.ops (22) and ft.badmin (19) switched off again (200).
- Next action: owner decides (a) whether to switch Branch One on briefly for the Branch Admin retest, (b) what to do with TEST transfer 6 (keep or reverse later in tidy-up). Then Stage 6.

## 2026-12-24 00:05 WAT - Stage 5 built and tested locally (going live)
- **Owner:** "Yes, approve Stage 5 with yes to both" (Q8 yes: Branch Admin uses Duty Payments and Overhead for own branch; Q9 yes: Branch Admin sees prices by default).
- 5.1 fix 23: `POST /clients/:id/deposits` refuses a repeated reference in the same branch (trimmed, any letter case) under a branch lock (409 DUPLICATE_DEPOSIT_REFERENCE); deposit Save button ignores double clicks and shows the server message.
- 5.2 fix 18 (D3): new `lib/bank-balance.ts` (same sum as the Banks page; locks the bank row). Used before duty payments, container payments, bill payments, schedule payments and bank transfers out: 409 INSUFFICIENT_BANK_FUNDS "Not enough money in <bank>: balance N, payment M". Cash and reversals not checked.
- 5.3 fix 14 (D2/Q9): new `users.can_see_container_prices` (startup step `user_can_see_container_prices_v1`). Sees prices: Owner/Admin, Branch Admin, Terminal Manager, Accounts, or ticked user. `lib/price-visibility.ts` blanks price/profit/revenue/invoice-total keys on `/containers*`, `/my-tasks`, `/dashboard/stats`; drops profit/margin alerts on `/intelligence/alerts`; a user without the right cannot change or wipe the price (create, edit, section edit, upload). Sign-in info carries `canSeeContainerPrices`. Users page: "Can see container prices" switch (add and edit). Screens show "Hidden" (container list/detail/print, dashboard, job overview); price field hidden in add/edit container.
- 5.4 fix 32: Duty Payments server, page and sidebar now allow Branch Admin (own branch only). Overhead page shows a plain "access required" message for users the server refuses.
- 5.5 fixes 9, 10: branch list only asked for by the Owner (users page); clients/invoices only for finance users and settings only for Admins on container, new-container, upload, delivery, container payments and edit-sections screens (hooks now accept `enabled`).
- OpenAPI spec and client type: `canSeeContainerPrices` added by hand (the code generator already fails on unrelated invoice-recovery spec errors; noted for Stage 7).
- Tests: new `stage5-safety.integration.test.ts` (13 pass). Old tests that paid from an empty test bank now fund the bank first (accounting-cash ACCT-006 x4 groups now end at 0; sensitive-workflows schedule test funded 500). Unit 514 passed / 3 skipped; integration 174 passed + 2 known old failures (6A/6C, fix 35); typecheck and build pass.
- Commit 7ddef7f on the work branch. The go-live call (PR + merge to master) was held by a safety check; waiting for the owner to allow it. Not live.
- Next action: owner allows the go-live; then live retest of 5.1-5.5.

## 2026-12-23 23:39 WAT - Stage 5 checked; plan proposed; two owner questions
- **Owner:** "Proceed" (start Stage 5 with the check). No code changed.
- 5.1 (fix 23): `POST /clients/:id/deposits` (`routes/clients.ts` ~489) has no repeated-reference check (bank screens use `lib/bank-reference-guard.ts`). Plan: refuse the same reference (trimmed, any letter case) in the same branch, checked inside a locked transaction so two fast clicks cannot both save; lock the Save button while saving. Test deposits 7 and 8 stay (both are in the book now).
- 5.2 (fix 18, D3): balances are only calculated for the Banks page (`routes/banks.ts` ~28-75: receipts + deposits + transfers in + funds added - transfers out - bill payments - container payments - duty payments - schedule payments); no check before money goes out. Plan: one shared balance check with the same sum, bank row locked during the check, used before duty payments, container payments, bill (expense) payments, schedule payments and bank transfers out; refuse "Not enough money in <bank>: balance N, payment M". Cash payments and reversals are not checked.
- 5.3 (fix 14, D2): no price-visibility rule exists; clearing charges are sent by containers, my-tasks, job-overview, intelligence, notifications, analytics, reports, clients and invoices routes; the frontend only hides finance pages. Plan: new user option "Can see container prices" (new `users.can_see_container_prices` column, added at startup like earlier columns); allowed by default: Owner/Admin, Terminal Managers, Accounts; everyone else only if ticked. The server blanks prices for others on container/task/overview/alert screens; screens show "Hidden". Every route will be checked during the build.
- 5.4 (fix 32): Duty Payments: server allows Admin or Accounts only, page guard (FinanceGuard) also lets Branch Admin in, so the page opens and then says "access required". Overhead Expenses: server allows Branch Admin. Plan: make page and server agree.
- 5.5 (fixes 9, 10): stop screens from calling things the user may not see (Branch Admin -> `/api/branches`; desk staff and Accounts on container pages -> clients, invoices, settings).
- **Questions for the owner:** (Q8) Should a Branch Admin see Duty Payments and Overhead Expenses for their own branch? (suggest yes to both). (Q9) Should a Branch Admin see container prices by default? (suggest yes, they run the branch).
- Next action: owner's answers and yes.

## 2026-12-23 22:19 WAT - Stage 4 LIVE and retested: PASS; Stage 4 COMPLETE
- PR 11 merged as `65abe92`; follow-up PR 12 (`e68d11a`) hides the greyed-out page Save button on the Company Profile tab (two buttons had the same name). Railway SUCCESS both.
- Live (owner, browser): Company Profile filled with clearly marked TEST details and a test logo, saved 200. All 12 prints (invoices 24 and 25, credit note 7, overhead 17, container 41, client statement, P&L, VAT summary, cash flow, invoice aging, delivery report, branch comparison) show the company name, logo (except the delivery report, which has only a footer), and no old made-up names. Invoice 24: "Paid from client deposit", "Bank Transfer", payment details block, footer "computer-generated invoice". Invoice 25: **WRITTEN OFF**. VAT summary: "VAT rate on invoices with VAT: 7.5%", "Invoices without VAT: 1", no "(4.0%)". Sidebar, browser tab and login page show the app name.
- Clean-up: Company Profile emptied again (200); prints show the on-screen reminder until the owner types the real Don Climax details.
- Evidence `docs/evidence/2026-12-23-stage4-printed-papers-live-retest.json`. Fixes 1, 2, 25, 31 fixed and live-retested.
- Next action: owner types the real company details in Settings → Company Profile (or sends them); then Stage 5 (safety rules and owner decisions: D2 price visibility / fix 14, fix 18 overdraft block D3, ...): check, explain, ask for yes.

## 2026-12-23 22:08 WAT - Stage 4 (fixes 1, 2, 25, 31) built (owner yes, incl. go live)
- Server: new `lib/company-profile.ts` (checked fields; logo PNG/JPEG data up to 300 KB) and `routes/company-profile.ts`: `GET /api/company-profile/public` (no sign-in; only company name, app name, logo), `GET /api/company-profile` (signed in), `PUT /api/company-profile` (owner only). Stored as setting `companyProfile` in the existing `settings` table; no database change.
- Browser: hook `hooks/use-company-profile.ts`; shared `components/company/CompanyBrand.tsx` (company block with logo, address, phone, email, RC, TIN; on-screen-only reminder when not set; `CompanyName` for footers; `CompanyBankDetails` payment block on invoices). All 11 prints now use it (invoice, credit note, overhead expense, container report, P&L, VAT summary, cash flow, client statement, invoice aging, branch comparison, delivery report). New owner "Company Profile" tab in Settings (`components/company/CompanyProfileSettings.tsx`). Sidebar, login page and browser tab show the app name (old names stay as fallback until set).
- Fix 2: invoice print labels every status (WRITTEN OFF added; unknown values shown as words, never "DRAFT"). Fix 25: footer says "invoice"; payment words "Paid from client deposit", "Credit note", etc. Fix 31: VAT summary shows "VAT rate on invoices with VAT" and the number of invoices without VAT; the misleading "(4.0%)" is gone.
- Tests: new `company-profile-api.test.ts` (5). Unit 514 passed / 3 skipped; integration same 2 old failures 6A/6C; typecheck and build pass.
- Next action: merge, deploy, live retest of prints and the Company Profile tab.

## 2026-12-23 19:11 WAT - Stage 4 (printed papers) checked; plan proposed
- **Owner:** yes to start Stage 4 with the check. No code changed.
- Found 4.1 (fix 1): 11 print pages hard-code names: "Bonded Terminal Clearing / Nigerian Port Clearing Services" (invoice, branch comparison, cash flow, client statement, invoice aging, P&L, VAT summary), "Bonded Terminal / Clearing & Forwarding Services" (credit note), "Cost Management" (overhead expense), "Cost Analysis System" (container report), "Bonded Terminal Clearing System" (delivery report footer). App name also hard-coded: sidebar "COST", login "Cost Analysis System", browser tab "Cost Analysis Per Container". No company details stored anywhere. A key/value `settings` table already exists (`GET /settings` admin only, `PATCH` owner only), so no database change is needed.
- Found 4.2 (fix 2): invoice print status falls to "DRAFT" for anything not listed, including written_off. 4.3 (fix 25): footer says "computer-generated receipt"; method labels miss "deposit" and "credit_note" (shown raw). 4.4 (fix 31): VAT summary shows "(4.0%)" = total VAT / total subtotal across taxed and untaxed invoices.
- Plan 4.1: store a "companyProfile" setting (company name, short line, address, phone, email, RC number, TIN/VAT number, bank name / account name / account number, app name, logo as a small PNG or JPEG up to 300 KB). Routes: `GET /api/company-profile` (any signed-in user, for prints), `GET /api/company-profile/public` (only app name, company name, logo, for the login page and tab title), `PUT /api/company-profile` (owner only, checked). New owner-only "Company Profile" tab in Settings. One shared print header and footer used by all 11 prints; sidebar, login page and tab title show the app name. Until the profile is filled, prints show a reminder on screen (not printed). One profile per installation (the app today is one company with many branches).
- Plan 4.2: add "WRITTEN OFF" and labels for every invoice status. 4.3: footer says "invoice"; friendly names "Paid from client deposit", "Credit note". 4.4: show the VAT rate on invoices that carry VAT (7.5% in the test) and label the share without VAT clearly.
- Tests, then go live, then retest prints (invoice paid and written off, credit note, client statement, P&L, VAT summary, expense statement).
- Next action: owner's yes.

## 2026-12-23 18:04 WAT - Step 68 retest PASS (option A); Stage 3 COMPLETE
- **Owner:** yes to option A.
- ft.accounts prepared a TEST 1.00 accrual (Dr 6010 / Cr 2310, journal 68); its own post attempt was refused (no post right); owner checked and posted. ft.accounts prepared the reversal (journal 69); owner posted. 6010 and 2310 back to 0; Trial Balance balanced (December movement 1,970,002.50 each side).
- Steps 68-73 retest results: 68 PASS; 69 PASS (every Dec test item posted except invoice 25 / credit note 7 / write-off 27, left out by owner choice, and overhead 16, the copy of write-off 27); 70-73 PASS for banks, VAT, job costs, overhead, receivables, deposits and net profit; sales and bad debt differ from paper by 130,000 each (invoice 25 only, accepted).
- ft.accounts switched off again (200). Evidence `docs/evidence/2026-12-23-stage3-step68-manual-journal-retest.json`.
- **Stage 3 is complete** (fixes 28, 46 live; fix 47 handled by the owner's rule: enter every invoice before any credit note or write-off).
- Next action: Stage 4 of `docs/FIX_PLAN_2026-12-22.md` (printed papers): check first, explain, ask for yes.

## 2026-12-23 18:02 WAT - Owner asked whether option A is the accounting standard
- Explained: the rules behind A are standard practice (record invoices when issued, credit notes / write-offs as later linked entries; sales, receivables and bank filled from source documents, not manual journals; correct by new entries, never edit history; changing account controls is a rare owner + accountant decision). The 1.00 entry is only a test of step 68, not a standard. Locking sales against manual journals is good practice, not law; some firms allow it with senior approval.
- Next action: owner's yes to option A.

## 2026-12-23 18:01 WAT - Owner asked which option; developer recommends A
- Recommended (A): totals and profit already match paper; the classification lock protects key accounts (sales, bad debt, banks) and option B would weaken it; fix 47's rule (enter invoices before credit notes / write-offs) prevents the case; no new code before launch. B can be built later if ever needed.
- Next action: owner's yes to A (1.00 TEST accrual on 6010 / 2310 by two people, then its reversal; invoice 25 stays out of the test book).

## 2026-12-23 17:56 WAT - Owner said "unlock once"; not possible by design; nothing changed
- **Owner:** yes to a one-off unlock of 4000 (sales) and 6100 (bad debt) to enter invoice 25.
- **Check (read only):** `reviewManualAccounts` in `lib/native-accounting.ts` only adds rules for accounts not yet classified; it refuses any change to an existing classification ("Existing approved classifications cannot be silently changed"). No route or code can change 4000/6100 from protected. The only ways would be a direct database edit (skips checks and audit; not done) or new code.
- Nothing was changed. Options put to the owner: (A) leave invoice 25 out of the test book (net profit already matches paper) and test step 68 with a tiny TEST 1.00 accrual on accounts already open for manual journals (6010 / 2310) plus its reversal; (B) build a new owner + accountant "change account classification" workflow (new code, new fix 48). Suggested (A); the real-life rule from fix 47 (enter every invoice before any credit note or write-off) prevents this case.
- Next action: owner chooses A or B.

## 2026-12-23 11:44 WAT - Step 3.3 (fix 46) LIVE; step 3.2 retest mostly PASS; invoice 25 needs an owner choice
- PR 10 merged as `d7afc9b`; Railway SUCCESS. Owner page: "Open next month" created **December 2026** (201), shown in the months table and history. Close/Reopen not clicked live (owner lacks the reopen right on book 1); covered by tests. Evidence `docs/evidence/2026-12-23-stage3-fix46-accounting-months-live-retest.json`.
- **Step 3.2 (steps 68-73 retest):** 17 items posted with two people (ft.accounts prepares, owner checks and posts): invoice 24, deposits 7 and 8, receipts 31/32/33, bill 17 and its payment 14, funds 10 and 11, transfer 5, duty 11 / reversal 12 / duty 13, shipping 5, terminal 6 (journals 52-67). ft.accounts was given "reverse" from the new route for the duty reversal.
- Reports for December: Trial Balance balanced (movement 1,970,000.50 each side); Bank One, Bank Two, output VAT 11,250, job costs 370,000, overhead 7,500, receivables 0, unused deposit 50,000 and **net profit -227,500 all match paper**. Sales 150,000 (paper 280,000) and bad debt 0 (paper 130,000) differ by invoice 25 only.
- Fix 47 option (a): the one manual journal for invoice 25 (Dr 6100 bad debt 130,000 / Cr 4000 sales 130,000) was refused: those accounts are locked against manual journals by the reviewed chart classification (good control). Nothing created. Needs owner choice: one-off unlock of 4000 and 6100, post the single checked journal, lock again (all recorded); or leave invoice 25 out and test step 68 with a tiny TEST accrual on accounts already open for manual journals.
- Evidence `docs/evidence/2026-12-23-stage3-step32-accounting-retest.json`. Left live: ft.accounts ON (read, prepare, reverse on book 1 / Lagos); December 2026 open.
- Next action: owner's choice for invoice 25 / step 68.

## 2026-12-23 11:38 WAT - Step 3.3 (fix 46) built; owner chose option (a) for fix 47
- **Owner:** "Proceed with your plans": yes to step 3.3 and going live, and option (a) for fix 47 (rule: every invoice is entered in the book before any credit note or write-off; invoice 25's story goes in as one checked manual journal, which is also test step 68).
- Change: `routes/accounting-access.ts` adds owner-only `POST /accounting/access/periods/open-next` (works out the next month itself: day after the last month ends to the end of that calendar month, name like "December 2026"; no gaps or overlaps) and `POST /accounting/access/periods/:id/close|reopen` (reason required; close also needs both confirmations: all money items reviewed, banks reconciled). Both use the existing `createPeriod` / `changePeriod` (rights: configure / close / reopen on every branch of the book; close refuses waiting drafts; all audited). `GET /accounting/access` now also lists months, and history includes month actions.
- Page: "Accounting months" section on Accounting Access (list, Open next month, Close / Reopen).
- Tests: `accounting-access-api.test.ts` now 9 tests. Unit 509 passed / 3 skipped; integration same 2 old failures 6A/6C; typecheck and build pass. No database change.
- Next action: go live, open December 2026 on book 1, then resume step 3.2.

## 2026-12-22 22:45 WAT - Step 3.2 retest started; BLOCKED by two new faults (46, 47); nothing posted
- Mapping plan (same as the October test postings): Bank One id 7 -> 1010 Bank accounts, Bank Two id 8 -> 1011 second own bank, deposits -> 2100 Unapplied client deposits, receipts against 1100 Trade receivables, added funds -> 3000 Owner capital, bill -> 6000 Overheads / 2000 Payables, invoices -> 4000 Clearing revenue (+ 2210 output VAT for invoice 24, code STD 7.5%), duty/shipping/terminal -> their job-cost lines (code EXEMPT).
- Dry run as ft.accounts (preview only): invoice 24, deposits 7 and 8, receipts 31 and 33, bill 17, funds 10 and 11, transfer 5 all preview correctly; the rest wait for earlier items. My first dry run misread one VAT field for the duty/cost items; corrected, no data effect.
- Real run stopped at the first prepare: **no open December period**. Nothing was saved.
- **New fix 46 (High, launch blocker):** no screen to open a new accounting month, or to close/reopen one. `createPeriod` / `changePeriod` exist in `lib/native-accounting.ts` but no route or page uses them. Only Oct and Nov 2026 exist.
- **New fix 47 (High, owner decision):** an invoice that gets a credit note or write-off before it is entered in the book can never be entered (by design: "do not reconstruct it from guesses"), so invoice 25, credit note 7 and write-off 27 cannot be posted. Options: (a) rule + procedure: post every invoice into the book before any credit note or write-off (and enter invoice 25's story by one reviewed manual journal, which is also test step 68); (b) a new reviewed route to enter changed invoices from their full history.
- Overhead record 16 (130,000) is the cash-side copy of write-off 27; left out on purpose to avoid counting bad debt twice.
- Proposed step 3.3 (fix 46): owner-only "Accounting months" section on the Accounting Access page: list months with status; "Open next month" (1st to last day, name like "December 2026"); Close and Reopen with a reason and the checks the code already demands (no waiting drafts, all items reviewed, reconciled). New routes use the existing `createPeriod` / `changePeriod`. No database change.
- Evidence `docs/evidence/2026-12-22-stage3-step32-accounting-retest-blocked.json`. Fix list: 47 items.
- Next action: owner's yes for step 3.3 (fix 46) and a choice for fix 47; then resume step 3.2.

## 2026-12-22 22:20 WAT - Stage 3.1 (fix 28) LIVE and retested: PASS
- PR 9 merged as `9d0e3da` (first merge try was refused "base branch was modified"; a plain retry worked, nothing else changed). Railway deploy SUCCESS 9d0e3da.
- Live browser check as owner: "Accounting Access" in the menu; book 1 with branches Abuja and Lagos; current rights table shows the earlier 14 Oct rights. On Lagos, ft.accounts was offered (on Abuja it correctly was not). Gave ft.accounts read + prepare with a TEST reason: both 201; table and history show them. Evidence `docs/evidence/2026-12-22-stage3-fix28-accounting-access-live-retest.json`.
- Left live: ft.accounts (id 21) switched ON with read + prepare on book 1 / Lagos, for step 3.2.
- Record time correction: from about midday on 22 Dec the time labels on entries in these records ran ahead of the real clock (up to about 8 hours; one entry was even dated 23 Dec). The true times are the git commit times (`git log`). The two newest labels were corrected; older labels are left as written, and this note is the correction.
- Next action: step 3.2, the owed retest of steps 68-73 (ft.accounts prepares, owner checks and posts; reports must match the paper totals).

## 2026-12-22 21:58 WAT - Stage 3.1 (fix 28) built (owner yes)
- New `routes/accounting-access.ts` (owner only via `requireSuperAdmin`): `GET /accounting/access` (books + branches, current rights, active people, last 100 grant/remove history rows), `POST /accounting/access/grant` and `POST /accounting/access/revoke` (book, branch, person, right, reason), both through the existing `NativeAccounting.grantAccess` / `revokeAccess`.
- New owner-only page `pages/accounting/access.tsx` at `/accounting/access` ("Accounting Access" in the accounting menu): choose book and branch, table of who has which right (with reason), give rights with ticks and a required reason, remove with a reason, recent changes list. Only people in that branch or administrators can be chosen.
- Test `accounting-access-api.test.ts` (5 tests: non-owner refused, list, give/remove call the safe code with the signed-in owner, missing reason/unknown right refused, book refusals passed on). Unit 505 passed / 3 skipped; integration same 2 old failures 6A/6C; typecheck and build pass. No database change.
- Next action: merge, deploy, live check of the page; then step 3.2 (retest steps 68-73).

## 2026-12-22 16:29 WAT - Stage 3 (fix 28) checked; plan proposed
- Found: accounting rights live in `accounting_grants` (per book, per branch, per person, per right). Rights: read, configure, prepare, post, reverse, close, reopen. `NativeAccounting.grantAccess` / `revokeAccess` (`lib/native-accounting.ts` ~99/115) already check the owner (super admin), stop a grant from widening a person's branch, need a written reason and record every change in `accounting_audit`. No route or page calls them. Live today (from the full test): book 1 "STEP12 TEST ONLY" for Lagos; owner has prepare + post; ft.accounts has none, so a second person cannot prepare and the owner cannot check-and-post (maker-checker).
- Plan (no database change): new owner-only server routes `GET/POST /accounting/books/:bookId/access` (list rights + eligible people; give a right) and a remove route (with reason), all using the existing code; a new owner-only page "Accounting Access" in the accounting menu: pick book and branch, see who has which right, give rights with a reason, remove with a reason. Automated test; then go live; then step 3.2 live retest (give ft.accounts read + prepare on book 1 / Lagos, run steps 68-73: ft.accounts prepares, owner checks and posts, reports match the paper totals).
- Next action: owner's yes.

## 2026-12-22 23:20 WAT - Step 2.3 (fix 3) LIVE and retested
- PR 8 merged (merge `ea5aba0`), Railway deploy SUCCESS. Running version `ea5aba0`.
- As owner in the browser: Lagos picked: Branch Settings shows "E2E-20260901-Lagos (E2ELAG)" with its settings (no "No branch assigned"); Save with unchanged values: PATCH 200 with branch 2 sent; All branches: "Pick a branch at the top to see its settings." All PASS. Step 8 of the full test now passes.
- Step 79 retest: the Delivery Report (Lagos, December) now lists test job FTCU1222001 with delivered date 22 Dec 2026. PASS. **Stage 2 is complete.**
- Evidence: `docs/evidence/2026-12-22-step23-branch-settings-live-retest.json`.
- Next action: owner's choice of the next item in the fix plan.

## 2026-12-22 23:05 WAT - Step 2.3 (fix 3) built (owner yes)
- `pages/branch-settings/index.tsx` now loads and saves through the shared `customFetch` (sends the chosen branch and the security token). The query key includes the chosen branch. On "All branches" the owner sees "Pick a branch at the top to see its settings." Screen only. Typecheck and build pass.
- Next action: merge, deploy, live retest as owner.

## 2026-12-22 22:50 WAT - Step 2.3 (fix 3) checked; plan proposed
- Cause confirmed: `pages/branch-settings/index.tsx` uses its own fetch helper that does not send the chosen branch (`X-Branch-Id`). For the owner (super admin) the server reads the branch only from that header (`GET/PATCH /my-branch`, `routes/branches.ts` 72/92), so it answers "Select a specific branch first" and the page shows "No branch assigned". Branch Admins work because the server uses their own branch.
- Plan (screen only, no server or database change): use the app's shared request helper (`customFetch`, which already sends the chosen branch and the security token) for loading and saving; when the owner is on "All branches", show "Pick a branch at the top to see its settings" instead of "No branch assigned". Switching branch already reloads all data.
- Test plan: typecheck/build; live as owner: pick Lagos, page shows Lagos settings; save with the same values (no real change); switch to All branches, see the pick-a-branch message.
- Next action: owner's yes.

## 2026-12-22 22:30 WAT - Fix 45 LIVE and retested; fix 42 now clicked live
- PR 7 merged (merge `d2bdeeb`), Railway deploy SUCCESS. Running version `d2bdeeb`.
- Owner moved test job FTCU1222003 (id 47) to Delivery (PAAR + releases marked as the owner).
- PASS: job page close button greyed with "Waiting for empty return to shipping line..." before the return; after saving the return date (22 Dec 2026, from delivery place) and container card FT-EIR-20261222-047, the button turned on. Not pressed: job 47 left at Delivery.
- PASS (fix 42): Delivery Execution "Delay reason" saved (TEST truck breakdown on the way) and shown.
- Evidence: `docs/evidence/2026-12-22-fix45-live-retest.json`.
- Next action: owner's yes to start step 2.3 (fix 3).

## 2026-12-22 22:05 WAT - Fix 45 built (owner yes)
- Job page bottom card: while the job is at Delivery and the return date or container card number is missing, "Mark as Closed" is greyed and the card says "Waiting for empty return to shipping line: enter the return date and container card (EIR) number in Delivery Execution." Screen only. Typecheck and build pass.
- Next action: merge, deploy, live retest with a test job at Delivery.

## 2026-12-22 21:55 WAT - Owner: "Mark as Closed" button still showing (fix 45, check only)
- Owner reported the Mark as Closed button still shows. Checked: the Delivery desk button is greyed (step 2.2b), but the **job page** (`pages/operations/[id].tsx`, bottom card) still shows "Mark as Closed" enabled with "This job is ready", even before the empty is returned. The server refuses it (409), so a job cannot really close, but the button is misleading.
- Proposed fix 45 (screen only, no database or server change): on the job page, while the return date or container card number is missing, grey the button and show "Waiting for empty return to shipping line: enter the return date and container card (EIR) number in Delivery Execution". Waiting for the owner's yes.

## 2026-12-22 21:40 WAT - Fixes 43 + 44 LIVE and retested
- PR 6 merged (merge `fa55249`), Railway deploy SUCCESS. Running version `fa55249`.
- Fix 43 PASS: on test job 46 the owner typed a stage owner, next action and delay reason in the browser and pressed Save Changes: PATCH 200; after reloading the page the note was still there; stored on the server and written to the history.
- Fix 44 PASS: new test job FTCU1222003 (id 47, Lagos, TEST data) created and verified: status registered with the stage-entered time set.
- Test jobs 46 (documentation, with a TEST note) and 47 (registered) remain as test data.
- Evidence: `docs/evidence/2026-12-22-fixes43-44-live-retest.json`.
- Next action: owner's yes to start step 2.3 (fix 3, Branch Settings "No branch assigned").

## 2026-12-22 21:20 WAT - Fixes 43 + 44 built (owner yes: fix, then go live)
- 43: the job page's Current Stage Actions "Save Changes" (both the general box and the Gate-In/Examination box) now saves with PATCH `/containers/:id` through a new client hook `useUpdateStageFollowUp`, instead of PUT, which ignored the note. PATCH already stores and audits the four fields and refuses closed jobs.
- 44: the Verify step now sets the stage-entered time and starts the Registered stage fresh (old note kept in history).
- Tests: `stage-followup.integration.test.ts` now 3 tests (verify case added). Unit 500 passed / 3 skipped; integration 161 passed + same 2 old failures 6A/6C; typecheck and build pass. No database change.
- Next action: merge, deploy, live retest (type a note on a test job and see it stay).

## 2026-12-22 20:55 WAT - Fixes 38-42 LIVE and retested; older fault found: Stage Actions box never saved (fix 43)
- PR 5 merged (merge `9c55c85`), Railway deploy SUCCESS. Running version `9c55c85`.
- New test job FTCU1222002 (id 46, Lagos, TEST data) created, verified, note written, moved to documentation.
- PASS: note (owner, next action, due date, delay reason) cleared when the job moved stage, with the old values in the history; closed job 45 shows no follow-up box and refuses note changes (409) while a container card correction still saves; job 26 page shows 111d in stage after a save today (fix 41).
- Not clicked live: the Delivery Execution "Delay reason" box (no open job at Delivery); server path proven.
- **New fix 43 (High, older fault):** the Current Stage Actions "Save Changes" button sends the note with PUT `/containers/:id`, which ignores those four fields, so it shows "Workflow updated" but saves nothing. Found when a typed note on job 26 did not stay (only an empty history row). Proposed: send it with PATCH `/containers/:id`, which already saves and logs these fields. Same for the generic save at line ~550.
- **New fix 44 (Low):** the owner's Verify step does not set the stage-entered time. Proposed: set it like other stage moves.
- Evidence: `docs/evidence/2026-12-22-fixes38-42-live-retest.json`.
- Next action: owner's yes to fix 43 + 44, then step 2.3.

## 2026-12-22 20:25 WAT - Fixes 38-42 built (owner yes: fix all five, then go live)
- 38: closed jobs no longer show the Current Stage Actions box; the server refuses changes to stage owner / next action / due date / delay reason on a closed job (409 `JOB_CLOSED`). Delivery record corrections (e.g. container card number) still allowed.
- 39 + 40: every stage change (status route, Gate-In move, Gate-In event, container update route, full-review close) now starts the follow-up note fresh: next action, due date, delay reason and the shared stage owner are cleared and `stage_entered_at` is set. Old values are saved in the audit history (`stage_followup_cleared`). Department owner fields (Transire, Shipping, Terminal, Pull-out) unchanged. AI assistant label "Berthing owner" renamed "Current stage owner".
- 41: job page "days in stage" now counts from `stage_entered_at` (falls back to last update for old rows), like the desks.
- 42: Delivery Execution has an optional "Delay reason" (uses the job's delay reason; shows as a blocker in Job Overview; cleared with history when the job closes).
- No database change. New test `stage-followup.integration.test.ts` (2 tests; both fail on the old code). Unit 500 passed / 3 skipped; integration 160 passed + same 2 old failures 6A/6C; typecheck and build pass.
- Next action: merge to master, deploy, live retest.

## 2026-12-22 19:45 WAT - Owner question: does the "Current Stage Actions" box fit the work? (check only, no change)
- Box = Stage Owner, Next Action, Next Action Due Date, Delay Reason, on the job page (`pages/operations/[id].tsx`). Used by Job Overview (next action, owner, due date; delay reason shown as a blocker), the AI assistant and overdue alerts.
- Fits: during the Delivery stage the page shows the Delivery Execution box instead (truck, driver, place, delivered date, empty return due date, date returned to shipping line, container card). For the other stages the four fields are a normal follow-up note.
- Faults found (proposed fixes 38-42, not done, need owner decisions):
  - 38: after a job is Closed the box still shows with Save Changes (and the server still accepts edits to a closed job).
  - 39: Delay Reason is not cleared when the job moves to the next stage (Next Action and Due Date are), so an old reason follows the job and shows as a blocker.
  - 40: Stage Owner has its own box only for Transire, Shipping, Terminal and Pull-out; Documentation, Gate-In, Examination, Final Release and Delivery share one, so an earlier person's name carries forward; the AI assistant also labels it "Berthing owner".
  - 41: "days in stage" on the job page counts from the last save, not from when the job entered the stage (the desks count correctly), so typing a note resets it to 0.
  - 42: Delivery Execution has no Delay Reason / next action of its own (e.g. truck breakdown, consignee not ready).
- Next action: owner's decisions on 38-42; then step 2.3.

## 2026-12-22 19:20 WAT - Fix 37 done: document uploads work again (owner yes)
- Owner approved fixing the storage key. On Railway (production, app service) `DOCUMENT_STORAGE_SECRET_ACCESS_KEY` was set to the `app-documents` bucket's current secret, copied server-to-server (never shown or written; fingerprint now matches the bucket). Railway redeployed (deployment 7a8d76c7) SUCCESS. No code change; running code still `e6458f5`.
- Live retest as the Delivery & Transport test user (switched on, then off): container card upload to job 45 returned 201 (document id 16, type `container_card`, TEST ONLY picture); opening it returned 200 with the identical file. PASS.
- Learned: once a job is closed, the Delivery Execution box (with the upload button) is no longer shown, so transport users must upload the card **before** pressing Mark as Closed. After closing, the card stays in the job's Documents.
- Evidence: `docs/evidence/2026-12-22-fix37-document-storage-key-retest.json`.
- Next action: Stage 2 step 2.3 (fix 3, Branch Settings "No branch assigned"); owner's yes to start.

## 2026-12-22 18:40 WAT - Steps 2.2 + 2.2b LIVE and retested; container card upload blocked by a storage key problem (new fix 37)
- **Live:** PR 4 merged (merge `e6458f5`), Railway deploy SUCCESS. Running version `e6458f5`.
- **Live retest on test job FTCU1222001 (id 45)** as `ft.delivery` (Delivery & Transport; switched on, then off again):
  - Delivered with no date: date saved automatically (fix 30) PASS.
  - Mark as Closed before the empty return: refused 409 for the Delivery user AND for the owner (admin) PASS.
  - Delivery desk: Mark as Closed greyed with "Waiting for empty return to shipping line" PASS.
  - Delivery Execution: date returned 22 Dec 2026, from Terminal, container card FT-EIR-20261222-001 saved and shown PASS.
  - Desk button then enabled; Mark as Closed returned 200; job 45 is now **closed** (test data) PASS.
  - **Upload container card: FAIL (500).** Railway logs: `SignatureDoesNotMatch` from document storage.
- **New fix 37 (High, found in this retest):** the app's `DOCUMENT_STORAGE_SECRET_ACCESS_KEY` on Railway does not match the `app-documents` bucket's real secret (bucket name, endpoint, region and access key id all match; only the secret differs, compared by short fingerprints, no values written). So **every** document upload in the app fails today, not only the container card. Uploads worked in Sept 2026; likely changed around the Railway restore. Proposed fix: copy the bucket's current secret into the app's variable on Railway (no code change; the app restarts). Waiting for the owner's yes.
- Evidence: `docs/evidence/2026-12-22-stage2-step22-close-rule-live-retest.json`.
- Next action: owner's yes to fix the storage key (fix 37), then retest the container card upload.

## 2026-12-22 18:05 WAT - Container card upload added (owner yes); going live with 2.2 + 2.2b
- Owner: the Delivery & Transport users (transporters) key in the container card number and upload the card, because the driver hands the card to them after returning the empty to the shipping line. In the app this is the existing job role "Delivery & Transport" (jobFunction `delivery`, Delivery desk).
- Added document type `container_card` ("Container card (EIR)") to the existing job Documents (no database change: the type is stored as text). Added an "Upload container card" button (photo or PDF, max 20 MB) inside the Delivery Execution box; uploaded cards show as links there and in the job's Documents tab.
- Test added in `document-readiness-api.test.ts` (container card accepted; unknown type refused). Unit 500 passed / 3 skipped; integration same 2 old failures 6A/6C; typecheck and build pass.
- Upload is encouraged, not required to close (the number is required), as proposed.
- Next action: merge to master, watch Railway, live retest.

## 2026-12-22 17:40 WAT - Steps 2.2 + 2.2b built on the work branch (fixes 30, 33); not live yet
- Owner approved the corrected plan with the container card (EIR) number required to close. Owner calls the EIR the "container card".
- **Server:** marking goods Delivered saves today's date when none is entered (fix 30). A job cannot move to Closed (status route, container update route, and full container review approval) until the date returned to the shipping line AND the container card (EIR) number are recorded; applies to admins too (fix 33, code `EMPTY_NOT_RETURNED_TO_SHIPPING_LINE`). Empty Gate-Out at the terminal no longer fills the empty return date. Jobs already closed are not changed.
- **Database:** two optional columns `containers.empty_return_from` (terminal / delivery_place) and `containers.empty_return_eir`, added at startup with `ADD COLUMN IF NOT EXISTS` (`lib/empty-return-schema.ts`) before the server starts.
- **Screens:** Delivery Execution box now has "Date returned to shipping line", "Empty returned from" (Terminal / Delivery place) and "Container card (EIR) number". Delivery desk "Mark as Closed" is greyed with "Waiting for empty return to shipping line" until both are recorded.
- **Tests:** new `delivery-close.integration.test.ts` (5 tests, all fail on the old code, all pass now). Two older tests updated to the owner's rule (admin close needs the return; Empty Gate-Out no longer sets the return date). Unit 499 passed / 3 skipped; integration 158 passed, 2 old failures 6A/6C (fix 35, unchanged); typecheck and build pass.
- **Owner asked (not done):** a place to upload the container card file for each container. The job page Documents tab already uploads files; proposed: add a "Container card (EIR)" document type. Waiting for the owner's yes.
- Next action: owner's yes to put 2.2 + 2.2b live (and decide on the container card upload).

## 2026-12-22 16:55 WAT - Owner correction: closed only when the empty is returned to the shipper (shipping line)
- **Owner:** an empty returned back to the terminal does NOT close the job; a job is closed only when that empty is returned to the shipper.
- **Effect on the 2.2b plan (proposed, not done):** Empty Gate-In / Gate-Out at the terminal stay movement records only and no longer count as "returned". Today Empty Gate-Out fills the empty return date automatically; that would stop. Closing needs "Empty returned to shipping line" recorded by the Delivery user, with the date and the shipping line's return paper (EIR) number, whether the empty went from the terminal or straight from the delivery place. A box "Returned from" (Terminal / Delivery place) replaces the earlier "Empty returned to" idea. Recommended: the EIR number is required to close (proof). Jobs already closed are not changed.
- Next action: owner's yes to the corrected plan.

## 2026-12-22 16:45 WAT - Steps 2.2 + 2.2b check done (fixes 30, 33); plan waiting for owner yes
- **Owner:** "Yes" to start steps 2.2 and 2.2b.
- **Found (read-only):** the Delivery desk only has "Mark as Closed", which moves a job from delivery straight to closed with no check (the old separate empty_return stage was merged into delivery by an earlier migration). The delivery details live in the "Delivery Execution" panel on the job page (`pages/operations/[id].tsx`, reached from the desk card): delivery status, delivered date, empty return date. Choosing "Delivered" does not save a date unless one is typed (fix 30). The empty return date is also set automatically when Security records Empty Gate-Out. Nothing stops closing before the empty is returned (fix 33). There is no field for where the empty went or its return paper.
- **Proposed (not done):** (1) choosing "Delivered" saves today's date when none is given; (2) the server refuses "Closed" (both status routes, everyone including admins) until the empty return date is recorded; (3) Delivery desk "Mark as Closed" greyed with "Waiting for empty container return"; (4) Delivery Execution panel adds "Empty returned to" (Terminal or straight to the shipping line) and "Return paper number (EIR)", which needs two new optional columns added with the app's existing safe startup method; Empty Gate-Out fills "Terminal" automatically; (5) tests; owner's yes to go live; live retest.
- Next action: owner's yes to this plan (includes a small database change).

## 2026-12-22 16:20 WAT - Step 2.1 (fixes 17, 19) LIVE and passed the live retest
- **Owner:** "Yes, put step 2.1 live now".
- **Deploy:** pull request https://github.com/Ijeh225/Cost-Management-System/pull/3 merged as `f2f0080`; Railway SUCCESS; site 200.
- **Live retest (fresh test job FTCU1222001, id 45, BL FIX17-RETEST-20261222, Lagos branch 2, created by the Owner as test data):** test users ft.docs, ft.ops, ft.tmanager, ft.security were switched on for the retest and switched off again afterwards.
  - Owner verified; Documentation saved PAAR; Operations released Transire, DO and TDO: all 200.
  - Gate screen (Security) before pull-out release: Record Gate-In greyed, note "Gate-In not available yet. Waiting for: Pullout release". PASS.
  - Pull-out released; Gate screen then enabled with no note. PASS.
  - Terminal Manager desk: job listed once, real stage `duty_payment`, button "Move to Gate-In". Clicked: 200, status gate_in (no Admin). Desk then shows it once with "Submit to Examination". PASS.
  - Security recorded Gate-In: 200; gate-in time saved.
- Result: fixes 17, 19 PASS; full-test step 42 now PASS. Evidence `docs/evidence/2026-12-22-stage2-step21-gate-in-live-retest.json`.
- Test data added: container 45 (left at Gate-In; to be tidied with the other test data later).
- Next action: step 2.2 (fix 30, save the delivery date) and 2.2b (fix 33, close only after empty return): explain and get the owner's yes first.

## 2026-12-22 15:50 WAT - Step 2.1 (fixes 17, 19) done in code on the work branch, not live yet
- **Owner:** "Yes, I approve the plan for step 2.1, go ahead".
- **Server (`routes/containers.ts`, desk list):** every entry now carries `actualStatus` (the real stage); the Gate-In group copy is added only while the real stage is before Gate-In, so a job is never listed twice. Client type `PipelineContainer.actualStatus` added in `lib/api-client-react/src/containers.ts`.
- **Terminal desk (`pages/workspace/terminal.tsx`):** uses the real stage, so a released job not yet at Gate-In shows "Move to Gate-In" and is sent to Gate-In (the server's existing Terminal Manager door) instead of an illegal jump to Examination.
- **Gate screen (`pages/gate/index.tsx`):** "Record Gate-In" follows the server rule (PAAR + four releases, no later gate events, not at delivery/closed) and shows "Gate-In not available yet. Waiting for: ..." when blocked.
- **Test:** new `desk-gate-in.integration.test.ts` as a Terminal Manager (not Admin): job listed once with real stage; jump to Examination refused; Move to Gate-In 200; still listed once. Two checks fail on the old code (wrong stage label, listed twice) and all pass now.
- **Checks (local throwaway database):** typecheck PASS; unit 498 passed, 3 skipped; database 153 passed, 2 failed (same old fix 35); build PASS. Screens have no automatic tester: checked in the live retest.
- **Not done:** not live; live retest with a fresh test job through the desks.
- Commit: `72151cd` (work branch).
- Next action: owner's yes to put step 2.1 live.

## 2026-12-22 15:20 WAT - Step 2.1 check done (fixes 17, 19); plan waiting for owner yes
- **Owner:** "Yes, start Stage 2 with step 2.1".
- **Cause found (read-only):** the server's desk list (`GET` pipeline in `routes/containers.ts`) copies a pull-out-released job into the Gate-In group and labels its status "gate_in" even when its real status is still e.g. "transire_processing". The Terminal desk (`pages/workspace/terminal.tsx`) therefore thinks it is already at Gate-In and asks to jump to Examination, which the server refuses as stage skipping (403). The server already has a proper door (Terminal Manager may move a pull-out-released, fully released job to Gate-In); the button just never uses it. The same copy can also show a job twice once it really is at Gate-In.
- The Gate screen (`pages/gate/index.tsx`) allows Gate-In only for 5 statuses (not Transire or Terminal), while the server correctly allows it for any status before delivery once PAAR and the four releases are done.
- **Proposed (not done):** keep the real status in the desk list; Terminal button says "Move to Gate-In" and uses the proper door for such jobs; no duplicate card; Gate screen follows the server rule and says which releases are still missing; automated tests; then owner's yes to go live and a live retest with a fresh test job.
- Next action: owner's yes to this plan.

## 2026-12-22 14:55 WAT - Steps 1.4 + 1.5 LIVE and retested; Stage 1 complete
- **Owner:** "Yes, put steps 1.4 and 1.5 live now".
- **Deploy:** pull request https://github.com/Ijeh225/Cost-Management-System/pull/2 merged as `2f940ae`; Railway SUCCESS; site 200.
- **c26 repair (test data, owner approved in the plan):** re-saved its Customs box with the same values; stored Duty Not Paid 1 -> 0 (duty 100, paid 100); other fields unchanged; containers list now shows 0.
- **Live retest:** typed Duty Paid 999,999 / Not Paid 5 sent on c26 were ignored (stored stays 100 / 0). Container page Customs shows the "Pay duty on the Duty Payments page" notice; Container Payments Customs shows the notice, Duty locked, Valuation still typeable. Duty Paid / Not Paid boxes are hidden by the company's section settings; if shown they are locked. Fix 36 (Customs payment no longer changes Duty Paid) proved by the automated test; no live Customs payment was made, to avoid adding test money records.
- Result: fixes 21, 34, 36 PASS. **Stage 1 of the fix plan is complete.** Evidence `docs/evidence/2026-12-22-stage1-duty-rules-live-retest.json`.
- Next action: Stage 2 (jobs that get stuck): 2.1 fixes 17+19 (released job cannot reach Gate-In without an Admin), 2.2 fix 30 (delivery date), 2.2b fix 33 (close only after empty return), 2.3 fix 3. Explain each and get the owner's yes before code changes.

## 2026-12-22 14:25 WAT - Steps 1.4 + 1.5 (fixes 21, 34, 36) done in code on the work branch, not live yet
- **Owner:** "Yes, I approve the plan, go ahead".
- **Server:** `routes/containers.ts` (save Customs charges) ignores typed Duty Paid / Duty Not Paid, keeps the stored paid amount and sets Not Paid = max(Duty - Paid, 0). `routes/container-expenses.ts` no longer adds Customs container payments to Duty Paid.
- **Screens:** container page Customs box shows Duty Paid / Not Paid read-only with "Pay duty on the Duty Payments page" link; Container Payments Customs shows Duty, Duty Paid and Duty Not Paid read-only with a notice and link (Customs there is for other customs costs only). Helper `isDutyPaymentStatusField` in `lib/format.ts`.
- **Tests:** 3 new checks in `container-duty-disbursed.integration.test.ts` (typed paid ignored and Not Paid derived; Not Paid recalculated when duty changes; Customs payment leaves Duty Paid unchanged). All 3 fail on the old code and pass now.
- **Checks (local throwaway database):** typecheck PASS; unit 498 passed, 3 skipped; database 149 passed, 2 failed (same old fix 35); build PASS.
- **Not done:** not live; c26 repair (re-save its Customs box) after going live; live retest.
- Commit: `6c477ab` (work branch).
- Next action: owner's yes to put 1.4 + 1.5 live.

## 2026-12-22 13:55 WAT - Step 1.4 check done (fix 21); new fault 36; plan for 1.4 + 1.5 waiting for owner yes
- **Owner:** "start the duty-not-paid check, then remove duty from Container Payment".
- **Check (read-only, live and code):** stored "duty not paid" is read by the containers list, alerts, notifications, reports, dashboard counts and AI assistant. Duty Paid and Duty Not Paid are free typing boxes in the Customs form (container page and Container Payments) and the save route stores whatever is sent. Live: only container c26 (E2EL260901) is wrong: duty 100 paid 100, stored not paid 1.
- **New fault 36 (High):** a Customs payment on Container Payments adds its amount to Duty Paid (even non-duty customs costs) with no duty history row. Live: no Customs payments on Container Payments exist, so no data is lost by changing it.
- **Proposed (not done):** server ignores typed Duty Paid / Not Paid and always works out Not Paid = Duty - Paid; Customs container payments stop touching Duty Paid; both pages show Duty Paid / Not Paid as read-only with a link to the Duty Payments page; Container Payments shows duty read-only; after going live, re-save c26 so it corrects itself.
- Next action: owner's yes to this plan.

## 2026-12-22 13:30 WAT - Stage 1 fixes 26, 27, 29 are LIVE and passed the live retest
- **Owner:** "Yes, put fixes 26, 27 and 29 live now" (owner also confirmed 1.1 was not live before; correct, none were).
- **Deploy:** pull request https://github.com/Ijeh225/Cost-Management-System/pull/1 (work branch to `master`), merged as `b61d6db`. No GitHub checks are set up on the repo. Railway deploy of `b61d6db`: SUCCESS; site answers 200. Previous running version was `5f6caa1`.
- **Live retest (Owner, Lagos branch 2, test job 41):**
  - Section totals: Customs charged 250,000, paid 250,000, outstanding 0 (paid was 0 before). Container reconciliation 370,000 / 370,000 / 0.
  - Report "Disbursement reconciliation": job 41 budget 370,000 (was 620,010), disbursed 370,000, difference 0.
  - Screens: container page "Disbursed (Paid Out) 370,000" with no minus and "All expenses disbursed"; Cash P&L -208,750 (was +41,250); Customs box 250,000 Settled (was 500,000); Container Payments Customs 250,000 charged, 250,000 paid, Settled.
  - Result: fixes 26, 27, 29 PASS; full-test steps 52 and 81 now PASS. Evidence `docs/evidence/2026-12-22-stage1-fixes-live-retest.json`.
- Next action: Stage 1 continues with 1.4 (fix 21, check only) and 1.5 (fix 34, duty only on the Duty Payments page). Ask the owner's yes before each code change.

## 2026-12-22 13:05 WAT - Steps 1.2 (fix 27) and 1.3 (fix 29) done in code on the work branch, not live yet
- **Owner:** "Yes, continue with 1.2 and 1.3".
- **Fix 27:** the Customs box total added "Duty Paid" and "Duty Not Paid" on top of the duty (duty counted twice). New helper `isChargeTotalField` in `artifacts/cost-analysis/src/lib/format.ts` skips them; used by `pages/containers/[id].tsx` and `pages/container-payments/index.tsx` (the same fault was on both pages). Same rule as the server's `BUDGET_CHARGE_FIELDS`. No screen test tool exists for the web app, so this is checked by typecheck/build now and by eye in the live retest.
- **Fix 29:** the disbursement reconciliation report (`artifacts/api-server/src/routes/reports.ts`) added every number in a charge row, including the branch number and "Duty Paid". It now uses the shared cost-field sums (`sumShipping`, `sumCustoms`, ...). The automated test showed budget 500,148 without the fix (250,000 duty + 250,000 duty paid + branch id) and 250,000 with it.
- **Test:** third check added to `container-duty-disbursed.integration.test.ts`.
- **Checks (local throwaway database only):** typecheck PASS; unit tests 498 passed, 3 skipped; database tests 146 passed, 2 failed (the same old failures, fix 35); production build PASS.
- **Not done:** not merged to `master`, live site unchanged, no live retest.
- Commit: `90c8a5d` (work branch).
- Next action: owner says yes to put Stage 1 (fixes 26, 27, 29) live: open a pull request to `master`, merge, check Railway deploys, then live retest of test steps 49-52 and 81. Step 1.4 (fix 21, check only) and 1.5 (fix 34, duty only on the Duty Payments page) remain in Stage 1.

## 2026-12-22 12:40 WAT - Owner approved; step 1.1 (fix 26) done in code on the work branch, not live yet
- **Owner:** accepted the delivery/closing rule and the plan ("Yes, I accept"), so step 1.1 started. Owner asked whether everything is recorded: yes, in this file and the session summary.
- **Change (fix 26):** `artifacts/api-server/src/routes/container-expenses.ts` now adds the net duty from `duty_payment_transactions` (payments minus reversals) to the Customs "paid" figure in the container section totals and the container reconciliation. `artifacts/cost-analysis/src/pages/containers/[id].tsx` shows "Disbursed (Paid Out)" without a minus sign.
- **New automated test:** `artifacts/api-server/src/tests/container-duty-disbursed.integration.test.ts` (payment, reversal, payment again must show 250,000 paid once, 0 outstanding). It fails without the fix (paid 0) and passes with it.
- **Checks (local only, throwaway test database, never the live one):** typecheck PASS; unit tests 498 passed, 3 skipped; database tests 145 passed, 2 failed. The same 2 fail on the original code too (accounting 6A, 6C, plus an older clean-up error), so they are not caused by this fix (new fix 35, to check). Full production build PASS.
- **Not done:** not merged to `master`, so the live site is unchanged; no live retest yet.
- Commit: `5902d28` (work branch).
- Next action: owner chooses to put 1.1 live now, or to continue with 1.2 (fix 27) and 1.3 (fix 29) first and put Stage 1 live together (suggested).

## 2026-12-22 12:05 WAT - Owner decisions Q1, D3, D4, D6; accounting procedure proposed
- **Decided Q1:** duty is paid only on the Duty Payments page; remove duty from the Customs part of Container Payments (plan step 1.5, fix 34). Suggestion accepted in principle: show duty there read-only with a link.
- **Decided D3:** block any payment that would take a bank below zero (fix 18, plan step 5.2).
- **Owner rule D4:** a job closes only after the empty container is returned to the shipper (via the terminal or straight from the delivery place). Proposed: delivery date saved when the Delivery desk marks delivered (fix 30); closing refused until empty return is recorded (new fix 33; test job 41 was closed before its empty returned).
- **Done D6 (owner left it to the developer):** old test user "CLAUDE TEST Operations Staff" (id 18) turned off (200). Can be turned back on.
- **D7:** owner asked for the right procedure; written `docs/ACCOUNTING_PROCEDURE_PROPOSAL_2026-12-22.md` (two keys; who does what; daily, weekly, monthly; corrections; launch steps). Proposal, waiting for approval.
- Fix list now 34 items. No code changed.
- Next action: owner confirms the D4 proposal and the accounting procedure, then says "yes" to step 1.1.

## 2026-12-22 11:35 WAT - Owner answers D1, D2, D5; asks for plain explanations of D3, D4, D6, D7
- **Decided D1:** the app serves many companies; build a Company Profile in Settings (name, address, phone, email, RC number, logo, app name shown in the app) used by every print. Don Climax is the first test company.
- **Decided D2:** prices visible by default only to Admins, Terminal Managers and Accounts, plus a flexible tick option to allow any other staff member.
- **Decided D5:** keep the extra test deposit for now.
- Checked (read only): the app has no company-profile settings and no price-visibility option today, so both are new features (plan steps 4.1 and 5.3 updated in `docs/FIX_PLAN_2026-12-22.md`).
- Still open: Q1 (where duty is paid), D3, D4, D6, D7 (explained again in plain words).

## 2026-12-22 11:15 WAT - Owner asked for the developer's questions before fixing starts
- Questions put to the owner (no answers yet): Q1 where duty should be paid (only on the Duty Payments page, or also in Container Payments "Customs"), needed for step 1.1; plus D1-D7 from the fix plan (company details, staff price visibility, bank overdraft rule, which moment counts as delivered, extra test deposit, old test user, real accountant and reviewer).
- Next action: owner answers Q1 (needed before step 1.1) and the others when ready.

## 2026-12-22 11:05 WAT - Step-by-step fix plan written (proposal only)
- Owner asked for a plan for all the fixing, to do step by step. Written: `docs/FIX_PLAN_2026-12-22.md`. **Proposed, not started; no code changed.**
- The code behind the main faults was checked (read only) so the plan names the right places: fix 26 (container paid totals ignore duty payment rows), 29 (report adds every number column, including branch number and Duty Paid), 27 (staff box adds Duty Paid), 30 (delivery date only set by hand), 28 (grant/revoke code exists with audit, but no route or screen).
- Plan: a 7-step recipe per fix (explain, owner yes, change on work branch, checks, owner yes to merge to master, live retest, records) and 8 stages: 0 owner decisions D1-D7; 1 wrong money (26, 27, 29, 21); 2 stuck jobs (17+19, 30, 3); 3 accounting rights (28) then the owed retest 68-73; 4 prints (1, 2, 25, 31); 5 safety and decisions (23, 18, 14, 32, 10, 9); 6 checks first (4, 5, 24, 20, 22, 16, 8); 7 tidy-ups (6, 7, 11, 12, 13); 8 email/WhatsApp/AI tests, data tidy-up and a full retest before launch.
- Next action: owner approves the plan and says "yes" to step 1.1 (fix 26), and answers D1-D7 when ready.

## 2026-12-22 10:35 WAT - Full live test FINISHED (Part P PASS): 84 PASS, 4 FAIL, 2 BLOCKED, 1 not done
- **Owner instruction:** leave posting until fix 28 (retest recorded), "Go on to part p". No code changed.
- **Access (83-84) PASS:** desk users are sent back to their desk from 13 money/admin pages and the server refuses all 8 money/admin data calls; the Branch Admin sees only branch 4 and gets nothing even when faking the Lagos branch. Small Branch Admin page/server mismatch logged (fix 32).
- **Phone (85) PASS:** 7 key screens fit an iPhone-size screen.
- **Counts (86) PASS:** every count rose by exactly what the test added; the 5 older banks and the TEST ONLY book did not change.
- **Clean-up (87) PASS:** test users 19-25 and test branches 4-5 turned off (owner agreed at the start); a turned-off user cannot sign in. Nothing was deleted; they can be turned back on for retests.
- **Report (88):** `docs/FULL_E2E_TEST_REPORT_2026-12-21.md` lists results, top faults, open owner decisions and every test record. Fix list: 32 items. Evidence: `docs/evidence/2026-12-21-full-e2e-part-p-access-finish.json`.
- Commit: `c152583` (records only).
- Next action: owner reviews the report and chooses which fixes to start (suggested first: 26, 29, 17, 28, then 1 once company details arrive); each fix needs the owner's "yes" before code changes.

## 2026-12-22 09:40 WAT - Owner decision pending: posting may wait for fix 28; retest recorded so it is not forgotten
- Owner asked whether the developer will remember to rerun the posting test if it waits for fix 28. Answer: the assistant does not keep memory between sessions; the project records are the memory, and every session starts by reading them.
- Added a "Retest owed" line to the START HERE box, a MUST RETEST note on fix 28, and a RETEST note on plan step 69. Records only.
- Next action: owner confirms option B (wait for fix 28, go on to Part P) or chooses option A.

## 2026-12-22 09:25 WAT - Full live test Part N-O (accounting and reports): reports PASS, step 81 FAIL, posting BLOCKED
- **Owner instruction:** "Continue with the part N and O and fix step 52 later." Read-only in this part: nothing written to the app or the book. No code changed.
- **Paper totals (66):** net sales 280,000, VAT 11,250, costs 370,000, gross -90,000, overhead 7,500, bad debt 130,000, net -227,500.
- **Accounting book (67-73):** Lagos opening balances were already set and verified on 14 Oct (one per branch), so not re-entered. Nothing posts by itself: every Part D-M money item waits in Transaction Review for a preparer and a different reviewer (this explains fix 15). Posting is BLOCKED because there is no screen to give a second user accounting rights (fix 28, High); the Accounts test user gets 403. Book reports open and balance, unchanged from Part A (Dr = Cr 13,347.34, closing 10,905).
- **Reports (74-82):** P&L matches paper exactly; Bank One cash flow matches the bank; VAT summary, client statement, branch comparison (new branches show) and dashboards all right.
- **Faults:** step 81 FAIL, the disbursement reconciliation budget for container 1 is 620,010 instead of 370,000 (fix 29). The Delivery Report misses the delivered job because the desks never save a delivery date (fix 30). The VAT header shows an average "4.0%" (fix 31). Fix list: 31 items.
- Evidence: `docs/evidence/2026-12-21-full-e2e-part-no-accounting-reports.json`.
- Commit: `0c9b55f` (records only).
- Next action: the owner chooses how to finish posting (68-69): (A) give the old test user "STEP12 TEST ONLY Reviewer" (id 16, already has rights) a new password so it can be the second checker, or (B) leave posting until fix 28 is built. Then Part P.

## 2026-12-22 08:15 WAT - Full live test Part I-M (steps 49-65, 60a, 60b): all PASS except step 52 FAIL; waiting for owner
- **Owner instruction:** "Proceed with part i-m". Lagos test branch (2), test users, Bank One (7) and Bank Two (8). No code changed.
- **Setup:** Bank One was at -212,500.50 after step 48, so the Owner added 600,000 test money first (ref FT1221-DEP-002).
- **Payments (49-51) PASS:** duty reversed (+250,000 back to the bank, original kept and linked), paid again (-250,000), shipping 80,000 and terminal 40,000 paid on Container Payments.
- **Step 52 FAIL:** duty paid on the Duty Payments page is not counted as "paid out" for the container (says 250,000 still to pay; Cash P&L +41,250 instead of -208,750). Accounts sees customs as 500,000 (Duty + Duty Paid added). Fix list 26 (High) and 27.
- **Approvals (53-54) PASS:** Accounts sent Shipping and Terminal for review; Owner approved Shipping, rejected Terminal with a reason that Accounts can see.
- **Invoices (55-60) PASS:** INV-202612-001 161,250 (VAT 7.5% checked by hand), part paid 61,250, 50,000 from a client deposit, last 50,000 paid; status Paid; receivables and aging correct.
- **Client wallet (60a-60b):** deposit and apply PASS, but the deposit was saved twice with the same reference (my script clicked twice; the app did not refuse it, fix 23). Extra deposit id 7 (50,000) left unused for the owner to decide. Wallet balance -61,250 looks wrong (fix 24, to check).
- **Credit note and write-off (61-63) PASS:** INV-202612-002 150,000, CN-202612-001 20,000, write-off 130,000 (makes a non-cash Bad Debt expense id 16). Written-off print says DRAFT (fix 2 seen live).
- **Expenses (64-65) PASS:** OHE-17 7,500 paid from Bank Two (12,500.50 -> 5,000.50); statement prints.
- Prints use three different made-up company names (fix 1). Fix list now 27 items. Evidence: `docs/evidence/2026-12-21-full-e2e-part-im-payments-invoices.json`.
- Commit: `12e4abd` (records only).
- Next action: owner says whether to continue to Part N-O (accounting and reports) with step 52 kept for fixing, and decides about the extra deposit.

## 2026-12-21 22:27 WAT - Full live test Part H finished (owner override at step 42); steps 43-47 PASS
- **Owner decision:** move the stuck job on as Owner and continue; fix 17 later.
- **Done live:** the Owner clicked "Go to Gate In" on the job's progress bar (200). Then Security recorded Gate-In. The Terminal Manager moved it to Examination, then Final Release, confirmed the release, and sent it to Delivery. Security recorded Gate-Out. The Delivery user marked it Closed. Security recorded the Empty Gate-In and the Empty Gate-Out to Port. Every action returned 200.
- **History:** the job history has 23 entries, each with the user name, from creation to empty return. The notification bell keeps only the latest message per job (fix 22, to check). Fix list: 22 items.
- Next action: owner OK to start Part I-M (payments, approvals, invoices, client wallet, credit note, write-off, expenses).

## 2026-12-21 21:02 WAT - Full live test Part G PASS, Part H steps 36-41 PASS, step 42 FAIL (job stuck before Gate-In); test paused
- **Part G PASS (live UI, Owner, Lagos):** containers 41 (FTCU1221001) and 42 (FTCU1221002) created; FTCU1221003/004 imported from a 2-row CSV; container 41 edited and printed.
- **Part H:** the Owner (verification officer) verified 41. The Documentation user saved PAAR, release date and duty 250,000, and the job moved to Duty Payment. A "Negative profit" alert appeared. The Operations user released Transire, DO, TDO and Pullout (the Pullout desk was given back first; it had been removed in step 17).
- **Step 48 done early:** the Gate screen needs duty paid first, so the Accounts user paid 250,000 from Bank One. The job moved on by itself. Bank One went to **-212,500.50**: the app allowed a payment bigger than the balance (fix 18, owner decision).
- **Step 42 FAIL (confirmed bug, fix 17):** the fully released job sits at Transire status. The Terminal Manager's "Submit to Examination" is refused (403 "Stage navigation is restricted to administrators"), and the Gate screen's Gate-In is greyed out. Cause: the pipeline marks the Gate-In copy as already `gate_in`, so the page sends the wrong next step. The Gate screen does not allow that status, and no non-admin can move a job out of Transire. Effect: desk staff cannot get a released job into Gate-In; only an Admin can.
- Fix list now has 21 items (new: 17-21). Evidence: `docs/evidence/2026-12-21-full-e2e-part-gh-containers-desks.json`.
- Next action: the owner decides: let the Owner (Admin) move the job to Gate-In so the test can continue, with fix 17 kept for later (recommended), or fix first.

## 2026-12-21 18:35 WAT - Full live test Part E-F (settings and clients, steps 26-30) PASS; fix list started
- **Owner request:** keep a record of every fault to fix after the test. Done: [docs/FIX_LIST_FROM_TESTS_2026-12-21.md](FIX_LIST_FROM_TESTS_2026-12-21.md) now holds 16 items (review problems plus test finds), each OPEN, TO CHECK or OWNER DECISION. Nothing is fixed yet.
- **Step 26 PASS:** Container Aging values (7, 7, 30, 60, 90) changed, saved, kept after reload, then put back exactly. A wrong order is blocked with a message.
- **Step 27 PASS (read only):** the VAT setup shows approved configuration #1 for the TEST ONLY book and Lagos. It loaded in about 5 s (it was 12 s in the review, so item 8 is now TO CHECK).
- **Steps 28-30 PASS:** test client id 13 (Lagos, agreed rate 150,000) created and edited in the UI; the client page and statement open. The statement print also shows "Bonded Terminal Clearing" (added to fix item 1).
- **New feature found:** Client Wallet (record deposit, apply to invoice). Added to the plan as steps 60a and 60b.
- Evidence: `docs/evidence/2026-12-21-full-e2e-part-ef-settings-clients.json`.
- Next action: owner OK to start Part G-H (containers and the desk journey, steps 31-47).

## 2026-12-21 18:26 WAT - Full live test Part D (banks, steps 20-25) PASS
- **Live UI as Owner, Lagos test branch:** created FULLTEST-20261221 Bank One (id 7) and Bank Two (id 8), both 201. Added funds of 50,000.00 to Bank One (201). Repeating the same reference was refused (409, correct). Transferred 12,500.50 from Bank One to Bank Two (201).
- **Statements add up:** Bank One 0 + 50,000.00 - 12,500.50 = 37,499.50 (2 lines). Bank Two shows Transfer In 12,500.50, closing 12,500.50. The API balances match.
- **Notes:** the Add Bank form has no opening-balance box, so money goes in with Add Funds (plan wording corrected). The TEST ONLY accounting book did not change after these bank movements (still 10,905 = 10,905); this will be checked in Part N.
- Evidence: `docs/evidence/2026-12-21-full-e2e-part-d-banks.json`.
- Next action: owner OK to start Part E-F (settings and clients, steps 26-30).

## 2026-12-21 18:21 WAT - Full live test: step 9 and Part C (users, steps 10-19) PASS
- **Owner decision:** continue the test; fix the Branch Settings bug (step 8) later.
- **Step 9 PASS:** the new branch appears in the switcher, the user form and Branch Comparison. With it selected, the lists are empty (data kept separate).
- **Part C PASS (live UI):** created 7 test users (ids 19-25): Branch Admin on Branch One; Documentation, Accounts, Operations (4 desks), Terminal Manager, Delivery and Gate Security on Lagos. Removing the Pullout desk took it out of the user's sidebar and blocked its address. Disabling a user blocked login (401); enabling restored it. The Branch Admin sees only Branch One (API: users 1, containers/clients/invoices/banks 0), cannot open the branch list, and CAN use Branch Settings, so the step-8 bug is Owner-only. Minor noise: 403 on `/api/branches` for the Branch Admin.
- Test passwords are made at run time and not stored. Evidence: `docs/evidence/2026-12-21-full-e2e-part-c-users.json`.
- Next action: owner OK to start Part D (banks, steps 20-25) on the Lagos test branch.

## 2026-12-21 18:14 WAT - Full live test Part B: steps 5-7 PASS, step 8 FAIL (Branch Settings); test paused
- **Owner decision:** money steps use the Lagos test branch (E2E-20260901-Lagos, id 2), because the TEST ONLY book covers only Lagos and Abuja.
- **Live UI as Owner:** created FULLTEST-20261221 Branch One (id 4, FT1221A) and Branch Two (id 5, FT1221B), both HTTP 201 with Head Office senders. Edited Branch One's phone (200, kept after reload). Both appear in the sidebar branch switcher.
- **Step 8 FAIL (confirmed bug):** with Branch One picked in the switcher, `/branch-settings` still says "No branch assigned". Cause: `artifacts/cost-analysis/src/pages/branch-settings/index.tsx` uses its own fetch helper that does not send the `X-Branch-Id` header (the shared client in `lib/api-client-react/src/custom-fetch.ts` does). Server check: the same call with the header gives GET 200 and PATCH 200, and the values were saved. So the server is fine and the screen is broken for the Owner. This also explains review problem 5. Not fixed (needs owner permission).
- Test records now in production: branches 4 and 5 (to be turned off at the end). Evidence: `docs/evidence/2026-12-21-full-e2e-part-b-branches.json`.
- Next action: the owner decides whether to continue the test and fix later (recommended), or fix Branch Settings first.

## 2026-12-21 18:08 WAT - Full live test Part A (steps 1-4) PASS: starting counts recorded
- **Done live, read only, as Owner:** health 200 ok; login 200 (super_admin). Counts: branches 3, users 18, banks 5, clients 9, containers 22, invoices 17, credit notes 6, overhead expenses 8, payment schedules 19, approvals 4, bank transfers 4. Bank balances: 2 = 42,499,997; 3 = 1,593; 4 = 1; 5 = 10,153.50; 6 = 25. TEST ONLY book 1 (14 Oct-21 Dec): 28 accounts, Dr = Cr 13,347.34, closing 10,905 = 10,905, balanced, profit 230.50 (income 904, expense 673.50). Evidence: `docs/evidence/2026-12-21-full-e2e-part-a-baseline.json`.
- **Finding for the plan:** the TEST ONLY book covers only branches E2E-20260901-Lagos (2) and E2E-20260901-Abuja (3). A newly created FULLTEST branch will have no accounting book, so its money would not post into it. Proposal: test branch/user/access steps on the new branch, but do money steps (banks, payments, invoices, expenses, accounting) on Lagos (2), unless the owner prefers otherwise.
- Next action: the owner answers the branch-for-money question, then Part B (steps 5-9) begins.

## 2026-12-21 17:58 WAT - Owner answers test questions; 89-step test list written
- **Owner decisions:** (1) a permanent test branch is fine and will be turned off at the end; (2) WhatsApp (not working now), email and AI are left out for now and tested later, after the main tests; (3) test money goes into the TEST ONLY accounting book.
- **Written:** [docs/FULL_E2E_TEST_PLAN_2026-12-21.md](FULL_E2E_TEST_PLAN_2026-12-21.md), 89 numbered steps to be done one by one, each with a result column. NOT started.
- Next action: the owner says go, then step 1 begins.

## 2026-12-21 17:43 WAT - Owner: full test plan not detailed enough; plan rewritten module by module
- **Owner feedback:** the plan left out creating bank accounts, adding funds, and creating and testing branches, so it was not detailed enough. Accepted.
- **Checked in code (read only):** the Banks pages support add bank, opening balance, Fund Additions, bank-to-bank transfers and a statement with Transfers In/Out. Branches support create (short code, head-office address/number options) and activate/deactivate (no delete was seen). Branch Settings, System Settings (aging thresholds, email/WhatsApp alerts, AI budget), opening balances, VAT setup and manual journals use maker-checker review. There are also duty payments with reversal, container payments, gate (gate-in/out, empty return), approvals, payment schedules, receivables, analytics, the AI assistant, notifications and upload.
- **Proposed (NOT started):** a detailed plan in 16 parts. (A) safety and baseline; (B) branches; (C) users and roles; (D) banks and funds; (E) settings and tax; (F) clients; (G) containers, including upload; (H) the desk-by-desk journey; (I) duty and container payments with a reversal; (J) approvals; (K) invoices, payments, schedules and receivables; (L) credit note and write-off; (M) overhead expenses; (N) accounting, with opening balances and manual journals checked against hand figures; (O) reports, analytics and prints; (P) access, phone and cleanup. Open questions for the owner: is a permanent test branch acceptable (it can be deactivated, not deleted); should email/WhatsApp/AI tests be done (they could message real numbers or cost money); is it fine to use the TEST ONLY book.
- Next action: the owner approves the detailed plan and answers the three questions.

## 2026-12-21 17:30 WAT - Owner asks: was the review live? Full end-to-end test plan proposed
- **Clarified to the owner:** the 2026-12-21 review was a real live, read-only walk-through on the production site (Playwright, dated evidence JSON). Problem 1 (print branding) came mainly from a code search; the other screen problems were seen live. No full start-to-finish business process was run, and no records were created except the test user.
- **Proposed (NOT started, needs owner approval):** a full live end-to-end test. All records labelled `FULLTEST-20261221` on the test branch E2E-20260901-Lagos, with `example.com` emails only. Steps: (1) counts before; (2) a test client and one test user per desk; (3) one container through every desk (documentation, duty, transire, shipping, terminal, pull-out, terminal manager, gate/security, delivery), checking pipeline, my tasks and notifications; (4) costs, container payments and approvals; (5) an invoice with VAT and its print; (6) part and full payment, bank balance, payment schedule, receivables and aging; (7) a credit note and a write-off; (8) an overhead expense; (9) accounting checks against hand-worked expected figures (journals, trial balance, ledger, management accounts, balance sheet, P&L, cash flow, VAT); (10) report prints; (11) desk and branch access checks; (12) a phone check; (13) a cleanup list for the owner to decide on. No code changes; stop and report on any failure.
- Next action: the owner approves, changes or rejects the plan.

## 2026-12-21 17:10 WAT - Full app review, staff-account test, report and launch checklist
- **Owner request:** go through the whole app (dashboard, operations, documentation, containers, clients, accounting, everything), read the guides and PDFs, research Nigerian bonded-terminal clearing, create a user account and test as that user, then write a report, UI suggestions and the launch checklist. Rule reminder: no code changes without permission; none were made.
- **Read:** `Cost_Analysis_Per_Container_Full_Guide.pdf` (33 pp, Apr 2026) and `docs/manual/APPLICATION_MANUAL.md` (Ed. 1.0). The app is Don Climax's container-clearing, cost and accounting system for Nigerian bonded terminals. Brief web research covered: scanning before bonded transfer, DO/transire matching at release, and Form M moving to B'Odogwu.
- **Live UI walk (Playwright, read-only):** 46 Owner main screens, 14 detail/print pages, 6 phone-width (390 px) screens. All loaded in about 2.5 to 3.5 s; VAT/Direct Expenses about 11.7 s. Only one screen errored: `/branch-settings` showed "No branch assigned" with `400 GET /api/my-branch`. Evidence: `docs/evidence/2026-12-21-app-review-walkthrough.json` (routes, landing pages, load times, API errors; no screenshots committed).
- **Test user created (owner-authorised):** "CLAUDE TEST Operations Staff", `claude.test.ops@example.com`, Staff / Operations, branch E2E-20260901-Lagos (id 2), workspaces Transire and Shipping, created via the Add User form (POST 201). The password was random and has not been kept; the owner can reset it or disable the account. Staff walk of 17 routes: sidebar shows only Transire Jobs and Shipping Jobs; `/`, `/operations`, `/invoices`, `/banks`, `/accounting/*`, `/users`, `/settings`, `/reports`, `/clients` all redirect to `/workspace/transire` (PASS). `/containers` and `/containers/:id` are reachable by URL and show clearing charges; container pages make 403 calls to `/api/clients`, `/api/invoices` and `/api/settings` (hidden noise). Signing in on a second device ends the first session (single-session behaviour observed).
- **Confirmed problems (not fixed; each needs owner permission):** (1) HIGH: print/brand names are inconsistent and generic, with no Don Climax legal details. "Bonded Terminal Clearing" in `invoices/print/[id].tsx` and `reports/pl/print.tsx`, "Bonded Terminal" in `credit-notes/print/[id].tsx`, "Cost Analysis System" in `containers/print/[id].tsx` and `login.tsx`, "Cost Management" in `overhead-expenses/print/[id].tsx`. (2) MEDIUM: a written-off invoice prints "DRAFT", because the status label chain in `artifacts/cost-analysis/src/pages/invoices/print/[id].tsx` lines 135-140 has no `written_off` case (seen on INV-202610-008). (3) Payment Schedule card shows "Overdue 16" but the tab shows "Overdue (2)": needs checking. (4) Operations shows "13 approved jobs" with "50 need attention / 50 stuck": needs checking. (5) Branch Settings 400 for the Owner. (6) Money values wrap inside KPI cards. (7) Branch Comparison axis shows "N0.0M" on every tick. (8) VAT page is slow. (9) Staff 403 noise. (10) Duplicate or redirecting desk routes (terminal vs terminal-ops; operations goes to transire; shipping-terminal goes to shipping). (11) Settings General tab is empty but has a Save button. (12) Long Declaration text makes rows tall. Design proposals: Don Climax branding, grouped sidebar, auto-select the single book/branch, one clear profit figure, phone card layout, shorter long text, consistent page width.
- **Deliverables (private Claude docs, owner to share):** "Don Climax app review report" https://claude.ai/artifact/AwpcWj6N8XTCWqREZTiymQ and "Don Climax app launch checklist" https://claude.ai/artifact/KqhSBceJYdDN8uNtnDdHjc (12 items from Don Climax, 12 developer items, go-live steps, all "Not started").
- Next action: the owner reviews both docs, answers the four questions (company details, staff price visibility, test-data plan, keep or disable the test user), and approves which fixes to start. Suggested first: problems 1 and 2.

## 2026-12-21 16:56 WAT - Owner clarifies the outage; goal is now to finish everything for launch
- **Correction from the owner:** the owner knew the site was down. The client company the app is being built for had lost interest, so the owner deliberately left it. Earlier entries today that say the outage "went unnoticed" are wrong on that point; the technical facts (deployments removed 12 Nov, backups missing from 22 Oct to 20 Dec, billing gap) still stand.
- **New objective (owner):** the client is interested again, and the owner wants to finish all the necessary work so the app can be handed over and launched.
- Effect on the plan: the site-down alarm is now optional (nice to have, not urgent). Priority moves to launch readiness. Proposed next steps (not started): (1) a docs-only PR to bring the owner rules and records to `master`; (2) a plain-language launch checklist that splits what the client must provide (approved chart of accounts, tax/VAT rules, real opening balances, evidence for three old unknown payments, bank records for reconciliation, staff list and training time) from what the developer does (check the app, prepare a clean real book, set up users, training material, final tests); (3) the owner still changes the shared password.
- Next action: owner confirms whether to prepare the launch checklist.

## 2026-12-21 16:55 WAT - Site-down alarm options re-explained simply
- The owner said they still didn't understand the alarm choice, so it was explained again in simpler words: an alarm is a "doorbell checker" that visits the website and emails the owner if it is down. Option A: the owner signs up for a free outside website (for example UptimeRobot); no code. Option B: the developer adds a small automatic GitHub check; this is new code, so it needs the owner's permission first. Recommendation: Option A. Nothing was done yet. Next: the owner chooses A or B.

## 2026-12-21 16:51 WAT - Backup restore test PASS (latest bucket backup rebuilt and verified)
- **Owner approved the restore test.** The owner also approved adding `t3.storageapi.dev` and `postgres-backups-e-mmmtbh.t3.storageapi.dev` to the cloud Default environment's allowed hosts. Bucket keys were read from Railway into a private temporary file, used only to list and download, then deleted; they are not in any record.
- **Bucket contents:** 126 backups, from 2026-06-01 to 2026-12-21 (`postgres/cost-management-system-<timestamp>.tar.gz`), nightly at 01:00 UTC. **New finding:** the last nightly backup before the outage is **2026-10-21**; none exist from 22 Oct to 20 Dec. So backups stopped about 3 weeks before the app's deployments were removed on 12 Nov (probably the same billing or usage problem; cause not confirmed). Sizes rose from about 29 KB (June) to about 156 KB (Oct onward), which matches the test data growing.
- **Restore method:** the latest file (2026-12-21 15:25 UTC, 155,983 bytes) is a `pg_dump` tar-format archive (format 1.16, PostgreSQL 18). Local `pg_restore` 16 can't read 1.16 archives, so the archive's own `restore.sql` was run with psql 16 into a throwaway local PostgreSQL 16 server, in this cloud container only (not on Railway). Compatibility edits: `\restrict`/`\unrestrict` and `SET transaction_timeout` removed, locale en_US.utf8 -> C.UTF-8, server-side `COPY ... FROM file` -> client-side `\copy`. Result: no errors except the expected initial "database railway does not exist" from the script's DROP.
- **Verified in the rebuilt copy:** 77 tables (same as the October checkpoint restore); users 17, containers 22, clients 9, branches 3; accounting book 1 has 28 accounts and 51 posted journals (latest 2026-10-15). 14 Oct posted lines: 75 lines in 36 journals over 19 used accounts, Dr = Cr = 13,322.84, which matches the live report and the accepted 2026-10-16 figures.
- **Cleanup:** the practice server was stopped; the practice database, downloaded archive and keys were deleted; temporary folder permissions were restored. Nothing on Railway, the live app or the bucket was changed.
- **Limit:** restored with PostgreSQL 16 tools, not 18. For the test data this was enough, but a real emergency restore should use PostgreSQL 18 tools.
- **Next action:** a site-down alarm (owner picks option a or b) and the owner's password change. Then step 2: a docs-only PR to bring the owner rules and records to `master`.

## 2026-12-21 16:44 WAT - Step 1 safety check: backups and billing (read-only)
- **Backups: running and pointed at the right database; a full restore is NOT yet proven.** The Railway service `postgres-backup` (production) reads `BACKUP_DATABASE_URL`, which has the same host and database (`postgres.railway.internal:5432/railway`) as the app's `DATABASE_URL`, so it backs up the live app database. Schedule `BACKUP_CRON_SCHEDULE=0 1 * * *` (daily 01:00 UTC = 02:00 WAT), plus `RUN_ON_STARTUP=true`. Bucket `postgres-backups-e-mmmtbh` (Railway storage, `t3.storageapi.dev`, folder `postgres`, prefix `cost-management-system`). Startup log of deployment `cb3bd68a` on 2026-12-21 15:25 UTC: dump OK, "Backup archive file is valid", 155.98 kB, uploaded, complete. No secret values were read into the records.
- **Limits:** Railway keeps logs only for a short time, so earlier nightly results can't be checked (the old deployment's logs are empty). Backups did not run from 12 Nov to 21 Dec, when everything was stopped. Today's 156 kB file can't be directly compared with the October hand-made checkpoint (448,413 bytes, `pg_dump --format=custom` via `scripts/accounting-checkpoint.mjs`, restore-tested to 77 tables), because the tools and formats differ. Bucket retention (how many old copies are kept) is unknown. Proposed, not done: a restore test of the latest bucket backup into a temporary database, comparing table count and the 14 Oct totals. It needs owner permission and a method (bucket access or the October SSH checkpoint method).
- **Billing:** workspace ACTIVE, Visa card on file. Invoices paid monthly from Jun to Oct 2026 (Oct 27: $0.75); no November invoice; on 2026-12-20 one $5 invoice was voided and one $5 invoice paid (plan restarted). This fits the 12 Nov stop being a plan lapse; the exact reason was not shown.
- **Still for the owner:** change the app password (shared in chat). **Site-down alarm:** proposed, not done (an external uptime monitor set up by the owner, or a small GitHub Actions check that needs code permission).
- Next action: owner chooses the restore test and the alarm option.

## 2026-12-21 16:41 WAT - Developer's recommended next steps (proposal only, nothing done)
- The owner asked for the developer's own view of what to do next. Proposed order; none of it has started, and each step needs the owner's go-ahead:
  1. **Protect what exists:** the owner changes the app password (it was shared in chat) and keeps Railway billing current; confirm that the `postgres-backup` service really makes usable backups (its deployment is SUCCESS, but its schedule and output were not checked; it was also down from 12 Nov to 21 Dec); add a simple "site down" alert, because the outage went unnoticed for about 5 weeks.
  2. **Bring the owner rules and records to `master`:** the rules, START HERE box and records exist only on branch `claude/adoring-turing-j560dj` (commits `72ba429` to `1a705ab`, docs/evidence only). New sessions start from `master` and would not see them. Proposed: a pull request with docs-only changes; nothing deploys because no code changes.
  3. **Then choose the direction:** prepare for the real launch (the six steps in START HERE, mostly owner and company decisions; the developer can write a simple checklist), or more app work, which would start with a check of the app per rule 3.
- Next action: owner picks which step to start.

## 2026-12-21 16:39 WAT - "Start Here" status added; old "Current" sections relabelled
- Owner approved the proposed records cleanup. Added a plain-language **START HERE** box at the top of this file: what the app is, where it runs, test-only status, what is finished, what is still needed before launch, known risks, developer rules and next step. Fact checks: live version `5f6caa1`; production `NATIVE_ACCOUNTING_ENABLED` and `NATIVE_ACCOUNTING_SCHEMA_ENABLED` = `true`, read from Railway on 2026-12-21 (this corrects the older entries that said default OFF, which predate the owner-approved TEST ONLY rehearsal); launch gates taken from `docs/STEP12_LIVE_ACCEPTANCE.md` "Exact Continuation and Launch Gates".
- Renamed four old headings only; no history was deleted or reworded: Current Release Status -> Historical Release Status (as of 2026-09-01); Latest Verified Checkpoint -> Historical Verified Checkpoint; Current Work Register -> Historical Work Register (as of 2026-10-14); Current Session Record -> Historical Session Record. Updated the one in-file reference. No other file linked to these names.
- `AGENTS.md` rule 5 now also requires keeping the START HERE box current. Documentation only: no code, data, settings or deployment changes.
- Next action: waiting for the owner's next instruction.

## 2026-12-21 16:35 WAT - Owner rules set, records audited, post-restore data check PASS
- **Owner rules (new, in `AGENTS.md`):** (1) never edit or remove a working module without asking first; (2) ask permission before editing any code or script, after checking it carefully; (3) check the existing app before adding any module or feature; (4) explain in very simple words; (5) update the records after every discussion, check, fix, test or deployment: PROJECT_STATE first, then the session summary and its index, then any other register touched.
- **Records audit (read-only), decided: findings only, no restructuring yet.** No passwords or secrets found in the records. Every session summary is indexed and every index link works. Every evidence file named in the records exists. Key release commits (`04e3a7c`, `7ad1f97`, `6cc54b6`, `ef8a855`, `d183db0`, `7cf518f`, tag base `c816352`) exist; three September hashes (`0f63688`, `c06d356`, `b772158`) can't be checked because this cloud clone is shallow (52 commits), which is not a record error. `origin/master` = `5f6caa1` = the deployed app. Problems found: PROJECT_STATE is very large (about 390 KB, 4,500+ lines) with no short "where we are now" summary at the top; about 166 lines have squashed words that are hard to read (for example "profit230.50/cash10177.50"); several old sections still say "Current" or "Latest" (Current Release Status from Sept 1, Latest Verified Checkpoint from Sept 5, Current Work Register from Oct 14, Current Session Record); many index entries are labelled "Latest" and point to the same file; `replit.md` describes the older Replit setup. Proposed (not done, owner to decide): add a plain-language "Start Here" status at the top and relabel old "Current" sections as history. No history would be deleted.
- **Live check after the restore, read-only, PASS:** the Owner (super_admin, user 1) signed in with a login the owner supplied (not stored). TEST ONLY book 1, all branches (Lagos 2 and Abuja 3), 14 Oct 2026 matches the recorded numbers: General Ledger and Trial Balance both show 28 accounts, 75 entries, debits = credits = 13,322.84, closing 10,900.00 each side, and zero difference. Management Accounts: income 900.00, expenses 669.50, profit 230.50. The restart lost no data. No records were created or changed. The logout call returned 403; the local session cookie was deleted, so that session will just expire.
- **Next action:** the owner decides whether to approve the "Start Here" records cleanup. Real company launch requirements (approvals, opening balances, reconciliation, training) are still open and separate.

## 2026-12-21 16:29 WAT - Railway outage found and live app restored
- Discussed this session: the cloud assistant's own browser vs. the owner's browser, and network access. The owner confirmed that all app data is TEST ONLY; the app has not launched to outside users. With owner approval, the cloud Default environment now allows `donclimaxmanagementapp.com`, `railway.com` and `backboard.railway.com`, and a Railway workspace token is saved as an environment network secret (never in the repo).
- Finding: the live domain returned Railway `Application not found` (404). Railway API evidence: every deployment in the account was REMOVED within one minute on 2026-11-12 ~19:51-19:52 UTC, including the app's last release `6ee1ead3` (commit `5f6caa1`, 2026-10-16) and all databases. The owner's other projects (BOT ADS, SpicyFood Meta Ads) also show 0 services online. Workspace is now Hobby/ACTIVE, not banned or over limit, with a new billing period that started 2026-12-20. Most likely cause is a subscription/billing lapse (inferred, not confirmed in billing history). No code defect is implicated.
- Data: the database volumes were intact before the restart: `Postgres` 232 MB, `Postgres-Idm_` 170 MB, integration-test `Postgres-2Wsy` 239 MB, all READY.
- Owner approved the restart. Redeployed production `Postgres` (`5ea63af5`), `Postgres-Idm_` (`265b9e26`) and `postgres-backup` (`cb3bd68a`), all SUCCESS. Then redeployed the app from `5f6caa1` as `3ccce7c3-14e0-4377-84d5-0d5ce1ab7c9e`: SUCCESS at 2026-12-21 15:29 UTC (pre-deploy db:push included). Live `/api/healthz` returns `{"status":"ok"}`, and `/` and `/login` return 200; a headless screenshot showed the app shell. The integration-test DB and the other Railway projects were not restarted. No code, schema, data, grant or gate changes.
- Not verified: owner sign-in and whether the retained TEST ONLY records, including book1/14Oct totals, are still intact after the restart. Next action: sign in (owner supplies login out of band, never stored) and read-only spot-check the retained TEST ONLY book against recorded totals (DrCr 13322.84 for 14 Oct); also check Railway billing to prevent a repeat stop.

## 2026-10-16 15:39 WAT - Final native Affairs output PASS; native-print checks complete
- Owner's DONE supplied actual `Print Valuation..pdf`,168359bytes/2pages/Chrome154/Skia, created2026-10-16T14:36:13Z, SHA25632b8ac8e9535dbf7a1cd2ad00d5aeb6abee8bbfa718a9d1eb1e66e21cbb8fc84. Correct approved valuation1/version1/book1/Lagos2/as-of14Oct, not a newly prepared replacement or the old direct export.
- Native Affairs PASS: entire retained applied UI valuation text is present after excluding browser page headers/footers; key amounts/evidence/warnings/audits also match accepted direct reference. Assets100.01 minus liabilities20.00 = net80.01; original preparer1/reviewer16/timestamps and both prepared/approved events print once. Equipment remains estimated100.01 with UNKNOWN (not zero) book amount; declared supplier20/evidence and no-ledger-posting/statutory limitations remain. Both pages rendered/individually inspected: complete schedules on1, Audit History heading with both events on2, page numbers intact, no observed clipping/overlap/detached headings. Two Poppler Type3 glyph bounding-box warnings had no observed visual defect; retain as renderer note, not invented product failure.
- All remaining native-print acceptance checks are now COMPLETE within recorded TEST ONLY coverage: GL26pages accepted earlier (PRINT001 CLOSED), nonzeroManagement10pages/92data rows accepted earlier, final Affairs2pages accepted now. No completed GL/Management/financial/direct-export tests repeated. Evidence `docs/evidence/2026-10-16-step12-native-affairs.json` now CLOSED_NATIVE_OUTPUT_PASS with original handoff retained. Three records/index/acceptance matrix updated for publication; prior evidence publication c5d5085 is retained. This turn changes documentation/evidence only; no code, records, schema, grants, gates or deployment settings changed.
- No native-output test remains in this Step12 continuation. Real-company chart/entity/tax approval, actual opening schedules, source coverage/independent reconciliation, training and launch acceptance remain separate launch requirements, not unresolved print defects or a reason to recreate QA fixtures. Do not enable/reset/delete/launch anything automatically; retain TEST ONLY book and checkpoints. Next action is owner review of completed acceptance and separately agreed launch preparation, not another repeat of these tests.

## 2026-10-16 15:08 WAT - Only native Affairs PDF remains; approved record prepared
- Management native10page/92data-row/24singlecash-source output PASS is recorded below and in `docs/evidence/2026-10-16-step12-native-management-verified.json`. Prior browser native-control interruption and the owner-saved recovery are now documented; no repeated GL/financial/direct-download tests.
- Actual Chrome UI selected existing book1/Lagos2 and inspected the sole retained approved valuation1/version1/as-of14Oct. Assets100.01/liabilities20/net80.01, one estimated equipment100.01 with UNKNOWN book carrying amount, declared supplier20, preparer1/reviewer16 and original two prepared/approved events unchanged. Review limitations and no-ledger-posting warning intact. No Prepare/Replacement/approval action used; original reference preserved. Snapshot/evidence: `docs/evidence/2026-10-16-step12-native-affairs.json` and retained UI screenshot/DOM.
- Native output remains PENDING, not a product defect or passed print check. Existing Chrome native Save controls cannot be safely driven by tools (previous guard could not determine URL); do not bypass guard or reuse direct export. Owner asked once to save Print Valuation as `STATEMENT OF AFFAIRS NATIVE FINAL.pdf` in Downloads. Chrome tab2003695602 is prepared/marked for continuation; no need competing login/new records. Next on DONE inspect that actual PDF: approved version1/date/book/branch,100.01/20/80.01, equipment/supplier evidence, unknown-not-zero warning and both audit events, then render/visually inspect all pages. This is the sole remaining native-print acceptance check. All3 records/index/matrix updated; no app/data/schema/gate changes.

## 2026-10-16 15:04 WAT - Native Management Accounts accepted; Affairs1 next
- Owner's new `managememt account.pdf NEW.pdf` is actual10page Chrome154/Skia output,539096bytes/snapshot2026-10-16T13:57:49.136Z/SHA2564446ca324bd58c4f3c911bac5b1b8fcab5cb90291f6a6a51fc69d21e974e2f5a. Applied header confirms TEST ONLY book1/wholebook2+3/both dates14Oct. Browser URL footer retains an older branchId=2; the report's applied header and both branch coverage sections establish the actual scope, not an assumed URL scope.
- Native Management PASS: all92 data rows across11 tables match captured applied UI;18 balance-sheet/10 income-expense/24 cash-source rows and key totals also match accepted direct reference. Each24cash fact prints once. Income900/expense669.50/profit230.50/cash10177.50/equity10230.50/DrCr13322.84/difference0;13 reporting warnings retained. All10 pages rendered and individually inspected: readable continuation headers, no observed clipping/overlap/missing rows. Evidence `docs/evidence/2026-10-16-step12-native-management-verified.json`.
- Previous turn's native Computer Use stopped because it could not safely determine Chrome's page; owner saved the actual output. That interruption was not a product defect or passed native check. Current remaining output is ONLY the existing approved Statement of Affairs valuation1 (expected net80.01); prepare its real Print Valuation without edits/new valuation. GL PRINT001 stays CLOSED. No completed financial/GL/direct-export tests repeated; no data/code/schema/grant/gate changes. Three records updated now before continuing native controls so the handoff is retained even if the native tool stops again. Results not yet committed in this turn.

## 2026-10-16 13:26 WAT - Native General Ledger accepted; PRINT001 CLOSED
- Owner's latest DONE supplied `general-ledger NEW PDF.pdf` (763329 bytes, 26 pages, Chrome154/Skia; snapshot `2026-10-16T12:19:10.866Z`, SHA256 `3fb861d51676ca9a674e9196af5b71d59d4c489a48e95a9896ce2e75bbffc79c`). Correct TEST ONLY book1 / whole book branches2+3 / both dates14Oct2026. This actual post-release native output, not a regenerated direct export, closes both recorded GL layout defects under `STEP12-PRINT-001`.
- Native PASS: all75 transaction identities/debits/credits/running balances and all28 account-total values exactly match the accepted reference; exactly28 summaries, zero repeated totals and zero header-only blocks. Dr=Cr13322.84, closing difference0. All26 pages rendered/contact-sheet reviewed; pages1/4/5/7/8/14/25/26 inspected in detail. Previously detached1011/1120 now start with their rows on pages5/8; long1010 continues with full context on2-4 and one final total. No clipping/overlap observed; source warnings retained. More pages are the previously disclosed fresh-account-page tradeoff, not extra transactions.
- Functional `04e3a7c` was deployed successfully; latest equivalent-code evidence release `7cf518f74f340ffabdd5e17e3cb3eda0dd5209aa` is also exact Railway `d5a2410e-430c-4754-a2ee-111909a3a290` SUCCESS/public health `ok`. Prior16 focused tests and full production typechecks/build remain the verified source baseline. This turn changes continuity/evidence only: no code, financial records, API, schema, grants or accounting gates; original failed/partial PDFs and protected checkpoint preserved.
- Exact remaining Step12 output checks: actual native nonzero Management Accounts for14Oct and retained approved Statement of Affairs valuation1. Their direct Download PDFs were accepted previously, not substitutes for these separate native checks. Do not repeat completed finance/GL tests or create replacement records. Actual-company approvals/history/openings/training remain separate launch gates; closing PRINT001 does not certify complete official company books. Evidence: `docs/evidence/2026-10-16-step12-native-print-verified.json`. All3 records/index/acceptance matrix updated for publication.

## 2026-10-16 13:18 WAT - Print release complete; exact native-output handoff
- Latest functional commit `04e3a7c` is pushed and deployed: Railway `8f048055-5b0c-4322-ba46-b1443c6201c0` SUCCESS, public health `ok`. All 16 focused print/export tests and complete production typechecks/build pass. No financial data, calculations, APIs, schema, permissions or accounting gates changed. Original protected checkpoint is unchanged.
- Repeated totals are already confirmed fixed in two actual owner-saved PDFs: 28 single summaries, 75 unchanged transaction rows. Chrome ignored keep-together hints for two short populated accounts, so the latest release explicitly begins populated accounts on fresh print pages. Empty accounts stay compact; long accounts retain continuation headers. Extra pages are a deliberate readability tradeoff, disclosed to owner.
- Actual heading pagination after `04e3a7c` is **not yet accepted**. Owner has one pending fresh-PDF request after this release. At last check Downloads still ends with the 13:01 `general ledger day 14.pdf NEW.pdf`, which predates this release and must not be reused as proof. Exact next action: inspect the new native PDF for correct scope, all 75 rows, 28 summaries, no header-only account blocks, and intact multi-page continuation; render/inspect all pages before closing PRINT001. Other native Management/Affairs outputs remain separate pending checks. Do not repeat financial fixtures.
- All three records, session index, acceptance matrix and evidence accompany this final publication. IAB is left at its expired login while owner uses Chrome; avoid a competing login during the outstanding save. Current implementation is committed, not unfinished local code; remaining acceptance requires the owner's actual browser-generated output.

## 2026-10-16 13:14 WAT - Explicit account-start print release SUCCESS, native verification active
-04e3a7cf485fb49468c8ac388ca248dbe602f71a pushed; exactRailway8f048055-5b0c-4322-ba46-b1443c6201c0 SUCCESS/publichealthok/buildhealthcheckPASS.16focused/fulltypes/buildPASS. Populated account sections explicitly start on fresh print pages; emptysectionscompact/longcontinuation/repeatedheaders and singlefinaltotals retained. Morepages deliberate, no data/API/finance/permissions changes.
- Owner asked NEWrefreshedChrome14Oct/book1/wholebook nativePDF after this exactrelease. Prior two post-fix files are partial failures, never substituted for this version. No newfile yet; waiting for DONE then immediate75row/28total/0headeronly and visualallpage review. No further software edits assumed before actual result.

## 2026-10-16 13:05 WAT - Explicit populated-account starts locally verified, publishing
-16focusedtests and fulltypes/productionbuild PASS on explicit populated-account page-start rule. Normal screen/data/directPDF unchanged; print only, no API/schema/finance writes. Publishing current rule/test and actual secondpartialPDF evidence with3records. Morepages tradeoff explicit, repeatedtotals nativePASS remains; headernativeacceptance still pending after new exactrelease. No fresh financialtests needed.

## 2026-10-16 13:04 WAT - Second native reprint confirms Chrome grouping limitation; explicit populated-account page starts
- Owner DONE yields general ledger day14.pdf NEW.pdf (actual name retains spaces),744919bytes/16pages/Skia154/snapshot12:00:37Z/hash617e73d2307d93793d8e1ea7529f2daad8eaeb1df1c8d944e813f3033f8f245a.75rows/28values/28single summaries PASS again. Same1011p4/1120p6 header-only blocks persist even with whole-section avoid hints; actualpages4/6 confirmed. Native issue NOT closed, no caching assumption or financial-data failure invented.
- Implemented explicit fresh-page start for POPULATED ledger accounts only, preserving compact empty accounts and repeating headers/normal continuation for oversized accounts. User informed of intentional extra-page/readability tradeoff. Reuses same existing template/stylesheet, one additionalrule; no repeated transaction/duplicate calculation or finance/data/API change.16focused tests PASS on latest rule, fulltypes/build running. Next publish after build, confirm exact release, inspect new Chrome output. Retain both partial reprints, no duplicate issue/test records.

## 2026-10-16 13:00 WAT - Print corrections released; final native verification waits for owner output
- Both code corrections committed/pushed/deployed:7ad1f97 fixed repeatingtotals/emptygrouping,6cc54b6 refines populatedgrouping; latestfunctional exactRailwaya58574e6 SUCCESS/healthok.16focusedregressions/fulltypes/build PASS on latestsource, no finance/API/data/grant/gate changes. Native19pagepost-first-fix file proved28single summaries/75unchangedrows; residualpopulated1011/1120 motivated releasedrefinement. Not a financial calculation defect.
- Latest Downloads still GENERAL LEDGER T.pdf12:46 (firstrevision), not a new post6cc54b6 Chrome output. One pending request for freshrefreshed14Oct/book1/wholebook reprint; cannot close headerpagination or PRINT001 from unit/DOMproof. Exactnextaction inspectthatnewfile immediately whenavailable; verify28single summaries,75rows, noheader-onlyblocks and oversizedcontinuation; retain earlierfailureevidence. NativeManagement/Affairs outputs remain separatepending checks; other3fixes stayaccepted. Final3records/evidencepublication included, no unfinishedlocalcode. IABloginleftundisturbed whileOwnerChromeprints toavoidinvalidatingsession; no new financialtest/fixture.

## 2026-10-16 12:56 WAT - Populated grouping refinement deployed, final native reprint requested
- Functional6cc54b6a7f1ef6725c57a1d147871d4c66b79f7d pushed; exactRailwaya58574e6-cef4-4239-9e62-234e29c9cb97 SUCCESS/publichealthok.16focused tests and fulltypes/build PASS on refined source. No accounting/API/schema/data/security-gate changes. Existing grouping prefers whole short populated and empty accounts, without forced new pages/heights; oversized accounts may continue naturally.
- Asked owner once for a NEW refreshedChrome14Oct/book1/wholebook Print Snapshot after this refinement, e.g.GENERAL LEDGER FINAL.pdf. Earlier19page reprint is valid partial proof only (28totals/75unchangedrows;1011p4/1120p6stillorphan). Do not reuse it for refined success. IAB fullrefresh returnedlogin after ownerChrome sign-in; deliberately do not log in again before owner saves output, to avoid disrupting their existing session. No password/grant changes. Final native acceptance still pending; continue inspecting newfile immediately on DONE.

## 2026-10-16 12:50 WAT - Populated account grouping refinement locally accepted, publishing
-16focused checks and fulltypes/productionbuild PASS on refinedsource. Existing single print grouping selector now covers all account sections; no forcedpageperaccount, fixedheight or repeated firsttransaction. Oversized table continuation must be confirmed in new native PDF. Publishing refinedrule/test plus partial native evidence/3records; no financial/API/schema changes. PRINT001 still partial nativeacceptance, not closed. Next exact refineddeploymentSUCCESS/health/liveguard readback then fresh reprint, not another finance test.

## 2026-10-16 12:49 WAT - Post-fix native PDF totals PASS; populated header refinement required
- Owner DONE produced actual GENERAL LEDGER T.pdf,758557bytes/19pages/ChromeSkia154/snapshot11:45:51Z/SHA256047e28de317a7fd33b233f376e87900796ce346a3eee852dd244e40a88eee018. Original scopebook1/wholebook/14Oct retained.75rows and28account values still exactly match accepted source;28totalcopies (was36), duplicate-total correction actual native PASS. Zero-account original orphan examples resolved.
- Native PRINT001 still partially FAILS: short populated1011/page4 and1120/page6 print header only; first-content guards did not suffice for these. Both pages visually confirmed. Refined existing one grouping selector from empty-only to all ledger sections; no forced per-account pages/heights or repeatedfirsttransaction, so oversizedtables may naturally continue.16focused tests PASS again, fulltypes/build running. Do not count two runs as32unique tests or close native issue prematurely. Need redeploy one-line grouping refinement and fresh native output.
-4130a98 final evidence publication from prior revision also exactRailway2b182e05 SUCCESS. Preserve original and first correction native PDFs/evidence; no financial records/tests recreated. Current working objective remains both print issues, not new feature; user informed and correction continues. All3records updated; native evidence2026-10-16-step12-native-print-acceptance.json records partial failure honestly.

## 2026-10-16 12:44 WAT - Print fix pushed, deployed and live structure verified
- Functional7ad1f977256ec7670a9014cd9c22a056b5933a5a pushed origin/master; exactRailwaycc519eae-8099-4ac8-8fd4-7635eed12d04 SUCCESS and publichealthok. Build logs also show healthcheck success. Existing Config-as-Code deprecation warning persists, no unrelated migration performed.16focused tests/fulltypes/build PASS; no finance/API/schema/data/permission/gate changes; protectedtagc816352 unchanged.
- Fresh actual Owner UI/Apply Filters on TESTONLYbook1/wholebook/14Oct snapshot11:41:18Z:28accounts,75source rows,28single LAST tbody summaries,0GLtfoot,9compactempty sections; repeating full context and actual first-content/empty-section print guards present. DrCr13322.84/difference0, warnings/coverage retained. Owner overnight session expired on full navigation; normal authorised existing login restored, no credential/grant changes. Exact live DOM proof saved in2026-10-16-step12-print-live-dom.json; screenshot retained. These are deployed structure/read-only content checks, NOT native page-break acceptance.
- PRINT001 now FIX IMPLEMENTED/DEPLOYED, awaiting fresh Chrome output verification before CLOSED. Asked owner once to refreshChrome/book1/wholebook/14Oct and save GENERAL LEDGER FIXED 16 OCT.pdf; no new PDF yet. Do not use the earlier12:13failedPDF or accepted direct exports as post-fix proof. Native nonzeroManagement/Affairs output checks remain separate pending; other3software fixes remain accepted. Next exact action: inspect fresh native GL for28totalcopies/noheader-onlyblocks/75unchangedrows. No repeated livefinancial tests or records. This entry accompanies final evidence publication.

## 2026-10-16 12:35 WAT - Print fix local verification complete; publishing
- Full railway:build including all workspace typechecks/frontend/server PASS;16focused print/export tests PASS, gitdiffcheckPASS. Existing nonfatal sourcemap/chunk warnings unchanged. Protected tag still c816352. No API/migration/data/permission changes or repeated live accounting fixtures. Publishing existing template/print-rule correction plus tests and preserved review records; exact release/live DOM/native PDF results follow separately. Evidence2026-10-16-step12-print-fix.json. PRINT001 not yet native-output CLOSED.

## 2026-10-16 12:34 WAT - Native print corrections implemented; release verification in progress
- Owner explicitly approves both print-layout fixes, duplicate review, proper testing, three records and commit/push/deploy. Reused existing ReportSnapshot/print stylesheet and expanded existing accounting-print-contract tests; no second report/export, new dependencies, accounting calculations, API/schema/data/gate/grant changes.
- GL closing row now follows its source entries in the same normal tbody, including zero-entry accounts; no repeating tfoot. Existing repeating account/column thead retained, break-after/before guards keep first content attached; only compact empty-account sections avoid whole-section breaks, long accounts can continue. Trial Balance totals markup and directPDF exporter unchanged.
-16focused print/export tests PASS, including rendered actual snapshot functions for0/1/120entries across28accounts, one final row per account, no footer, original source IDs/warnings and unchanged input. Full production types/build in progress. These tests do not prove actual Chrome page positions: fresh native output still required after release; do not mark PRINT001 CLOSED prematurely. Retain failed original PDF/hash and no live financial retests.

## 2026-10-16 12:22 WAT - Owner-saved native General Ledger inspected; print layout still FAILS
- Owner answered DONE to actual Chrome Print Snapshot request. Found fresh GENERAL LEDGER TODAY.pdf,756952bytes,18pages, Skia/PDFm154/Chrome154, snapshot2026-10-16T11:12:35.368Z, SHA256d68e3fbb90a4dab171c0e005218979e9cd91a7c4247713c838883e7e852bdbac. Correct TEST ONLY book1/whole book branches2+3/both dates14Oct. This supersedes the no-native-file blocker, NOT proof of successful pagination.
- Financial content PASS: all75 original transaction rows (account/journal/source/debit/credit/running balance) match previously accepted direct PDF;28unique account totals have correct values; periodDrCr13322.84/difference0. Historical warnings retained. Native14Oct totals must not be confused with later14-31Oct13347.34 totals; no accounting regression or new live transaction found.
- STEP12-PRINT-001 remains OPEN/Low, now CONFIRMED native-layout FAIL:36printed account-total copies for28accounts, including bank1010 onpages2/3/4 and1120 summary onpage6 before its transactions onpage7. Header-only blocks1000/page1,2300/page10,6010/page15 remain detached. All18pages rendered/overview inspected;1/2/6/7 individually inspected. Source index.tsx keeps account summary in default repeating tfoot and does not group empty-account header/summary; repeatingthead fixes context on continuation but not these cases. Next narrow correction: non-repeating final summary and first-row/empty-account grouping, preserving real continuation headers and report data, then fresh native GL acceptance. Missing native nonzero Management/Affairs outputs still separate pending checks.
- This turn is read-only PDF/source review plus authorised continuity updates only. No application code, schema, accounts, roles, flags, financial records or deployed release changed; no old tests/downloads recreated. Existing c7a24a4 evidence publication is pushed and prior turn confirmed exact Railwaybea7c4d2 SUCCESS/health; no new release inferred. Evidence docs/evidence/2026-10-16-step12-native-print-review.json; detailed renders tmp/pdfs/2026-10-16-native-gl. Records currently local/uncommitted. Step12 NOT fully closed; other three remaining-fix acceptances stay closed.

## 2026-10-15 20:14 WAT - Remaining software fixes deployed and live accepted; native print output pending
- Functional ef8a855 / exact Railway198cae52-222b-4ae1-8aef-8fc881080d49 SUCCESS, recovery migration ran, healthok. Original protected checkpoint and TEST ONLY book gates/roles retained. Fresh private pre-release backup fully restored77tables, isolated tests4PASS, API498PASS/3prior skips, OCR6PASS/types/build PASS. Do not repeat old fixtures or the accepted five direct PDF downloads.
- High STEP12-ALLOC-UI-001 CLOSED: actual preparer15/reviewer16 screens posted retained allocation28/review11/native46, CN6/12/47, application30/13/48 and writeoffaudit22/14/49 once each. New bank-only debt recovery LIVE PASS: invoice23 source8/.25/review15/native50 followed by linked source9/-.25/review16/native51, all actual UI. Positive snapshot raised cash/profit .25; linked reversal restored baseline. Invoice remains written_off, original writeoff1/payment rows/VAT/service revenue unchanged. Bank/Financial Ledger/Cash Flow contain exactly one positive cash fact and one linked opposite fact, correct debit/credit and positive outflow magnitude. No real banking instructions or duplicated invoice payment.
- Final observed book1/Lagos2/14-31Oct: income904, expense673.50, profit230.50, cash10178.50; bank5=10153.50/6=25; AR/AP/deposit0; assets/equity10231.50; GLDrCr13347.34, closingTBDrCr10905, BS/cash/profit-bridge differences0;49posted/0currentmissing. Historical31precutover/3reviewrequired and unclassifiedcash-30 remain disclosed; do not present TEST ONLY report as complete official-company accounts. Legacy actual-paid P&L227.50 differs in population/basis; controlled recovery delta+.25 then0 reconciles, not false absolute equality.
- STEP12-SCAN-ROTATION-001 CLOSED for reproduced sideways fixture: same doc15 re-indexed deployed OCR,42% ->94%, correct STEP12-GAPS-20261015-BL and cobalt scan lantern; original210768bytes/SHA256 unchanged. Owner review UI independently shows94.0% and correct suggestion, no auto-accept/new version/duplicate upload. Bounded English quarterturn OCR, not universal scan accuracy; low-confidence cases still require manual review.
- STEP12-PRINT-001 remains the ONLY uncompleted item from this four-item request: actual corrected native browser Print output unavailable. IAB opens no native window; latest Downloads still accepted direct exports17:48-17:52, no fresh native PDF. One asynchronous request asks owner for Chrome Print Snapshot PDF; no reply/file yet. Native3contracts and accepted direct exports are not substituted for actual browser pagination. No reason to repeat financial tests. Exact continuation: inspect fresh native General Ledger/14Oct output when supplied, then any still-unaccepted native Management/Affairs output; no new sources. Owner restored in IAB, original rotated document retained. This final acceptance record accompanies the evidence/helper publication; functional release identity above remains authoritative.

## 2026-10-15 20:04 WAT - Allocation and dependent staff acceptance PASS
- STEP12-ALLOC-UI-001 CLOSED by actual preparer15/reviewer16 UI on retained allocation28/review11/native46. Creditnote6/review12/native47, pre-writeoff credit30/review13/native48 and writeoffaudit22/invoice23/review14/native49 also posted independently, once each; source reconciliation confirms no missing current sources. No duplicate fixtures or API substitute for staff decisions.
- Observed TEST ONLY book1/Lagos2: income904, expense673.50, profit230.50, cash10178.50, bank5=10153.50, AR/AP/deposit0;47posted,31precutover,3historicalreview-required. Legacy actual-paid P&L227.50 is a different population; recovery will use controlled deltas, not assert false absolute equality. Retained final-fixes evidence records original rows/reviews/bridge. Next minimal .25 recovery/reversal on retained invoice23, then original scan15 reindex and native output where available.

## 2026-10-15 20:00 WAT - Remaining corrections released, retained live acceptance started
- Functional ef8a855f821a825e232df9ae28aa44cfd6adcba8 committed/pushed; exact Railway198cae52-222b-4ae1-8aef-8fc881080d49 SUCCESS, publichealthok. Local build/types and isolated tests already accepted; no live-source pass inferred from deployment. Resume original four source IDs using actual15/16 UI; no duplicate fixtures. New selected bank-recovery UI/reversal scope remains bank-only, originals retained. Existing TEST ONLY gates unchanged; no actual company launch activation.
- Native output genuine capability boundary disclosed via one asynchronous request for fresh Chrome Print Snapshot PDF (14Oct/book1), not another direct download. Other live checks continue independently; no print pass claimed.

## 2026-10-15 19:50 WAT - Remaining corrections implemented; isolated acceptance PASS, release pending
- Allocation now rebuilds/revalidates original deposit with its retained mapping/evidence and requires original liability head; allocation UI explicitly noncash/no fake bank/cash field. Related client-credit rule is book-scoped and permits dated pre-writeoff credit before native writeoff, but refuses new backdated credit after native writeoff. Retained live chain28/CN6/credit30/writeoff22 still awaits deployed real15/16 UI acceptance; no live money posted by local tests.
- Dedicated bank recovery/reversal implemented using existing bank_fund_additions identity, linked original writeoff audit/idempotency key, invoice-row lock/amount cap, cross-bank reference lock, immutable metadata, administrator full same-bank reversal and retained invoice audit. Original invoice/writeoff/AR/VAT unchanged. Native bank-funding review restricted to explicit income head and requires posted original writeoff; no automatic journal. Legacy Bank/Financial Ledger/Cash Flow signed movement and P&L/branch/dashboard recovery income integrated separately from invoice sales. Cash-only recovery is explicitly not supported by this bank workflow; no guessed chart/tax approval.
- OCR bounded90/180/270derived-pixel fallback on low confidence, same60second/page/image limits; original files never replaced. Six local OCR tests PASS. API63files/498PASS/3prior network skips;5new actual HTTP auth/CSRF/strict input/scope/reversal-authority controls PASS;4new isolated PostgreSQL cases PASS including different concurrent-cap requests, duplicate identity, immutable evidence, dependent allocation/credit, exact recovery/reversal and repeated schema migration. Owned namespaces removed/public11source baseline preserved/tunnels closed. Full types/build PASS (existing nonfatal warnings); native print3contracts PASS but actual native output still pending, not substituted by jsPDF.
- Fresh private pre-release database archive448413bytes SHA2567b5d2e0c7470beea27d54e0e51b7a3758bf2db44de221845dcfe6c5b3d270a1f; complete isolated restore77tables and financial baseline PASS, temporary restore DB removed. Restore helper banner says62historically; actual checked manifest count77 is authoritative. Code base dd2d8db; original protected tag/archives unchanged. New dated fix evidence retained. Next: final build/release, exact deployment/migration confirmation, existing four staff UI cases, one minimal recovery/reversal, same scan15 re-index, reconciliation and actual native-output capability. Not live CLOSED yet.

## 2026-10-15 19:18 WAT - Owner approves remaining Step12 corrections and verification
- New instruction authorises fixing allocation/dependent staff writes, adding a dedicated written-off debt recovery workflow, improving sideways OCR and pursuing actual native-print proof. Reuse existing records28/CN6/credit30/writeoff22 and scan15; no duplicate fixtures. Preserve existing uncommitted verification records and protected checkpoint. Plan: retained deposit-source mapping revalidation and book-scoped pre-writeoff credit rule; debt recovery linked to existing bank cash facts, explicit income review/independent posting and linked reversal, no invented VAT/AR reopening; bounded orientation OCR without replacing original bytes; native browser print only if actual capability is available, not another Download PDF substitute.
- Implementation/testing/release/live acceptance are separate milestones. Existing live totals remain the recorded partial state until the four native posts complete. No password/grant/runtime gate changes or destructive cleanup authorised/needed. Native print capability may remain a concrete blocker, not a financial correctness failure.

## 2026-10-15 19:06 WAT - Remaining Step12 verification batch executed; NOT fully closed
- Completed the runnable missing checks continuously, without recreating accepted fixtures or rerunning the original phases/five PDF downloads. Seven new actual staff UI submissions/independent posts PASS (preparer15/reviewer16, reviews4-10/native39-45). Approval5/job39 rejection now PASS in actual Owner browser: Pending became empty and same job appeared Recently Reviewed/Rejected immediately, without reload. API independently confirms same rejected record. Owner session restored on applied Management Accounts/book1/branch2/14-31Oct; existing Railway tab retained.
- STEP12-ALLOC-UI-001 High remains confirmed FAIL: allocation28 preview400; no draft/journal. Candidate bankIds=[] hides original bank5. Further source trace shows settlementDraft rebuilds original deposit6 using the allocation review's mapping/evidence; receipt hash includes that mapping/evidence. A superficial extra field alone may still fail source-hash validation. Correctly reuse/revalidate retained original receipt mapping, without weakening source-change controls. Dependent creditnote6 -> creditapplication30 -> writeoffaudit22 remain BLOCKED, not failed independent arithmetic tests. No API/SQL posting workaround performed.
- Verified actual partial state, not expected completed totals: income908, expenses672.50, profit235.50, cash10178.50 (bank5=10153.50/bank6=25), AR6/AP0/deposit liability1, assets10237.50/liabilities1/equity incl earnings10236.50; Dr=Cr13339.84, closingTBDrCr10910; BS/cash/profit-bridge differences0. Coverage43posted/4missing;31precutover/3historical review-required retained. Four missing sources exactly match blocked chain. Profit is5 above baseline until credit4 and baddebt1 post; do NOT present this as complete operational/native reconciliation. Final target remains income904/expense673.50/profit230.50/cash10178.50/AR0/deposit0/assets10231.50. Original14Oct-only snapshot independently unchanged: profit230.50/cash10177.50/DrCr13322.84.
- Written-off debt boundary: new invoice23 normal .01 collection refused400, payment count/bank unchanged; actual invoice UI Written Off/no collection or recovery control. Guard PASS, dedicated recovery capability UNIMPLEMENTED, not a successful recovery test. No ordinary receipt/manual journal substituted for a missing recovery process.
- Additional bounded operational/role variant PASS: operations14 Early Start request403; Owner authorized job40 (40FT), verified as assigned officer, released Shipping before PAAR; gate-in409 explicitly lists missing PAAR/Transire/Terminal/Pullout. Same-BL20FT sibling39 remains pending with no Shipping release; no universal cargo/role coverage claimed. First closure refusal was400 (unknown pending-verification status), not expected409; helper adjusted continuation without repeating mutation.
- New real UI scan uploads only14/15 onjob39: image-only PDF14 (no embedded text) OCR94%, correct B/L suggestion and cobalt scan lantern text; 90-degree PNG15 OCR42% gibberish/no suggestions, low-confidence warning. Both original download bytes/hash match local dummy files; no automatic review/classification/workflow release. STEP12-SCAN-ROTATION-001 Medium observed limitation: no orientation normalization; manually rotate and upload retained new version before relying on sideways scans. Neither is a repeat of prior CAP02 benchmark; no universal OCR accuracy claim.
- Native STEP12-PRINT-001 still BLOCKED: existing IAB no-window condition/no new native PDF; accepted direct Download PDF remains CLOSED and is not native proof. No repeated unsuccessful print attempt. Three original records, session index, acceptance matrix and dated evidence updated. Verification helpers only; no product code/schema/grants/passwords/runtime gates changed, no external money/messages/deletions. Notes/evidence are LOCAL UNCOMMITTED; no new release requested/performed. Protected checkpoint untouched. Resume exactly with the allocation correction then the four retained UI cases; do not recreate jobs39/40, invoices22/23, reviews4-10 or documents14/15. Actual company approvals/openings/training/source classification remain separate launch gates.

## 2026-10-15 18:51 WAT - Remaining staff UI checks expose allocation mapping gap
- PASS actual preparer15/reviewer16 UI: funding7/review4/native39, cash27/5/40, deposit6/6/41, original overhead15/7/42, standalone payment14/8/43, topup6/9/44, expense payment13/10/45. No generic initial review/post substituted with API or SQL. Original bill previews1 despite header2; topup adds1; payment clears AP2 without duplicate expense.
- NEW confirmed STEP12-ALLOC-UI-001 (High): bank-origin deposit allocation28 preview refuses HTTP400 `Valid account and memo are required`. UI exposes optional cash but not original deposit bank5 mapping; native settlementDraft rebuilds posted receipt using allocation mapping and requires bank head for source-hash validation. No draft/journal created. Do not guess cash or bypass with API. Credit note6 correctly refused until prior settlements posted; application30/writeoff22 downstream BLOCKED, not passed. Preserve all IDs for focused correction/retest.
- Native date input retained15Oct using keyboard change. Early dialog close before mutation completion reopened review4 once; waiting for final decision-saved status prevented repeats; no duplicate post observed. Remaining controls/partial-state reconciliation continue; expected all-posted totals are not actual current totals.

## 2026-10-15 18:38 WAT - Missing staff-source fixtures created; actual UI acceptance in progress
- Existing preparer15/reviewer16 credentials verified without password/grant changes. New guarded test helper scripts/step12-remaining-live.mjs records each create before/after with inFlight stop guard; original phases not rerun. New uniquely labelled GAPU2610151/2 jobs39/40, invoices22(6)/23(2), prerequisite dedicated invoice native37/38, and eleven generic candidates across ten previously unaccepted staff-write families retained in dated remaining-verification JSON. Generic source journals are NOT posted by helper; initial staff UI decisions now in progress.
- Source IDs: funding7, cashreceipt27, deposit6/allocation28, creditnote6, creditapplication30, writeoffaudit22(invoice23/BadDebt14), overhead15/topup6/payment13, standalone schedule19/payment14. Overhead payment response wraps payment/expense; helper's missing ID was recovered read-only from same bill and corrected, no payment repeated. Expected final batch income904/expense673.50/profit230.50, cash10178.50/bank5=10153.50/bank6=25/assets10231.50, AR/AP/deposit-credit0: new dummy capital1 explains cash/equity increase. These are expected, not final observed totals yet. Earlier Oct14 snapshots remain unchanged.
- Native Print001: Downloads has no new native print PDF; five already accepted jsPDF files are latest, no duplicate print attempt or false closure. Recovery source review found ordinary written-off invoices reject receipts and no dedicated recovery route/UI; confirm actual live boundary, do not implement a new feature under verification authority. Staff preparer now signed in at VAT/Direct Expenses; Owner restoration required at batch end. No credentials recorded.

## 2026-10-15 18:28 WAT - Owner authorises remaining Step12 verification batch
- Read current three records/acceptance matrix and clean master/origin status. Resume only unaccepted coverage: remaining generic-source staff UI initial submission/independent posting, immediate browser approval rejection refresh, written-off-debt recovery boundary, bounded additional cargo/role/scan scenarios and native Print001 where supported. No repeat of accepted accounting fixtures, transfers3/4, reviews1/2/3, native35/36 or five Download PDF outputs.
- Verification only, not approval to invent missing product features or real-company accountant sign-off. Any required new dummy sources use unique STEP12-GAPS-20261015 identity with duplicate checks and recorded IDs; preserve originals/checkpoint/flags/grants. No actual bank instructions, external messages, credential changes, historical mappings or destructive cleanup. Record PASS/FAIL/BLOCKED distinctly and preserve complete continuation evidence. Tests in progress; no new pass asserted.
- Earlier final PDF evidence publication is already committed/pushed dd2d8db2c96ac527b1b166f06485c7cea7cd072c; prior turn confirmed exact Railway78b5b04e-3059-4268-9c02-aa893748fa40 SUCCESS/healthok. Earlier wording saying publication follows is historical, not unfinished code work.

## 2026-10-15 17:56 WAT - Direct Download PDF deployed and live accepted
- ACCT-PDF-001 COMPLETE for the approved five-report scope. Functional f72262e23c513b59609317dd9b36bbc420f765ae pushed to origin/master; exact Railway1fabec5e-89bf-4d54-a324-9aa3e078bc63 SUCCESS, publichealth=ok. IAB refreshed into new controls. Real browser download events returned five saved PDFs without a native print window: GL18pages/TB8/BS8/Management15/Affairs2 (51pages total); hashes/snapshots in dated PDF evidence. Reused existing libraries; no duplicate backend/export/calculation functionality, schema, finance, flags or grants changed.
- Read-only whole TEST ONLY book1/Oct14 actual outputs: all75 GL transaction rows and28single account-total rows match retained UI; TB28account row values/totals match UI; Dr=Cr13322.84, TBclosingDrCr10900, BSassets/equity10230.50, income900/expense669.50/profit230.50, identifiedcash10177.50 retained. ApprovedAffairs1 retains assets100.01/liabilities20/net80.01, unknown carrying value, original preparer1/reviewer16/two audit events/limitations. Every page numbered/inside bounds/no active annotations; all51pages rendered and overview-inspected, selected detailed pages visually checked. No clipping, detached section headers or duplicated account totals observed in these direct outputs. Existing completeness/source exceptions/unclassified cash warnings preserved, not resolved by exporting.
- Live valuation branch-change test removes previous branch Download PDF immediately; returned to original scope without preparing anything. Five download controls worked; no app warning/error logs captured. Date-field automation did not retain the requested edit in the first TB attempt; explicit existing date-link parameters plus Apply Filters produced verified Oct14 scopes. No wrong-scope file downloaded, application date-entry defect not established. One independent Affairs assertion was case-sensitive for reviewer label; corrected harness accepted actual existing lower-case label, no product fix needed.
- All3continuity files/session index/acceptance/evidence updated for final publication. Existing CSV/Print controls remain. Exact stop: direct export implementation/release/live acceptance COMPLETE; final evidence-only commit/push follows. STEP12-PRINT-001 still awaits corrected native-browser print output and is not closed by jsPDF. Original seven functional findings remain CLOSED; actual-company approvals/openings/source classification/training/launch gates and bounded testing limitations remain distinct. App tab stays in selected in-app browser; no repeated financial fixtures or changed checkpoint.

## 2026-10-15 17:40 WAT - Direct accounting PDFs implemented; release/live download pending
- Approved feature uses existing jsPDF/AutoTable, not a duplicate API/calculation engine/dependency. Download PDF added to GL, Trial Balance, Balance Sheet, Management Accounts and retained Statement of Affairs; CSV/browser Print unchanged. Uses only the already-authorised APPLIED snapshot, original decimal strings, policy/scope/source exceptions, completeness/truncation warnings and retained valuation state/audit. Lazy load, busy/error feedback, disabled refresh/error state and scope-change/unmount cancellation prevent an obsolete snapshot download. No financial, permission, flag, schema or production-data writes.
- Eight new executable export tests PASS plus three existing native-print contracts PASS. Existing API suite 62 files/490 tests PASS, three pre-existing network-only skips unchanged. Five actual renderer fixtures generated; independent pypdf/pdfplumber checks confirm every model field/amount/warning, page numbering, safe page bounds and no active annotations. Final fixture pages GL11/TB3/BS3/Management11/Affairs2. Representative GL/TB/BS/Management/Affairs pages visually inspected. A local orphan source-exceptions header was caught and corrected with whole-table avoidance/repeating two-row headers; durable contract added. Initial Node default-import failure corrected to supported named library imports. Poppler's unused Symbol/ArialUnicode display-font warnings persist but inspected Helvetica text is legible; universal Unicode/fonts/maximum-size stress coverage is NOT claimed.
- Exact implementation/test scope in docs/evidence/2026-10-15-accounting-pdf-download.json. Final railway:build/types PASS (existing nonfatal sourcemap/chunk warnings); commit/push, exact Railway SUCCESS, health and actual five in-app downloads still pending. Do not label a generated fixture a live download. Native STEP12-PRINT-001 remains awaiting actual corrected browser output; direct renderer acceptance is separate. Existing TEST ONLY book/retained financial records/checkpoint unchanged. Continue with release, then browser tab2 existing book1/Oct14 snapshots and approved Affairs1; do not repeat financial fixtures.

## 2026-10-15 17:20 WAT - Direct accounting PDF export approved; implementation started
- Owner approved Download PDF, duplicate-work review, proper tests, three-record updates, commit/push/deploy. Scope: existing General Ledger, Trial Balance, Balance Sheet, Management Accounts and retained Statement of Affairs. No financial writes, new source records, accounting activation or schema changes.
- Duplicate review found existing jsPDF4.2.1/jsPDF-AutoTable5.0.7 dependencies and working container/duty export patterns; native accounting has CSV/window.print only. Reuse installed libraries, original applied authorised report/valuation objects and exact decimal-string formatter; do not add another calculation engine or new data API.
- Plan: shared read-only PDF formatter/renderer, lazy-loaded download button with busy/error and scope-change/unmount cancellation, repeated context/table headers and page totals; keep CSV/Print intact. Unit/generated-file/content/layout/build/access regression, exact Railway release, then actual in-app downloads using retained records. Native browser PRINT001 remains separate and cannot be closed by a different PDF renderer. Earlier local browser-continuation notes preserved for publication with approved work.

## 2026-10-15 17:10 WAT - No in-app print window; PDF export proposal only
- Owner explicitly confirmed no window after the IAB Print Snapshot attempt. The same applied GL snapshot remains readable; captured page warning/error logs are empty. No print retry, PDF generation or app/financial change. In-app navigation is usable; native print output is not available through this observed workflow. This is not proof of a broken financial report or a newly established print root cause.
- Duplicate-capability check: native accounting index/affairs screens currently expose CSV and window.print(); accounting report/Affairs routes have no direct PDF export. Initial PowerShell wildcard-path search failed; corrected rg globs/directories completed. No code or dependencies changed.
- Proposed, NOT approved/implemented: direct Download PDF for existing accounting reports, preserving the applied snapshot, authorisation, warnings and original print control. This could permit automated PDF download/review without a native dialog. It would be a separate export feature and separate PDF-output acceptance, NOT proof that browser print pagination/PRINT001 passed. Await owner decision before expanding implementation scope. Current three native outputs remain pending; original seven fixes remain CLOSED. Notes local/uncommitted, prior runtime release unchanged.

## 2026-10-15 17:07 WAT - In-app browser restored; native print handoff remains
- User explicitly requested Codex's in-app browser. Selected that supported surface, left existing Railway tab untouched, opened app in new tab2. Routine Owner sign-in with previously supplied login succeeded; no credentials saved to project files, password/role/grant/flag changes, or financial records created. This supersedes the previous all-browser-access blocker: Chrome remains unverified, but IAB app navigation/auth/report reads work despite unrelated tool telemetry warnings.
- Applied retained whole TEST ONLY book1/allaccounts/Oct14only GL snapshot2026-10-15T16:06:07.356Z. Actual DOM confirms28accountcontext rows in repeatingthead plus deployedbreak-insideavoid rule. This is report/DOM acceptance only, not fresh fullfinancial reconciliation or nativePDF acceptance. Visible IAB screenshot retained ignoredtmp/step12-live/iab-ledger-20261015.png; in-app browser shown at user's request and tab markedhandoff.
- One PrintSnapshot attempt made on IAB; mouse acknowledgement and subsequent DOM read timed out at print, no native preview/save controls or file observed. Downloads still has no PDF after13:51day14. Do not infer physical print, saved PDF, app print failure or CLOSED PRINT001. Ask owner whether a print/save window appeared and, only if so, to save ledger final.pdf. No repeated print/financial fixture creation. Next: actual correctedGLPDF, nonzeroOct14ManagementPDF, approvedAffairs1PDF. Current IABreporttab2 is exact continuation; prior Chrome handles discarded. These latest continuity notes are local/uncommitted; last confirmed deployed release183a480 unchanged.

## 2026-10-15 16:57 WAT - Reconnection acknowledged; browser policy service still fails
- Owner replied done to reconnect request. Browser inventory retry and one fresh CUA-session reset both still fail loading the browser request-header policy; Chrome tabs cannot be inspected. New diagnostics originate in the browser tool, not an app page. Exact root cause is not established; do not label this an application defect or bypass security/policy/network protections.
- No new PDF in Downloads (latest still13:51day14), no print action, app/code/finance/permission writes, or repeated fixtures. Earlier16:51local documentation edits preserved. Prior515182bfunctional and183a480evidence deployments remain the last confirmed successful releases, not rechecked in this retry.
- Do not repeatedly ask owner to reconnect. Resume when supported browser access works or when actual owner-saved correctedGL/nonzeroOct14Management/approvedAffairs PDFs arrive. PRINT001 stays awaiting output, originalsevenfixes remain CLOSED. CUA reset discarded old JavaScript handles; inspect/rebind real tabs on recovery, do not reuse stale handles or create duplicate financial records. Updated continuation notes remain local/uncommitted.

## 2026-10-15 16:51 WAT - Output continuation blocked by disconnected Chrome
- User authorised proceeding. Read current three records and clean Git status; targeted Downloads inventory contains no newer PDF than day14.pdf13:51. Requested corrected GL/nonzeroOct14Management/approvedAffairs PDFs have NOT been received; do not repeat old output checks or close PRINT001.
- Latest evidence commit183a48029947602c33799f7f9fc651e9a22ad4c4 now independently confirmed exact Railwayf91aef28-ffd9-470c-a069-a2cd74ad7bed SUCCESS. Functional515182b remains deployed; no app changes or financial writes in this continuation.
- Attempt to open prepared GL print stopped before any click: retained Chrome connection3 unavailable. Current browser inventory shows a replacement Chrome connection with no accessible tabs and a request-header-policy loading error. No other browser selected, security bypass, print command, report recreation or financial mutation. This is a tool connection blocker, not a confirmed app defect.
- Exact next action: owner reopens app in Chrome and reconnects Codex browser extension, confirms connected. Reacquire user-authorised current Chrome session and inspect actual tabs/auth before preparing retained reports; old tab handles may no longer exist. Then resume three actual native PDFs, not completed source writes. This continuation entry is saved locally, not yet committed/pushed; previous183a480 is remote/deployed.

## 2026-10-15 14:09 WAT - Robust GL correction deployed; final native outputs handed off
- Functional515182b11fc1daf42289dc51695908da54733377 committed/pushed; exact Railway13083454-1dd9-4564-8ef7-30ca352c4a01 SUCCESS, publichealth=ok. Fresh live GL wholebook1/Oct14only snapshot13:08:34.971Z confirms28context rows inside actualthead, each six-column heading/balance cell, and deployed unbroken repeating-header print rule. Period DrCr13322.84 unchanged. No native PDF pagination pass inferred from DOM.
- Recovered Affairs output through fresh supported tab without changing browser security or touching records: existing approved valuation1/book1/Lagos2 still assets100.01/liabilities20/net80.01/preparer1/reviewer16/two original audit events. Actual1903byte CSV SHA25644d95abbfb6ae021887832baacd4039ea601da6849a79757d42b62d42e026e14 fully parsed; blank unknown book amount/four warnings/control totals retained. Existing blocked old tab is not an application defect; no replacement valuation created.
- Prepared three exact native outputs for owner-only Save as PDF: fresh GL14Oct snapshot14:08WAT (ledger final.pdf), Managementwholebook1/14Oct snapshot14:08WAT (management14.pdf), and retained approved Affairs1 (affairs.pdf). Asked one batched user action; do not re-trigger print repeatedly or use old plainURLtab. All earlier saved reports preserved. Latest known content and carry-forward output checks accepted; corrected GL pagination/nonzero Management/Affairs native PDFs remain AWAITING FILES, not CLOSED. Three source records/session/index/evidence updated; publish this evidence-only follow-up, no further app writes required while awaiting files.

## 2026-10-15 13:59 WAT - Actual four-report outputs reviewed; robust GL header correction
- User's latest done reply corresponds to Downloads/day 14.pdf, not the requested refreshed filename. Actual15page Chrome output snapshot12:51:25.557Z uses whole TEST ONLY book1/allaccounts/Oct14only. Parsed all28unique account totals: debit=credit13322.84, correct balances/policy/source warnings; first rendered page still visibly orphans1010 heading/opening. Earlier15page general ledger day14 snapshot12:44 also splits headings. Neither file identifies the known fresh handoff tab; stale-tab versus insufficient CSS is NOT resolved. Do not close STEP12-PRINT-001 or repeat the same save request as if a file was missing.
- Replace the fragile external-heading break chain with one account context row INSIDE the existing repeating table thead: code/name/category/opening/closing precede column labels and travel/repeat with each account table. Single heading/balance rendering, no duplicated report data. Prevent breaking inside thead; existing whole-row/repeat-header/visible-overflow rules remain. Financial/report calculation/API/DB/permissions unchanged. Three new durable AST/PostCSS structural regression checks and fullrailway:build/typechecks PASS; native output proof still required after exact release. No 490-case suite rerun claimed.
- Actual saved trial bal.pdf4pages and balance sheet.pdf4pages fully extracted/rendered/visually reviewed: both wholebook1/Oct15, no period postings. TB28rows OpeningDr/Cr10900 each, Period0/0, Closing10900each; BSassets/equity10230.50, liabilities0/equation0, yearprofit230.50. PASS for these actual carry-forward scopes only. Actual managememt account.pdf8pages fully reviewed: sameOct15empty-day scope, cash10177.50/yearprofit230.50/BS10230.50, no clipping; Oct14nonzero Management PDF still pending, not implied by user acknowledgement.
- Exact next action: publish structural GL correction with records/tests, verify Railway SUCCESS, reload known fresh native GL and inspect header-in-thead before user saves output. Then actual nonzero Management and retained approved Affairs output. Native print controls remain user-only; no alternate authored PDF, new source/journal/valuation or financial write. Existing original seven fixes CLOSED, Low print issue awaiting corrected native PDF; company launch and coverage boundaries unchanged. Evidence hashes/scopes in dated output-selection JSON; preserve existing PDF files and prior commits.

## 2026-10-15 13:39 WAT - Print correction deployed; actual output re-test handed off
- Functional a1158b4241c0a28ccc46cf79d2c2c89ad8db3bcc and preceding output evidence30508b9 pushed to origin/master. Exact Railway3e5942f1-8ffc-4ee8-b259-088f9c2464b3 SUCCESS observed; public health status=ok. Four native report pages freshly loaded and real DOM confirms new print paragraph/table rules. Slow image push completed normally; no retry/redeploy, runtime flags or database changes.
- Actual native pagination re-test is STILL PENDING, not closed by deployment/DOM/build. Prepared fresh GL wholebook1/allaccounts/Oct15/zero+inactive to reproduce supplied PDF scope, plus TB/BS/Management book1/Lagos2/Oct14. Asked owner to Save as PDF in four prepared tabs with distinct Downloads names, then reply done; tools cannot operate native print UI. No new corrected PDF observed at this checkpoint. Original PDF preserved; no duplicate financial fixtures.
- Statement of Affairs PDF remains separately unverified. Read-only navigation started to its existing page in temporary review tab, but Chrome extension UI blocks automation before selecting a valuation; no valuation preparation/change. Do not dismiss browser UI while owner may be saving requested PDFs. Resume from actual visible state, use retained approved valuation only, never create a replacement just to print.
- All original seven functional findings CLOSED; new Low STEP12-PRINT-001 implemented/deployed, awaits actual corrected PDF before closure. Source-family fresh-write/browser-rejection/role/scenario coverage limits and real company approvals/openings/history/training/launch remain explicit. Native accounting available for existing TEST ONLY rehearsal; never imply this is actual statutory launch certification. Publish final documentation/evidence only; no further app changes required by observed content checks.

## 2026-10-15 13:29 WAT - Print-only pagination correction ready for release
- STEP12-PRINT-001 narrow correction: native report print table wrapper avoids breaking before table, and section opening/intro paragraphs avoid breaking after themselves, extending existing heading/row/header rules. Print media only; no report amounts, API, database or screen layout changed. Frontend typecheck, four PostCSS-parsed print-only contracts and full railway:build PASS. Initial one-off PostCSS resolver needed pnpm realpath correction; no application failure. Existing sourcemap/chunk-size warnings nonfatal.
- Actual original native PDF preserved ignoredtmp/pdfs/step12-20261015/general-ledger-before-pagination-fix.pdf; SHA25642ce0a3a37db7b8b31347482e5ba27e9aee29be99a1fb0315b8c2ece1e501cc6. All28headings once/correct next-day carry-forward figures/scope/warnings/no navigation shell confirmed through extraction and all8rendered pages. Native PDF generation works; pagination Low defect remains awaiting exact release and new native PDF, not CLOSED by CSS parsing/build. Other report PDF variants/transaction-heavy GL remain uncovered.
- Publish focused print correction plus actual PDF evidence and three records; retain local prior evidence30508b9 in same push. Do not recreate financial controls or alter TEST ONLY accounting. After exact Railway SUCCESS, use the same whole-book/Oct15/all-accounts/inactive-visible scope to reprint and verify heading/table grouping, then remaining native report outputs. Actual company sign-off remains separate.

## 2026-10-15 13:27 WAT - Actual native PDF found; print pagination correction in progress
- User's saved Downloads/Cost Analysis Per Container.pdf discovered after acknowledgement: actual Chrome154/Skia output,427108bytes, eight A4 landscape pages, generated12:19:24.995Z. All eight pages extracted/rendered/visually inspected. This supersedes the earlier awaiting-file limitation, not a newly generated replacement PDF.
- Actual scope is whole book1/all accounts/zero and inactive visible for2026-10-15, NOT the requested Lagos account9/Oct14 view. Zero period movements are correct; bank10152.50/25, advance50, inputVAT3, equity-10000 and revenue-900 carry as opening/closing balances. No missing-column/amount or navigation-shell leak observed; warnings and all28account headings retained. Not transaction-row-heavy GL, Trial Balance, Management, Balance Sheet or Affairs PDF acceptance.
- New Low STEP12-PRINT-001: account title/opening paragraph remains at page bottom while its table header/footer starts on next page (1010/1300/2200/3000/5010/6100 examples). Existing print CSS keeps h3 with paragraph but does not keep paragraph with table. Narrow native print-only break-chain correction in progress; no finance logic/data touched. Earlier output/selection records committed locally30508b9f6a474a1c71b234485473ce290248e876, not pushed yet; further evidence/fix follows in same publication train. Original seven defects remain CLOSED; new layout item not falsely accepted.

## 2026-10-15 13:22 WAT - Remaining Step12 checks resumed without duplicate writes
- Live Owner browser reads accepted: retained deposit GL has debit/credit300/300 and closing0. Current Management Accounts shows period debit=credit13322.84, income900, expense669.50, profit230.50, cash10177.50, BS/bridge differences0. No transaction, source review, journal, permission, accounting flag or historical mapping changed. Native pages are available; test-book scope retained.
- Current actual management CSV downloaded15438bytes, SHA256 d700b4d36b49a81d3e0e6db37cb17fb8840119fd298ac08204b96ae34b1a25cd. Parsed output matches income/expense/profit/cash, includes native35/36 once each as zero-net transfers, and retains completeness/unclassified cash-flow warnings. Download-event tooling timed out after the real file saved; inspected the saved file rather than clicking again or claiming export failure.
- Eleven real UI selections across ten posted generic source families resolve the existing native journals and say read-only/no duplicate preparation. Includes both cash20 and noncash allocation21. Retained pre-cutover credit application17 is selectable, but no mapping, preview, draft or posting was invented. This extends selection/read-only coverage, NOT fresh submission/posting acceptance for all families. Original returned1/posted2/corrected3 review queue preserved.
- Duplicate-work check resolved the three normal-suite skips: these are CAP02_NETWORK_TEST-only document review/checklist/replacement races, already separately passed on Railway PostgreSQL on2026-10-05 (six-case run). They are not three outstanding Step12 tests and were not rerun. Existing accounting source-review DB acceptance remains distinct.
- Actual Print Snapshot attempt still cannot expose Chrome native preview/PDF through the browser's advertised controls; no saved PDF or layout pass observed. Escape attempted, normal-page control recovered using a fresh tab after debugger detachment; no browser/system security changes. Owner asked to Save as PDF and attach it, acknowledged ok, no PDF supplied yet. Dedicated GL handoff tab prepared; native print/PDF remains BLOCKED pending that file, not a confirmed application defect. Actual company approvals/openings/history/training/launch remain separate. See dated session and output evidence; all seven confirmed fixes remain CLOSED.

## 2026-10-15 12:04 WAT - Latest deployment confirmed; Step12 closure boundaries
- Read-only status review: latest Railway deployment da710d6a-87d5-4465-8925-f998d59adad8 is SUCCESS at exact checkout commit e60adcc30b45f144846da6fea15c9a775e3e178d; public /api/healthz returns status=ok. This closes the final evidence-publication deployment wait. Worktree was clean before this documentation update; no application, accounting flags or live data changed.
- All seven confirmed Step12 defects/gap are deployed/live CLOSED. Prior evidence records 490 unit/API passes, three pre-existing skips, three distinct source-review isolated DB controls, real independent staff workflow and 28 reconciled closing controls. These tests/financial totals were not rerun today; no duplicate fixtures created.
- Step12 is not an unqualified whole-system/staff-launch sign-off: native print-layout/PDF acceptance remains unverified; source-family UI, browser rejection-refresh and other explicit coverage limits remain in STEP12_LIVE_ACCEPTANCE.md. Three automated skips remain skips, not newly observed failures. No additional confirmed defect discovered in today's deployment/status check.
- Exact next technical action: bounded native report print/PDF output verification, preserving existing records, followed by an explicit acceptance decision on documented coverage limits. Actual company chart/entity/tax approval, real opening schedules, retained historical source evidence or approved test-data reset/import plan, staff training and launch acceptance are separate readiness requirements, not additional failed software tests. Last recorded native gates remain ON for TEST ONLY rehearsal; not freshly rechecked or changed today.

## 2026-10-14 19:44 WAT - Final source-review evidence publication
- Functional6dc7df1493d0591837ed8da90ac84b4b0e98e319 remains exact deployed SUCCESS824c31ee and live accepted. This follow-up publishes evidence, helper-only resumable controls, training and the three continuity records; no further application logic or financial writes. SourceUI001 CLOSED, original Owner restored, viewport reset, all current balances unchanged and34source postings reconciled. Do not recreate accepted dummy sources/reviews/journals.
- Exact stopping point: Owner signed into existing VAT/review page, approved TEST ONLY book1/Lagos2, exact lookup source3 shows read-only native36. Remaining work is native print-layout/PDF verification when browser tooling permits, and actual company chart/tax/opening/historical-source evidence/training/launch decisions. No additional confirmed defect from this selected-review acceptance. No blanket whole-company/source-family UI certification; accounting remains ON for authorised testing only.

## 2026-10-14 19:40 WAT - Staff-review acceptance complete; owner restored
- STEP12-SOURCE-UI-001 CLOSED at6dc7df1493d0591837ed8da90ac84b4b0e98e319/Railway824c31ee SUCCESS. Real15/16 selected-source UI lifecycle, retained return1/correction3/native36 and secondreview2/native35 accepted; public same-record retry/audit-count/selfpost/operations14/foreign17 controls PASS. Two opposite0.01dummy transfers3/4 retained, not a linked reversal or external payment; do not repeat creation or posting.
- Final actual deployed source reconciliation28controls allzero differences/no missing/new missing-draft-stale/zero pending reviews;34posted/31pre-cutover/13excluded/3review-required, complete=false. Bank5=10152.50/bank6=25/nativecash10177.50/profit230.50/BSdifference0 unchanged. Broader historical completeness and actual company approvals are not fabricated. Source-review-live/ui and native-reconcile-source-review evidence retained.
- Original Owner Super Admin session visibly restored as existing owner after helper logouts. Actual390px source-review dialog PASS(document/body390, dialogclient=scroll357), viewport reset; exactlookup source3 resolves readonlynative36; no observed Dialog warnings. Actual desktop/mobile screenshots retained ignoredtmp/step12-live. Existing operating records/checkpoint untouched; no grant/password changes.
-490unit/API/3prior skips/62files,7newHTTP,3distinct realnetworkDB controls298.74s, fullbuild/types/diff/helper syntax accepted. Publish latest records/helpers/evidence and verify clean remote state. All seven confirmed Step12 defects/gap now deployed/live CLOSED; do not imply every source-family fresh UI write test. Remaining native print-layout/PDF browser limitation and actual chart/tax/openings/history/training/staff-launch decisions are distinct. Accounting remains ON solely in authorised TEST ONLY rehearsal, not real statutory/company activation.

## 2026-10-14 19:33 WAT - STEP12-SOURCE-UI-001 live selected workflow PASS
- Functional6dc7df1493d0591837ed8da90ac84b4b0e98e319 deployed exactly asRailway824c31ee-cc52-40fc-950c-d11dadb3c98f SUCCESS; health200ok, bothnativegatestrue. Source-review additive schema/routes/UI available to ordinary granted finance staff. Owner's selected-review design implemented, no automatic queue/poster or source duplication.
- Real browser preparer15/reviewer16: existing transfer2/native20 read-only; new genuinely needed dummy transfers3/4 each0.01 opposite bank5/6 records (NOT linked reversal; no external money).15preview/draft/submit,16return review1,15copy corrected review3 linked1/submit,16post review2/native35 and3/native36. Returned original immutable, two posted sources read-only, one independent decision each. Actual screenshot source-review-posted-live.png retained.
- Live public same-record prepare/post retries return same review/native IDs with unchanged audit length, self-post403; actual operations14/foreign17 GET/valid-prepare403. Final live-UI/API evidence source-review-live JSON: bank5=10152.50/bank6=25/cash10177.50/profit230.50/BSdifference0 unchanged after both; no repeat earlier fixture creation. Native postings increased32->34 only for these two required controls. Source UI gap CLOSED for selected review/return/correction/independent posting; this does not certify every future source/tax/role variant.
- Local490unit/API/3prior skips/7HTTP/fullbuild/3realnetworkDB controls retained. Current action: restore original Owner browser session after deliberate staff/helper logouts, responsive/output checks, final source reconciliation and publish updated evidence/3records. Transient Chrome extension popup dismissed with Escape; fast initial logout/sign-in sequence retried after settled login, no password changes/grant changes/extra records. No current blocker. Native ON TEST ONLY; print-layout/actual company approvals/history/launch separate.

## 2026-10-14 18:55 WAT - Staff transaction-review release ready
- STEP12-SOURCE-UI-001 now implemented in existing VAT/review page, scoped public API, reconciled OpenAPI/generated clients, existing native builders and additive audited review schema. Eleven supported generic families; invoice/duty/direct VAT retain their existing dedicated review controls. Selected transaction/exact lookup -> preview -> draft -> submit -> different named reviewer return/post; correction versions and posted history immutable. No operational source/cash mutation on review preparation/submission; no automatic queue/poster.
- PASS490unit/API/3pre-existing skips/62files,7newactual HTTP authentication/CSRF/scope/strictmapping/OFF/family/exactsource tests, full typechecks/Railway build and diff check. Three distinct actual isolated network controls PASS298.74s: draft/idempotency/no journal until post/independent return/correction/concurrentpost, stale snapshot/SQL audit/revokedpreparer/periodclose, cancelled correction/owntransfer zeroaggregatecash. Exact owned namespace removed/public11source baseline preserved/tunnel closed. Initial syntax and SQL CASE integer inference failures fixed and retested in isolation, never deployed.
- Latest existing bdbbdc0 Railwayc5ab4bcb SUCCESS and protected remote checkpoint object19ef5eea unchanged verified. No new live writes yet; owner browser authenticated on existing accounting page. Publish exact feature and verify SUCCESS before bounded real15/16 UI acceptance; existing32source postings/230.50profit/10177.50cash preserved. Native ON TEST ONLY; sourceUI remains awaiting live closure, fullStep12/company launch/print-layout not universally accepted.

## 2026-10-14 18:51 WAT - Selected source-review implementation and verification in progress
- Existing VAT/transaction page now includes selected recorded sources, exact older-source lookup, explicit ledger mappings, read-only balanced preview, immutable draft/submission, different named reviewer return/post, correction lineage and posted read-only history. Reuses current source builders/native journal engine; no new operational transaction or automatic posting/queue. Database guards preserve audited independent decisions, immutable snapshots, unique source identity and pending-review period-close refusal.
- 7focused actual HTTP/auth/CSRF/scope/inactive/strict-family controls PASS; earlier full suite489PASS/3prior skips and full Railway build/typechecks PASS. Current expanded build PASS. Actual network DB controls still running after fixing a migration CASE-expression syntax error and parameter integer inference found ONLY in isolated tests; migration rollback/owned namespace cleanup/tunnel closure retained. Do not call the feature deployed/live closed yet.
- Latest baseline bdbbdc0 exact Railway c5ab4bcb-146f-4ac2-8939-3b7d47a37a0d SUCCESS now confirmed. Owner login restored, native ON TEST ONLY; no live financial writes/new fixtures during implementation. Preserve32source postings/profit230.50/cash10177.50/checkpoint. Next: complete real DB controls/full final regression, commit/push exact feature, verify deployment and bounded preparer/reviewer UI acceptance with same original sources read-only. Full Step12 remains IN PROGRESS; print/company-launch gates separate.

## 2026-10-14 18:20 WAT - Staff review extension approved; owner session confirmed
- Owner chose Extend the existing review screen, not automatic queuing/posting. Implement STEP12-SOURCE-UI-001 within existing VAT/transaction review page: select recorded receipts/deposits/expenses/schedules/bank sources, explicit approved mappings, preview/submission, independent review/posting and retained correction history. Reuse existing engine/source identity/controls; do not duplicate operational transactions or bypass protected account rules.
- Chrome popup cleared; current browser already authenticated as original ijehifeany@gmail.com, ROLE SUPER_ADMIN/All branches, visibly verified. No password reset/re-entry or forced logout necessary. Prior owner-session handback blocker resolved.
- Current checkout bdbbdc0 clean before this change. Existing live32source postings and28controls/230.50profit/10177.50cash/checkpoint remain baseline; no repeat accepted fixtures. Source-review workflow requires an auditable pending-review record before native posting, preserving immutable journal payloads; returned corrections become retained revisions, never edits to posted entries. Implementation/tests/release/new bounded UI acceptance pending; native ON TEST ONLY unchanged.

## 2026-10-14 17:38 WAT - Evidence published; owner-session restoration blocked by Chrome popup
- Final acceptance records/helpers/evidence committed/pushed as151772d77fcaa43421187bdb37742b8db4420e7f; clean worktree verified. Its metadata/helper-only Railwayda1e7217-c718-437b-914d-8ec4ebaeae2a BUILDING at exact SHA, not yet deployment SUCCESS. Both functional fixes were already deployed/live accepted at57aa5c7 and5dc9974; do not confuse later documentation publication with another unfinished code fix.
- Attempted controlled reviewer logout before restoring original Owner Super Admin browser login. Chrome now blocks automation because another extension UI is open; logout completion/owner restoration NOT confirmed. Asked user to close that popup. Earlier print blocker is already resolved; don't claim it is this new blocker or reset/create accounts/passwords.
- Actual reviewer16 manual workspace visibly confirms complete28head role review with incomplete-review notice gone; posted1/reversal2 retained. All final financial/control/CSV/mobile evidence already accepted. Current browser checkpoint: agent finance tab2003695538, last confirmed Manual Journals; inspect fresh state after popup closes, restore owner with already supplied credentials without persisting them, then resume approved source-UI design. No further financial test records required.

## 2026-10-14 17:34 WAT - Both invoice corrections live CLOSED; exact next decision retained
- STEP12-INV-001 CLOSED at5dc99744802dc7a19141ab29d8031391f312f1c0/Railway85a0e30d SUCCESS, plus retained guards reconfirmed on18/20. STEP12-INV-002 CLOSED at57aa5c7e85f80ab2fcf8483a5320b892ba1c738b/Railway9cfa3c3a-dcd8-4ce4-84d3-7af8cb752dda SUCCESS. Same cancelled21/INV-202610-006 now shows outstanding0 in detail/list and is absent from AR; original0.01total and cancellation audit retained, repeatedcancel refused. Health200:ok.
- Resume creates/posts nothing. Complete28head TEST FIXTURE review recorded, four original adjustment heads retained and newbank28protected; actual reviewer16 UI now removes incomplete-review block while preserving independent posting/immutable history. Profit230.50/bank5=10152.50/bank6=25/nativeBSdifference0 unchanged. Evidence invoice-cancel-live JSON and append-only events.
- Test-harness follow-up used wrong public AR page path and received website HTML; corrected to real `/invoices/accounts-receivable`, required actual JSON for API checks (except explicit document bytes), then same-ID resume PASS. No app data was changed by that failed read. Prior29endpoint evidence contains real JSON key metadata, not HTML buffers; don't invent another finance/access defect from the harness mistake.
-483unit/API/3prior skips/full build/typechecks, two distinct actual isolated cancellation controls and current live source/UI/CSV proofs retained. Remote protected checkpoint tag reverified unchanged. Current helpers/evidence/3records ready for documentation-only commit; functional runtime already accepted above.
- Exact remaining implementation is STEP12-SOURCE-UI-001, awaiting owner's workflow choice (existing manual review screen recommended versus automatic pending-review queue; never auto-post). Actual print-layout/PDF remains unverified due browser modal control limitation; actual company chart/tax/opening/history/training/launch acceptance are separate. Full Step12 remains IN PROGRESS, native gates ON TEST ONLY. Do not repeat accepted creation modes or promise full staff readiness.

## 2026-10-14 17:25 WAT - Final source controls, mobile and current CSV accepted
- Actual final deployed source revalidation after native33/34: all28 independently expected controls match, zero missing controls/new missing/draft/stale;32posted/31pre-cutover/13excluded/3review-required, complete=false. Original reconciliation proof retained; new native-reconcile-final JSON records this later snapshot.
- Actual reviewer16 Management390x844 responsive check PASS, document/body widths390 and override reset. Fresh actual final applied CSV15300bytes (separate `(1)` file, no financial writes) matches900income/669.50expense/230.50profit/10177.50cash, scope/snapshot/policy and retained completeness warnings. Current snapshot debt/credit13322.82; proof native-ui-live JSON and ignored screenshots. No native print-layout/PDF pass claimed.
- Display functional57aa5c7e85f80ab2fcf8483a5320b892ba1c738b pushed; Railway9cfa3c3a-dcd8-4ce4-84d3-7af8cb752dda BUILDING at exact SHA. Wait for SUCCESS before resume-cancel; don't recreate20/21 or repeat source posting.
- Staff source-review design decision asked: extend existing selected-transaction review screen (recommended) versus automatic review queue; neither automatically posts. Await owner's workflow choice for new source-UI completion. This is a real implementation gap discovered in acceptance, not another claim the previously tested adapter is broken.

## 2026-10-14 17:22 WAT - Cancelled-display acceptance ready; consolidated coverage retained
-483unit/API PASS/3prior skips/61files, complete typechecks/build/helper syntax/diff checks PASS. Publish cancelled/written-off display correction and controls. Exact live continuation is resume-cancel with already cancelled21; no repeated financial fixture creations or source posts.
- `docs/STEP12_LIVE_ACCEPTANCE.md` records per-module method/boundaries, exact figures, retained IDs, corrected defects, worked training example, source-UI gap and remaining launch gates. Latest real staff management screenshot retained at tmp/step12-live/management-final-live.png:13322.82balanced/230.50profit/10177.50cash. Earlier screenshot attempt captured blank default GL after navigation changed; replaced with verified actual scoped management page, not claimed as new product defect.

## 2026-10-14 17:17 WAT - Native cancellation live protection PASS; display follow-up and staff workflow gap
- Functional5dc99744802dc7a19141ab29d8031391f312f1c0 exact Railway85a0e30d-7a9e-4b84-9833-92a61c68aaee SUCCESS. Both production gates still true. Same18/native21 refused409 without change; genuinely unpaid new20/native33 refused409 with zero payment rows and retained Sent/0.01AR, then reviewed CN5/native34 offsets original0.01 without cash. STEP12-INV-001 protection live PASS; no stranded posted source.
- Required separate unrecognized invoice21 was issued/cancelled once through normal API. STEP12-INV-002 Medium confirmed live: statuscancelled but list/detail formatter outstanding0.01 while AR excludes it. Correct shared formatter to zero cancelled/written-off collectible balance, preserving original total/payment/audit and draft estimates.12focused tests PASS; full build/release/live resume pending. Do NOT re-run cancel-native-retest:20/21/33/34/CN5 exist. Use resume-cancel, which creates no records and finishes28head role review.
- Initial runner wrongly summed noncash CN settlement as cash; stopped before writes, corrected filter consistent with existing invoiceCashCondition. Later runner correctly surfaced real cancelled-display defect; neither reason justifies repeat fixture creation. Native current income900/expense669.50/profit230.50/cash10177.50 unchanged; period debit/credit13322.82 after offsetting tiny control.
- AI retained actual audit proves session44used document_search, session43was metadata container_documents. Explicit content query/direct text reader/exact vendor14 accepted; broad OCR not certified. Actual staff posted VAT register/native date entry accepted: net purchases300/VAT22.50/recoverable3/nonrecoverable19.50/exempt net sales900/outputVAT0. Generic locator.fill did not populate segmented dates; actual native month/day/year entry succeeded, not app defect.
- STEP12-SOURCE-UI-001 High implementation gap confirmed by source/UI review: existing ordinary staff source-review page supports invoice/duty/container tax recognition, but generic receipt/deposit/overhead/schedule/bank adapters have no public review/post routes or workspace. Their deployed-engine integration PASS is NOT acceptance of usable staff posting workflow. Extend the existing controlled accounting review architecture; do not automatic-post or substitute manual journals against protected heads. No new feature implementation authorised by claiming this gap already closed.
- Final acceptance still IN PROGRESS: complete current display release/retained retest, record matrix/training, resolve staff source-review gap and live print-layout/tool limitation, and separate actual company approvals/openings/history/launch acceptance. Accounting remains ON for current TEST ONLY rehearsal.

## 2026-10-14 17:05 WAT - Cancellation race accepted; publish focused guard
- Additional actual isolated PostgreSQL invoice-row-lock race PASS: concurrent native preparation is observed waiting on the locked source, operational cancellation commits first and native prepare refuses SOURCE_REVIEW_REQUIRED without a journal. Separate earlier retained draft/posted/protected-OFF and cancelled-draft compatibility case PASS. Both owned namespaces cleaned/public baseline preserved/tunnels closed; no live SQL cancellation.
-480unit/API PASS/3prior skips/full build and final typechecks/helper syntax/diff checks PASS. Publish STEP12-INV-001 focused existing-route correction plus retained acceptance evidence/helpers/3records; live closure still pending same18net-zero collection/native21 guard and one genuinely required unrecognized cancelled invoice. Native ON TEST ONLY unchanged.

## 2026-10-14 17:03 WAT - Native cancellation defect verified in isolation; focused correction ready
- STEP12-INV-001 High: original operational unpaid-invoice cancellation ignores retained native drafts/postings. Actual isolated recognition107.50 remains in AR/income after the old operational-only cancelled status, while operational reports exclude it; confirmed in owned schema, NOT deliberately stranded in production.
- Correct existing cancel route with one invoice-row-locked transaction, schema-aware retained draft/posted event guard and existing payment/state/audit rules. Requires reviewed credit/correction for recognized invoices; cancelled unposted drafts and installations without native tables remain supported. Runtime OFF does not bypass protection of retained native history. No automatic journal reversal or weakening approvals.
-9new unit/actual-route tests accepted within480unit/API PASS/3prior skips/61files; full typechecks/build PASS after correcting two test-fixture annotations. One119.35s isolated characterization/guard case PASS, own namespace/public baseline cleanup and tunnel closure accepted. Additional real source-prepare versus cancel row-lock race test running; deployment/live same invoice18 refusal still pending.
- Actual staff browser GL drill-down confirms bank funding3/native3 balanced10000, preparer15/independentposter16 and source evidence. Native BS period totals13322.80 bothsides/assets/equity10230.50/difference0. Opening1explicit zeros/independent review and valuation1assets100.01/liabilities20/net80.01/unknown book disclosure accepted visibly. Manual UI correctly blocks further preparation after new28th head until complete role review; normal setup control, not a new bug.
- Direct indexed document_search returns retained12/13 for training memo; exact vendor reader returns onlyschedule14. New natural query44cites both and reports phrase, but exact natural routing remains bounded metadata/content distinction, not universal AI/OCR accuracy. Evidence ai-content JSON. Step12 IN PROGRESS; original fixtures/checkpoint/native ON TEST ONLY preserved.

## 2026-10-14 16:46 WAT - Supplemental sources and independent reconciliation accepted
- Retained overhead11 top-up5/payment12 add20 through native25/26; header120/paid120/AP0, original recognition facts preserved. Asset purchase/recovery20(native27/28), borrowing/repayment50(native29/30), other supported recoverable0.01/native31/32 accepted without misclassifying principal/recovery as income or expense. Schedules16-18 PAID; earlier completed schedules14/15 unchanged.
- CURRENT TEST ONLY book1: bank5=10152.50, bank6=25, aggregate cash10177.50; income900, expenses669.50, profit230.50; AR/AP/deposits0, advance50, inputVAT3, fixed assets/borrowings/recoverables0, balance-sheet assets/equity10230.50 with difference0. Earlier250.50/10197.50 CSV is a prior applied snapshot, not latest totals.
- Actual deployed source revalidation PASS:28 independent account controls, zero differences/missing controls and no NEW missing/draft/stale source postings. Historical31pre-cutover/3review-required sources remain disclosed; complete=false is not company certification or full historical import. Evidence native-reconcile/support JSON retained; no raw AI transcript or credentials.
- Document12/13 text-version bytes/indexing/retention and foreign-scope refusal accepted; AI cites both but gives a qualified metadata-only response. Exact indexed-content precision still requires a targeted check, not a universal OCR/content PASS. Approval4 rejection/resubmission/lock and task5 completion accepted through live API; no immediate UI rejection-refresh claim.
- Print blocker resolved by closing only the temporary agent-created print tab; user acknowledged. No paper/PDF/layout acceptance claimed. Actual reviewer16 Trial Balance390px responsive check PASS, viewport reset; General Ledger bank closing10152.50 visibly accepted. Continue journal drill-down/native workspace/output and residual lifecycle/AI checks; Step12 IN PROGRESS, both native gates ON TEST ONLY, no duplicate fixture recreation.

## 2026-10-14 16:17 WAT - Actual finance UI/CSV and tiny invoice reversal accepted; print control blocker
- Actual reviewer16 browser login/sidebar/native Management Accounts on Lagos/book1 accepted: income900/expense649.50/profit250.50/cash10197.50/BSdifference0. Source warning is genuine preserved history:31pre-cutover plus3historical unclassified sources, not fresh missing QA postings. Existing legacy operational dashboards explicitly remain separate from native books; do not claim equal all-time populations.
- Actual Export Snapshot CSV produced `management-accounts_1_2026-10-14_2026-10-14.csv`14551bytes; native figures, scope/timestamp and completeness/cash-purpose warnings verified from downloaded file. Browser download-event observer timed out, but file download itself PASS; not an app export defect. Recovered in a fresh same-browser tab; no duplicate CSV export.
- Live edge job38/invoice18 INV-202610-004: zero-value draft cannot send/pay; edited tiny0.01service issued/native21, payment23/native22 produces Paid; traceable refund24/native23 restores Sent/0.01AR, duplicate409; credit note4/native24 offsets tiny service without cash. Draft19deletion accepted, its attempted unissued cancellation refused. Final bank5=10172.50/bank6=25/aggregate10197.50/nativeprofit250.50/BSdifference0 restored. Evidence invoice-edges JSON; no duplicate earlier fixtures.
- Print Snapshot invoked browser printing; modal prevents CDP interactions/viewport observation, so live print layout/mobile acceptance NOT claimed. Async request asks owner only to Cancel/Escape print window, not to print/fund/enter data. Screenshot `tmp/step12-live/management-live.png` saved before block. Temporary viewport attempt may have applied; reset after browser unblocks. Continue API/source/approval checks independently; Step12 IN PROGRESS, flagsONTESTONLY, actual company approval separate.

## 2026-10-14 16:01 WAT - STEP12-OPS-001 CLOSED live; bank/role/module checks accepted
-73296dccf067b8390d6a00f1c2a4b06a2855ef26 pushed; exact Railway61673bc7-54da-4dd3-bdc2-fdaff3421c58 SUCCESS. Same retained37 now refuses PUT gate_in/examination/final_release/delivery/closed409 before any vessel/status write. Normal completed36/job37independence retained; STEP12-OPS-001 CLOSED.
- Actual bank6/owntransfer2/native20 moves25 from5to6 once, normalized duplicate transfer and funding references409; distinctGL1010/1011, aggregate bank10197.50/nativeprofit250.50/BSdifference0 unchanged. Bank5now10172.50/bank6now25. Original bank3/4 balances retained.
- Actual separate operations14 denies native/financial reports/invoices/banks/payment writes; foreignfinance17 cannot read36andcannotaccessbankadministration.29module endpoints200 including dashboard/analytics/delivery/tasks/notifications/approvals/settings/branches/users/operational ledgers/financial reports. This confirms auth/data availability, NOT every rendered control/calculation. Metadata/numeric summaries retained, settings/user values excluded from evidence.
- Browser UI/output/mobile/remaining source/lifecycle coverage in progress; enabled TEST ONLY native bookkeeping distinct from legacy operational dashboards. No full Step12 or real company/professional acceptance asserted. Reviewer browser sign-in being refreshed after intentional API session rotation; not a fresh accounting defect.

## 2026-10-14 15:52 WAT - Alternate status correction release ready / period controls live PASS
-7new actual PUT route tests PASS;471unit/API/3prior skips/full typechecks/build PASS. Added shared final readiness guard to basic PUT before any metadata writes; no role/permission bypass. Regression fixture missing typed fields corrected locally before accepted build. Publish patch and retest all5final statuses against unchanged job37; no repeats of job36 workflow.
- Actual deployed engine created audited zero-balance second own-bank head1011/id28 for upcoming transfer test. Original opening/posted journals untouched. Empty future TEST ONLY November period2: branch-only reviewer16close refused (book spans2/3), missing review refused, owner1close accepted, dated new journal refused PERIOD_CLOSED with no write, owner reopen accepted; exactly one close/reopen audit, October remains OPEN. Not UI period acceptance or assertion that legacy/October reconciliation is complete.

## 2026-10-14 15:46 WAT - Adjustments accepted / STEP12-OPS-001 confirmed and correcting
- Actual standalone advance schedule14/payment9/native16(50asset) and operating schedule15/payment10/native17(30expense) paid/completed with one created/approved/paid event and overpay/preapproval refusal. Credit note3/native18 reduces100originalservice/AR with zero cash; invoice17writeoff200/audit14/native19/BadDebt13 noncash, repeat/pay/schedule/delete BadDebt refused. Bank10197.50/AR0/advance50/inputVAT3/profit250.50/GL-TB-BS match exactly. Evidence adjustments-live JSON.
- Job36 verified by assigned owner, Documentation/PAAR and independent Transire/Shipping/Terminal/Pullout owner/expected/actual releases accepted; normal gate/retry/finance-denial, exam/release/delivery/empty/closed and assignedtask4 retrieval/completion accepted. SameBL job37 stays pending/undelivered/unowned; no financial totals duplicated. Evidence operations-live JSON.
- STEP12-OPS-001 High: actual PUT basic edit set job37 Closed without prerequisites while PATCH workflow/gate routes refuse. Restored its original pending status through same test-only edit API, preserving audit; no old live record changed. Correct PUT with existing finalWorkflowReadinessError, preserving normal metadata/admin navigation after readiness; regression/build/deploy and same job37 live refusal next. Do not rerun operations creation/complete phase (36alreadyclosed/task4complete).

## 2026-10-14 15:40 WAT - Payable correction deployed / STEP12-OH-001 CLOSED live
-91a3088c6f5dab017135807d70da7b9104d9e138 pushed; exact Railway2e43bbae-19ad-455f-b2a0-7d9b8550d1a5 SUCCESS. Retained expense11/native13 and direct payment10/native14 accepted without date/source rewrite. Linked schedule13 approved and40settled as expense payment11/native15, no standalone duplicate.
- Actual bank10277.50/nativebank10277.50/AP0/inputVAT3.00/direct duty107.50/shipping107.50/terminal104.50/overhead100/profit580.50/TB andBSdifference0 reconcile. Full recovery original duty8/native8 and reversal9/native9 offset exactly; final duty10/native10COST, shipping3/native11COST andterminal4/native12MIXED retained. Taxregister signed reversal cancels original7.50, finalrecoverable3/nonrecoverable19.50.
- Overhead overpayment refused, repeated schedule approval/paid events not duplicated, paid expense deletion409, new isolated disposable unpaid expense12 deleted through app API. Test-runner list-shape mismatch corrected; read-only failure did not duplicate records or constitute product defect.
- Next adjustments phase running with controlled standalone schedule14/advance payment9 retained; then credit/write-off/remaining lifecycle, operations, UI/output/roles/period acceptance. Full Step12 still IN PROGRESS. Both live gatesON; accepted new-book figures not whole historical company financial reconciliation/certification.

## 2026-10-14 15:33 WAT - STEP12-OH-001 isolated/build acceptance PASS
- Focused owned network regression PASS105.23s: entered-later same-day bill permits settlement, a later second payment does not invalidate first-payment retry, exact100 expense/100cash/zeroAP; pre-recognition payment still SOURCE_NOT_POSTED. Isolated source-fixture corruption used only for the negative date control, never production. Namespace/shared financial baseline preserved and tunnel closed.
-464unit/API/3prior skips/full typechecks/build PASS. Publish dependency-based payable correction and deploy, then `resume-overhead` using retained expense11/payment10 (not expenses creation). Current old deployed native fails that exact receipt; live closure pending. Gates remainON, full Step12 IN PROGRESS.

## 2026-10-14 15:30 WAT - STEP12-OH-001 live same-day settlement failure confirmed
- Duty8/native8 full-recovery purchase and reversal9/native9 accepted, original bank restored10700, repeat reversal409. Replacement duty10/native10, shipping3/native11 COST and terminal4/native12 MIXED accepted. Initial tax runner used VAT-only7.50 as inclusive basis; guard correctly refused; corrected gross107.50 and resumed same duty8, not a product defect.
- Overhead11/native13 obligation100 posted; direct payment10 of60 dated12:00 on same accounting day retained. Native settlement rejects CONTROL_MISMATCH because existedBefore compares bill data-entry14:27 against payment12:00, ignoring verified same-day recognition. STEP12-OH-001 High affects dated direct/scheduled overhead integration.
- Correct existing payable control to sum already verified source dependencies (base, applicable top-ups, prior payments) within posted accounting date; preserves original obligation/control/source/period/overpayment checks and excludes later payments on retry. Add isolated same-day/later-payment-retry/future-obligation controls, test/build/deploy/live resume expense11/payment10. No scheduled overhead yet; do not rerun expenses creation mode.

## 2026-10-14 15:22 WAT - Deposit correction deployed and live closure PASS
- Exact functional a64df5134fb3d7329710ea306cd3b1ec40fc394f deployed as Railway9d3d9bd1-27d3-413b-a85b-916e92f13a65 SUCCESS. STEP12-DEPOSIT-001 CLOSED: original Bank Transfer deposit5 retained unchanged and posted once as native6; allocation payment21/native7 retries return the same record and create zero cash movement.
- Real retained invoice17/client12/bank5 reconcile: operational bank10700, native bank10700/AR300/deposit0, native profit1000 and balanced TB/BS. Evidence 2026-10-14-step12-transactions-live.json and append-only events; previous partial resume completed, no repeated fixtures.
- Live gates remainON in explicitly TEST ONLY book1. Step12 IN PROGRESS: next duty/container expense/VAT/reversal, overhead/direct/scheduled/standalone payments, credit/write-off, operational stages, signed-in UI/output/role/period controls. Generic settlement/funding source tests exercised deployed service with independent named grants, not signed-in source-posting UI; no actual company accountant certification or complete historical source reconciliation claimed.

## 2026-10-14 15:08 WAT - Deposit form-label correction verified locally; release pending
- STEP12-DEPOSIT-001 narrowly recognises actual `Bank Transfer` form label as bank_transfer for routing only; original paymentMethod/source/evidence/hash is not rewritten.4new label/evidence/bank-negative units included in464unit/API PASS/3prior skips.1actual form-label isolated DB receipt/idempotency/source-preservation test PASS(72.36s), own schema removed, shared baseline unchanged and tunnel closed. Full typechecks/build PASS.
- Publish/retest still pending. Resume ONLY `resume-deposit` using existing client12/bank5/invoice17/deposit5/cash20/jobs36/37/native3-5, not transactions creation mode. Stable allocation requestKey preserves retries. Full Step12 still IN PROGRESS; live gatesON.

## 2026-10-14 15:03 WAT - STEP12-DEPOSIT-001 confirmed live; preserve exact resume
- Live new sources: client12, bank5, funding3/native journal3(10000capital); jobs36/37 share shipment18/B-L STEP12-LIVE-BL-20261014; invoice17 INV-202610-003 totals1000/2items, issued/native journal4; cash payment20(400)/native journal5, invoice outstanding600.
- Actual deposit5(client12/bank5/300) saves valid API/UI method `Bank Transfer`, but deployed native receipt rejects SOURCE_REVIEW_REQUIRED `Supported payment method and explicit bank required`. Source confirmed: builder lowercases to `bank transfer` but whitelist only accepts `bank_transfer`/`transfer`. No native deposit journal or allocation exists yet; DO NOT recreate client/bank/jobs/invoice/payment/deposit or rerun full transactions creation mode.
- Correct only known method alias in existing native settlement builder while retaining original source/evidence and all bank/scope controls. Add real form-label tests/database regression, build/deploy/live retest deposit5 then allocate300 using stable requestKey and reconcile bank10700/nativeAR300/deposit0/profit1000.
- Native generic funding/settlement backend acceptance uses actual deployed service with named actors, not raw SQL journal writes and NOT signed-in source-posting UI acceptance. Tax/invoice/native core workflows tested real HTTPS. Full operational/source/UI/role/period acceptance still IN PROGRESS; real company approvals remain separate.

## 2026-10-14 14:49 WAT - First real native write acceptance PASS / Step12 continues
- STEP12-ROUTE-001 corrected/pushed `25557b729c91008f70a69b05915c10ee0f5c0ead`; exact Railway `25c0b3cd-1ad5-4630-a486-f2558435ad3f` SUCCESS. Same staff15/16 now access native routes without promotion.460unit/API/3prior skips/typechecks/build retained; live negative auth/foreign scope remained refused.
- Actual deployed authenticated HTTP/CSRF write controls passed using stable fixture identities: full27-account zero new-QA-book opening1 independently verified with no journal; hypothetical VAT/direct-cost configuration1 independently approved; manual journal1 exact0.12 posted and linked reversal2 posted once; valuation1 approved, netassets80.01 with explicit unknown book amount, no ledger effect.
- Live GL/TB/BS/management reconcile manual+reversal: period debit/credit0.24, closing difference0, closing balances0, profit0. Legacy operational sources are not silently imported or claimed reconciled into this new dated test book. Test controls are not actual accountant certification.
- Actual record IDs/results retained in `docs/evidence/2026-10-14-step12-accounting-live.json` and append-only events log. BOTH live native gates remainON per owner. No duplicate historical invoice/test fixture, source deletion or destructive restoration.
- Step12 still IN PROGRESS: next controlled operational invoice/payment/duty/expense/schedule/bank source scenarios and native links, real UI/output/role/period/restore/training acceptance. Do not re-run accepted core phase after further transactions; continue from retained IDs/current phase.

## 2026-10-14 14:41 WAT - Routing fix release ready
- Full unit/API suite460PASS/3prior skips/58files, including9new real-route-chain cases; complete build/typechecks and helper syntax/diff checks PASS. Publish namespace-only STEP12-ROUTE-001 fix with live rehearsal records/helpers and then confirm actual staff native opening GET succeeds. No role escalation or financial rule bypass.

## 2026-10-14 14:39 WAT - STEP12-ROUTE-001 fix locally verified; live release pending
- Scoped AI namespace guard fixed at source without moving routers or granting extra staff authority.9new real sibling-router-chain regression cases PASS, full typechecks/Railway build PASS. Full unit suite running; exact deployment/live preparer retest still pending.
- Native accounting/schema currently ON for authorised QA book1 only; do not run the older inactive smoke against this live environment or interpret historical OFF text as current. No opening/source/financial journal yet; resume same stable live runner only after patched release.

## 2026-10-14 14:36 WAT - STEP12-ROUTE-001 confirmed live; correcting source
- Live finance preparer15 with named read/prepare grants cannot GET native opening workspace:403 `Admin access required`. No opening/native financial write occurred; initial catalog/auth/branch-negative checks passed only.
- Root cause: AI router's unscoped `use(requireAdmin, requireAiAssistantRollout)` intercepts sibling accounting routers mounted later in real route chain. Isolated individual-router tests did not exercise this composition. Do not promote finance staff to admin as workaround.
- Fix scope AI guards to `/ai-assistant`, preserving AI admin/rollout policy and accounting finance/branch/book grants. Add real full-router composition regressions, test/build/publish and live retest before continuing. Both live gates remain enabled for authorised TEST ONLY book1; existing fixture IDs preserved.

## 2026-10-14 14:31 WAT - Native accounting enabled for authorised LIVE TEST ONLY
- Owner's new explicit activation request executed after protection: remote annotated tag `checkpoint-before-step12-live-accounting-2026-10-14` at c816352, private full production DB archive286834bytes SHA256 `a5658e88ded0a9c45dfc0c135303f365325fd8d6e8b23dd9b04f31d9ab42025e`; full isolated restore62tables/source totals PASS and temporary restore DB removed. Archive covers DB, not external document bucket contents/secrets.
- Set BOTH production native gates TRUE. Railway config release `6f8caa78-933a-4551-9c3a-03bc5f1ecbaa` SUCCESS at c816352; remote deployed inspect confirms accountingEnabled/schemaEnabled true and native schema available. Prior OFF instructions/evidence remain historical; current state is enabled for this owner-authorised test rehearsal.
- Created via real deployed owner-authenticated Users API: preparer15,reviewer16 (finance branch2), foreign-branch finance17 (branch3). No password/session saved in records or changed on old users. Owner API login/logout may require browser owner sign-in refresh.
- Initialised TEST ONLY book1/period1 on existing test branches2+3 using current deployed NativeAccounting engine and named audited owner/test grants. HeadOffice branch1 deliberately excluded; no actual company chart/policy/professional approval fabricated. Dummy book/config/date explicitly labelled not official company books. No native opening, source posting or financial fixture yet; those will use existing review controls/live routes.
- Setup IDs/chart metadata retained in `docs/evidence/2026-10-14-step12-native-setup.json`; no secrets. Step12 still IN PROGRESS, not accepted. Next deployed opening/review/manual/valuation/VAT/source integration and full operational UI/API scenarios, with exact figures, reversals, permissions and outputs recorded.

## 2026-10-14 14:18 WAT - Step12 LIVE rehearsal and activation authorised
- User authorises live accounting enablement/testing on disposable app test data, including necessary controlled record writes and fixes. Supersedes earlier OFF instruction for this rehearsal, not actual company financial/professional sign-off.
- Plan: new protected code/full DB backup +isolated restore proof; then activate native gates and initialise clearly named TEST ONLY book/chart/date/openings/configuration/scoped test users. Test deployed modules end-to-end with audit, exact balances and permission/branch/period/duplicate controls intact; no bypass or fabricated real accountant approval.
- No live flag/schema/financial write yet; checkpoint and preflight in progress. Current c816352 and all existing Step11/previous records retained. Latest session: `docs/SESSION_SUMMARIES/2026-10-14-step12-live-acceptance.md`.

## 2026-10-14 14:13 WAT - Step 12 scope explained; not started
- User asked what Step12 contains before proceeding. Confirmed both accounting plans: final integrated acceptance, backup/restore/migration and cutover rehearsal, accountant/owner acceptance, staged rollout verification, manual/training and retained records. This is the last step of this accounting plan, not a claim that the entire app is finished or free of defects.
- Step11 feature release e112918 and records-only HEAD c816352 are already pushed; preceding publication turn observed records release `dbc06888-409a-4324-8d62-63f9094bdfaf` SUCCESS at `c816352937e08aba4855824f8016f5f6bdbda00e`, with repeated health/auth/deployed OFF smoke PASS. Prior 'publish records' wording is completed historical work, not another outstanding task. Current checkout HEAD confirmed c816352, clean before this documentation update.
- Step12 engineering/rehearsal can use isolated dummy data while official accounting remains OFF. Actual chart/mappings/cutover/openings/report acceptance and reconciliation, staff training and separately authorised activation are still real-launch gates. No automatic live-data deletion, old database restore over later postings or accounting activation.
- No Step12 implementation, tests or new live records performed by this explanation request. Next is explicit Step12 execution instruction; first map existing accepted evidence to the acceptance checklist and address genuine gaps without duplicating completed work.

## 2026-10-14 14:00 WAT - Step 11 exact deployment SUCCESS / official accounting OFF
- Functional commit `e1129183df8cffda72c45028fb2ad68d746ecbdd` committed/pushed to origin/master. Railway production release `ca724baa-63cb-4113-8e21-7d1b719114d3` observed SUCCESS at that exact full commit hash.
- Post-success live health `/api/healthz`200 `{status:ok}`; unauthenticated Statement of Affairs workspace and version endpoints401 `{error:Not authenticated}`. Official Railway SSH executed the NEW deployed Step11 calculator/all4workflow OFF smoke plus existing foundation/report controls: PASS, zero native connections/writes.
- Production `NATIVE_ACCOUNTING_ENABLED` and `NATIVE_ACCOUNTING_SCHEMA_ENABLED` still unset/defaultOFF, verified before and after deployment; actual current-runtime OFF assertions PASS. No flag change, official activation, live valuation/financial write, native posting or production test-data cleanup performed.
- Step11 ENGINEERING COMPLETE AND DEPLOYED INACTIVE. Retained451unit/API PASS/3prior skips,5distinct isolated DB/build/typecheck/built dummy UI/CSV/print/mobile acceptance. Evidence-backed valuations are not automatic book reconciliation, group consolidation, complete statutory accounts or accountant certification.
- All3project records/session index/plans now include functional release evidence; publish this records-only follow-up. Exact next is separately authorised Step12 final acceptance/rollout/training and actual approved book/chart/go-live/grants/tax recovery, complete verified openings and bank/AR/AP/deposit reconciliation before separate activation. Do not repeat accepted tests, create duplicate records, activate accounting or wipe data automatically. Earlier local/pending entries below are historical snapshots.

## 2026-10-14 13:53 WAT - Step 11 publication authorised / pending
- User explicitly requested commit, push, exact successful deployment confirmation and updates to all3project records, keeping official accounting OFF.
- Reviewed clean-origin Step11 change set/current records on master in restored checkout; diff checks and current built Step11/native OFF smoke PASS. Retained451unit/API +5distinct isolated DB/build/UI/CSV/print/mobile acceptance; no unnecessary repeated tests or duplicate test records.
- Production Railway accounting/schema variables both unset/defaultOFF, read-only verified. No activation, production financial writes or native schema execution authorised/performed.
- Publication in progress; record exact functional commit, matching Railway release and post-deployment health/auth/runtime OFF proof when observed. Do not treat a push as deployment success.

## 2026-10-14 13:49 WAT - Step 11 implemented and controlled tests accepted (local)
- Statement of Affairs complete within the recorded internal-management scope: dated branch assets/liabilities/net assets, exact decimal calculations, evidence, estimated versus declared book carrying values, explicit unknowns, independent review/rejection/cancellation, immutable version/audit and correction lineage, CSV and responsive printable UI. Guide: `docs/ACCOUNTING_STATEMENT_OF_AFFAIRS_GUIDE.md`.
- Duplicate review reused NativeAccounting transaction/scope/grants/audit, existing finance guards, catalog/cache and CSV protection. Valuation approval creates no GL journal, opening or operational financial change. Not a second ledger, automatic book reconciliation, group consolidation or statutory certification.
- Accepted:451unit/API PASS (3prior skips);5distinct isolated DB cases (3Step11 +2repeat-migration/rollback); complete typechecks/build; final built loopback UI/CSV/print/mobile/error/scope/refresh PASS. Printed pages visually inspected; local dark-theme print background corrected and retested. Local OFF bundle smoke PASS with zero native connections/writes.
- Both isolated namespaces removed; subsequent owned namespace inspection `[]`, shared11-source financial baseline unchanged and tunnel closed. No production financial writes or new live test records.
- Changes are UNCOMMITTED/UNPUSHED/NOT DEPLOYED. HEAD remains385c02f (accepted Step10 inactive release). Step11 engineering acceptance does not imply live publication. Official accounting/schema activation stays OFF; no flags were changed.
- Exact next: publish this Step11 inactive release when requested, confirm exact deployment/auth/health/OFF controls, then separately authorised Step12 final acceptance/rollout/training. Actual accountant/owner scope/chart/cutover/grants/VAT recovery and complete verified openings/reconciliation remain prerequisites to official activation. Do not repeat accepted Step10/11 controlled cases or wipe test data without a specific need/authority.

## 2026-10-14 13:48 WAT - Step 11 controlled acceptance in progress
- New Statement of Affairs implementation reuses scoped native grants/review/audit; no duplicate Balance Sheet/GL. Exact assets/liabilities/net assets, evidence, explicit estimates/declared carrying values and unknowns, immutable decisions/replacement chain and CSV/print included.
- 451unit/API +3prior skips,3new DB concurrency/immutability/scope cases and2migration cases PASS; isolated source baseline/namespace/tunnel cleanup verified. Build/typechecks and built dummy UI/OFF smoke PASS.
- Final print visual review found dark-theme unused page background; correction and recheck underway. No production writes, activation, commit/push/deployment this turn.

## 2026-10-14 13:31 WAT - Step 11 started
- Step 11 Statement of Affairs authorised; duplicate review found no existing valuation workflow. Step 10 remains complete/deployed inactive at 385c02f.
- Implement dated evidence-backed branch asset/liability schedules, net assets, explicit estimated versus declared book values, independent approval and immutable versions; never post valuations into the GL.
- Official accounting/schema flags stay OFF. Controlled implementation/testing is in progress; no production financial writes or activation.
- Session: `docs/SESSION_SUMMARIES/2026-10-14-step11-statement-of-affairs.md`.

## Historical Work Register (as of 2026-10-14)

### Step 10 Deployed INACTIVE / Exact Resume - 2026-10-14 13:00 WAT

- Functional d183db03996f5469e2f01d33afa60bc84286134d committed/pushed; exact
  Railway bba983ec-3e36-4962-90fb-ff0fe792ad3a SUCCESS at matching hash observed.
  Post-success health200:ok, both unauthenticated new report routes401; official
  SSH NEW deployed Step10/retained invoice terms/native OFF smoke PASS with ZERO
  native DB connections/writes. Both production switches remain unset/defaultOFF.
- Step10 ENGINEERING COMPLETE/deployed, not approval of actual company balances or
  statutory statements. 11distinct isolated/435unit/API/3prior skips/full build/
  typechecks/built new/shared UI/CSV/print/mobile acceptance retained. Test namespaces
  []/tunnel closed; public11source baseline unchanged. Original records/checkpoints kept.
- New due terms are captured for new invoices; old missing terms remain Undated.
  Bill due/opening detail, unclassified cash and current budget/gross-net bases remain
  explicit limitations in ACCOUNTING_STATEMENTS_MANAGEMENT_GUIDE.md, not guessed facts.
- NEXT: Step11 Statement of Affairs on owner's instruction. In parallel, actual
  book/chart/go-live date/grants/tax basis/recovery, independently verified openings
  and bank/AR/AP/deposit reconciliation still precede separate official activation.
  Do not repeat accepted Step10 tests, enable flags or clear test data automatically.
- Publish these exact release records; no further functional change required.

### Step 10 Engineering Accepted / Publishing INACTIVE - 2026-10-14 12:51 WAT

- Engineering complete: existing posted ledger/catalog/GLTB/read grants/coverage
  reused, no duplicate ledger/poster/schema activation. BS equation and FY earnings,
  accrual P&L/unpaid/noncash, identified cash/bridge, supported ARAP aging/open items,
  branch/item-level job performance/current exact budget context, native KPIs and
  dashboard entry, journal/account drilldown, snapshot CSV/print/mobile delivered.
- NEW invoice drafts retain actual due date with stale-approval protection; legacy
  invoice evidence/hash/absence preserved, no historical due date invented. Bill/
  legacy missing terms remain Undated; unallocated controls and ambiguous cash
  purposes explicit. Budgets are current/lifetime gross context, not approved period
  net variance. Guide ACCOUNTING_STATEMENTS_MANAGEMENT_GUIDE.md records these limits.
- Final435unit/API PASS/3prior skips (55files), full build/typechecks/new OFF zero-DB
  smoke and built new/shared UI, branch refresh/error/CSV/print/mobile/accessibility/
  dashboard entry PASS. Print text/render inspected; KPI fragmentation corrected.
- Final11DISTINCT owned DB cases accepted:7PASS797s (3new+4GLTB) plus4PASS358s
  (2due/legacy terms+2invoice/source concurrency). Original public11aggregates
  unchanged; final owned namespaces []/closed tunnel verified. Earlier failures
  recovered/corrected, not open product defects. No production source mutations.
- Protected checkpoints kept. Production switches still unset/defaultOFF. Next
  commit/push/exact inactive deployment/health/auth/deployed bundle proof, then
  records publication. Step11 Statement of Affairs is next on instruction; real
  chart/book/date/grants/professional rules/openings/reconciliation precede activation.

### Step 10 Seven DB Cases Accepted / Retained Terms Check - 2026-10-14 12:48 WAT

- Final7isolated DB PASS797s (3new financial/control cases +4shared GLTB);
  source11public baseline preserved, owned cleanup/tunnel closure verified.
  Earlier network reset recovered; subsequent wrong VAT fixture base refused by
  existing split guard, corrected without weakening it. These are not open product defects.
- Final434unit/API/3prior skips, full build/typechecks, new OFF zero-DB smoke and
  built BS/pack/shared GLTB/CSV/print/mobile/scope/refresh/error/accessibility PASS.
  Print KPI split corrected and rendered pages inspected; dashboard entry checked.
- Final review adds actual recorded due-date retention to NEW native invoice
  drafts; preserve old evidence/hash/absence. New draft terms revalidated at approval;
  later edits never rewrite historical aging, and coverage reports stale terms.
  Two dedicated terms and2shared invoice/dedup DB cases running; final435unit/API
  rerun underway. Commit/push/deployment not yet claimed; official accounting OFF.

### Step 10 Built / Acceptance Recovery - 2026-10-14 12:15 WAT

- Added BS/management routes/screens to existing scoped posted GL/TB engine and
  catalog; no new ledger/schema/poster. Exact earnings, accrual P&L, identified
  cash/bridge, supported AR/AP open items, branch/item-level job performance,
  current budget context, coverage, CSV/print/drilldown and native dashboard KPIs.
- Initial433unit/API PASS/3prior skips, full build/typechecks and built new/shared
  browser/mobile acceptance PASS; final hardening rerun underway. New OFF smoke
  zero native connections/writes PASS. Screenshots inspected; final print QA pending.
- First isolated run main financial scenario PASS; SSH network reset prevented
  remaining acceptance and cleanup. Exact owned namespace recovered using guarded
  helper; public11sources unchanged. Full final DB acceptance still pending, not
  claimed as PASS; reconnect/rerun next. No production mutation or activation.
- Retained due evidence is absent on legacy adapters: open items explicitly Undated,
  unsupported/opening allocation differences visible; never use current mutable
  due fields as past proof. Budget/current period and VAT bases disclosed. Guide:
  ACCOUNTING_STATEMENTS_MANAGEMENT_GUIDE.md. No real setup/professional approval inferred.

### Step 10 Authorised / Duplicate Review - 2026-10-14 11:50 WAT

- Owner authorises Balance Sheet/Management Accounts, duplicate-work checks,
  proper tests, continuity records, commit/push/deploy; official accounting OFF.
- Clean 8ed5e52 verified; prior VAT/opening/Steps6-9 acceptance retained. Reuse
  posted engine, GL/TB snapshot, scoped grants, coverage and journal drilldown.
- Build read-only dated assets/liabilities/equity and earnings, accrual performance,
  reconciled cash movement, supported open items/job/branch context and exceptions.
  Never invent due dates, classifications, budgets or independent reconciliation.
- Engineering/testing in progress, not completed/deployed. Actual setup approvals,
  verified openings and separate activation remain required; original records kept.
- Current session: SESSION_SUMMARIES/2026-10-14-step10-management-accounts.md.

### VAT / Direct Expenses Deployed INACTIVE / Exact Resume - 2026-10-13 19:46 WAT

- Functional d8722c5b3da14a9ebd4eada0ef4edc2f0e92a260 committed/pushed; exact
  Railway8bf3da50-b5e2-457d-ac81-181020b70193 SUCCESS/matching hash observed.
  Post-success health200:ok, unauthenticated tax configuration API401. Official
  SSH NEW deployed VAT/source/register and prior native OFF smoke PASS, zero
  native DB connections/writes. Production switches remain unset/defaultOFF.
- Final11distinct isolated DB/419unit/API/3prior skips/build/typechecks and built
  new/shared UI acceptance retained. Owned namespaces [] and test tunnel closed;
  public11source aggregates unchanged. No production schema, configuration, figures
  or professional exemption approval seeded. Existing app records not modified.
- Configuration feature is engineering complete, not company-specific live setup.
  Operating instructions: ACCOUNTING_VAT_DIRECT_EXPENSE_SETUP.md. Approved real
  chart/head choices, book/date/grants, tax basis/recovery, verified opening figures
  and operational bank/AR/AP/deposit reconciliation precede separate activation.
- Exact next: Step10 Balance Sheet/Management Accounts implementation on instruction,
  alongside actual accounting setup approvals. No new confirmed defect left by this
  task; legacy operational invoice forms/cash reports deliberately unchanged. Future
  test-data clearance is separate and backed up. All earlier checkpoints retained.
- Publish this exact release evidence in records commit; no further code change.

### VAT / Direct Expense Engineering Accepted / Publishing Inactive - 2026-10-13 19:38 WAT

- Configuration/source review/posted register engineering complete. Final10DB
  PASS1147s plus focused1PASS115s =11distinct accepted cases (7new+4shared).
  Includes SQL-protected tax heads, immutable decisions/audit scope, repeat-safe
  upgrade, duplicate/concurrent requests, independent approval, correct three
  expense heads, inclusive/exclusive/recovery splits, original-rule duty reversals,
  mixed invoice/credit-note reconciliation, stale/retroactive/scope/access refusal,
  existing openings/manual/invoice/GLTB. No weakened financial guard.
- Final419unit/API PASS/3existing skips (54files), full typechecks/railway build,
  updated native OFF zero-DB smoke, built new setup/payment and exempt/zero invoice
  item preview/register plus existing opening/manual/GLTB CSV/print UI PASS.
  Mobile dialog/table bounds and screenshots inspected. No live financial input.
- Owned namespaces inspection [] and tunnel closure verified. Public11source
  aggregates preserved in every DB run. Protected remote opening checkpoint kept;
  existing production records untouched. Current production native switches remain
  unset/defaultOFF; pre-publication old deployed OFF smoke PASS independently.
- Next commit/push exact inactive functional release, verify Railway matching
  success/health/auth/new deployed bundle, then publish exact release records.
- Real chart/book/date/grants, tax approvals, verified openings and operational
  bank/subledger reconciliation remain launch prerequisites. Legacy operational
  VAT forms/cash reports are unchanged, not secretly reclassified by new setup.
  Step10 Balance Sheet/Management Accounts remains next reporting work, not started.

### VAT / Direct Expense Final Local PASS / Database Rerun - 2026-10-13 19:22 WAT

- Final419unit/API PASS/3existing skips, complete typechecks and rebuilt UI/server
  PASS; new native OFF smoke PASS with zero DB connections/writes.
- Built VAT configuration/stable retry/independent approval and source posting,
  preview invalidation, posted register, branch clearing, refresh/OFF/error and
  desktop/mobile accessible dialogs PASS. Screenshots visually inspected; mobile
  bounds explicitly asserted. Existing opening/manual/GLTB CSV/print UI PASS.
- First owned DB run4PASS/2FAIL: canonical invoice rule ordering and stale test
  configuration selection corrected, no weakened accounting guard. All6new cases
  plus4shared invoice/opening/manual/GLTB regressions now running on final backend.
- Final DB acceptance and commit/push/exact inactive deployment still pending.
  Operator guide ACCOUNTING_VAT_DIRECT_EXPENSE_SETUP.md added; no live activation.

### VAT / Direct Expense Built / Acceptance In Progress - 2026-10-13 19:12 WAT

- Added one scoped setup workspace/API, immutable effective-dated configurations,
  separate Duty/Shipping/Terminal heads, taxable/zero-rated/exempt codes, exact
  inclusive/exclusive calculations and reviewed input recovery percentages.
- Existing source adapters now verify applicable retained configuration, invoice
  item VAT versus stored totals, gross cash conservation, configured heads and
  original-rule duty reversal. Source identities/posting/opening/grants reused.
- Posted VAT register checks journal tax lines and includes aggregate credit-note
  reductions; mixed credit-note code apportionment is not invented. Legacy sources
  are reported as unclassified, not retrospectively presumed exempt/taxable.
- Initial419unit/API PASS/3prior skips, full build/typechecks PASS. Six owned DB
  acceptance cases and built desktop/mobile UI in progress; latest hardening needs
  final rerun. No push, live accounting activation or original data change yet.
- Reports/operational bank/customer histories remain unchanged; Step10 separate.

### VAT / Direct Expense Configuration Authorised - 2026-10-13 18:40 WAT

- Owner authorises completing both configurations, duplicate-work review, tests,
  records, commit/push and exact deployment verification. Clean e7e4c24 confirmed.
- Reuse native source identities, posting/reversal, permissions, opening readiness
  and reports. Add effective-dated independently approved tax/direct-cost settings,
  explicit source tax review and posted VAT reconciliation, not a second ledger.
- Keep real native flags OFF. No actual exemption, date, opening figure, historical
  reclassification, test-data deletion or official activation inferred.
- In progress: inspect/extend existing configuration and source adapters; acceptance
  and publication pending. Step10 remains separate.

### Opening Setup Deployed INACTIVE / Exact Resume Point - 2026-10-13 18:16 WAT

- Functional9d2d0701220152a0ec3ffde40696f5bdef171383 committed/pushed and
  exact Railway6acdcd78-6a60-4816-950e-f2e84cbf4c9d SUCCESS/matching hash
  verified. Post-success healthz:ok, unauthenticated opening API401. Official SSH
  NEW deployed bundle opening setup/verification and prior native/source/manual/
  GLTB OFF smoke PASS: zero native DB connections/writes. Both production flags
  independently false/defaultOFF; no native schema, official books or figures seeded.
- Nine distinct isolated DB/405unit/API/full build/built browser acceptance retained.
  Final isolated namespace inspection [] and tunnel closure PASS after verified
  targeted interrupted-run recovery. No production source/test data deleted or changed.
- Protected checkpoint-before-opening-setup-2026-10-13 retained at89a3b1b;
  older checkpoints preserved. Operator procedure: ACCOUNTING_OPENING_SETUP.md.
  Actual book/chart/date/grants/openings/professional approvals remain prerequisites.
- Owner confirms app not launched to staff: current records test-only. Accounts
  personnel will enter real figures, not guessed by the agent. Future test-data
  clearance is separate and backed-up; no blanket wipe or launch performed here.
- Resume: opening entry/independent verification/native readiness engineering
  complete and deployed inactive. Next authorised setup work may cover structured
  VAT/direct-expense mappings, then Step10 Balance Sheet/Management Accounts.
  Neither started in this task. Native readiness does not initialise operational
  banks or detailed AR/AP/deposit histories; source controls must reconcile before
  separately authorised real launch. Publication proof follows in records commit.

### Opening Setup Engineering Accepted / Publishing INACTIVE - 2026-10-13 18:05 WAT

- Opening Balances UI/API and universal native prepare/post readiness engineering
  accepted. Existing exact opening engine reused; full chart/explicit zeros,
  independent decisions, immutable corrections/audit, branch/date/current grants,
  no fake zero journal, legacy unposted cancellation and SQL protections covered.
- Final8owned DB cases PASS709s (4new+4shared opening/invoice/manual/GLTB);
  focused2PASS159s covers extra legacy cancellation plus forward/GLTB readiness.
  Nine DISTINCT accepted scenarios total; focused overlap is not an extra case.
  One initial focused tunnel drop prevented teardown. Exact own namespace
  acct_foundation_1791909394105_c1d3d386 recovered after identity/time inspection;
  public11source aggregates unchanged through cleanup. Fresh focused rerun and
  owned schema/tunnel cleanup PASS. No production test fixtures or trigger changes.
- Harness now drains tunnel streams during asynchronous tests and has strictly
  scoped namespace inspect/recovery options; interruption root cause not proven.
  405unit/API PASS/3prior skips,52files; all typechecks/build/OFF zero-DB smoke,
  final opening/mobile/chart-refresh/accessibility and shared manual/report browser
  checks PASS. Test screenshots inspected; browser writes dummy loopback only.
- Protected pre-work remote89a3b1b tag retained; production flags independently
  false/defaultOFF. No official date/balances/approval or live activation inferred.
  Existing live test data not deleted or changed. Future clean launch separate.
- ACCOUNTING_OPENING_SETUP.md records operation/limits and native-only readiness:
  existing operational cash/bank/source writers unchanged; native openings do not
  automatically initialise operational bank or customer/supplier subledger records.
- Next functional commit/push/exact inactive deployment/health/SSH proof, then
  records publication. Subsequent setup work VAT/direct-cost mappings; Step10 not
  started. Actual chart/book/date/grants/tax/opening controls still required for launch.

### Opening Setup Local Acceptance / Final Database Gate - 2026-10-13 17:29 WAT

- 405unit/API PASS/3prior skips (52files), full typechecks/build/local rebuilt OFF
  smoke PASS. Built loopback opening preview/stable retry/explicit zeros/independent
  verification/branch clearing/refresh/chart-change form guard/mobile dialogs/OFF/
  errors PASS; desktop/mobile screenshots inspected. Existing manual and GL/TB/
  CSV/print browser regressions PASS. No production accounting inputs implied.
- Corrected8DB rerun7PASS/1timeout: all4new opening cases and shared opening,
  invoice and GL/TB passed; expanded manual regression exceeded old120s budget.
  Raised only that case to240s, not engine guards. Final8case rerun running with
  stronger SQL completeness/amount/policy checks and raw readiness refusal.
- Readiness blocks forward prepare/post, not audited legacy-draft cancellation.
  Added a controlled shadow-schema legacy cancellation regression; focused final
  verification pending after the running suite. No live reset or trigger disabling.
- No functional code push/activation yet. Five-new-case/database acceptance and
  inactive exact deployment remain publication gates; actual future launch separate.

### Opening Setup Built / Acceptance Corrections Running - 2026-10-13 17:07 WAT

- Added complete-chart explicit balances/zero evidence, scoped API and entry/
  inspection/reviewer UI, immutable setup decisions and atomic exact opening posting
  through the existing engine. Verified-zero setup creates no financial journal.
  Native forward preparation/posting now requires a verified branch initialization;
  existing cash/operational writers remain unchanged and official switches stay OFF.
- Pre-work89a3b1b protected remote tag checkpoint-before-opening-setup-2026-10-13
  pushed and peeled target verified. Existing checkpoints and live records preserved.
- Initial404unit/API PASS/3prior skips. Build exposed command-union and public
  detail typing errors, corrected. Initial8owned DB run1PASS/7FAIL found JSONB
  key-order hash mismatch, not changed figures. Reused stableEvidence canonical
  serialization; added exact round-trip regression instead of weakening checks.
  Failed-run tunnel closed; no publication before final acceptance.
- Final build, owned8DB rerun, updated units and built browser acceptance pending.
  No live balance entry, test-data clearing, VAT implementation or Step10 started.

### Opening Setup Authorised / Test-Only Launch Boundary - 2026-10-13 16:36 WAT

- Owner authorises building opening entry/verification; accounts personnel will
  provide figures. Owner confirms all current records remain test data and staff
  launch has not occurred. Real commencement date is a future explicit decision,
  not any earlier deployment/test date. No official balances supplied or guessed.
- Future clearing of test records is a separate backed-up launch operation,
  not an instruction to delete now. Preserve owner access, configuration, code,
  checkpoints and evidence; no blanket production deletion implemented here.
- Scope now: approved book/branch Opening Balances UI/API through existing engine,
  complete account/zero evidence, independent verification, immutable corrections
  and mandatory readiness before forward native posting. Zero setup must not
  manufacture a financial journal. Structured VAT and Step10 remain separate.
- Preserve current documentation updates, create verified pre-work checkpoint,
  implement and accept isolated/API/UI controls, publish INACTIVE with exact proof.
  No production schema/flags or official financial writes authorised this turn.

### Recommended Setup Prerequisites / Next Action - 2026-10-13 16:09 WAT

- Owner asks next action, not implementation. Recommend first extending the
  existing opening engine with authorised entry, independent verification and
  mandatory readiness UI/API; then structured VAT and explicit direct-cost mapping.
- Building/testing these controls may proceed when instructed while Head of
  Accounts prepares actual dated balances. Actual chart/date/tax approvals remain
  activation gates; no fabricated approvals, dates or production fixtures.
- Step10 Balance Sheet/Management Accounts remains the next reporting roadmap;
  these setup prerequisites do not renumber completed Steps6-9. Verify setup and
  reports with isolated fixtures before real opening approval/authorised activation.
- Documentation-only proposed sequence recorded; no implementation, new tests,
  commit/push/deployment or official activation performed in this discussion.

### Owner Accounting Requirements / Setup Gaps Recorded - 2026-10-13 16:03 WAT

- Owner directs duty/shipping/terminal direct expenses, services stated exempt,
  applicable taxable cost VAT7.5%, separate taxable/zero-rated/exempt classifications,
  official application go-live commencement and Head of Accounts' all-GL/bank
  openings entered/verified by authorised personnel before live accounting.
- These are recorded business requirements, not professional exemption evidence
  or complete book/chart/cutover approval. Exact YYYY-MM-DD go-live and dated
  balances not supplied. Do not assume today/deployment or replay existing test data.
- Source review: existing opening preview/preparation/independent posting and
  cutover engine reusable. Public opening setup screen/API and mandatory reviewed
  initialisation before first forward posting absent. Pending-opening/late-opening
  guards alone do not satisfy that stronger requirement. No duplicate engine needed.
- Invoice rate/amount and output-VAT mapping exist, but no typed transaction
  taxable/zero-rated/exempt classification or complete purchase VAT treatment.
  Explicit source/expense-head mapping and tax recovery/cost rules require approval.
- Official Act checked for taxable7.5%, exempt/zero distinctions and conditional
  input credit; company-specific exemption not verified. See
  ACCOUNTING_POLICY_REQUIREMENTS_2026-10-13.md for sources, gaps and next actions.
- Documentation only: no code/production data/schema/flags changed or new live
  tests performed. Step9 accepted engineering retained; actual accounting remains
  inactive per last verified release. Step10 not started. Await missing date,
  opening schedule/professional evidence and implementation/activation instruction.

### Step 9 Deployed INACTIVE / Exact Resume Point - 2026-10-12 18:18 WAT

- Functional710f58e9c79e046b3a996c75420399b1681fa74d committed/pushed;
  exact Railway85a1facf-8e6b-40eb-82c9-4e6fb7bd3a76 SUCCESS with matching
  commitHash verified. Post-success live healthz:ok and unauthenticated manual
  API refused401. Official SSH updated deployed native bundle smoke PASS for
  manual/review/reversal, prior source/opening/GL/TB/report gates: zero native
  DB connections/writes. Both production native switches false/defaultOFF.
- Final9isolated/390unit/API/build/built dummy desktop/mobile/GLTB acceptance
  retained; the earlier namespace regression is corrected and covered. No live
  native migration, official book, dummy finance record or source mutation created.
- Protected pre-Step9 tag remains at578a43d; older checkpoints preserved. Real
  accountant/policy/chart/book/cutover/reconciled opening approval still outstanding.
  Evidence/calculation schedules are reviewed inputs, not automatic asset/payroll
  engines or proof of accounting completeness. Native activation not authorised.
- Resume: Step9 engineering complete and inactive deployed. Step10 Balance Sheet
  and Management Accounts is the next engineering roadmap, not started. Obtain
  actual professional approvals before separately authorised official activation.
  Do not repeat accepted tests or create duplicate fixtures. This proof is saved
  in the records publication commit following the functional release.

### Step 9 Engineering Accepted / Publishing INACTIVE - 2026-10-12 18:07 WAT

- Final owned Railway isolated run9/9PASS in736s:6new manual scenarios plus
  existing invoice/source recognition, posted GL/TB and legacy concurrent-engine
  regressions.45deliberately filtered prior cases. Owned schema/source-preservation
  assertions and isolated tunnel closure passed. Namespace compatibility is resolved.
- Full50unit/API files390PASS/3existing skips; complete typechecks/Railway build,
  rebuilt OFF zero-DB smoke, manual built dummy workflow/mobile accessibility and
  shared GL/TB/CSV/print checks PASS. No live financial write or actual approval
  implied by isolated or dummy browser fixtures.
- Manual workflow reuses the existing engine: evidence-backed drafts, immutable
  linked revisions, submission/rejection, independent posting, exact full reversals,
  chart/control protection and scoped permissions. Procedures and limits are in
  ACCOUNTING_MANUAL_JOURNALS.md. Source/opening controls remain separate.
- Pre-Step9 protected remote checkpoint retained at578a43d. Actual professional
  policy/chart/cutover/opening approval remains outstanding; production switches
  stay OFF. Commit/push then exact inactive deployment/health/SSH proof next.

### Step 9 Final Local Checks PASS / Database Gate Pending - 2026-10-12 18:05 WAT

- After the identity compatibility correction, full50unit files390PASS/3existing
  skips. Rebuilt native inactive smoke PASS, including all manual methods with
  zero DB connections/writes; final built manual desktop/mobile dummy browser
  workflow PASS. Earlier full typecheck/build and read-only GL/TB UI pass retained.
- Final9selected isolated DB cases are running; no acceptance inferred from a
  quiet buffered runner. Functional commit/push/inactive deployment still pending.

### Step 9 Compatibility Regression Corrected / Rechecking - 2026-10-12 17:54 WAT

- Final8selected DB run:6manual+1shared invoice case PASS;1older GL fixture failed
  because new manual reservation collided with legitimate older manual:* engine
  identities. Corrected NEW workflow to reserved adjustment:* prefix; preserved
  previous manual:* and immutable identities, rather than changing old fixtures
  or weakening their protections. New SQL workflow guard matches new prefix.
- Failed run namespace/public11source guard/tunnel cleanup passed. No publication
  or production changes. Final6manual+shared GL/source/legacy concurrency rerun
  and rebuild pending; current engineering acceptance not claimed complete yet.

### Step 9 Interface / Regression Milestone - 2026-10-12 17:51 WAT

- Final390unit/API PASS/3prior skips (50files), full typecheck/build and final
  built-bundle OFF smoke PASS. Built manual dummy-GET/POST browser checks PASS:
  draft/stable retry/submission/different reviewer posting/evidence/audit, protected
  account exclusion, branch clearing/same-scope refresh, desktop/mobile bounded
  dialog, inactive/error states. Desktop/mobile screenshots visually inspected.
- Existing built read-only GL/TB/CSV/drilldown/print browser regression PASS.
  No browser or dialog accessibility warnings. Tests are loopback dummy fixtures,
  not a signed-in production financial posting test. Final8isolated tests pending.
- Pre-Step9 protected tag pushed; remote peeled target578a43d verified. Both
  production native flags false/defaultOFF rechecked. All older tags preserved.
- Publication pending final DB acceptance; no production native migration/data.

### Step 9 Manual Journals Authorised - 2026-10-12 17:15 WAT

- Owner requests Step9. Clean restored master578a43d confirmed; accepted Step8
  engine, read-only GL/TB and protected checkpoints retained. No duplicate ledger.
- Extend the same engine with evidence-backed adjustments, reviewed account
  protection, draft revision history, submission, independent review/posting and
  exact linked reversals. Source subledgers and reviewed openings remain separate.
- Official native accounting/schema stay OFF. Real accountant/chart/cutover/
  opening approvals remain outstanding; engineering is not official activation.
- Implementation, isolated/API/UI acceptance and inactive publication pending.
  No live financial fixtures or repeated completed live tests authorised/needed.

### Step 9 Implementation / Acceptance Running - 2026-10-12 17:44 WAT

- Added manual preparation/revision/review/independent posting/full reversal to
  existing engine, immutable SQL workflow/account-protection guards, strict scoped
  CSRF/finance APIs, regenerated contracts, accessible responsive queue/form/dialogs.
  No second ledger; source/opening workflows and official OFF boundary retained.
- Initial6/6 isolated cases PASS (481s;48 intentionally filtered), namespace/public
  source preservation/tunnel cleanup passed. 390unit/API PASS/3prior skips; full
  typechecks/build/local inactive zero-DB smoke PASS. Initial API fixtures omitted
  CSRF, corrected fixtures rather than weakening authentication. Browser check
  caught ambiguous native-select labels, corrected; final built UI pending.
- Final6manual +2shared source/report DB regressions running, including added
  failed-revision rollback assertion. Publication pending final acceptance.
- ACCOUNTING_MANUAL_JOURNALS.md records procedures, actual review requirements,
  retained reference (not new upload) evidence and approved schedule inputs, not
  automated asset/payroll engines. Real approvals/cutover/activation still pending.

### Step 8 Deployed INACTIVE / Exact Resume Point - 2026-10-11 22:30 WAT

- Functional187703d6d003a408ec78dee67c908a18c275bde1 committed/pushed.
  Exact Railwaycc0d733a-0941-423a-8a92-19dd5f8cb096 SUCCESS with matching
  commitHash verified. Public healthz:ok; unauthenticated catalog refused401.
- Official SSH deployed updated native bundle smoke PASS: exact GL/TB and
  catalog/options/report/journal disabled gates, previous source/opening gates,
  zero native DB connections/writes. Both production native flags independently
  confirmed false/defaultOFF. No production books/schema/source fixtures created.
- Protected checkpoint-before-accounting-step8-2026-10-11 pushed and remote
  peeled target verified ae10f546eda4d39ef6b205100f0b70ed6b850487, the prior
  exact successful inactive release. All older checkpoints preserved.
- Final5isolated/369unit/build/built-UI/CSV/printed-PDF acceptance retained.
  This proves deployed INACTIVE engineering, not official source completeness,
  accountant approval, opening reconciliation or fresh signed-in live GL figures.
- Resume: Step8 engineering complete. Await actual approved policies/chart/book
  scope/dated cutover/openings before separately authorised activation; Step9
  manual journals/adjustments is the next engineering roadmap, not started here.
  Use ACCOUNTING_REPORTS.md; do not repeat accepted tests or create duplicate data.
- Publication records follow this functional proof. Acceptance entry timestamp
  corrected to observed22:26 before functional commit22:27, not a new test result.

### Step 8 Engineering Accepted / Publishing INACTIVE - 2026-10-11 22:26 WAT

- General Ledger and Trial Balance engineering complete for read-only posted
  native books; existing cash/source views unchanged. Same engine and explicit
  grants reused; no second ledger, new migration or source posting introduced.
- Final owned-isolated run5/5PASS:4new report scenarios +1shared Step7 coverage
  regression (373s,43deliberately filtered). Run-owned schema removed, eleven-source
  public isolated preservation guard and tunnel closure PASS. No live financial
  records touched. Posted account immutability retained and explicitly tested.
- Final48unit files:369PASS/3prior skips; all typechecks/full railway build/local
  OFF exact GL/TB zero-native-connection smoke PASS. Final built-browser dummy GET
  tests PASS: scoped reports/CSV/drilldown/dialog, old-branch clearing, same-scope
  refresh, mobile overflow, OFF/error states. Rendered two-page PDF now preserves
  final source exception/amounts with app chrome omitted and legible print colours.
- Documented procedures/50,000-line hard limit/100exception disclosure in
  ACCOUNTING_REPORTS.md. Balance equality never asserts source completeness or
  independent control approval. Tests are isolated/UI fixtures, not official live
  book approval or live financial reconciliation. Exact inactive deployment next.
- Production schema/posting remain OFF; actual accountant/chart/rules/cutover/
  opening controls still pending. Next engineering roadmap: Step9 manual-journal
  and adjustment UI through this engine, only after separate owner instruction.

### Step 8 Implemented / Final Acceptance Running - 2026-10-11 22:25 WAT

- Added read-only native General Ledger/Trial Balance APIs, finance pages and
  navigation. Existing engine/read grants/posted journals reused; operational cash
  ledger and source writers unchanged. Exact opening/movement/closing/running
  balances, book/branch/date/period/account filters, source/journal drilldown,
  matching CSV/print, explicit OFF/loading/error and coverage states implemented.
- 48 unit files:369PASS/3prior skips; full typechecks/build and local deployed-bundle
  OFF smoke PASS. Initial built-UI controls passed. Visual PDF inspection caught
  scroll-ancestor clipping; corrected print layout/contrast and final UI/build
  acceptance running. Accessible native-filter names corrected before publication.
- Initial four new isolated cases:3PASS/1fixtureFAIL. Existing immutable-account
  guard correctly refused fixture deactivation after posting; corrected fixture
  asserts refusal, deactivates only unused account. Guard was not weakened. Final
  four reports +one shared source-coverage regression running; no DB pass inferred.
- ACCOUNTING_REPORTS.md documents use and limits. Native schema/posting remain OFF,
  no production fixtures or official approval. Publication pending final acceptance.
  Step9 manual journal UI and real professional cutover remain separate next work.

### Step 8 General Ledger / Trial Balance Authorised - 2026-10-11 21:57 WAT

- Owner requests Step8 implementation. Clean master ae10f54; accepted Step7
  source connections and protected checkpoints retained. No new ledger writer.
- Build read-only posted-journal GL/TB APIs/pages, account/date/period/branch
  filters, exact decimal opening/movement/closing balances, journal/source
  drilldown and matching CSV/print. Whole-book scope requires every branch grant;
  do not consolidate different books or silently broaden the active branch.
- Reuse native read grants and approved policy; balance equality is not source
  completeness. Show historical/source exceptions separately. Production native
  schema/posting remain OFF; accountant/cutover approval still outstanding.
- Isolated calculation/API/DB and interface checks pending. No production
  fixtures, historical classification, public posting or Step9 journal UI authorised.

### Remaining Step 7 Deployed INACTIVE / Exact Resume Point - 2026-10-11 13:15 WAT

- Functional fd5e13146cb1d40ed02e95cfaa17cd7b0c62a52d committed/pushed;
  Railway2e7d718f-df0c-4041-8c97-b60fb9a876e8 SUCCESS with exact commitHash.
  Live healthz:ok. Official SSH deployed settlement/invoice/operational/opening/
  reconciliation inactive smoke PASS with zero DB connections/writes.
- Both production native flags absent/defaultOFF, independently rechecked.
  No production native schema, books, source edits or financial fixtures created.
  Protected checkpoint-before-accounting-step7-2026-10-11 still points to ec7a8f4.
- Supported Step7 engineering accepted/deployed:21 distinct isolated scenarios
  across final runs plus final13 shared-source rerun;353units/3prior skips and
  complete build/typechecks PASS. Records publication follows this functional proof.
- Resume: await actual accountant approval and real chart/scope/cutover/opening
  controls; do not repeat completed source tests or activate posting on dummy
  evidence. Next engineering roadmap is Step8 General Ledger/Trial Balance UI,
  not started or included here. Historical attribution and unsupported recovery/
  subledgers remain disclosed limits in ACCOUNTING_SOURCE_CONNECTIONS.md.

### Remaining Step 7 Engineering Accepted / Publishing - 2026-10-11 13:10 WAT

- All remaining EXISTING supported source adapters implemented in the same native
  engine: credit notes/client credit/reversals/write-offs; duty/reversal/container
  payments; overhead/base/top-up/direct and scheduled settlement; five classified
  standalone categories; explicitly reviewed funding/transfers. Added reviewed
  opening preparation and scoped source/control reconciliation, not another ledger.
- Accepted21 Step7 scenarios across hardened5 +corrected16 runs. Final shared13
  rerun PASS (743s;31 intentionally filtered) verifies final invoice-link evidence,
  stale facts, deduplication, reversal, independent approval, branch/period/cutover
  and no duplicated cash. All owned-schema/public11source guards/tunnels cleaned.
- Final46unit files:353PASS/3prior skips; full railway build/typechecks and inactive
  local zero-connection smoke PASS. Checkpoint ec7a8f4 preserved. Publishing next.
- Engineering complete for EXISTING supported Step7 scope only. Official posting
  and native schema stay OFF. Real accountant approval, chart/book scope, dated
  cutover/opening controls and historical501/missing-head exceptions remain pending.
  Public accounting screens/reports and unsupported subledgers (Steps8-12) not built.

### Corrected Source Acceptance / Final Invoice-Link Check - 2026-10-11 12:59 WAT

- Corrected overhead +2 reviewed opening +13 shared invoice/settlement cases
  PASS (16/16;28 deliberately filtered,942s). Together with five hardened
  operational PASS, all21 supported Step7 scenarios have current acceptance.
  Owned namespaces/public eleven-source baseline/tunnel cleanup verified.
- Final evidence now retains linked invoice ID for settlement sources and strips
  caller reference extras. Moving a payment to another invoice for the same
  client must invalidate its draft. Final13 shared-source cases are running on
  this last trace-field change; do not substitute the earlier16 run for it.
- Final46unit files:353PASS/3prior skips, full railway build/typechecks and
  rebuilt inactive zero-connection smoke PASS. VAT evidence decimals normalized.
- Publication pending this final shared regression. No live accounting flags,
  source records, books or balances changed. Actual accountant-approved policy,
  dated cutover/openings and historical attribution remain separate gates.

### Final Source Run: Five PASS / Overhead Query Corrected - 2026-10-11 12:36 WAT

- Hardened five operational cases PASS: duty/container/banks, classified payments/
  loan/asset basis, credit use/reversal, write-off and source/control reconciliation.
  One overhead case failed on ambiguous ORDER BY paid_at after UTC aliasing;
  qualified the original table columns. No live app data or release was affected.
- Owned schema and eleven-source public isolated preservation guard cleaned;
  authenticated tunnel closed. Final overhead +2opening +13existing invoice/
  settlement regression now running. Do not call that run passed yet.
- Final352units/3prior skips PASS. Corrected a test-only invoice treatment enum
  (liability, not client_funds); full typecheck/build and inactive local smoke PASS.
- Publication still pending final DB acceptance. Native production flags remain
  inactive and actual professional policy/cutover remains outstanding.

### Initial Remaining Source Acceptance PASS / Final Safeguards - 2026-10-11 12:27 WAT

- Initial eight new owned-schema cases PASS (767s); public isolated cash-source
  guard, schema cleanup and tunnel closure PASS. This run imported code before
  final loan-balance/timezone/source-origin checks, so it is not final acceptance.
- Final six operational cases running with posted-balance proof for loan/capital
  reductions and asset recoveries, explicit UTC source timestamps/Lagos dates,
  original AR/account/source proof, direct plus scheduled bill settlement and
  broader eleven-source preservation guards. Openings/shared-source regression next.
- 352unit PASS/3prior skips, full build/typechecks and rebuilt inactive smoke PASS;
  new late-opening/legacy-invoice refusal still needs final checks. No production
  DB/source/flags change. Added ACCOUNTING_SOURCE_CONNECTIONS.md procedure/limits.
- Reviewed openings cannot be used to re-recognize old invoices through a guessed
  later date. Historical invoice/client/deposit attribution, actual dated cutover,
  professional policy and unknown legacy heads still require real approved review.
- Step7 supported-source engineering implemented, acceptance/publication pending;
  full official source completeness/cutover is NOT claimed. Steps8-12 not started.

### Remaining Step 7 Internal Connections / Acceptance Running - 2026-10-11 12:06 WAT

- Implemented remaining existing-source adapters: credit notes/client credit,
  stored audited write-offs, duty/reversal, container costs, overhead/base/top-up/
  expense payment, classified standalone payments, reviewed bank funding and
  transfers. Existing engine/identities reused; no second ledger/source writer.
- Reviewed opening preparation reuses preview validator, requires exact dated
  controls for every line and blocks forward journals until opening is posted.
  Added scoped source inventory and independent account-control differences;
  missing/stale/unclassified/pre-cutover records remain explicit exceptions.
- Issued invoice retries now retain previously posted original recognition after
  subsequent adjustments. Unposted adjusted historical invoices still refused.
  Write-off matches reconciled unpaid AR; duplicate Bad Debt payable refused.
  No fabricated cash/recovery/asset schedule or historical classification.
- Initial 41 new pure cases and API typecheck PASS. Owned-schema isolated
  acceptance is starting; full regression/build/publication/deployed proof pending.
  Production native posting/schema remain OFF; no live source/flags/books changed.
- Step7 is engineering-in-progress, not official cutover. Accountant approval,
  reviewed actual cutover/openings and historical exceptions remain separate gates.

### Remaining Step 7 Engineering Authorised - 2026-10-11 11:44 WAT

- Owner requests remaining Step7 implementation, not another duplicate ledger.
  Clean restored master dc9b0e4; invoice and deposit/collection families deployed
  inactive. Continue all existing operational source families, reviewed opening
  preparation and coverage/control reconciliation. Keep production flags off.
- Source review: credit-note invoice adjustments are not receipts; overhead-linked
  schedules write expense_payments only. Overhead header includes top-ups, so base
  recognition must subtract separately dated top-ups. Bad Debt overhead is invoice
  write-off evidence, not another payable. Bank funding has no stored purpose;
  require explicit classification. No prose-derived amounts or invented recovery.
- Existing source IDs, dates, classifications, independent approval, branches and
  atomic native engine remain authoritative. Missing historical heads, unclassified
  payments and unsupported recovery/asset schedules remain disclosed exceptions;
  no accountant approval, opening figure, new official book or activation inferred.
- Implementation/test/publication pending. Preserve current and older checkpoints.

### Step 7 Invoice Recognition Deployed Inactive - 2026-10-11 11:00 WAT

- Functional d0d8c0ceb81f71c3ea82b749bdb5b85e41d814c3 committed/pushed.
  Exact Railway f4ddb2b0-c713-4b0a-a6b8-0fc1e0149b86 SUCCESS with matching
  commitHash verified through authenticated CLI. Public healthz:ok; official SSH
  deployed bundle smoke PASS: invoice/settlement/opening pure checks and disabled
  preview/preparation gates before any connection, zero DB connections/writes.
- Final invoice5/5 and earlier combined13/13 accepted; final311unit/3prior
  skips/build/typechecks PASS. Isolated schemas/baseline guards/tunnels cleaned.
  Both production native switches inactive (variables absent, defaults off).
  No live financial records, native schema/books/grants/openings or current UI/
  report calculations changed. Protected pre-Step7 ec7a8f4 tag remains intact.
- Step7 PARTIAL: deposits/collections and issued-invoice recognition engineering
  now accepted/deployed inactive. Real6A professional policy approval still pending.
  Exact next native source family: credit notes/client credit/bad debts/recoveries,
  then remaining recorded source families and approved dated openings/import,
  completeness/control reconciliation and separately authorised live cutover.
- Both registers, roadmap and timestamped session/index updated. Records-only
  publication follows this functional release proof; no duplicate test or live
  invoice needed. Evidence-size/unsupported-treatment boundaries remain explicit.

### Step 7 Invoice Recognition Accepted / Publication In Progress - 2026-10-11 10:55 WAT

- Final isolated5/5invoice PASS after canonical key-order delta;31other cases
  intentionally filtered. Earlier combined13/13 exercised new5invoice and all
  8existing settlement controls;23prior foundation controls not rerun this turn.
  Both run-owned schemas removed, public isolated three-source baseline guards
  unchanged, both authenticated test tunnels closed. No production data writes.
- Final45unit files311PASS/3prior skips (19new mapping cases), full typechecks/
  railway:build and rebuilt inactive bundle smoke PASS. One source-ID recognition,
  exact AR/income or client-funds/recorded-VAT splits, no second cash on allocation,
  concurrency, changed-source refusal and approval/branch/period checks accepted.
- Native invoice mapping is internal/inactive; production native variables absent
  (fail-closed defaults), no new schema/books/grants/openings/auto-posting or UI.
  Existing financial sources/reports and protected pre-Step7 ec7a8f4 tag retained.
- Commit/push/exact Railway/health/deployed smoke proof in progress. Step7 remains
  partial, real6A accountant approval pending. Next source family is credit notes/
  client credit/bad debts/recoveries using their existing operational sources;
  existing ACCT004/005 cash/AR fixes remain closed, not duplicate work. Then duty/
  disbursements, overhead/schedules, funding/transfers, supported assets/advances/
  loans/equity, dated approved openings/import, completeness/reconciliation/cutover.
- Limitations: review evidence above existing4000characters is refused; unsupported
  asset/pass-through/legacy treatments need dedicated approved mappings. No guessed
  source date, full Step7/GL/TB/official accounting or production acceptance claim.

### Step 7 Invoice / Settlement Integration PASS - 2026-10-11 10:49 WAT

- Combined isolated13/13PASS:5invoice recognition +8existing settlement cases;
 23prior Step6 cases intentionally filtered, not newly rerun or failed. Owned
 schema cleanup, three public isolated cash-source baseline guards and test
 tunnel closure PASS. No new live fixture, production schema or source posting.
- One shared-B/L/two-container dummy invoice recognised once; recorded VAT/AR/
 income, cash collection and deposit allocation reconcile without another cash
 receipt. Concurrent prepares/posts deduplicated, changed source/review refused,
 independent approval, branch/account/policy/date/period restrictions retained.
- Final canonical object-key retry hardening occurred after combined run loaded
 modules; final five-invoice run now underway for that delta. Final311unit/
 3existing skips/full build/typechecks/inactive rebuilt smoke PASS. Publication
 remains pending final DB acceptance, not a live accounting activation.

### Step 7 Invoice Adapter Implemented / Final Acceptance Pending - 2026-10-11 10:43 WAT

- Added internal previewInvoice/prepareInvoice through the existing engine and
  source revalidation at independent approval. Exact source invoice ID, header/
  item reconciliation, own-branch client/containers and active book categories;
  item splits aggregate once, even with several containers sharing one B/L.
- Explicit supported income/client-funds liability splits and separate recorded
  VAT control only. Other pass-through/asset/legacy treatments need separately
  reviewed support; no accountant rule or 7.5% tax rate inferred. Recognition date
  requires evidence and cannot predate source creation or approved cutover.
  Source status/updated_at is not hashed as immutable recognition evidence;
  later collection status changes do not generate another recognition journal.
- New19pure mapping units PASS; earlier full310unit/3prior skips/build passed
  before final canonical object-key retry hardening. Final full units/build and
  isolated source run still pending. Source evidence exceeding existing4000
  character journal limit is refused, not truncated or silently summarised.
- Provider read verifies native posting/schema variables ABSENT, not true;
  defaults are fail-closed. No production flag/schema/source/book/grant writes,
  official openings or public accounting interface. Step7 remains partial.

### Step 7 Issued-Invoice Family Authorised - 2026-10-11 10:29 WAT

- Owner authorises continuing Step7 engineering while awaiting accountant reply.
  Resume issued-invoice/AR/revenue/tax family, not duplicate deposits/collections,
  a new ledger or Steps8-12. Clean restored master1d96879; preserve checkpoints.
- Source review: invoice status issuance does not store an immutable issue date;
  created_at is draft creation and updated_at can change on payments. Require
  explicit reviewed recognition date/evidence, not infer it from either field.
  Require per-item exact income/client-funds splits and explicit tax control,
  not assume all-inclusive charges are all earned income or recalculate VAT.
- Reuse current source/engine/approval/branch/period/idempotency controls. Keep
  source writes, public auto-posting, native schema and activation off; no real
  accountant approval/openings/grants inferred. Implementation/tests pending.

### Step 7 First Source Family Deployed Inactive - 2026-10-11 02:23 WAT

- Functional5eee7675926d8d6e69308213d64d5b27e5fa2060 committed/pushed to
  origin/master. Exact Railway b19f20c5-a54a-491b-8882-cb40845c0fe4 SUCCESS
  with matching commitHash verified via authenticated provider CLI; public
  healthz:ok. Deployed internal bundle smoke via official SSH PASS: deposit/
  zero-cash allocation/opening preview, credit refusal and disabled source
  preview/preparation gates; zero DB connections/writes. Both live schema and
  posting switches remain inactive. No new public accounting screen/auto-poster.
- Step6 engineering exists and fresh23foundation controls passed within full30;
  real6A policy/chart/legal-book/calendar/cutover/named grants approval remains
  unconfirmed, not replaced with dummy test approvals. No duplicate foundation.
- Step7 STARTED/PARTIAL, first deposit/invoice-settlement family accepted and
  deployed inactive. Final source8/8 and full30/30 together31distinct controls,
  not one final31run; final292units/3existing skips, build/typechecks PASS.
  Owned schema, public isolated baseline guards and both tunnel cleanup PASS.
- Protected pre-Step7 code tag at ec7a8f4 and older code/DB checkpoints preserved.
  Production financial sources, native schema/books/grants and opening balances
  not created/modified. Existing dashboard/operational/financial calculations
  untouched; notification ec7a8f4 live acceptance remains separately recorded.
- Exact next engineering family: issued-invoice/AR/revenue/tax source mapping
  behind the same explicit approved-policy boundary, then credit notes/bad debts,
  duty/disbursements, overhead/schedules, funding/transfers and supported assets/
  advances/loans/equity. Approved openings/import, source completeness and control
  reconciliation must precede live activation. Do NOT start Steps8-12 or claim
  official accounting/full Step7 complete. Current flags remain false.
- Both authoritative registers, roadmap and timestamped session/index updated;
  records-only publication follows functional release evidence. No extra tests
  or duplicate live fixtures required merely to update documentation.

### Step 7 First Family Accepted / Publication In Progress - 2026-10-11 02:15 WAT

- Final isolated source8/8PASS (23foundation cases intentionally filtered out).
  Earlier full30/30 passed all23foundation +7initial source cases. Combined31
  distinct cases accepted across these runs, NOT a single final31-case run.
  Final run covers source availability/dating, unchanged receipt, allocation
  reversal without bank movement, no freehand offset, stale approval refusal,
  retries/concurrency/conflicts, branches/grants/periods/cutover and non-cash
  credit/excess/credit-note refusal. Schema/public isolated baseline/tunnel
  cleanup PASS in both runs. No production dummy records or source writes.
- Final unit292PASS/3existing skips (44files), complete build/typechecks and
  inactive bundle smoke PASS. Native schema/posting flags remain false. Source
  adapters and pure openings validator accepted as first partial Step7 family;
  no official AR/opening/revenue recognition, source activation or new public UI.
- Owner-authorised commit/push/deploy now in progress; fetched origin/master,
  no divergence. Exact commit/provider/health/deployed smoke evidence next.

### Step 6 Fresh Acceptance PASS / Final Step 7 Acceptance Running - 2026-10-11 02:08 WAT

- Full isolated foundation run30/30PASS: all23existing Step6 controls plus
  seven initial Step7 source cases. Run-owned schema removed, public isolated
  invoice-payment/deposit/schedule-payment financial baseline guard passed,
  authenticated SSH tunnel closed. No production schema or source changes.
- Final source safeguards add allocation availability/dating, unchanged parent
  receipt evidence, unknown-status refusal and dedicated operational source
  reversal rather than freehand offsets. Final focused eight-case Step7 run
  in progress; do not represent first30run as testing these final changes.
- Final full units44files292PASS/3prior skips, final railway:build/typechecks
  PASS. Inactive built-bundle smoke PASS: mapping/opening validation, disabled
  preview/preparation gates, zero DB connections/writes. Both live accounting
  flags checked false via authenticated provider CLI, credentials not logged.
- Source publication still pending final focused acceptance. Step6 code/tests
  are complete;6A professional sign-off remains outstanding. Step7 STARTED,
  not complete or activated. Remaining mapping/cutover scope below unchanged.

### Notification Deployed / Step 7 First Source Family In Progress - 2026-10-11 01:52 WAT

- Notification functional ec7a8f42dc787038cf1e4aaf5f8bfe9c24781610 pushed.
  Railway 3bde9bfc-b62c-4154-8574-80003183e4f9 ACTIVE/success; its source
  link identifies that exact commit. Public healthz:ok. Owner-session All->Lagos
  sidebar displays Loading branch notification count, not the old23, then17;
  loaded bell83 versus All131. Cached Lagos->All shows its own23 immediately.
  BRN-SCOPE-UI-002 closed for this bounded two-way badge/bell acceptance. Live
  read/history mutations not repeated; prior local fixture coverage retained.
- New protected checkpoint-before-accounting-step7-2026-10-11 at ec7a8f4 created
  and pushed; older protected checkpoints untouched. No production data changed.
- Duplicate check confirms existing Step6 engine, migration, periods, grants,
  policy approval gates and 23 distinct isolated controls; reuse them. Six
  technical phases already deployed inactive. Actual6A professional approval,
  policy/cutover/openings/named production grants remain unconfirmed; no invented
  sign-off or mandatory company hierarchy. Step6 is NOT approved live accounting.
- Step7 starts with internal authoritative deposit/invoice-settlement adapters,
  zero-cash linked deposit allocation, stable one-money-fact event identity,
  exact reversal and source revalidation at independent approval. Credit-note,
  write-off/excess-collection history is refused pending its dedicated mapping.
  Opening balances have an evidence-based balanced preview only, no import or
  guessed plug. No operational writer/API auto-posting hook or accounting flag
  activation, production schema changes or source backfill.
- New focused mapping units12PASS; full unit44files/292PASS/3existing skips;
  complete railway:build PASS before final safeguards. Full isolated foundation
  and seven new Step7 acceptance cases running; final verification/publication
  pending. Remaining Step7 families are invoices/revenue/tax, credits/bad debts,
  duty/disbursements, overhead, classified schedules, funding/transfers and
  assets/advances/loans/equity, plus approved openings/cutover and reconciliation.
- Session: docs/SESSION_SUMMARIES/2026-10-11-accounting-source-integration.md.

### Notification Release Authorised / Step 7 Engineering Authorised - 2026-10-11 01:34 WAT

- Owner requests commit/push/deploy of completed notification correction and
  checks all Step6 phases before starting Step7. Step6 technical implementation
  6A draft and6B-6F accepted/deployed inactive at40aec3d; professional approval
  remains unconfirmed, not a missing duplicate engine or automatically approved
  chart/year/cutover. Preserve existing branch units; no mandatory company layer.
- Publish verified BRN-SCOPE-UI-002 first; confirm exact release/health and bounded
  live switching. Then start Step7 source mapping/opening preparation with the
  same engine and isolated tests. No guessed historic classification, official
  opening figures, policy approvals or production posting activation authorised
  by a generic implementation request. Keep both accounting flags unchanged.
- Work in progress; new source adapters and new deployment not yet verified.

### BRN-SCOPE-UI-002 Fixed Locally / Live Pending - 2026-10-11 01:32 WAT

- Reused the existing branch-query helper, not duplicate notification endpoints.
  System, workflow and history caches now include active branch identity and
  requests carry the same captured X-Branch-Id. Applied to sidebar, bell and
  Notifications page, including all five read/viewed mutation hooks. Existing
  backend access policy and prefix invalidation are unchanged.
- An unseen branch displays a loading indicator rather than the prior branch's
  count. The bell waits for both count sources and distinguishes request failure
  from an empty result. Cached revisits use only their own branch snapshot; late
  responses cannot overwrite another branch's cache. History/list animation
  boundaries reset on scope change to remove departing branch rows immediately.
- Verification PASS: five new hook cache/header/cancellation/read/invalidation
  tests; full API unit suite 43 files/280 PASS/3 existing skips; complete
  railway:build/typechecks/client/server plus rebuilt final client PASS. Eight
  local built-UI groups cover delayed/cached/rapid switching, scoped reads,
  history, failure versus empty, mobile and explicit headers/no render errors.
  Existing eight dashboard groups and Documentation/Invoice keyboard/responsive
  smoke PASS. Initial test-only module-context and incomplete dashboard-fixture
  errors corrected; no corresponding live defect claimed. Known build warnings
  unchanged. Browser reads are mock fixtures, not production notification writes.
- No database/schema, financial source, accounting activation, permissions,
  configuration or live records changed. Protected checkpoints preserved.
- Working tree only: not committed, pushed or deployed for this notification
  fix. BRN-SCOPE-UI-002 stays live-pending; do not mark it closed. Exact next:
  publish the approved fix, confirm its exact Railway source/release and health,
  then bounded owner All/Lagos/Head Office badge, bell and history acceptance.
  Separate existing accountant policy/chart/year-end approval remains pending.
- Both registers and session/index updated. Session:
  docs/SESSION_SUMMARIES/2026-10-11-branch-scope-display-fix.md.

### BRN-SCOPE-UI-002 Fix Authorised - 2026-10-11 01:17 WAT

- Owner requests notification badge correction. Clean master9b5ef58; resume
  recorded separate Low defect, not a duplicate dashboard or notification feature.
- Reuse existing branch-query helper for system/workflow/history queries and
  read/viewed mutations across sidebar, bell and Notifications page. Requests and
  cache must share captured branch; preserve invalidation prefixes and backend
  access rules. Hide previous-scope counts/items while a new scope loads.
- Implementation/local acceptance in progress; no live write, deployment or new
  acceptance claimed. No accounting/financial data, schema or permissions change.

### BRN-SCOPE-UI-001 Deployed And Live Accepted - 2026-10-11 01:08 WAT

- Functional commit3c2c1498380af2d5156e8f28213f9712f7fdb277 pushed to
  origin/master. Exact Railway1764574f-a2e5-48aa-af1f-285df10e50cf reports
  Deployment successful and its GitHub source link identifies this commit.
  Post-release public /api/healthz returns status:ok. No manual redeploy needed.
- Reloaded existing owner session onto new release. All->Lagos Operations shows
  Loading branch dashboard without old17count or Head Office bank; settles at
  10containers. Lagos finance4200revenue/2231.50net; Lagos->All first shows
  Loading branch financial figures without Lagos amounts, then4201revenue/
  -15707770.50net. Cached All->Lagos->All revisits show correct own-scope values.
- BRN-SCOPE-UI-001 closed within tested dashboard scope. Slow/error/empty/mobile/
  late-response local fixture evidence retained; do not claim those conditions
  artificially induced live. No financial source writes, dummy records, roles,
  config/activation, calculations or company hierarchy changed. Restored overall
  Financial view. Existing protected checkpoint retained.
- Separate Low BRN-SCOPE-UI-002 observed: sidebar Notifications badge briefly
  shows prior scope's count (All23/Lagos17) while scope changes, then settles.
  Source app-sidebar uses unscoped notifications cache key; not financial totals
  or persistent mismatch, no cross-role leak proved. Record only; not fixed in
  this release. Review shared notification scope separately before implementation.
- Both registers/session/index updated for publication; next remaining accounting
  action is existing owner/accountant policy/chart/year-end approval, not automatic
  Step7 posting activation. A further notification-cache fix is separate work.

### BRN-SCOPE-UI-001 Release Authorised - 2026-10-11 01:02 WAT

- Owner explicitly requests push/deploy. Git fetch confirms local master and
  origin/master agree at7341c2a before committing. Include verified fix/tests and
  existing uncommitted business-clarification records; preserve checkpoints.
- Local acceptance below retained. No new accounting activation, record writes,
  permissions, branch hierarchy or source-calculation changes. Next confirm the
  exact pushed Railway release, health and bounded live branch-switch acceptance;
  do not equate a push with a deployment or closed live defect.

### BRN-SCOPE-UI-001 Fixed Locally / Release Pending - 2026-10-11 00:59 WAT

- Owner authorises correction of confirmed branch-switch display defect. All
  eight dashboard sources now use branch-specific cache keys and matching
  captured request headers: stats/P&L/bank/AR/VAT/recent/alerts/berthing. An unseen
  branch loads without previous-scope totals; cached revisits use that branch's
  own snapshot. Late responses stay in their original branch cache.
- Reuse generated query override support and current hooks; no generated-file
  edits, calculation changes, branch hierarchy, permissions or database mutations.
- Verification: 5 focused cache/header unit cases PASS; full unit suite 42 files,
  275 PASS/3 prior skips; full railway:build (all typechecks/client/server) PASS.
  Eight local built-UI assertions PASS including delayed switches, cached revisit,
  failure, empty branch, rapid/late responses, mobile and eight-source headers.
  Existing Documentation/Invoice keyboard/responsive smoke PASS. Local GET-only
  fixtures; no live financial writes or new production records. Existing build
  sourcemap/chunk-size warnings retained, not a new failure.
- Initial test selector/import-boundary errors corrected in test harness; final
  checks pass. No generated source edits or wider query-cache rewrite. Optional
  scope keeps other callers and existing mutation invalidation prefixes intact.
- Existing local docs preserved; not committed/pushed/deployed in this turn.
  Exact next: commit/push approved changes, confirm exact Railway release, then
  bounded live All->Lagos Operations and Lagos->All Finance acceptance. Do not
  mark live defect closed yet. Separate accounting-policy review remains pending.
- Session: docs/SESSION_SUMMARIES/2026-10-11-branch-scope-display-fix.md.

### Branch Meaning Clarified / No Hierarchy Defect - 2026-10-11 00:42 WAT

- Owner explains existing Branches already represent separately managed business
  units. Clarification: a branch row can represent Head Office, Merit, Ace or a
  particular location under the intended operating model; do not assume the word
  branch means only a geographic office or requires an extra company layer.
- Correct prior framing: absent company/group parent is an architectural
  observation, NOT a confirmed defect or mandatory new feature. Existing separate
  records and overall management viewing satisfy the stated product requirement.
  Multi-location company rollups would be optional if separately requested.
- Retain approved-policy/legal-book mapping review for official accounting, but
  do not make a new company hierarchy a prerequisite for further planning.
- BRN-SCOPE-UI-001 remains the actual newly observed display issue, unrelated to
  hierarchy. No code, live records, permission changes or tests performed; docs
  corrected locally. Reuse existing branch controls and do not duplicate work.

### Live Branch Positioning Reviewed - 2026-10-11 00:32 WAT

- Read-only UI/source review, not a new implementation. Live Branches lists
  #1 Don Climax (Head Office), #2 E2E-20260901-Lagos and #3 E2E-20260901-Abuja,
  all active. Merit/Ace are not configured there. Do not rename/create test rows.
- Existing architecture is flat multi-branch: branch_id on users/jobs/clients/
  invoices/banks/payment records; no operational company/group parent identifier.
  Super Admin can select one/all branches and use Branch Comparison. Other
  authority levels, including Admin, are pinned to their own branch by source
  policy; no delegated multi-branch management role was found. No new staff login
  penetration/access test performed. Canonical-profile status visible:7/7 active
  migrated,0legacy paths,0profiles needing correction.
- Fresh settled UI evidence: Lagos10containers, finance revenue4200/cost700/
  overhead301/bad debt967.50/net2231.50. All Branches17containers, revenue4201/
  cost701/overhead15710303/bad debt967.50/net-15707770.50. Both match the
  corresponding comparison row/totals for the all-time actual-paid basis.
- New Medium BRN-SCOPE-UI-001: new scope label briefly accompanies previous-scope
  cached amounts during refresh, observed all->Lagos Operations and Lagos->all
  Finance; settled results correct. Source keys omit branch scope and switcher
  invalidates rather than isolates cache. No proven persistent leakage/posting
  error. Fix only after approval; scope-safe query/loading/label binding needed.
- Clarification supersedes earlier ambiguous notes: generic All Branches overview
  ALREADY EXISTS; separate company hierarchy/legal consolidation does not.
  Inactive foundation supports books with branch membership in source, but no
  live journal/UI/adapters or company mapping activated. No fresh flag/provider
  inspection this turn; retain prior deployment evidence rather than reassert it.
- Restored original All Branches Financial dashboard after inspection; no live
  records/settings/grants changed. Documentation only, local uncommitted changes
  preserved. Next review this fit/gap and approved company/book mapping without
  duplicating working branch controls; policy/chart/year-end sign-off still pending.

### Branch Isolation And Management Visibility Confirmed - 2026-10-11 00:22 WAT

- Owner confirms intended product behaviour: separate branch records with
  authorised management access to individual branches and an overall view.
- Reuse existing branch permissions/scope, not duplicate accounting or payment
  functionality. Group viewing must preserve ownership and avoid double counting.
- This is a business requirement, not fresh functional verification or proof of
  legal company/book structure. No app changes, new tests or activation performed.
- Next refine existing accounting draft around confirmed branch isolation and
  all-inclusive charging; legal scope/chart/year-end and sign-off remain pending.

### Group Relationship Corrected - 2026-10-11 00:16 WAT

- Owner confirms Donclimax is the head office; Merit, Ace and future additions
  are sister companies in the group. Supersedes earlier naming, not proof of
  separate legal registrations or parent/subsidiary ownership.
- Draft conceptual structure group/company/branch; company boundaries must not
  be silently merged. Legal names, reporting scope and intercompany treatment
  still await confirmation. Group overview remains proposed, not implemented.
- Existing commercial pricing retained. Docs-only; no runtime/live data/tests,
  book/branch remapping, deployment or activation. Next refine the same policy
  draft with verified registrations/chart/year-end and owner/accountant sign-off.

### Owner Business Arrangement Recorded - 2026-10-10 23:54 WAT

- Owner describes Donclimas Group with multiple named businesses/locations in
  Lagos/Onitsha (same spec records details); exact legal names and whether one
  registration or separate companies remain unknown. Do not merge legal books.
- All-inclusive client quotation confirmed commercially: job charges plus
  intended margin. Gross/net revenue, recognition and tax need contract review;
  the prior fee-only example is hypothetical, not this confirmed pricing default.
- Explain margin less overhead versus profit, including incurred unpaid costs;
  remaining cash is not automatically expense or profit.31December is proposed
  only because owner is unsure; existing approved chart remains unknown.
- Same worksheet refined; docs-only, no runtime/config/live writes/tests or new
  deployment. Next clarify separate registrations, refine/sign off approved rules
  and chart before separately authorised Step7 adapters or live activation.

### Business Questions Clarified - 2026-10-10 23:30 WAT

- Owner requests detailed explanation of entity scope, charging arrangements,
  financial year-end and existing chart; this is not an answer or policy approval.
- Registered identity, branch legal scope, pricing facts and fiscal/chart choices
  remain unconfirmed. Pricing alone does not determine principal/agent treatment.
- Documentation-only clarification; no runtime, live data, activation or tests
  changed. Next remains owner facts, refined draft and professional sign-off.

### Step 6A Plain-Language Policy Review Prepared - 2026-10-10 22:58 WAT

- Owner authorises the recorded next action: review draft rules, not Step7 code
  or live accounting activation. Expanded the SAME ACCOUNTING_FOUNDATION_SPEC.md
  (`6A-review-1`); no duplicate feature/worksheet or roadmap renumbering.
- Explained all14policy fields, conditional client-funds/fee example, gross/net
  contractual assessment, accrual-versus-cash, named independent permissions and
  evidence-based openings. Official IFRS/ACCA guidance linked; applicable framework
  and Nigeria tax treatment remain accountant decisions, not assumed approvals.
- Asked owner for exact registered business/entity scope, charging arrangements,
  fiscal year-end and existing approved chart. Answers/sign-off pending. Keep
  historical purpose/metadata exceptions and test-data exclusion explicit.
- Documentation only; no runtime/config/schema/grant/source changes, new tests,
  live provider verification or deployment this turn. Prior verified inactive
  foundation release remains recorded evidence, not newly tested here.
- Exact next: record answers and refine this worksheet; owner/accountant approval
  and explicit Step7 authority before transaction adapters/opening activation.

### Step 6 Inactive Foundation Deployed / Technical Scope Closed - 2026-10-10 22:35 WAT

- Final runtime40aec3d6f90dd4f9539e59cd5b28eae2ca0b69ec committed/pushed;
  exact Railwayc687034c-b1e8-48fa-aaa1-a6cf4ad3e725 SUCCESS, public healthz ok.
  Includes foundation6c7ee61 and cancelled-reversal retry correction.
- Deployed internal bundle smoke PASS over service SSH: inactive flag, exact
  decimal conversion and import without a database connection/write. Live schema
  and posting switches verified false. Production remains62tables with unchanged
  complete financial source baseline and unchanged protected archive checksum.
- All23distinct foundation controls PASS across full20/focused3/5/3, not one
  full23run; fresh full43 existing finance regression PASS. Final unit270PASS/
  3prior skips, complete typechecks/build and bundle smoke PASS. Own test schemas,
  fixtures and SSH tunnels cleaned up. Protected bec6dca tag/backup preserved.
- Technical implementation6A-6F accepted within inactive scope, not accountant
  certification. 6A draft chart/rules awaits real owner/accountant sign-off;
  production schema/grants/books/postings not activated. No duplicate cash/source
  writer, historical backfill, source adapter or new accounting frontend route.
- Exact next: review ACCOUNTING_FOUNDATION_SPEC.md proposal, agree legal entity,
  chart/rules/year/currency/cutover/openings and named access; then separately
  authorise Step7 transaction adapters/opening balances. Steps8-12 remain later.
- Release-proof documentation follows the functional commit; later docs-only
  commits carry the same runtime code and do not imply accounting activation.

### Final Reversal Follow-Up PASS / Inactive Release Finishing - 2026-10-10 22:30 WAT

- New cancelled-reversal replacement, original exact reversal and migration
  repeatability3/3 PASS in113.49s (20not-selected). Combined evidence now covers
  all23 distinct foundation cases across full20 and focused3/5/3 runs, not one
  full23 run. Run-owned schema/tunnel removed; isolated source baselines unchanged.
- Latest unit270PASS/3prior skips in71.57s, complete typechecks/web/API build and
  inactive internal bundle no-connection/write smoke PASS. Fresh full existing
  cash43/43 PASS retained; final follow-up changes native-only code, not cash writers.
- Initial6c7ee61 deployment a3d90e70-8dc2-4eaf-94dd-8f33bf8e5828 SUCCESS.
  Read-only post-release archive checksum/62-table financial baseline unchanged;
  accounting schema and posting switches false. No source record or grant changed.
- Publish final small native reversal follow-up, then verify its exact deployment
  and health/baselines. 6A professional approval, fiscal/cutover settings and named
  accounting grants remain pending. Steps7-12 not implemented or activated.

### Final Review Follow-Up: Cancelled Reversal Retry - 2026-10-10 22:28 WAT

- Published6c7ee61 inactive foundation; exact deploy a3d90e70 is in progress.
  Both live switches false; no ledger/schema or financial fixture activated.
- Source review found fixed reversal request key/index would strand a cancelled
  draft reversal. Corrected attempts now retain the cancelled audit/link, use a
  new deterministic key and preserve only one active reversal per original.
- Migration upgrades the old index only in its own schema. New isolated case
  covers index upgrade twice, concurrent replacement, final exact posted offset
  and immutable cancelled history. Targeted acceptance/build are next; earlier
  all22 evidence does not include this newly added23rd case yet.

### Step 6 Engineering Acceptance PASS / Inactive Publication Next - 2026-10-10 22:24 WAT

- Duplicate review complete: one new native foundation reuses current canonical
  profiles, branches, audit/source patterns and isolated test/backup helpers.
  No second cash/payment register or replacement of existing finance workflows.
- All22 distinct foundation controls have PASS evidence: full20, focused3 and
  final5 reruns (final5 includes new all-branch configuration guard). This is not
  one uninterrupted full22 run. Run-owned schemas/tunnels removed; source
  baselines unchanged. Fresh existing accounting-cash43/43 PASS in921.23s.
- Final unit270PASS/3existing skips, all typechecks/full web/API build PASS;
  built inactive internal bundle import without a connection/write PASS.
- Protected checkpoint bec6dca and annotated remote tag preserved. Fresh private
  database archive286,816bytes/full isolated restore/62-table baseline PASS;
  archive checksum/current production financial baseline reverified unchanged.
- 6A chart/rule worksheet drafted, NOT professionally signed off. 6B additive
  migration/models; 6C exact balanced atomic/idempotent postings/reversals;
  6D period locks/close/reopen; 6E explicit branch grants/independent approval;
  6F isolated engineering acceptance implemented within the documented scope.
- Publish inactive code next; verify exact deployment, health, both flags false
  and unchanged production schema/totals. No policy/grant/official book seeded.
- Exact next after inactive release: owner/accountant chart/policy, fiscal/entity,
  cutover/opening and named access review; then separately authorised Step7 source
  adapters. No GL/TB/BS/manual-journal UI or Steps7-12 completion is claimed.

### Legacy Finance Regression PASS / Final Scope Checks - 2026-10-10 22:20 WAT

- One complete fresh run of all43 existing accounting-cash integration cases
  PASS in921s; fixture namespace counts restored and owned SSH tunnel closed.
- Final foundation rerun covers five controls after shared-book configuration
  requires grants across every book branch. Canonical workspace matching follows
  existing set semantics; actor lookup does not retrieve passwords/legacy roles.
- Valid historical accounting dates supported without inventing a cutover.
  Final unit suite and full typecheck/build running after the last validation edit.
- All changes remain inactive/unpublished. No production schema, book, chart,
  grants, journal, source adapter or live financial test record created.
  Professional policy/cutover approval remains outstanding, not a code defect.

### Step 6 Technical Acceptance / Legacy Regression Running - 2026-10-10 22:02 WAT

- All21distinct foundation controls have PASS evidence: full20 plus final3case
  rerun covering grant target/audit metadata, own-draft close guard and a new
  audited abandoned-draft cancellation case. Not one uninterrupted full21 run.
- Final unit269PASS/3prior skips, full typecheck/build including internal bundle
  PASS, inactive bundle import/no connection/write smoke PASS. Production archive
  checksum and unchanged full financial source baseline reverified read-only.
- Fresh full43-case existing cash/accounting integration suite now running,
  using original harness and run-owned fixture cleanup, not new live test records.
- Engineering implementation covers6A draft spec and6B-6F foundation controls.
  Actual accountant policy sign-off remains pending; no official accounting
  activation/cutover, source adapters, backfill or GL/TB/BS/manual-journal UI.
- Code not yet published/deployed. Protected checkpoint and earlier tags intact.

### Foundation First PASS / Final Hardening - 2026-10-10 21:54 WAT

- First isolated18/18 PASS with run-owned schema cleanup; source baselines
  unchanged. Final20-case run includes inactive account rollback, canonical
  database workspace validation and same-book audit foreign keys.
- Unit269PASS/3prior skips (41 files); typecheck and complete build PASS before
  final internal engine bundle addition. New bundle build is in progress.
- Inspected actual preDeploy schema-push configuration and Drizzle implementation.
  Accounting models now live outside generic discovery; !accounting_* database
  filter protects migration-owned constraints. No public accounting API/UI yet.
- Production variables inspected read-only: both schema/posting switches false.
  Production has not been migrated, activated or redeployed for this foundation.
- Policy/specification prepared, not professionally approved. Final acceptance,
  legacy-source regressions and publication status are still being completed.

### Native Foundation Built / First Acceptance Running - 2026-10-10 21:42 WAT

- Protected code bec6dca/tag checkpoint-before-native-accounting-foundation-2026-10-10.
  Fresh private archive 286,816 bytes SHA256
  30b6920259ebfda974bff75e2e99a03c276a4cc798c81c7fcbf2ed639ba8b76b;
  full isolated restore and 62-table financial baseline PASS; temporary DB removed.
- Implemented draft chart/policy worksheet, additive empty nine-table foundation,
  exact minor-unit engine, event idempotency, atomic audits, immutable posted
  journals/source links, exact linked reversals, period lock/close/reopen review,
  named branch-scoped grants and independent journal approval.
- Startup schema and runtime service remain opt-in/default off. No production
  book/chart/grant, policy sign-off, adapter/backfill, GL/report UI or cutover.
- First unit/isolated acceptance running; initial typecheck found and repaired
  pg overload inference and typed read-result problems. Not yet a PASS or release.
  Existing management reports and finance transaction writers remain untouched.

### Step 6A-6F Implementation Started - 2026-10-10 21:25 WAT

- Owner authorizes all six Accounting Foundation phases. Duplicate review finds
  no existing chart, journal, accounting period or provider adapter; existing
  classification, cash facts, canonical users and branch controls will be reused.
- Build an inactive native foundation, not Steps7-12 source adapters/reports/UI.
  Accountant policy/year/entity/cutover and named grants remain approval gates.
- Before additive migrations: create a new code checkpoint and private database
  archive with a full isolated restore rehearsal. Preserve earlier checkpoints.
- In progress: draft chart/rules, protection, balanced atomic/idempotent journals,
  period controls, independent permissions, isolated acceptance. No new posting,
  production data change, deployment or test completion claimed yet.

### Native Accounting Selected / Roadmap Saved - 2026-10-10 21:17 WAT

- Owner explicitly chooses official accounting inside this app, not an external
  integration, and requests the complete implementation sequence.
- NATIVE_ACCOUNTING_IMPLEMENTATION_PLAN.md retains existing Part B Steps6-12;
  Step6 subdivided6A-6F (rules, protection/schema, engine, periods, permissions,
  acceptance). Steps7source/openings,8GL/TB,9manual adjustments,10BS/management,
  11Statement of Affairs,12rollout/training. No competing numbering introduced.
- Reuse existing finance sources/canonical access/branch and one-B/L controls;
  prevent duplicate cash, postings and expense recognition. Unknown historical
  purpose/metadata stay explicit; no guessed backfill or opening balance.
- Architecture approval is not accountant policy/cutover/named-grant approval.
  This turn saves plans/decision only: no runtime/schema/config/permission/data
  changes, tests, provider connection or deployment. Existing Part A closure stands.
- Exact next phase6A: chart and rule worksheet, owner/accountant review; approved
  mappings/permissions required before corresponding production posting activation.

### Part B Step 6 Decision Gate Started - 2026-10-10 10:29 WAT

- Owner requests the accounting foundation, explicitly first confirming native
  versus integrated official accounts and agreement with the accountant.
- Current source/schema/OpenAPI duplicate check found no existing GL/chart/
  journal/period or accounting-provider adapter. Reuse corrected existing facts
  and canonical role/branch access; do not duplicate cash or revive old roles.
- Conditional recommendation: native for a self-contained app unless the
  accountant's established package must remain the official ledger. No owner
  selection or accountant sign-off yet; response to both questions is explain
  in detail, not architecture or policy approval.
- Draft decision pack ACCOUNTING_FOUNDATION_DECISION_2026-10-10.md records
  categories, rule worksheet, proposed posting/period/permission controls,
  integration tradeoffs and isolated-test gates. All proposals, not runtime code.
- Documentation only; no migration, grants, backfill, new live record, accounting
  provider connection, posting, repeated tests or deployment. Part A closure and
  historical evidence exceptions remain unchanged. Steps7-12 are not approved.
- Exact next: explain the two questions plainly, obtain owner ledger selection
  and accountant rules or approval to prepare a review draft before runtime work.

### Accounting Part A Closed Within Scope - 2026-10-10 02:44 WAT

- ACCT-001 through ACCT-007 are implemented, isolated-verified, deployed and
  live accepted within the management-report correction scope. Current runtime
  92e59d1cccc0e83fff05639b0e3346e99cb3513e, exact Railway deployment
  d45f37a1-3488-4cb0-b096-a2ca64226af6 SUCCESS, public healthz ok. Prior pending
  entries below are timestamped history, not today's outstanding release work.
- ACCT-006 adds evidence-based classification/reviewer/version/audit to existing
  standalone payments, not duplicate finance records. Original501 remains
  Unclassified after source review; new controlled schedule12/6payments covers
  all supported categories. Reclassification/stale409/cash invariance and
  non-finance403 PASS. Only reviewed operating expenses enter paid overhead once.
- ACCT-007 separates61-90 and over90 in Dashboard/AR/print, including90/91 and
  Nigeria-calendar boundaries. Current400/61-90 1,000/over90 0/AR1,400 match.
  Final live print labels/branch cost-basis footer and totals verified after deploy.
- Final unit248PASS/3existing skips, full build/typecheck PASS. All43 distinct
  isolated accounting cases have passing evidence across full/selective runs,
  not a single uninterrupted43PASS run; fixture issues resolved, namespace counts
  restored/private tunnels closed. Additional dashboard expense case PASS.
- Finance dashboard/P&L/branch net -15,707,770.50 with paid overhead15,710,303;
  separate Operations budgeted net54,295,697 uses the same overhead sources.
  Bank3 1,593/LagosLedger+CF1,494; existing deposit/credit/write-off fixtures,
  AR/VAT preserved. No external transfers/messages or duplicate old test writes.
- Evidence exceptions remain: unknown original501 purpose and missing historical
  expense4 metadata for10,210,000 costs. Warnings explicit; costs/cash retained,
  no inferred category. CSV downloaded-file content not verified due to browser
  retrieval timeout; not a confirmed export defect. Protection tags/archive
  checksum retained. See ACCOUNTING_CLASSIFICATION_AGING_2026-10-10.md.
- Closure records8fc11f1 committed/pushed and exact remote master confirmed
  2026-10-10 02:45 WAT, clean checkout. Exact stopping point: implementation,
  deployment, controlled acceptance, UI/print and records publication complete.
  Do not repeat schedule12 or prior live fixtures.
  Part B (native GL/Trial Balance/journals/Balance Sheet or integration) requires
  a separate owner/accountant decision and authorisation. No Part B started.

### Final Runtime Reconciled; Print Labels Follow-up - 2026-10-10 02:38 WAT

- Exact168ab4f deployment496b4d2f SUCCESS, healthz ok. Inspect-only acceptance
  passed without repeating live writes: Lagos paid overhead301 matches P&L,
  budgeted gross5,000/net4,699; Bank3 1,593/Ledger+CF1,494; AR1,400/VAT unchanged.
- Owner Operations UI consolidated budgeted net54,295,697/five aging cells PASS.
  Branch print net -15,707,770.50/Lagos2,231.50 and aging print current400,
  61-90 1,000 (invoice004/day70), over90 0 match APIs.
- Print-only follow-up corrects malformed 90+dd label, literal escaped dash and
  outdated branch cost-basis footer. No financial-source or live-data changes.
  Publish/verify these labels before final closure. CSV click did not return a
  downloadable path within browser timeout; downloaded-file validation not claimed.

### Live UI Follow-up Corrected Locally - 2026-10-10 02:30 WAT

- Fresh owner UI confirms Finance View/P&L overhead15,710,303/net
  -15,707,770.50 and unknown/missing-source warnings. Dashboard Operations View
  still deducted15,710,302: its separate budgeted-estimate source omitted new
  standalone expense1. Corrected existing stats source to use same classified
  payment reader; no duplicate cash/expense row. Tooltip keeps estimate distinct.
- Extended isolated expense case: operational overhead25, expense->asset makes
  overhead0/P&L revenue profit restored, cash unchanged. First new stats check
  exposed isolated DB missing old CAP-01 shipment columns, not a live defect.
  Integration setup now reuses actual ensureShipmentSchema compatibility
  migration. Focused1PASS/42filtered, cleanup/tunnel PASS, build/typecheck PASS.
- Live queue shows all six categories/source evidence/reviewer/version; source
  timeline exposes two before/after classification audits. Dialog title/labels
  and required reason/head validation PASS without saving any UI edits; no
  Dialog accessibility warnings captured. Follow-up publication/verification next.

### Classification Release and Live API Acceptance - 2026-10-10 02:24 WAT

- Exact01e9de4 Railway4900a0fc SUCCESS; actual public /api/healthz status ok.
  Startup migration standalone_payment_classification_v1,6columns/check verified;
  unchanged legacy2facts/501/default unknown and checkpoint baseline reverified.
- Historical payments1/2 retained unknown with evidence-based reasons, reviewer,
  version1 and existing schedule audits. No fabricated business purpose/cash edit.
- One dummy Lagos schedule12 NGN6 completed, payment facts3..8 NGN1 each for all
  six categories. Expense fact3 reclassified to asset/back with two audited
  reviews; stale save409. Cash unchanged by review, overhead deletion8 refused409.
- Bank3 1,599->1,593; Lagos Ledger/CF1,500->1,494; paid overhead300->301/net
  2,232.50->2,231.50. Assets/advances/loan/other/unknown excluded from expenses.
  Review-required3facts/502 includes original501 plus new unknown1. AR1,400/VAT
  unchanged; AR/print current400/61-90 1,000/over90 0 (70-day invoice004).
- Existing separate operations staff live403 for review, classification and P&L,
  no mutation. Pairwise isolated permission fixtures2PASS/41filtered, namespace
  restored/tunnel closed. Fresh owner UI/print acceptance still underway.
- Non-blocking provider CLI warning: existing railway.toml works but provider
  announces config-as-code sunset2026-12-01; future infrastructure migration is
  separate unapproved work, not an ACCT release failure or a change made here.

### Accounting Release Published - 2026-10-10 02:20 WAT

- Runtime01e9de4c16436de33fafbb7771a4fb9b04c444ff committed/pushed to master;
  exact remote hash verified. New protected annotated checkpoint also pushed,
  dereferenced remote target84ea03b confirmed, old checkpoint unchanged.
- Railway4900a0fc-c41e-4466-864e-43d9cfd79298 BUILDING that exact commit.
  No deployment/live pass claimed yet. Pairwise permission fixture check also
  running, to confirm both separate staff cases coexist after identity fix.

### Accounting Isolated Acceptance Complete - 2026-10-10 02:19 WAT

- All43 distinct accounting regression cases have passing isolated evidence
  across the completed full/selective runs. Full run42PASS/1fixture failure:
  two permission fixtures reused the same email. Made that email branch-unique;
  final evidence/concurrency and non-finance checks2PASS/41filtered. This is
  combined acceptance, not a claim of one uninterrupted43PASS full-suite run.
- Actual aging boundaries, categories, original paid-date recognition, cash
  non-duplication, source retention, deposit/credit/VAT/write-off/concurrency,
  active branch and role restrictions covered. Namespace counts restored and
  private tunnel closed after both runs. Final unit248PASS/build PASS retained.
- Protected code/verified backup retained. Runtime publication/deployment and
  controlled live acceptance now next; no live success claim at this milestone.

### Final Local Release Checks - 2026-10-10 02:16 WAT

- Final current-source unit suite248PASS/3existing skips; full typecheck and
  frontend/API Railway build PASS. Review requires an explicit category/reason
  even when retaining Unclassified; the payment dialog resets between actions,
  so a previous payment's category/evidence cannot silently carry forward.
- Verified protected archive checksum and unchanged production financial
  baseline again. Exact old deployment84ea03b is still active. Full43-case
  isolated run continues; no release or live write acceptance claimed yet.

### Historical Payment Evidence Reviewed - 2026-10-10 02:04 WAT

- Read-only production source review: standalone payment1/schedule9/NGN1 is
  explicitly a SCHED-001 dummy reconciliation test; payment2/schedule7/NGN500
  is an owner-authorised historical reconstruction from Paid event22. Its
  LEGACY-RECON reference is not an original bank reference. Neither has supporting
  documents or an established expense/asset/advance/loan purpose. Keep both
  unclassified; do not relabel as operating expense just because paid.
- Three original overhead facts1/2/3 (200,000/10,000/10,000,000) reference missing
  parent expense4. NGN10,210,000 metadata loss now source-confirmed, not merely
  suspected blank narration. Costs/cash retained with explicit missing-source
  label; new destructive deletion blocked. No fabricated recovery of old head.
- Corrected migration isolated selective case PASS (1/42filtered), namespace
  restored/tunnel closed. Full43-case rerun underway; no release/live pass yet.

### Accounting Verification Continued - 2026-10-10 02:01 WAT

- Final safe unit suite40files/248PASS/3existing network skips; final full
  typecheck/frontend/API Railway build PASS. Invoice status now uses the same
  Lagos calendar as AR/print, including the UTC/Nigeria midnight boundary.
- First full isolated run hit600s process cap after29PASS and one failed TEMP
  migration fixture (missing temporary users FK target). No production defect
  inferred from the TEMP-table failure. Corrected fixture; runner cap1200s.
- Process timeout prevented afterAll; recovered only exact interrupted suffix
  1791593359136-1ps88ilb23z (32run-owned branches), namespace counts restored,
  tunnel closed. Recovery was not a passing test suite. Re-test in progress.
- New bounded live acceptance extends existing helper, not duplicate old writes.
  Historical evidence inspection/review remains release-gated; no live writes yet.

### ACCT-006/007 Protection and Implementation - 2026-10-10 01:50 WAT

- New protected annotated tag checkpoint-before-payment-classification-aging-2026-10-10
  targets84ea03b; old accounting checkpoint remains unchanged. Tag not yet pushed.
- Private production pg_dump283,787bytes, SHA256
  6fdfc8e68bc8d2e5d302b83e079e5fb21294b316092ffa15553c27373460b236;
  archive/list inspection and complete isolated restore verified62tables and
  captured financial baseline. Temporary restore database removed; live facts unchanged.
- Added isolated reproductions: missing classification route HTTP404 confirmed;
  existing AR/print buckets already separate (initial API boundary case passes),
  Dashboard source combines61-90 and90+. Do not claim the APIs had combined buckets.
- Implementing per-fact evidence/category/reviewer/version and transactional
  schedule audit, finance-only review queue, source-dated P&L/branch recognition,
  explicit unclassified/missing-source warnings, paid-overhead metadata protection,
  shared Lagos-calendar aging and five Dashboard buckets. No duplicate cash facts.
- Typecheck PASS. Full unit and isolated all-seven accounting regressions currently
  running; no release/live success claimed yet. Historical501 not reclassified.

### Accounting Steps 4/5 Authorised - 2026-10-10 01:40 WAT

- User authorises ACCT-006 standalone classification, ACCT-007 aging, isolated
  regression across all seven corrections, deployment and controlled live proof.
- Prior ACCT-001..005 closures preserved. Clean master84ea03b verified.
- Reuse immutable standalone payment facts and schedule event audit; no second
  ledger, GL or automatic historical classification. Unsupported legacy entries
  stay unclassified/review-required. Expense only affects management P&L after
  supported category/head/evidence; asset/advance/loan/other non-expense do not.
- Trace shared report sources and protect paid overhead metadata against deletion.
  Additive migration and current backup/checkpoint verification before release.
- IN PROGRESS; no code/test/deployment/live success claimed for these two fixes.


### Accounting Step 3 Live Write Acceptance Passed - 2026-10-10 01:26 WAT

- ACCT-004/005 CLOSED / LIVE ACCEPTED within their correction scope. Existing
  dummy-data authority was sufficient; earlier read-only stop was unnecessary.
- Ran guarded Step3 acceptance once, exit0. Retained Lagos client11, container35
  ACCT2610101, invoice16 INV-202610-002 (subtotal1,000/VAT75/total1,075),
  credit note2 CN-202610-002 (107.50) and Bad Debt evidence10 (967.50).
- Note reduces net revenue100/VAT7.50; write-off removes remaining AR967.50
  and records one audited non-cash loss without further revenue/VAT reduction.
  Repeat write-off HTTP400, attempted evidence payment HTTP409; no payment created.
- Invoice Written Off, settlement107.50 non-cash, outstanding0; client P&L
  revenue900/VAT67.50/loss967.50/net -67.50. Lagos revenue4,200/loss967.50/
  net2,232.50; branch AR unchanged1,400. Paid overhead unchanged.
- Bank3 remains1,599; scoped Ledger net1,500 and Cash Flow closing1,500 unchanged.
  Consolidated Dashboard/P&L revenue4,201/cost701/gross3,500/overhead15,710,302/
  loss967.50/net -15,707,769.50. VAT print net4,201/VAT67.50/total4,268.50.
- Fresh owner UI verifies invoice, disabled non-cash overhead controls, Dashboard,
  P&L, VAT and Branch Comparison print. Branch print loss967.50/net2,232.50
  Lagos; consolidated net -15,707,769.50, other branches unchanged. Local screenshot
  acct-step3-live-writeoff-20261010.png retained, owner left on invoice16.
  Existing protected tag/history and old cash fixture preserved.
  Test script/records only changed this turn; no runtime fix/migration needed.
- Publication01:29 WAT: acceptance helper/records commit57e414d committed/pushed;
  exact origin/master hash verified, worktree clean, protected tag still cf29433.
  This is a test/records update; existing deployed runtime already passed.
- Detailed evidence: ACCOUNTING_ADJUSTMENTS_2026-10-10.md. Test milestone complete;
  ACCT-006 classification and ACCT-007 aging remain
  OPEN, not implemented. No repeat of live writes required for these closures.
  Existing presentation/config observations and absent full GL remain separate.


### Accounting Step 3 Live Write Acceptance In Progress - 2026-10-10 01:20 WAT

- User questioned the remaining write-off acceptance. Earlier dummy-data authority
  already permits this bounded test; permanent audit evidence is not a blocker.
- Production 42cc801 deployment 7568d611-d564-4c88-9063-fca23b76ad3b SUCCESS verified.
  Reuse existing guarded acceptance script, not a duplicate test framework.
- One new labelled Lagos dummy invoice: subtotal1,000/VAT75; credit note107.50
  then remaining overdue write-off967.50. Verify reports, VAT retained67.50,
  AR zero, unchanged cash/bank, duplicate refusal and non-cash payment refusal.
- IN PROGRESS, no live pass claimed. Existing cash fixtures/checkpoints retained.


### Accounting Step 3 Deployed - 2026-10-10 01:00 WAT

- Runtime code/records commit a50c321c1b3b9f9725c8ee952dd2bb8d54abccfa
  committed and pushed to origin/master; remote hash verified. Railway production
  deployment 47eb5a30-30e0-4892-82a7-a5797a094287 SUCCESS for that exact commit.
  Provider healthcheck succeeded; public /api/healthz returns status ok; startup
  logs confirm server listening. No new Step 3 schema migration introduced.
- Fresh owner login and browser reload confirm updated Financial View and
  P&L/VAT Summary/Branch Comparison print. Existing CN #1,700 reduces all-time
  net revenue from 4,001 to 3,301; actual costs701, overhead15,710,302,
  non-cash losses0, gross2,600 and net -15,707,702 agree across finance views.
  VAT taxable Q4 reduces1,000 to300, with zero VAT in existing dummy fixture.
- Preserved invoice #15 total1,000, settlement600, outstanding400, CN700,
  original history. Bank balances displayed unchanged (test bank #3 1,599).
  No new live financial record, external payment, message, deletion or write-off.
- ACCT-004 DEPLOYED / bounded existing-note read-only acceptance PASS;
  nonzero-VAT and new-note mutation proof remain isolated evidence only.
  ACCT-005 DEPLOYED / ISOLATED VERIFIED; actual new live write-off acceptance
  remains pending. Do not equate zero-loss UI display with a live write-off pass.
- Protected tag still resolves cf29433. Existing archives unchanged. Follow-up
  records commit/push captures this release; code tests not repeated unnecessarily.
- Non-blocking observations to triage: VAT print still has legacy "For FIRS
  Filing" header despite review disclaimer; branch print footer renders literal
  escape text for a dash. Provider warns existing railway.toml config support
  ends 2026-12-01. No unrelated display/config migration performed this release.
- Exact next if acceptance requested: bounded controlled live bad-debt test and
  nonzero-VAT note proof, with explicit retained IDs and unchanged cash checks.
  ACCT-006/007/full GL remain outside the completed Step 3 release.

### Accounting Step 3 Release Authorised - 2026-10-10 00:53 WAT

- User explicitly instructed push and deploy after the local-fix/policy summary.
  This authorises release of the implemented management-report convention:
  proportional net/VAT on credit-note date and gross non-cash loss on audited
  write-off date, without automatic VAT relief. No statutory tax approval claimed.
- Twelve scoped isolated cases, 234 unit/mocked passes and successful builds/
  typechecks retained as evidence; do not repeat completed financial writes.
- Commit/push and exact Railway production verification now IN PROGRESS.
  No deployment success or new live acceptance claimed yet. Protected checkpoint
  remains unchanged; no new schema migration or historical posting rewrite.

### Accounting Step 3 Final Local Verification - 2026-10-10 00:28 WAT

- ACCT-004/005 FIXED LOCALLY / ISOLATED VERIFIED. Twelve distinct scoped
  PostgreSQL cases passed across the ten-case run, four-case follow-up (one
  additional historical-payment case), and final due-today/fully-settled case.
  Other suite cases intentionally filtered, not new failures. All run-owned
  fixtures cleaned; namespace counts restored and secure tunnels closed.
- Credit notes reduce proportional net revenue/VAT on note date; cumulative
  limits and locks protect concurrent adjustments. Bad debts are separately
  deducted once on audited write-off date, without cash posting or VAT relief.
  Lagos-date UI/backend/report rules align; missing historical audit dates and
  old Bad Debt cash payments are explicitly flagged, never silently rewritten.
- Shared report sources, Dashboard, invoice/overhead UI, branch/P&L/VAT print
  and CSV paths updated. Non-cash evidence cannot be edited, deleted, paid or
  scheduled; written-off invoice payment reversal requires adjustment review.
- Latest unit/mocked run 39 files / 234 PASS / 3 existing network-only skips.
  Library/API/frontend typechecks and server/frontend builds PASS. Existing
  frontend sourcemap and large-chunk warnings remain; diff whitespace check
  PASS. No browser visual/live acceptance performed in this session.
- Work UNCOMMITTED / UNPUSHED / NOT DEPLOYED. No production writes, schema
  migration, replacement ledger or protected checkpoint/backup modification.
  Proposed recognition convention remains a LOCAL DRAFT: owner response to
  policy question is pending; do not claim approved tax treatment or live closure.
- Exact next: confirm note-date net/VAT and write-off-date gross non-cash loss
  convention; then commit/push this code and records, confirm exact deployment,
  perform bounded live acceptance using retained fixtures where suitable.
  ACCT-006/007 and full accounting expansion remain outside this authorised fix.
  Detailed evidence: ACCOUNTING_ADJUSTMENTS_2026-10-10.md and current session.

### Accounting Step 3 Milestone - 2026-10-10 00:16 WAT

- ACCT-004/005 fixes are LOCAL, UNCOMMITTED and NOT DEPLOYED. Production
  and prior live fixtures untouched; no schema reset or replacement ledger.
- Three original isolated failures reproduced before fixes. Subsequent nine
  targeted cases passed, including proportional VAT, dated notes, paid-invoice
  credit, note/write-off concurrency, non-cash payment/evidence guards, branch/
  staff restrictions and undated legacy warnings. Final ten-case run including
  explicit Lagos-midnight boundaries still running; do not claim final pass yet.
- Proposed note-date/proportional VAT and write-off-date/gross loss convention
  implemented as a LOCAL DRAFT. Owner policy response still pending before
  release; no statutory VAT relief or tax compliance asserted. Bad debt does
  not reduce original VAT. Missing audited loss dates are flagged, not guessed.
- P&L/VAT/branch reports share adjustment sources; Dashboard, print/export and
  mutation cache refresh updated. Non-cash bad-debt evidence is not payable;
  payment reversal on written-off invoices requires prior adjustment review.
- Prior protected tags/backup preserved. Next: finish final isolated run and
  latest builds/tests, review diff, record precise release/live acceptance gates.

### Active Accounting Step 3 - 2026-10-09 23:36 WAT

- User authorised ACCT-004 credit-note and ACCT-005 bad-debt corrections.
  ACCT-001/002/003 and their live closures remain preserved, not reopened.
- Clean master at e3e65cd verified; existing protected checkpoint retained.
  Tracing existing routes and reports before edits; no duplicate accounting module.
- Proposed policy question sent: recognise proportional net/VAT credit-note
  adjustments on note date, and gross outstanding bad debt as a separate
  non-cash loss on write-off date without automatic VAT relief. Awaiting answer;
  isolated reproduction can proceed without assuming tax-policy approval.
- No Step 3 implementation, test pass, release or live write claimed yet.
  Exact next: isolated failure reproduction, resolve recognition policy, fix
  shared reporting and mutation controls, then verify affected report/UI paths.

Use this section to choose the next task. Earlier plans, next-action lines,
and issue statuses in this document are historical evidence, not the current
backlog. They are retained so that previous decisions and live-test results
remain auditable.

### Closed Since the Original Audit

- Live re-tests closed `DASH-001`, `AR-002`, `BRN-001`, `AI-002` through
  `AI-007`, `NOTIF-001`, `NOTIF-002`, `TASK-001`, `PIPE-001`, `BANK-002`,
  `SCHED-002`, `CP-002`, `OH-002`, `APR-001`, and `DEL-001`.
- Finance re-test evidence now closes `RPT-001`, `RPT-002`, `RPT-003`,
  `SCHED-001`, `FIN-002`, and `FIN-003`. Branch Comparison, P&L, and the
  Financial Dashboard now use the same recognised actual-cost population.
- Operations and document re-tests now close `OPS-001`, `OPS-002`, `VAT-001`,
  `VAT-002`, `CLT-001`, `CONT-RPT-001`, `INV-001`, and `STMT-001`. Client
  Statement and VAT Summary now apply the same active-financial-invoice rule
  as Accounts Receivable.
- Earlier controlled work also closed `BANK-003`, `AI-008`, `SEC-02`, and
  `DUTY-002`, and `INV-002`. Do not repeat their financial or workflow writes.
- `API-ROUTE-001` is now closed: the corrected release is active in Railway,
  and a fresh controlled non-finance staff session passed all 12 live API checks.
- The latest deployment is verified live: Abuja dashboard completion now
  matches the persisted delivery date and Delivery Tracking.

### Current Follow-Up

Railway capacity is resolved. The empty `integration-test` environment and
fresh `Postgres-2Wsy` service now host `cost_management_integration_test`.
Only this isolated database has received test schema and dummy records.
Temporary public TCP access was removed after testing. Railway confirms the
test service is Online and Unexposed; its private database and volume remain.

The isolated run passed the INV-002 concurrent reversal case but discovered
`API-ROUTE-001`: finance routers mounted at the API root apply unscoped
permission middleware to unrelated operational requests. The correction
scopes all seven finance guards to their own URL families. All 11 isolated
integration tests passed after the correction. Code and records were committed
and pushed as `05ba101`. Railway now confirms the subsequent documentation
release `6a327a5`, which includes that fix, is Active / Deployment successful:
`644c3d66-5bea-4b2c-8c6e-8c91b39a4786`. Fresh live staff acceptance passed.

### Next Action

- 2026-10-08 15:33 WAT: accounting Steps 1/2 RELEASED AND LIVE ACCEPTED.
  d37d4b4 implementation/checkpoint tag pushed; follow-up db68c79 corrects
  ACCT-DEPLOY-001 with independent invoice_cash_settlements_v1. Exact deployment
  05de367d-7c1d-429d-8e7f-1719ddeebaa9 SUCCESS, provider healthcheck passed,
  startup log confirms migration, all three fields and retry index verified.
  ACCT-001/002/003 and ACCT-DEPLOY-001 CLOSED for the tested scopes. Full proof:
  docs/ACCOUNTING_LIVE_ACCEPTANCE_2026-10-08.md. Existing 50M deposit appears
  once; pre-fixture Ledger/Cash Flow net both 32,290,497. One new labelled Lagos
  client #10/job #34/invoice #15/deposit #4/CN #1 retained; no physical movement,
  messages or external bank transactions. Original source counts/totals match
  protected baseline when those exact fixtures are excluded. Allocation 400,
  CN 600 invoice settlement/100 reusable credit, credit application 50, retries
  and balance-restoring reversals never add cash. Final invoice settlement 600,
  outstanding 400; available deposit 1,000, client credit 100; bank #3 1,599;
  consolidated Ledger/Cash Flow net 32,291,497. Future opening excludes non-cash.
  Browser UI/history confirmed and owner session restored. Prior 19 isolated
  cases plus one new existing-schema upgrade PASS; final API 228 passed/3 skips,
  API typecheck/build PASS. No tests/data reset or protected archive overwrite.
  Remaining approved scope is complete. Next proposed Part A is Step 3,
  ACCT-004/005 recognition policy/corrections; await separate approval.
  ACCT-006/007, full accounting expansion and partial AI source limitations
  are NOT resolved by this release. Evidence records being committed/pushed;
  their later docs-only deployment has identical application runtime sources.

- 2026-10-08 15:23 WAT: ACCT-DEPLOY-001 fix locally verified. New independent
  invoice_cash_settlements_v1 startup migration adds only nullable source/retry
  fields and their partial unique index. Read-only production inspection confirms
  all three fields absent and prior reversal migration recorded once. New isolated
  upgrade test preserves old payment row, safely reruns and rejects duplicate
  keys; PASS, other 19 deliberately filtered/prior passes retained. Test fixtures
  restored/tunnel closed. API typecheck/build PASS. Publishing correction next;
  no live accounting acceptance writes yet. Guarded live runner refuses duplicate
  labelled fixtures and keeps credentials/cookies in process memory only.

- 2026-10-08 15:21 WAT: d37d4b4 and protected checkpoint tag pushed;
  deployment 158f6fce-9d41-4174-abe1-78dfdee1a6e3 reports SUCCESS and healthz OK.
  First authenticated live read found ACCT-DEPLOY-001: Financial Ledger HTTP
  500, because new fields were inside already-recorded reversal migration v1.
  No acceptance fixture/financial write occurred; independent session logged out.
  Correcting with separate additive invoice_cash_settlements_v1 migration and
  an isolated existing-schema upgrade regression, then redeploy/retest. Original
  production source totals and archive still match before any acceptance writes.

- 2026-10-08 15:14 WAT: user authorised release of accounting Steps 1/2.
  Existing 19-case isolated evidence/build results reused, not repeated.
  Fresh read-only production counts/totals and immutable archive checksum
  still match the protected baseline. Preparing new implementation commit
  and push; preserve cf29433/checkpoint tag. Next: verify exact Railway
  deployment, additive startup schema and live ACCT-001/002/003 acceptance.
  No deployment or new live financial-write pass claimed at this point.

- 2026-10-08 14:33 WAT: approved accounting Steps 1/2 COMPLETE locally and in
  isolated verification; RELEASE STILL PENDING. Protection checkpoint cf29433,
  annotated tag and immutable private archives verified; full restore rehearsal
  passed and production baseline/checksum remain unchanged. ACCT-001 adds
  original deposits to Financial Ledger; ACCT-002 links deposit settlements and
  excludes them from new cash; ACCT-003 excludes credit/credit-note settlements
  from cash/current/opening totals. Existing AR settlement sums remain intact.
  Source locking, stable optional retry keys, wallet/deposit restoration on
  reversal and linked-receipt retention verified. No duplicate cash subsystem.
  19 distinct isolated cases PASS (14 + 3 + final 2 targeted checks). An AI-only
  run interrupted by connection reset was not counted; exact fixtures recovered
  and removed before the successful retry. All run fixture counts restored and
  SSH tunnels closed. Full API suite 228 passed/3 prior skips; library/API/web
  typechecks and both builds PASS, retaining prior frontend build warnings.
  Existing code tags preserved; only checkpoint/review commit is committed.
  Fixes/docs remain uncommitted/unpushed; production 5f67dff unchanged. Next:
  release commit/push and verify deployment, then controlled live acceptance
  against the saved baseline without repeating unrelated closed workflows.
  ACCT-004..007 and full accounting expansion remain unapproved/unimplemented.
  Separate source limitation: AI bank draft omits duty/standalone schedules;
  now explicitly labelled partial, not certified as the full bank balance.

- 2026-10-08 14:24 WAT: 17 isolated cash/settlement/control cases PASS across
  the original 14-case run and three targeted follow-ups. Full API suite 228
  passed/3 existing network-only skipped; library/API/frontend typechecks and
  both builds PASS (existing Vite sourcemap/chunk warnings). Production source
  totals and archive checksum reverified unchanged using read-only access.
  Additional AI cash-population check interrupted by ECONNRESET, NOT a pass;
  exact run-owned isolated branches #47/#48 and their fixtures cleaned via SSH,
  zero accounting fixture branches verified. Retrying AI/fractional cases only.
  Same known cash predicate now reused by AI payment/monthly cash tools.
  Broader AI bank draft excludes duty/standalone schedules; limitation explicitly
  labelled, complete population repair is not certified by these scoped fixes.
  No push/deployment/live acceptance. ACCT-004..007 remain outside this scope.

- 2026-10-08 14:05 WAT: Steps 1/2 implementation IN PROGRESS. Corrected isolated
  fixture run reproduced all eight pre-fix cash/balance/concurrency regressions;
  the earlier access failures were fixture errors, not product findings. Source
  now separates original receipts from non-cash settlement, links applications
  to their deposit, serializes balance consumption, restores balances on reversal,
  and supports retry keys. Frontend submits stable keys; linked receipt history
  cannot be deleted after reversal. Wider 14-case isolated run pending. No
  production schema/financial mutation, push or deployment. ACCT-004..007 untouched.

- 2026-10-08: Steps 1/2 protection milestone VERIFIED. Code checkpoint
  cf29433/tag `checkpoint-before-accounting-cash-fixes-2026-10-08` and complete
  recovery bundle verified. Production DB custom archive checksum verified and
  fully restored/checked in a temporary isolated DB, then temporary DB removed.
  Details/baseline/coverage: `docs/ACCOUNTING_CHECKPOINT_2026-10-08.md`.
  Production unchanged, existing test DB retained. Failure-specific accounting
  regressions being established before runtime edits. First fixture run used
  a branch-limited admin and failed access checks, NOT defect reproduction;
  fixture corrected to scoped isolated super-admin for the next run.

- 2026-10-08 13:38 WAT: user authorised accounting Steps 1 and 2 only:
  verified code checkpoint/database backup and baseline, isolated reproduction,
  then ACCT-001/002/003 cash/deposit corrections. Duplicate-work check finds
  those paths unchanged and no existing source-linked allocation fix. Reuse
  existing integration-test environment/tooling; preserve previous checkpoints.
  Steps 3-12 remain unapproved. Work IN PROGRESS; no new test/backup pass yet.

- 2026-10-08 12:18 WAT: proposed 12-step accounting roadmap recorded in
  `docs/ACCOUNTING_REMEDIATION_PLAN.md` following user's plan request. Steps
  1-5 protect the baseline and fix ACCT-001 through ACCT-007 with isolated
  regressions and deployed acceptance; Steps 6-12 are a separate proposed
  expansion for accounting foundation, source integration/openings, GL/TB,
  authorised journals, Balance Sheet/management accounts, Statement of Affairs
  and controlled rollout/training. Native versus integration and recognition/
  cutover policy need owner/accountant agreement. No implementation authorised,
  no new tests or live writes, no commit/push. Next: review/approve scope; if
  authorised, start with Steps 1 and 2. All seven ACCT findings remain open.

- 2026-10-08 12:08 WAT: accounting feature review completed, REVIEW ONLY.
  Full report: `docs/ACCOUNTING_FEATURE_REVIEW_2026-10-08.md`. Trial Balance,
  Balance Sheet and Statement of Affairs are missing; a proper General Ledger
  and general journals are missing despite related money-ledger/reversal
  controls; Management Accounts has partial operational reporting coverage.
  No full double-entry chart/account/journal/period-close foundation found.
  Production exact commit 5f67dff confirmed SUCCESS in deployment
  d9b14b32-a6c4-4eba-8bb9-55e516335f88. Fresh read-only live finance inspection
  confirms Dashboard/P&L equality for current All-Time/All-Branches figures.
  NEW open findings ACCT-001 through ACCT-007, not reopened old audit rows:
  ledger omits live NGN50M deposit; deposit allocation duplicates cash sources;
  non-cash credit/credit-note rows counted as cash; credit-note P&L/VAT source
  mismatch; bad-debt loss absent from P&L; standalone payments unclassified;
  Dashboard 90d+ label includes 61-90. ACCT-001/007 reproduced live read-only;
  ACCT-002/003/004/005 source-confirmed, not new live writes; ACCT-006 is an
  accounting classification gap, not proof every schedule is an expense.
  Existing safe unit/mocked HTTP checks: 5 files, 16 passed. No schema/code,
  app-data, permission or deployment changes. Await user approval; do not start
  accounting features/fixes. Separate concurrency/classification evidence
  limits and exact next action are in the report and timestamped session.

- 2026-10-06 13:47 WAT: records-only pending-work audit after user asked about
  all project/test/session files. Latest authoritative entries contain no remaining
  confirmed application defect from the completed repair scopes. CAP02-OCR-001/002
  are closed; older OPEN/pending rows are historical, not reopened bugs. This
  review is not a fresh full-app test or a guarantee that no undiscovered bug exists.
  Follow-ups: representative clearing-document/handwriting OCR evaluation;
  verify the recorded Railway configuration deprecation warning before a separate
  migration plan; refresh the historical Sept 5 manual edition for later features.
  AI_Assistant_Phase_8_Acceptance.md also defines provider evaluation/performance/
  cost and rollout gates: no completed consolidated result found in the current
  state/test/session records, so do not certify wider AI rollout from earlier
  individual AI bug closures. CAP-03 and CAP-05 through CAP-16 remain proposals,
  not authorised fixes; CAP-01/02/04 have completed their documented scopes.
  No implementation, live tests or business-data changes in this records review.

- 2026-10-06 13:14 WAT: CAP02-OCR-001/002 RESOLVED for the recorded parser
  defects. Fix `8f65890` committed/pushed; exact Railway deployment
  `4aaf2eb9-801b-45d3-94fa-20dbabba41cd` SUCCESS and /api/healthz healthcheck passed.
  Live read-only smoke on existing #32/#11 shows source PDF and correct identifier,
  NGN500.00 amount and 2026-10-05 date suggestions at 93% page confidence. Verified
  fields remain empty; Mark reviewed/Reject stay disabled without confirmation.
  Closed dialog without saving; same three documents/profile/expired state remain.
  Failure-specific regressions and real-receipt benchmark ran LOCALLY; this live
  check is a deployed existing-document smoke test, not a new receipt upload.
  Final API typecheck passed. No source/review/financial mutations or migration.
- Remaining OCR work is representative domain/handwriting quality evaluation,
  not these two closed parser bugs. Supported formats and conservative blanks
  are documented; a valid-looking recognition error is still possible. Human
  verification remains required. Existing accepted values were not rewritten.
- Deployment tooling follow-up (not an OCR/application failure): Railway CLI
  emitted a Config-as-Code deprecation warning for railway.json/railway.toml,
  reporting support until 2026-12-01. Verify migration guidance before planning
  a separate infrastructure change; no configuration migration done here.

- 2026-10-06 13:07 WAT: CAP02-OCR-001/002 implemented and locally verified;
  publication/deployment acceptance pending. Amount suggestions use whole labels,
  exclude tax/subtotal/quantity and tax-summary context, validate numbers and
  currencies, and abstain on malformed/conflicting candidates. Dates isolate
  calendar-valid numeric tokens, exclude labelled due/expiry/delivery dates and
  abstain on conflicts. Two-digit years stay as printed, not century-resolved.
  Human confirmation and source page/confidence remain mandatory/unchanged.
- Final API regression: 37 files, 226 passed, 3 existing network-only skipped.
  API read test proves recomputation preserves raw extraction and stored reviews.
  Railway build passed; final API typecheck checked separately. Same 12 real
  receipt scans rerun locally, matching original revision/image hashes/raw text:
  10 processed, 2 size-refused, 8/20 exact suggestions, 12 abstentions, zero wrong
  emitted date/amount suggestions (baseline 2 exact, 12 absent, 6 wrong).
  This is a bounded sample pass for the recorded parser defects, not universal
  OCR accuracy. No live uploads, migration, re-indexing, review or financial writes.

- 2026-10-06 12:57 WAT: user authorised fixes for CAP02-OCR-001/002. Scope:
  conservative amount/date suggestions, regression coverage, same-sample OCR
  evaluation, then publication/deployment verification. Preserve accepted reviews,
  source text, mandatory human confirmation and existing live fixtures. No DB
  migration or financial writes required; suggestions are computed on read.

- 2026-10-06 11:50 WAT: download accessibility correction committed/pushed as
  `d3c7f1a`; Railway deployment `e737b841-29fc-42df-9601-8ef0374b94a4`
  is SUCCESS for that exact commit. Live container #32 exposes distinct named
  download buttons for PNG versions 1/2 and PDF version 1, correct new-tab
  tooltips and type=button. Enter on PDF opens /api/documents/11. A fresh native
  PDF-viewer inspection was blocked by Chrome extension UI; earlier verified
  native-rendering evidence remains historical, not a new rendering pass.
  No live records changed. Label implementation/acceptance is complete.
- Next proposed work is the two confirmed Medium OCR follow-ups below, not a
  repeat of completed CAP-02 permission/profile tests. Real clearing-document
  and handwriting accuracy remain unverified; public receipt results do not
  establish those capabilities. No OCR parser fix was included in this turn.

- 2026-10-06 11:40 WAT: download accessibility fix implemented locally in shared
  DocumentsTab: filename/version aria-label, tooltip explaining new tab, explicit
  button type; existing file-open behavior unchanged. Railway build/typechecks
  and production-frontend fixture tests passed, including Enter/Space activation
  and zero download-triggered writes. Commit/deployment/live verification pending.
  Broader OCR benchmark completed on 12 preselected public SROIE receipt scans:
  10 processed, 2 correctly rejected >12MP; raw values present 15/20 but exact
  date/total suggestions only 2/20. New OPEN Medium findings CAP02-OCR-001
  (tax/incorrect amount selection) and CAP02-OCR-002 (unvalidated/contaminated date
  suggestions). Parser was NOT changed in this testing task. Detailed provenance,
  results and next fixes: docs/CAP02_REAL_RECEIPT_BENCHMARK_2026-10-06.md.
  Real receipt testing is complete for this sample, not Nigerian-document or
  human-handwriting accuracy acceptance. No live uploads or financial writes.

- 2026-10-06 11:33 WAT: user authorised download accessibility fix and broader
  real-document OCR tests. Adding per-file/version names to existing download
  buttons without changing file-open behavior. Extending local keyboard checks.
  Public scanned-receipt samples will run locally only, not be uploaded into
  live client records or sent to an OCR provider. Evidence must distinguish
  real receipt layouts from synthetic fixtures and Nigerian clearing documents.

- Acceptance evidence published in `32a9842` on origin/master. Documentation-only
  update; no new app deployment claim. The completed staff/PDF checks below
  replace prior pending labels; do not restart them.

- 2026-10-06 10:53 WAT: CAP-02 fresh staff and native PDF acceptance PASSED.
  User supplied the existing QA credential after the password handoff; credential
  used only for authentication, never saved to files. Guarded live API runner
  completed all 24 expected HTTP responses including login/logout: QA #14/branch2
  can read #32/#33 and binary PDF #11; review/profile/apply requests denied 403,
  cross-branch reads denied 404 despite forged scope headers, banks/invoices/
  schedules/users denied 403. Before/after document/history/profile/checklist
  comparisons unchanged. Separate browser staff login reached Transire; #32
  operational Documents view has disabled review fields/approval controls and
  no requirement-configuration control. Existing #11 visibly renders in Chrome.
  Previous credential/browser/PDF acceptance blockers are superseded by this
  result; do not repeat their tests or recreate fixtures. Owner session remains
  in Chrome; QA session is in the in-app browser. No application-code changes.
  REMAINING: low-priority accessible names for download buttons; representative
  real-document/handwriting OCR benchmark (not a confirmed product defect).
  CAP-02 bounded functional acceptance is complete, not a universal OCR guarantee.

- 2026-10-06 10:45 WAT: Chrome control restored. Confirmed Chrome is signed in
  as owner Super Admin, NOT QA staff. User correctly recalled agent-created QA
  account; Sept 9 record confirms temporary password rotation with no credential
  retention. Live existing Operations QA is active, Lagos, Staff/Operations,
  Transire+Shipping only. Opened its Edit form for user handoff; NO fields changed
  and NO save submitted. User must enter/submit a temporary password, then supply
  that test credential or sign in as QA. Do not claim staff authentication passed.
  The former Chrome-control blocker is resolved; credential blocker remains.

- Resume records committed/pushed in `9b28fc1`. Small observed UI gap to retain
  for follow-up: document download icon buttons have no accessible name. No fix
  implemented; unrelated to the authentication/browser blockers below.

- 2026-10-06 10:40 WAT: user authorised continuation; no completed test repeated.
  Chrome initially showed the login page; existing QA sign-in was requested.
  On recovery it showed the application homepage, but browser control reported
  an unattached debugger, so identity/role could not be verified. In-app PDF #11
  action opened /api/documents/11 in another tab, which returned "Session expired.
  Please log in again." No completed download or PDF-rendering pass is claimed.
  Main document page still shows cached prior state; it is not fresh auth evidence.
  No document/review/profile/permission/financial writes or application-code changes.
  NEXT: restore Chrome control and confirm existing Operations QA #14 identity,
  then run its remaining permission checks and inspect existing PDF #11. Do not
  reset credentials, widen access, duplicate fixtures or call this a new app defect.
  Prior passed tests stand; representative real-document OCR remains unverified.
  Session: docs/SESSION_SUMMARIES/2026-10-06-cap02-verification-resume.md.

- Publication: verification commit `8bb5b7c` pushed to origin/master. API
  typecheck and diff checks passed. This publishes tests/records, not a new
  product fix or a claim of fresh deployment verification. Pending checks below
  are unchanged; staff credentials have not been supplied.

- 2026-10-05 18:20 WAT: remaining CAP-02 verification round recorded. Live expiry,
  live scanned-PDF OCR and all six isolated network-PostgreSQL cases PASSED.
  Full API regression: 36 files, 169 passed, 3 network-only cases skipped in the
  ordinary suite (those three separately passed on Railway PostgreSQL).
  Five synthetic OCR probes measured 11/15 exact fields: printed/skewed/faded
  each 3/3, blurred 0/3, script-font simulation 2/3. This is not representative
  real-document or human-handwriting accuracy; manual source review is essential.
  No new application logic or financial/workflow mutations in this round.
  STOP POINT: existing #32 has expired #10 and unreviewed scanned PDF #11.
  Do not repeat their uploads/reviews. Fresh staff acceptance is NOT complete:
  awaiting existing Operations QA user #14 credentials or a separate signed-in
  browser; no password reset or permission changes. Prepared guarded script
  scripts/cap02-live-access-check.py is syntax-checked, NOT live executed.
  Also pending: PDF source-preview compatibility outside the blank in-app viewer
  and representative real-document OCR quality. These are verification limits,
  not confirmed new defects. Last verified application release remains bf24fb0.

- 2026-10-05 18:10 WAT: CAP-02 scanned-PDF OCR live PASSED with new format
  fixture #11 on #32 (Other, unreviewed, not a replacement); same three fields
  matched at 93% confidence. Native PDF iframe stays blank in in-app browser;
  source-preview compatibility is not claimed passed. Expired #10 remains intact.
  All six isolated Railway PostgreSQL API tests passed, including three
  simultaneous-write races; random schema removed/private tunnel closed.
  Remaining: OCR quality probes and separate live staff authentication; current
  QA credentials requested without resetting password or changing permissions.

- 2026-10-05 18:03 WAT: user authorised remaining CAP-02 verification. Checkout
  clean at 9f80530 before resuming. Live expiry now PASSED on existing #10:
  native calendar (Space on date-picker button, Left then Return) set 2026-10-04;
  reviewed dummy file correctly becomes expired/not ready. No new file/profile.
  Continuing scanned-PDF OCR and isolated network PostgreSQL races; fresh staff
  login and broader OCR quality still require evidence. Previous date-entry
  limitation is superseded by this native-calendar result.

- 2026-10-05 14:51 WAT: CAP-02 IMPLEMENTED, committed/pushed as `bf24fb0` and
  deployed successfully on exact commit. Railway `67edc83f-5abf-45c7-bbc0-85f19a7d420a`
  reports SUCCESS; startup logged document_readiness_v1; /api/healthz returns ok.
  Live owner acceptance passed profile application, PNG OCR (93% page confidence),
  checked human review, immutable replacement/reset, read-only predecessor and
  rejection persistence after reload. Controlled #32: profile #1, files #9 v1
  and #10 v2; current v2 intentionally rejected, NOT a real release. Do not repeat
  uploads/reviews or delete retained evidence. #33 remains unconfigured/empty.
  No stage/financial changes; today's dashboard and bank baselines unchanged.
  Native expiry-date entry did not persist through this browser tool; no live
  expiry pass is claimed. Local expiry/API tests passed. Next bounded acceptance:
  verify date entry/expiry in a capable native browser using #10, not a new file.
  Broader real-document OCR quality and network-PostgreSQL parallel races are not
  claimed tested. No further feature is automatically authorised.

- 2026-10-05 14:42 WAT: CAP-02 ready for publication. Final Railway build and
  typechecks passed; all 164 API tests passed including retained-document SQL
  deletion protection. CAP-02 review browser checks and CAP-01/CAP-04 regression
  suites passed. Publishing next; production migration and live acceptance remain
  unverified. No live fixtures created. OCR accuracy evidence is synthetic only.

- 2026-10-05 14:36 WAT: CAP-02 implementation locally verified: 164 API tests
  passed, OCR synthetic image/PDF checks and desktop/mobile review fixtures
  passed. Final build/regression and retention guard rerun underway. Not yet
  committed, deployed or live accepted. Guide: docs/CAP02_DOCUMENT_READINESS.md.
  Current session: docs/SESSION_SUMMARIES/2026-10-05-cap02-document-readiness.md.

- 2026-10-05: CAP-02 now AUTHORIZED and in progress. Extend existing Documents
  workflow with job/cargo requirement profiles, per-visit readiness, immutable
  versions, issuer/expiry/reviewer history and locally processed OCR with human
  acceptance. No automatic workflow/payment approval or migration of historical
  uploads to reviewed. Preserve branch/client isolation and CAP-04 identities.
  Implement, test additive migration/API/UI/OCR, then record publication and
  bounded acceptance separately. Earlier proposed-only notes are superseded.

- 2026-10-05 14:00 WAT: records-only resumption check. Last implementation remains
  `7f1da71`, with acceptance records in `bded791`; checkout was clean. CAP-04,
  CAP-01, overview presentation and mobile layout work remain complete for their
  recorded scopes. Last observed deployment/live acceptance: Sept 10, 18:49 WAT.
  No fresh live testing or Railway status check today. No new repair authorized.
  Next: user selects next capability; CAP-02 remains proposed/unapproved.
  Session: docs/SESSION_SUMMARIES/2026-10-05-status-review.md.

- 2026-09-10 18:49 WAT: mobile header/Operations fix COMPLETE for requested scope.
  Code `7f1da71` committed/pushed; Railway deployment
  `4b2bfa9e-61ac-43a6-a5b8-dc74db87f4d5` SUCCESS on exact code commit.
  Fresh owner login: live #32 header actions, independent overview toggle and
  unchanged lower details confirmed. Live Operations search CAPU2609091 + Shipping
  returned exactly its existing card; clear/All Stages/refresh restored the board.
  Pixel bounds/phone screenshots were tested locally against production build;
  live acceptance used the current browser's accessible controls, not a separate
  live device-width matrix. No job/financial writes. Await next user choice.

- 2026-09-10 18:43 WAT: both new phone layout fixes implemented and locally
  verified. Header wraps actions below identity; Operations uses full-width
  search and natural-height vertical stages below 1024px, desktop Kanban retained.
  Full Railway build and CAP-01/CAP-04 browser suites passed, including actual
  owner control bounds and populated board at 320/390/495/768/1440. No live writes.
  Next: commit/push, confirm exact deployment and inspect existing live pages.
  Details: docs/SESSION_SUMMARIES/2026-09-10-mobile-layout.md.

- 2026-09-10 18:06 WAT: overview presentation COMPLETE. Code `4e81bb8` pushed;
  Railway deployment `c21e782b-4eb6-4c2e-a6a4-a12c52208d4a` SUCCESS for exact
  commit. Fresh owner live #32 starts collapsed, opens all grouped details/B/L
  siblings and collapses again; lower verification/details/Stage Control/tabs/
  charges/Accounting Summary remain present and unchanged. #33 also starts
  collapsed and retains Pending Verification/unassigned/undelivered and 200
  clearing, while #32 retains Registered/delivered/100. Invoice #14 still full300.
  Read-only acceptance; no new fixtures, record edits or finance/permission changes.
  Local keyboard/responsive/dark-light and CAP-01/CAP-04 checks passed earlier.
  No pending repair in this presentation scope. Await next user-selected work;
  CAP-02 remains proposed. Session: 2026-09-10-job-overview-presentation.md.
- 2026-09-10 17:55 WAT: collapsible overview presentation implemented. Native
  keyboard-accessible disclosure defaults closed and resets closed per visit.
  All overview and B/L siblings sit inside; existing main detail/Stage Control/
  tabs/charges/Accounting Summary source remains untouched. Refined spacing,
  status surfaces, owner/date cards and finance hierarchy; full calculation note
  is expandable with always-visible full-invoice warning. Existing access checks
  unchanged. Full railway:build and both CAP-01/CAP-04 browser suites PASS,
  including keyboard, refresh, task editor, sibling navigation and 390/768/1440.
  Light/dark viewport captures reviewed. No backend/schema/live data changed.
  Next: publish and perform deployed read-only expand/collapse acceptance.
- 2026-09-10 16:52 WAT: user approved a presentation-only CAP-01 refinement.
  Job Overview must be collapsed by default; expand its neatly grouped details
  and B/L siblings on click. Preserve the existing verification banner, main
  container details, Stage Control, tabs, charges and Accounting Summary exactly.
  No permission, calculation, workflow or data change. Build/browser checks and
  publication/live read-only acceptance pending. CAP-02 has not been authorized.
- CAP-01 staff acceptance evidence/checker committed and pushed as `939e8ed`.
  Requested owner and Operations-staff live acceptance are complete. No remaining
  test/fix in this bounded scope; await next user-selected capability. Do not
  recreate or reopen completed tasks #1/#2/#3. No new app deployment needed.
- 2026-09-09 17:30 WAT: remaining CAP-01 live staff acceptance PASSED. Fresh
  E2E Operations QA #14 login showed only assigned task #2 in My Tasks, not
  same-job task #3 assigned #13. Overview finance absent visually and JSON
  finance=null; only Transire/Shipping milestone links available. Independent
  authenticated HTTP checks returned 403 for finance/user-management APIs and
  404 for Head Office/Abuja overview/tasks. Forged all/1/3 branch headers did
  not widen Lagos scope. Direct invoice UI redirected; out-of-branch job hidden.
  Staff completed #2 once; immediate overview 2->1 and personal queue 1->0.
  Owner restored and completed control #3; reload confirms 0 active / 2 done.
  Retain tasks #2/#3 on job #26 and their normal internal assignment events;
  task #1 untouched. Only dummy #14 password/session state changed outside these
  two tasks. Financial baseline unchanged; no application code/schema changed.
  Fresh-live-staff limitation is closed for this Operations profile. Existing
  shared job task editor remains collaborative; this is not assignee-only editing
  authorization or a new all-role/deletion audit. No new confirmed defect.
  Evidence: docs/CAP01_LIVE_STAFF_ACCEPTANCE_2026-09-09.md. Next: publish these
  test records, then await user-selected capability; CAP-02 still only proposed.
- 2026-09-09 17:11 WAT: user authorized the remaining CAP-01 live non-finance
  acceptance. Reuse E2E Operations QA user #14 (Lagos, Transire/Shipping only),
  rotating only its dummy password if required; never record credentials.
  Verify personal queue, hidden overview finance, direct branch/finance denials
  and permitted task completion. Preserve completed task #1 and CAP-04 fixtures.
  If no suitable open tasks exist, reserve two labelled non-financial follow-ups
  on existing Lagos job #26: one assigned #14 and one #13 as the exclusion control.
  Retain them completed after checks. No financial, stage or physical-event writes.
  Results pending; this is not a repeat of the entire application audit.
- 2026-09-09 16:17 WAT: CAP-01 implemented, committed/pushed as `54f0ceb`, and
  deployed successfully: `61ffe1a3-322d-4fcf-b963-a4b8c1e85e24` (SUCCESS).
  Bounded live acceptance passed: #32/#33 show independent fields, correct physical
  versus workflow state, 100/200 budgets and the SAME invoice #14 at full value 300
  without an allocated/summed shipment invoice total. Existing owner queue was empty.
  Created exactly one labelled non-financial task #1 on existing Head Office QA
  visit #24 (not a new container), assigned to owner user #1, due 2026-09-09.
  Overview and My Tasks both showed task #1; Today=1, Overdue=0. Original task link
  selected Tasks; completion immediately changed overview to 0 open / task history
  to 1 done, and queue returned to 0. Retain completed task #1 and normal assignment
  notification; do not recreate it. No stage/owner/date, invoice or payment changed.
  Dashboard still 15 = 13 undelivered + 2 delivered; invoices 3,301, collections
  2,001, AR 1,300; banks 47,499,997 / 599 / 1 unchanged. Non-finance/branch/client
  denial checks passed locally, not a new live multi-account session. CAP-01's
  initial read-model/queue scope is complete. Await next user-selected capability;
  CAP-02 remains proposed. Do not repeat closed financial tests or CAP-04 writes.
- 2026-09-09 16:02 WAT: CAP-01 implementation and local verification complete.
  Added read-only job overview near the top of visit detail and prioritized My Tasks
  queue with WAT filters, stable task IDs, role/workspace links and branch/client
  controls. No copied owners/financial facts. Fixed task assignee response shape,
  task/document/overview cache refresh and department task deep links. 153 tests
  pass; final 14 focused tests and full build pass. Local CAP-01 and CAP-04 browser
  checks pass, including 390/768/1440 and refresh-error snapshot retention.
  Next: commit/push, verify deployment, then bounded live acceptance using existing
  visits #32/#33 and invoice #14. No live CAP-01 acceptance claimed yet. Procedure:
  docs/CAP01_JOB_OVERVIEW_AND_DAILY_QUEUE.md. No schema change or financial write.
- 2026-09-09 15:29 WAT: user authorized CAP-01 implementation. Active work is
  the shared read-only job overview and prioritized personal daily queue, improving
  existing container detail and My Tasks. Preserve task identities, department
  owners, branch/client permissions and CAP-04 visit/finance relationships. No new
  workflow editor, copied charge, migration or live fixture is authorized by this
  implementation milestone. Verification/publication remain pending.
- 2026-09-09 13:37 WAT: CAP04-UI-001 and DASH-002 CLOSED by deployed fix and
  focused live retest. Code `4e8095e` pushed; Railway deployment
  `6b10f5bb-ba9a-46f7-9b59-994b25ecc862` SUCCESS. On existing #32, clearing and
  restoring 2026-09-09 immediately changed the shipment count 1 -> 0 -> 1 of 2
  without reload. Original delivery date restored; #33 remains pending. Dashboard
  now shows 15 total = 13 Undelivered + 2 Delivered. Invoice 3,301, collected 2,001,
  AR 1,300 and bank balances unchanged. No new fixtures/invoices/payments created.
  CAP-04 requested core acceptance and these display corrections are complete.
  Next proposed feature is CAP-01 (unified overview/role-based daily queue);
  implementation has not started. Retain #32/#33/#14; do not repeat their writes.
- 2026-09-09 13:29 WAT: user authorized fixes for CAP04-UI-001 and DASH-002.
  Added targeted shipment-cache invalidation across visit delivery, verification,
  status/gate/stage actions, detail edits, create/import and approval callbacks.
  Dashboard now labels date-based complementary counts Undelivered and Delivered;
  closure stays independent. No financial formula, persisted date or status altered.
  141 tests passed; full build passed (initial test-import rootDir error corrected).
  Local browser passes verification and delivery set/clear without reload, sibling
  independence, upload and 390/768/1440 layouts. Publishing and live retest next,
  using #32/#33 and invoice #14; do not create or charge another test shipment.
- 2026-09-09 13:15 WAT: bounded CAP-04 live acceptance completed. Same-B/L visits
  #32/#33, independent registration/owner/due/delivery fields and one NGN 300
  invoice #14 passed. Dashboard/P&L/AR recognized exactly +300; paid costs,
  overhead, collections and bank balances unchanged. Core behavior confirmed.
  New Medium findings: `CAP04-UI-001` stale sibling summary until reload, and
  `DASH-002` overlapping In Progress/Completed labels (15 total, 14 open, 2
  delivered). Neither is financial duplication. Next: correct these display
  controls and retest existing fixtures before CAP-01; do not recreate/reinvoice.
  No fixes made in this test session. Evidence and retained fixture inventory:
  docs/CAP04_LIVE_ACCEPTANCE_2026-09-09.md.
- 2026-09-09 12:22 WAT: final CAP-04 code `fc88fb5` committed/pushed and deployed
  successfully as `5acda3fb-fd1a-41cb-bcdf-ddc68cab879a`. Railway logs confirm
  "CAP-04 shipment identity migration verified before schema synchronization".
  Implementation, migration, build and isolated checks are complete. Next action
  is bounded live feature acceptance, not another implementation or finance audit.
  CAP-01 remains separate. Railway CLI also warns legacy config-as-code support
  ends 2026-12-01; plan a reviewed infrastructure-config migration separately.
- 2026-09-09 12:18 WAT: CAP-04 implementation committed/pushed as `37adcd3`.
  Railway deployment `032aa2c8-a7d7-4d28-8552-1de731ded52b` confirmed Active /
  Deployment successful. Final release-order safeguard adds an atomic backfill
  before schema synchronization and reasserts shipment integrity at startup.
  Full build passes; all six real isolated PostgreSQL check groups pass, including
  the bundled pre-deploy entrypoint. Scratch schema and SSH tunnel cleaned up.
  Publishing the safeguard next; scoped live CAP-04 acceptance remains pending.
  No manual production fixture writes, repeated financial tests or CAP-01 work.
- 2026-09-09 12:07 WAT: CAP-04 implementation and local/isolated verification
  complete; publication/deployment confirmation and scoped live acceptance pending.
  Added shipment/B/L parents, physical equipment identity and preserved container
  IDs as visits. Create/import share an atomic database identity guard; different
  containers can share a B/L but duplicate visits/client conflicts are rejected.
  Group UI shows independent visits/partial delivery; shipment client changes are
  explicit, transactional and audited. AI rejects ambiguous repeated equipment;
  multi-container invoice headers derive the common B/L without changing totals.
  Verified: 137 tests / 29 files; full Railway build; private Railway isolated DB
  migration and concurrency checks; local browser sibling navigation, import pair
  detection and widths 390/768/1440. Test namespace and SSH tunnel cleaned up.
  No production records were manually changed. CAP-01 is not implemented here.
  Procedure, migration/rollback boundaries and scope:
  docs/CAP04_SHIPMENTS_AND_CONTAINER_VISITS.md.
- 2026-09-09 11:35 WAT: user authorized CAP-04 implementation before CAP-01.
  In progress: additive shipment/B/L and equipment/visit identities, migration
  preserving container IDs, branch/client grouping controls, compatible create
  and upload paths, shipment container visibility and regression verification.
  Existing financial records stay container-linked; no copied shared charges.
  Implementation and test evidence will be recorded before publication. CAP-01
  is not part of this implementation. No live migration/test has yet run.
- 2026-09-09 10:53 WAT: user confirmed that one B/L can cover multiple containers.
  CAP-04 is therefore a relevant foundation requirement, not merely hypothetical.
  Proposed design: one shipment/B/L parent with independently tracked containers;
  preserve per-container stages, owners, dates, costs and existing financial/audit
  links. Shared charges must not be counted once for every container.
  Next: inspect current grouping/constraints and define the additive CAP-04 scope
  before implementation. Repeat equipment visits and physical-yard operations are
  still unconfirmed. This is a business clarification, not authorization to build.
  No source, schema or live data changed; no test repeated. Session:
  docs/SESSION_SUMMARIES/2026-09-09-shipment-scope.md.
  Requirement records committed as 0fc60df (documentation only).
- 2026-09-08 14:57 WAT: discussed next feature priorities after the REVIEW closures.
  Proposals only, no implementation approved. Start with CAP-01 job overview,
  CAP-02 document readiness and CAP-03 delay-cost forecasts, subject to CAP-04
  shipment/B/L/visit scope; CAP-12 moves earlier if operating the physical yard.
  CAP-15 security/recovery and CAP-07 bank reconciliation are important before
  wider rollout/transaction volume. Discussion and remaining CAP priorities:
  docs/SESSION_SUMMARIES/2026-09-08-feature-priorities.md.
  Discussion records committed and pushed as b76aab0; no application changes.
- 2026-09-08 14:36 WAT: REVIEW-NOTES-001, REVIEW-A11Y-001 and REVIEW-LABEL-001
  are closed by successful deployment and scoped live acceptance. Fix a7766d2 is
  included in active release 56e26d8, Railway deployment
  fb7c9010-9831-4bff-844f-144273c1b503 (Deployment successful).
  No remaining repair/test in this three-issue scope; await the next user-selected
  task. CAP proposals remain unapproved. No financial writes or migrations.
  Live acceptance records committed and pushed as c796c56.
  Session and detailed evidence:
  docs/SESSION_SUMMARIES/2026-09-08-review-defect-fixes.md.
- Completed user-selected capability/interface review (2026-09-08 11:53 WAT).
  Committed and pushed as ed3e21c at 11:55 WAT; documentation-only change.
  Report: docs/APPLICATION_CAPABILITY_REVIEW_2026-09-08.md, covering current app,
  RaspibTech and primary competitor/reference sources, UX and 16 prioritized
  proposals. No feature implementation or new financial acceptance run.
- REVIEW-NOTES-001: aligned GET/POST /containers/:id/stage-notes with the existing
  API-root mount; validates GET JSON/array data and presents local retry errors
  instead of crashing container detail. Real auth/CSRF/branch-guard HTTP tests
  with mocked database reads/writes pass; no permissions broadened.
- REVIEW-A11Y-001: Documentation job headers are native buttons with expansion
  state; seven fields have unique IDs/linked labels. Search fields and filter
  buttons expose accessible names/state. Local Chrome passed Enter, Space, Tab,
  label-click focus and two-card ID uniqueness checks.
- REVIEW-LABEL-001: invoice summary separates Issued Outstanding and Draft Value;
  issued totals exclude draft/cancelled/written-off records, matching API financial
  eligibility. Explains branch/list-filter scope and deposits. Draft list remains.
- Verification: 110 API tests passed; 18 response/summary tests passed; production
  UI fixture smoke passed, including invoice widths 390/768/1440. Full Railway
  typecheck/frontend/API build passed with existing sourcemap/chunk-size warnings.
  These local tests are supplemented by the live acceptance below; not a repeat
  of the entire financial or cross-role audit.
- Live acceptance: container 31 notes opens without a crash, one labelled note
  saved, persisted after reload with author/stage/date and one timeline entry.
  Abuja scope hid the out-of-branch job; All Branches restored. Keep this single
  non-financial note and audit event; do not add a duplicate or delete history.
- Documentation E2EL260901 passed Enter/Space/Tab, seven linked-label checks and
  Stage Owner label focus. No saved fields changed or stage advanced.
- All Branches invoices show NGN1,000 Issued Outstanding, NGN180 Draft Value
  (two NGN90 drafts; zero draft also retained), NGN2,001 collected. Dashboard and
  AR agree on NGN1,000 outstanding / NGN2,001 collected / NGN3,001 invoiced.
  Draft filtering affects the list only as labelled. No payments were changed.
- CAP-01 through CAP-16 in the report are proposals, not approved implementation
  steps. Highest-value product candidates: unified job view, document readiness,
  free-time forecasting; clarify shipment/B/L/visit model before larger expansion.
- Session: docs/SESSION_SUMMARIES/2026-09-08-capability-review.md. AGENTS.md now
  requires timestamped discussion summaries at least every third substantive user
  request and at important milestones, without waiting for a reminder.

- Historical NGN500 schedule #7 discrepancy is now reconciled with explicit user
  authorization, an isolated rehearsal and live verification. Original schedule
  and events preserved; one reconstructed payment fact and one trace comment
  added. Do not list this old discrepancy as awaiting correction or pay it again.
- The six pending isolated regressions are now complete: 6 passed, 11 unrelated
  cases deliberately skipped. Connection gap resolved through a temporary SSH
  tunnel to the existing test service; tunnel closed after cleanup verification.
- `MANUAL-GATE-001` and `MANUAL-INV-001` are closed on the deployed live
  acceptance and six isolated regression checks. No outstanding test remains
  in this two-fix scope; await the next user-selected task. Do not repeat tests
  or describe the previously unavailable connection as a current blocker.
- Preserve fixtures 28-31, client 9, invoices 12-13 and NGN500 before/after evidence.
  The completed PDF remains its historical edition; no PDF rewrite this session.

### Historical Schedule Data Reconciliation - 2026-09-08

- Script/evidence/records committed and pushed as `aa43d7c`; syntax and git
  whitespace checks passed. Data correction was already verified in the live app.
- User explicitly authorized correcting the retained NGN500 discrepancy, after
  earlier deferral. This supersedes historical "do not backfill" task boundaries
  only for schedule 7; no other legacy record was changed.
- Read original schedule 7, branch 2, exact vendor E2E-20260901 Scheduled Test
  Vendor: requested/approved/paid NGN500, status paid, no overhead linkage and
  no payment_schedule_payments fact. Original Paid event 22 records NGN500 by
  actor 1. Prior SCHED-01/BANK-01 live-test evidence identifies bank 3, Lagos Test
  Bank; browser statement confirmed no matching debit before correction.
- Rehearsed the guarded script on cost_management_integration_test through SSH:
  invalid amount rejected, exactly one payment, retry no-op, original schedule
  unchanged, one comment. Rehearsal rolled back; six checked fixture tables empty.
- Applied one row-locked transaction on the application's existing Postgres / railway
  DB through a separate SSH tunnel. Added payment_schedule_payments row 2, NGN500,
  bank 3, and payment_schedule_events comment 28. Never called the pay endpoint,
  changed paid totals, reset status, or removed prior events.
- Reference LEGACY-RECON-SCHED-7-20260908 is explicitly a new reconciliation ID,
  NOT an original bank reference. Original reference was not retained. paid_at
  copies event 22's database timestamp exactly (2026-09-01 16:49:12.876633); it is
  the recorded payment-action time, not independently verified bank settlement.
- Direct post-check passed: exactly one payment, original schedule/events equal
  saved snapshot, one correction comment, exact event/payment timestamp equality.
- Live browser PASS: schedule Paid NGN500 / balance 0 plus visible trace comment;
  bank 3 credits 2,003 unchanged, debits 904 -> 1,404, closing 1,099 -> 599,
  transactions 13 -> 14; Financial Ledger shows one NGN500 reference; bank-specific
  Cash Flow for Sept 1-8 shows opening 0, inflow 2,003, outflow 1,404, closing 599.
- Both SSH tunnels closed, ports 54339/54340 no longer listening. No public
  endpoint, app/schema change, new vendor payment, external message or PDF change.
- Evidence: docs/evidence/2026-09-08-schedule-7-before.json and -after.json;
  script: scripts/reconcile-legacy-schedule-7.mjs;
  session: docs/SESSION_SUMMARIES/2026-09-08-legacy-schedule-reconciliation.md.

### Isolated Manual Regressions - 2026-09-07

- Tests/cleanup and evidence committed and pushed as `f9f2a4b` to origin/master.
- User authorized connecting the existing isolated DB and running the six tests.
  Railway CLI 5.49.3 used authenticated SSH tunneling to `Postgres-2Wsy`, explicitly
  selecting integration-test (51a4f5a2-e7ae-443e-836f-095b2015f3cc) and service
  ed1e8b3d-c2e2-4654-a11d-bc16fa858bd6. Local port 54339, no public access added.
- SQL verified current_database() = cost_management_integration_test, 57 public
  tables, zero starting containers. Test URL/credentials existed only in process
  memory; no production connection or schema reset/push was used.
- Ran only six named gate/pricing cases from sensitive-workflows.integration.test.ts.
  First run: 6 passed / 11 skipped, 58.36s. Found test-only cleanup omission:
  three branch-wide invoice_created notifications survived fixture removal.
- Adjusted afterAll to remove notifications only for the suite's newly created
  branches. Removed exactly the three identified orphan test notifications from
  the isolated first run. No deployed application/business behavior changed.
- Final repeat: 6 passed / 11 skipped, exit 0, 66.07s. Confirmed zero remaining
  containers, clients, invoices, users, branches, banks, schedules, overheads,
  workflow notifications and audit rows. Closed SSH and verified port 54339 has
  no listener. Existing private Railway DB/volume retained.
- API TypeScript check and git diff whitespace check passed after cleanup edit.
- Corepack stalled before tests started; used the installed Vitest entrypoint
  directly. Final run used an ephemeral test JWT secret; no deployment secret
  changed. Session details: docs/SESSION_SUMMARIES/2026-09-07-isolated-manual-regressions.md.

### Deployed Manual Acceptance - 2026-09-07

- Acceptance evidence/script committed and pushed as `6c24e0f` to origin/master.
- Railway release "Record gate and invoice correction push" (696ef75, includes
  fix 960b7ff) is Active / Deployment successful; deployment
  `c113654a-88a6-44f1-83a9-cf19509f1764` observed directly.
- Gate acceptance used one new labelled dummy container 31 `E2ER260907`, branch
  2, client 9, clearing charge NGN100. Missing releases and out-of-order events
  returned 409. After recording the required releases, all four gate events
  persisted in order with one audit entry each. Loaded entry/exit simultaneous
  request pairs returned 200/409, and retries preserved the accepted timestamps.
- A separate read-only API verification exited 0/PASS: final gate timestamps
  match browser audit, emptyReturnDate equals emptyGateOutDate, and historical
  invalid timestamps on containers 29/30 remain unchanged. No old data repaired.
- Browser invoice preview for container 31 correctly used client agreed NGN90
  instead of container NGN100. VAT 7.5% preview was NGN6.75 / total NGN96.75.
  Reset VAT to 0 and saved invoice 13 `INV-202609-006`: subtotal/total NGN90,
  Draft, paid NGN0, no payment history. No issuance or money posting.
- At live acceptance, six isolated cases remained unrun. The subsequent isolated
  run above now passes all six; no public test DB exposure was needed.
- Session: `docs/SESSION_SUMMARIES/2026-09-07-manual-live-acceptance.md`.

### Gate and Invoice Preview Corrections - 2026-09-07

- Code, tests and records committed as `960b7ff` and pushed to `origin/master`.
  Deployment/live acceptance were pending at implementation; now verified above.

- `MANUAL-GATE-001`: four existing gate endpoints now share validation and a
  row-locked transaction covering the event timestamp, audit and notification.
  Gate-In uses the existing complete-release readiness rule. Duplicates return
  409 without replacing timestamps; loaded exit requires entry, empty entry
  requires loaded exit, and empty exit requires the complete preceding sequence.
  Inconsistent historic event gaps require review, not fabricated timestamps.
- Gate-In no longer deletes prior workflow notifications. Allowed existing
  examination/final-release stage is preserved; delivered/completed jobs cannot
  be sent back through a new gate entry. Existing auth/branch checks retained.
  Final empty exit still records emptyReturnDate atomically.
- `MANUAL-INV-001`: preview uses the selected client's agreed rate per item,
  including zero, otherwise the container rate. Line labels/zero badges and
  subtotal/VAT/total use the same amount. Creation waits for successful client
  data and selected-container resolution. Server pricing/issued invoices unchanged.
- Verification passed: 101 API unit tests (24 files), three standalone preview
  tests, full railway:build (all typechecks and frontend/server production builds),
  git whitespace checks. Vite reports non-fatal sourcemap/chunk-size warnings.
- Added six isolated integration cases: failed-write no-side-effects, concurrent
  valid gate sequence/duplicate preservation, access boundaries, and three
  invoice pricing scenarios. Not executed this session: TEST_DATABASE_URL absent;
  Docker Linux engine pipe unavailable; Railway test DB remains privately hosted
  per prior records. No production database substituted or network exposed.
- No live record, schema or PDF changed during implementation. Subsequent live
  acceptance is recorded above and closes these concerns on its tested scope.
- Session: `docs/SESSION_SUMMARIES/2026-09-07-gate-invoice-fixes.md`.

### Manual Follow-Up Live Reproduction - 2026-09-07

- Evidence, guarded probe and continuity records committed as `e9d871d` and
  pushed to `origin/master`. This commit is not an application fix.

- User required live WRITE reproduction before fixes. Invoice case used the
  browser; gate negative cases used an authenticated live owner API session,
  followed by browser verification of persisted Gate Log rows.
- `MANUAL-INV-001`: new client 9 has NGN90 agreed rate; container 28
  `E2EI260907` has NGN100 clearing charges. Preview NGN100 saved as NGN90
  draft `INV-202609-005` / invoice 12. No issue, collection or bank posting.
- `MANUAL-GATE-001`: zero-charge, unlinked test containers 29 `E2EG260907A`
  and 30 `E2EG260907B` created in E2E Lagos (branch 2). Admin stage setup
  placed A in Shipping without any releases; main status transition returned
  409 for missing readiness, but Gate-In returned 200. A second Gate-In
  returned 200 and overwrote the original timestamp. B accepted Empty Gate-In
  before any loaded movement and Gate-Out without Gate-In (both 200).
- Correct controls also observed: pending-verification UI gate buttons disabled;
  Empty Gate-Out without Empty Gate-In rejected with 409. These do not cover
  the weaker API paths. No new cross-role test or full regression is claimed.
- Retained A at gate_in; B pending_verification with deliberately inconsistent
  test gate timestamps; invoice draft unpaid. These are labelled test evidence,
  not actual physical movements. Existing business records were not modified.
- Dashboard after testing: containers 9 -> 12; terminal 0 -> 1; budgeted charges
  increased NGN100. Invoiced NGN3,001, collected NGN2,001, AR NGN1,000 and
  displayed bank balances stayed unchanged. No full report reconciliation run.
- Added one-off guarded `scripts/live-gate-followup-probe.py`; no app logic,
  schema, deployment settings or PDF changed. Credentials are prompted, not saved.
  Initial runner lacked requests (corrected to standard library); first API
  attempt was blocked by CSRF before fixture creation. Corrected run used the
  normal CSRF endpoint and logged out successfully. Owner browser login restored.
- Historical NGN500 exception remains untouched; no false backfill or fix claimed.
- Handoff: `docs/SESSION_SUMMARIES/2026-09-07-manual-followup-live-tests.md`.

### Nigerian Market and Pricing Research - 2026-09-07

- Research and continuity records committed as `d8293fb` and pushed to `origin/master`.

- User asked what the blueprint's app might cost in Nigeria, whether comparable
  bonded-terminal software exists, and monthly/yearly pricing or worth.
- Reviewed relevant PDF chapters and official vendor pages. Logic Version's
  SmartTi/SmartTie explicitly advertises bonded-terminal software in Lagos;
  Kaleris, Logistaas and Magaya provide related international comparisons.
- Saved sources, vendor-price caveats and provisional development/subscription/
  running-cost ranges in `docs/NIGERIA_MARKET_AND_PRICING_RESEARCH.md`.
- Estimates are not a buyer valuation, verified market average or approved price.
  Proposed starting offer for validation: NGN 1m setup plus NGN 200k/month or
  NGN 2m prepaid/year. No pricing plan, billing or tenancy feature implemented.
- Existing source-review follow-ups remain; do not market full industrial TOS,
  external customs integration or proven multi-company SaaS without verification.
- No application/PDF/business-data change, provider purchase or live write test.
- Current discussion handoff: `docs/SESSION_SUMMARIES/2026-09-07-market-pricing.md`.

### Application Blueprint and Training Manual - Completed 2026-09-05

- Delivery commit `38f767e` was pushed successfully to `origin/master`.
  PDF assets are marked binary to preserve byte-for-byte repository storage.
- Baseline: `8d62f2c`, with the API-ROUTE-001 live acceptance recorded.
- Reconcile historical entries against the latest authoritative closure before
  describing current behavior. Clearly distinguish code-supported procedures,
  live-verified cases, recommendations, and remaining coverage limitations.
- Delivered edition 1.0: 57 pages, 54 chapters, seven read-only live screenshots,
  four vector diagrams, role/report tables, operating procedures, worked job
  arithmetic, troubleshooting, latest test closures and explicit coverage limits.
- Maintainable source/builder/assets are in `docs/manual/`; final PDF is in
  `output/pdf/Cost_Management_Blueprint_and_User_Manual.pdf`.
- Rendered all pages, reviewed contact sheets and dense full-size pages, and
  checked chapter/bookmark coverage, text boundaries, glyph extraction and
  worked-example arithmetic. No page-boundary violations or missing chapters.
- Documentation-only work: application logic, database/schema, permissions and
  business records were unchanged. A separate owner authentication session was
  used for read-only screenshots. No repeated financial/workflow writes.
- Source review found two additional follow-ups, not live reproductions:
  `MANUAL-GATE-001` (gate-event prerequisite/duplicate checks weaker than main
  workflow readiness) and `MANUAL-INV-001` (invoice preview sums container rates
  while the server prioritizes a client agreed rate). Details are in the current
  live-test register and manual chapter 49. The closed audit scope stays closed.
- Historic N500 paid schedule remains unledgered, without fabricated backfill.
  Browser/download, broad device/keyboard and excluded seeded-suite limits remain
  documented. No deployment or fresh full regression is claimed for this task.

### API-ROUTE-001 Deployment and Live Acceptance - 2026-09-05

- Railway production shows release `6a327a5` Active / Deployment successful;
  deployment logs show the server listening on port 8080. It includes `05ba101`.
- Reused existing `E2E Operations QA` (user 14, branch 2), with Staff authority,
  Operations function, and only Transire / Shipping workspaces. Rotated only
  this dummy account's password for a fresh login; no credentials are recorded.
- Authenticated directly against the live API with an independent staff cookie
  session. All 12 status checks passed: same-branch container 26 tasks, own user
  profile, and container list returned 200; other-branch container 25 tasks
  returned 404; Clients, Banks, Invoices, Reports, Overhead, Payment Schedules,
  and Container Expenses returned 403; User Management also returned 403.
- Confirmed the account's authority, job function, workspace access, branch,
  and active status were unchanged. Logged out the staff session afterwards.
- This acceptance was at the live authenticated API boundary, not a new visual
  browser workflow test. Officer verification writes remain covered by the
  already-passed isolated suite; no financial/workflow write was repeated.
- No new test account, container, invoice, payment, or schedule was created.
  Only test-password and authentication-session state changed.

### Railway Integration Progress - 2026-09-05

- Capacity resolution allowed a genuinely empty environment and fresh test
  PostgreSQL service; production was not copied or used for database testing.
- Fixed Windows schema discovery using a relative forward-slash Drizzle path.
- Integration config now selects self-seeding `.integration.test.ts` files.
  The two older seeded delivery/duty suites are not claimed as passed.
- Remote test/hook timeouts are 120 seconds. Schema reset is opt-in via
  `RESET_TEST_DATABASE=1`, restricted to `cost_management_integration_test`.
- Before the routing correction, 9/10 integration cases passed; the assigned
  officer was incorrectly denied by the Clients finance middleware.
- Full `railway:build` and API unit tests (23 files, 85 tests) passed after
  the routing correction. The final database-backed run passed 11/11 tests
  in 137.41 seconds, including cleanup, assigned officer verification/berthing,
  cross-branch 404s, finance denial, and concurrent reversal reconciliation.
- No production record was created, changed, or deleted for these tests.

### Railway Isolated Test Database Attempt - 2026-09-05

- The user chose Railway rather than Docker Desktop for the isolated
  integration database.
- An empty environment named `integration-test` was prepared in the Railway
  project, deliberately avoiding a duplicate of production and its variables.
- Railway did not create it. The project UI reports an unpaid subscription and
  a maxed-out trial, which blocks additional environment/service creation.
- Confirmation after the attempt: the environment selector still lists only
  `production`. No Railway production configuration or data changed.

### Session-Summary Memory Added - 2026-09-05

- `docs/SESSION_SUMMARIES/` now stores concise dated handoff summaries of
  significant project conversations and work sessions.
- The authoritative current state remains this file; live-test evidence remains
  in `docs/LIVE_E2E_TEST_REGISTER.md`. Session summaries capture decisions,
  work completed, blockers, commits, and exact next actions without storing
  passwords, API keys, connection strings, or raw chat transcripts.
- Current handoff: `docs/SESSION_SUMMARIES/2026-09-05-isolated-invoice-reversal-integration.md`.

### Isolated Invoice-Reversal Integration Test Implemented - 2026-09-05

- Added `docker-compose.integration.yml` with a localhost-only PostgreSQL 16
  service named `cost_management_integration_test` on port 54329. It is fully
  separate from Railway and production.
- Added guarded `pnpm test:integration`. It refuses a test URL whose database
  name lacks `test` or `integration`, rejects a non-local host unless
  explicitly overridden, and refuses to reuse `DATABASE_URL`.
- Added `ensureInvoicePaymentReversalSchema` to keep the local test schema in
  sync with the invoice reversal constraints, including the one-reversal-only
  unique index. Startup and integration setup use the same helper.
- Added a database-backed concurrent regression case: a fully paid N250
  invoice with a historic N1 overpayment receives two simultaneous reversal
  requests. It asserts exactly one HTTP 200, one HTTP 409, one reversal row,
  a paid N250 net invoice, zero client credit, and one audit event.
- Verification: API typecheck passed. The initial `pnpm test:integration`
  attempt stopped while Docker tried to inspect `postgres:16-alpine`: Docker
  Desktop Linux engine returned HTTP 500 on its local named pipe. No database
  schema was applied and no test data was created anywhere.

### INV-002 Traceable Payment Reversal Live Re-Test Passed - 2026-09-05

- Invoice payments now support immutable `payment` and `reversal` entries,
  linked one-to-one. Reversal requires a reference, reason, and a date no
  earlier than the original payment. A payment cannot be reversed twice.
- The legacy hard-delete endpoint and trash action are replaced by a reversal
  dialog. The original collection remains audit-visible; the new negative row
  restores invoice, bank, ledger, Cash Flow, analytics, and client-credit
  totals in the same transaction.
- The reversal source is presented as a money-out in Bank Management, Financial
  Ledger, and Cash Flow, rather than as a misleading negative collection.
- Railway deployed commit `a13d096`. In the explicit Lagos branch scope, the
  controlled N1 `E2E-20260901-INV-001-OVERPAY-REJECT` payment on
  `INV-202609-001` was reversed as
  `E2E-20260905-INV-001-OVERPAY-REVERSAL`. The original N1 payment and the
  linked negative N1 reversal remain in Payment History and the audit log.
- Live reconciliation passed: the invoice remains Paid at N2,000; client
  credit is N0; AR, Analytics, and Client Statement show N2,000 collected and
  N1,000 outstanding only from `INV-202609-004`; Bank Management shows the
  reversal as a N1 debit; Financial Ledger and Cash Flow show it as money-out.
- Local verification passed: API/frontend typechecks, API/frontend production
  builds, and all 85 API tests. The new unit test covers the calculation of
  credit created by an overpayment.

### STMT-001 and VAT-002 Live Re-Test Passed - 2026-09-05

- The Client Statement now uses `getInvoiceFinancialEffect`, which applies the
  existing `isInvoiceFinanciallyActive` rule to totals, paid amounts, and
  outstanding balance. Draft, cancelled, and written-off invoices remain in
  the statement history but have zero financial effect, including credit-note
  adjustments.
- VAT Summary now filters its report rows through the same canonical rule.
  Therefore audit-only invoice statuses are not included in taxable turnover,
  VAT, invoice count, or grand totals.
- Live Client Statement at `/reports/client-statement/print?clientId=6` retains
  cancelled `INV-202609-002` and `INV-202609-003` as N1,000 audit-history rows
  with N0 paid and N0 balance. Its totals reconcile to AR: N3,000 invoiced,
  N2,001 paid, N1,000 gross outstanding, N1 credit, and N999 net balance owed.
- Live VAT Summary at `/reports/vat-summary/print?from=2026-09-01&to=2026-09-05`
  lists only paid `INV-202609-001` and sent `INV-202609-004`: two invoices,
  N3,000 excluding VAT, N0 VAT, and N3,000 grand total. The cancelled invoices
  are absent from the breakdown and financial totals.

### Operations and Document Live Re-Test - 2026-09-05

- `OPS-001` passed: `/operations/20` now displays the Transire-specific owner
  for `HLCU8765432` as Unassigned, matching the Transire workspace rather than
  the stale generic `Jdjdh` value retained in its history. The Operations Board
  likewise shows distinct owner values for the same job in each department.
- `OPS-002` passed: Pull-Out Released now contains `E2EL260901` with its own
  `E2E Pull-Out Owner`, alongside its 1 September submission. Terminal Released
  independently shows `E2E Terminal Owner`; Documentation, Transire, and
  Shipping continue to show their separate owners.
- `VAT-001` passed: the VAT print route renders for both populated and no-data
  periods. `CLT-001` passed: the Lagos Client page matches AR at N3,000
  invoiced, N2,001 collected, and N999 outstanding. `CONT-RPT-001` passed for
  both empty-charge container 25 and charged container 26. `INV-001` passed:
  zero-value draft `INV-202608-001` keeps Mark as Sent disabled.
- `STMT-001` failed/reopened: its print route includes cancelled invoices
  `INV-202609-002` and `INV-202609-003` in N5,000 invoiced, N3,000 gross
  outstanding, and N2,999 net owed totals. `VAT-002` was recorded because the
  populated VAT print route repeats the same cancelled invoices and reports
  N5,000 taxable turnover for 1-5 September instead of the N3,000 active
  invoice population.

### RPT-003 and FIN-003 Live Re-Test Passed - 2026-09-05

- `RPT-003` passed on the deployed All-Branches view. Branch Comparison shows
  N3,001 accrual revenue, N701 actual paid costs, N2,300 gross profit before
  overhead, N10,710,302 actual paid overhead, and N-10,708,002 net profit.
  Those figures match the All-Branches Actual-Paid P&L and Financial Dashboard.
  Its operational container count remains 9, intentionally separate from the
  three invoiced containers recognised for actual cost of sales.
- `FIN-003` passed on the deployed Lagos Cash Flow screen and print route for
  1-5 September. Both now say `Net Movement` and explain that All-Banks mode
  excludes internal transfers, so the N1,101 per-bank period movement is not
  the individual bank statement's N1,100 closing balance.

### Finance Re-Test Completed - 2026-09-05

- Reserved controlled record: `E2E-20260905 FIN-RETEST Standalone Schedule`.
- The new N1 schedule was approved and paid through `E2E-20260901 Lagos Test
  Bank` with reference `E2E-20260905-FIN-RETEST-SCHED-001`. It moved to Paid
  with a zero balance and appeared as the exact N1 debit in the bank statement,
  Financial Ledger, and Cash Flow Payment Schedule outflow. The historic N500
  schedule remains unchanged and is not backfilled.
- `RPT-001` passed: Actual-Paid P&L uses 2 invoiced containers in Lagos and 3
  under All Branches, with the corresponding recognised-cost average.
- `RPT-002` passed: Reports explicitly state the operational cards use budgeted
  clearing charges/costs, and label Budgeted Expenses and Budgeted Gross Profit.
- `SCHED-001` passed for new payments: the new immutable schedule-payment row
  reaches Payment Schedules, Bank Management, Financial Ledger, and Cash Flow.
- `FIN-002` passed: Lagos P&L and Financial Dashboard agree on N3,000 accrual
  revenue, N700 actual paid container costs, N300 actual paid overhead, and
  N2,000 true net profit; Disbursement Reconciliation includes the controlled
  duty payments in the actual spend population.
- `RPT-003` failed/reopened: under All Branches, P&L and Financial Dashboard
  show N701 actual costs and N-10,708,002 net profit, while Branch Comparison
  shows N2,000,702 actual costs and N-12,708,003 net profit. The difference is
  the broader non-invoiced-container population shown by Branch Comparison.
- `FIN-003` observed: the E2E Lagos statement closes at N1,100 after the new
  schedule debit; Cash Flow's 1-5 September per-bank breakdown reports N1,101.
  This is recorded for source tracing and is not yet attributed to the new
  schedule-payment path.

### RPT-003 and FIN-003 Correction Implemented Locally - 2026-09-05

- `RPT-003`: Branch Comparison now derives actual container costs from the
  exact set of containers recognised by P&L: each container enters once, in the
  period of its first active (non-draft, non-cancelled) invoice. It includes
  both immutable container-disbursement and customs-duty rows for that set.
  Operational container counts remain all containers, intentionally separate
  from the financial recognition basis.
- `FIN-003`: Source tracing confirmed the N1 difference is the internal bank
  transfer that All-Banks Cash Flow deliberately removes from consolidated
  movement. The displayed per-bank value was already a period net, not a bank
  balance. The Cash Flow screen and print report now label it `Net Movement`
  and explicitly state that All-Banks internal-transfer elimination means it
  must not be compared to an individual bank statement closing balance.
- Verification: API typecheck and frontend typecheck pass; all 83 API tests
  pass. The API and frontend production builds passed, Railway deployed commit
  `6893ea1`, and the targeted live re-test passed.

### Verification Notes, Not Active Product Defects

- The document upload, linking, searchable index, and AI lookup have passed.
  Download behaviour was limited by the previous browser surface, not proven
  to be an application defect.
- Database-backed integration cases require an isolated `TEST_DATABASE_URL`.
  This is test-environment work, not permission to create more production data.
- All newly added entries must update this register and the live test register
  in the same commit. Do not use an older “Next action” paragraph to choose
  work without checking this section first.

## Historical Verified Checkpoint - 2026-09-05

- APR-001: CLOSED for the tested owner/Lagos workflow. Job 26 was submitted
  and rejected once; Pending Review immediately cleared and Recently Reviewed
  showed Rejected with the recorded reason, without reload.
- DEL-001: CLOSED for the controlled Abuja job 25. Delivery date 2026-09-05
  persists after reload. Delivery Tracking reports one delivery on that date,
  four days and N1,000 budgeted revenue. Dashboard now shows Total 1,
  In Progress 0, Completed 1 after deployment.
- Root cause fixed: Dashboard completed was hard-coded to zero. It now counts
  non-null deliveredAt in the selected branch, matching Delivery Tracking.
- Code commit b6638cb pushed to origin/master and verified ACTIVE/successful
  on Railway deployment 0d3cf23a-37d9-4349-965c-9badbf8baa6a before final live check.
- Validation: full railway:build passed; API unit suite 22 files / 83 tests
  passed. Added database integration reconciliation assertion was not run
  locally; it needs the seeded integration database. Live reconciliation passed.
- Retained evidence: Lagos job 26 rejection and Abuja job 25 delivery date.
  No financial postings, new jobs, deletions, or migrations in this task.
- Exact stopping point: Abuja Dashboard after deployment, Completed 1.
  Both requested controls are complete; do not repeat their writes. Older
  Open/Blocked entries below are historical and superseded by this checkpoint.
  The register closeout review is recorded in the Historical Work Register (as of 2026-10-14) above.
  Do not repeat APR-001/DEL-001 writes or claim that every app workflow has
  passed.

## Purpose

This is the authoritative handoff record for the Cost Management System. Every
new work session must read it before planning, changing code, testing, or
deploying. Update it in the same commit as the work it records.

## Standing Project Command

Record every change to this application automatically. This includes new
features, fixes, discovered issues, tests, build results, deployment outcomes,
business decisions, blockers, commits, and the next action. Do this without
asking the user for a reminder. Keep the current status concise and append
important completed milestones so previous work remains traceable.

## Repository and Safety

- Canonical working repository: `Cost-Management-System-restored`
- Main branch: `master`
- Last project-state checkpoint before this register cleanup: `1ad7ff1`
- Preserved rollback tags:
  - `checkpoint-before-rbac-user-migration-2026-08-28`
  - `checkpoint-before-user-role-restructuring-2026-08-28`
- Never reset, delete, or overwrite these checkpoints.

## Historical Objective - 2026-09-01 (Superseded)

Carry out and document a controlled, comprehensive live end-to-end acceptance
test before beginning any new large product feature.

The approved remediation sequence is the source of truth for all work after
the deployed re-tests of Steps 1-6. Do not reorder, rename, or replace these
steps from memory. Read this section and `docs/LIVE_E2E_TEST_REGISTER.md`
before planning any further changes.

## Historical Session Record

- On 2026-09-01, the user made automatic project-state recording a standing
  command. `AGENTS.md` now requires every future session to record all
  features, fixes, discovered issues, verification results, deployment
  outcomes, decisions, blockers, and next actions without waiting for a
  reminder.
- On 2026-09-01, the user authorised a comprehensive pre-delivery live test.
  The execution source of truth is now `docs/LIVE_E2E_TEST_REGISTER.md`.
  It began with a read-only inventory: the signed-in dashboard rendered and
  showed six existing containers, one invoice, and existing financial data.
  These figures are not yet reconciled or accepted as correct.
- `FIN-01` reconciled the main all-time financial amounts between Financial
  Dashboard and P&L, but identified High-priority defect `RPT-001`: P&L uses
  an all-cost-container count in its recognised-COS label and per-container
  average even though recognised cost totals include invoiced containers only.
- Report Centre inspection identified High-priority defect `RPT-002`: its
  headline cards and exports use budgeted container clearing charges/costs but
  label them as generic revenue, expenses, and net profit beside actual-based
  P&L reporting.
- Invoice testing confirmed the zero-value issuance safeguard holds at the
  backend. It also identified Medium-priority defect `INV-001`: the front end
  permits the failed action and gives only a generic error rather than the
  actual validation reason.
- A controlled existing invoice collection reconciled across invoice,
  receivables, and bank ledger: `INV-202608-002`, its ₦1 payment reference,
  zero outstanding balance, and matching bank credit all agree.
- Existing controlled duty, container-disbursement, and overhead-payment
  records also reconcile to their bank and report ledgers. The live test
  initially had two setup blockers: only one branch and no separate
  authenticated sessions for the existing test profiles. The branch blocker is
  resolved; separate authenticated sessions are still required for permission
  acceptance.
- Two controlled branches are now created: `E2E-20260901-Lagos` (ID 2) and
  `E2E-20260901-Abuja` (ID 3). Client setup identified High-priority defect
  `BRN-001`: branch selection in the client form conflicts with the required
  global branch scope and the UI hides the server's actionable error.
- The controlled clients are `E2E-20260901 Lagos Client` (ID 6) and
  `E2E-20260901 Abuja Client` (ID 7). `E2EL260901` (ID 26, Lagos) was
  verified and released through Pullout; `E2EA260901` (ID 25, Abuja) remains
  pending verification. The
  container form initially displayed Head Office as Branch under the Lagos
  global scope, expanding `BRN-001` to include an unsafe/misleading default.
- Container branch isolation has passed: Lagos scope returned only the Lagos
  controlled container, Abuja scope returned only the Abuja controlled
  container, and the completed All Branches refresh returned both. Moving a
  controlled container into Operations requires an explicit verification
  approval before the stage-workspace tests can begin.
- `E2EL260901` was verified after explicit confirmation. The dedicated
  Documentation, Transire, Shipping, and Terminal workspaces now retain
  independent test owners, confirming the intended per-department owner model.
  The confirmed Terminal/TDO release moved only that test record into Terminal
  Released and correctly unlocked Pull-Out, where `E2E Pull-Out Owner` remains
  separate. High defect `OPS-001` was found: the generic Operations detail
  stage-control form reports a successful save but loses its values after
  navigation, unlike the authoritative department workspaces. The browser
  driver could not commit a native date field to React state, so expected-date
  entry needs a manual browser confirmation before it is accepted as a product
  defect.
- The explicitly confirmed Pullout release on `E2EL260901` succeeded and
  correctly created the derived Gate-In work item. High defect `OPS-002` was
  found: Pull-Out Released remains empty because the pipeline endpoint removes
  released Pull-Out records before the workspace can place them in its Released
  tab. The backend condition and required correction are in the live test
  register.
- Documentation UI was reached for `E2EL260901`; the Documents tab, section
  selector, and file picker render. The actual upload/search/open test is
  blocked only because this signed-in browser-control surface cannot provide a
  local file to the operating-system file chooser. This is not an application
  finding and needs a manual browser upload or an approved upload-capable test
  surface.
- Report testing confirmed Terminal/TDO and Pullout actual releases in the
  Department Workflow report and the presence of both controlled branches in
  Branch Comparison. It also found High defect `RPT-003`: Financial Dashboard
  and P&L agree on ₦500,002 Actual Paid Overhead, but Branch Comparison reports
  ₦10,710,002 as the same metric because their payment-row inclusion rules
  differ.
- Controlled invoice `INV-202609-001` (ID 8) was created for `E2EL260901` in
  Lagos with ₦2,000 total and an explicit test note. It completed the
  Draft → Sent → Partially Paid → Paid lifecycle through two controlled
  ₦1,000 Bank Transfer collections. AR now shows ₦2,000 invoiced, ₦2,000
  collected, and ₦0 outstanding; Financial Ledger has both matching credits.
  Critical `INV-002` was then found: a visible post-paid ₦1 payment attempt
  created a real `E2E-20260901-INV-001-OVERPAY-REJECT` Financial Ledger credit
  and ₦1 AR credit balance, but it is absent from invoice Payment History and
  the invoice still says ₦2,000 paid. All further live financial posting is
  paused pending review of this data-integrity defect. Controlled bank
  `E2E-20260901 Lagos Test Bank` has a zero opening balance. `BRN-001` also
  affects the invoice dialog, which displayed Head Office until Lagos was
  selected manually.
- The controlled schedule `E2E-20260901 Scheduled Test Vendor` was created for
  ₦500, approved, and marked Paid with the controlled Lagos bank. Its schedule
  timeline and ₦0 balance are correct, but its expected ₦500 money-out entry is
  absent from Financial Ledger. This High report/bank reconciliation defect is
  logged as `SCHED-001`; no corrective code has been applied.
- A fresh controlled ₦200 Shipping disbursement for `E2EL260901` was posted to
  the controlled Lagos bank with reference `E2E-20260901-CONTAINER-001`. Its
  container-payment section, budget-versus-disbursement view, and Financial
  Ledger all agree; `CP-01` has passed.
- A fresh controlled direct overhead path also reconciles: category
  `E2E-20260901 Test Overhead`, ₦300 expense `E2E-20260901-OVERHEAD-001`, and
  bank payment `E2E-20260901-OVERHEAD-001-PAID` progressed to Paid with a ₦0
  balance and a matching ₦300 Financial Ledger debit. This isolates
  `SCHED-001` to the scheduled-payment path rather than general overhead or
  bank ledger posting.
- Dedicated duty-test container `E2ED260901` (ID 27) was verified and given a
  controlled ₦400 Documentation assessment. Its controlled ₦200 bank duty
  payment (`E2E-20260901-DUTY-001-PARTIAL`) correctly reports Partial with
  ₦200 outstanding in Duty Payments, and appears as the matching dated debit
  in both Duty Payment Ledger and Financial Ledger.
- Dashboard reconciliation found two further High defects. Operations View
  includes cancelled `INV-202609-002` in Lagos Total Invoiced/Outstanding
  Receivables while AR correctly excludes it (`DASH-001`). Financial View uses
  the stated P&L basis and excludes the verified ₦200 Customs Duty payment from
  Actual Paid Container Costs, overstating net profit by the same amount
  (`FIN-002`).
- The matching actual-paid P&L was directly inspected: it reports ₦200 Shipping
  and ₦0 Customs (including duty), despite the dated ₦200 duty payment. It also
  reports two containers for one issued invoice, providing current controlled
  evidence for `FIN-002` and the pre-existing `RPT-001` count/average defect.
- Cash Flow independently confirms both core financial findings: it reports
  only ₦700 of the ₦1,200 controlled money-out total because the Paid schedule
  is absent (`SCHED-001`), and reports ₦2,001 invoice cash received across
  three inflows because it includes the hidden ₦1 overpayment (`INV-002`).
- Analytics correctly labels its main profitability cards as budgeted, but also
  shows ₦2,001 collected against ₦2,000 invoiced while capping Collection Rate
  at 100% and hiding the overpayment credit; this extends `INV-002` into the
  analytics module.
- The live Invoice Aging report excludes the paid controlled invoice but counts
  cancelled `INV-202609-002` as ₦1,000 Current outstanding, while Accounts
  Receivable correctly excludes it. This is the new High `AR-002` defect and
  confirms invoice-status rules are still inconsistent across receivables
  views.
- VAT Summary is currently unavailable: both its Generate button and direct
  print route produce a blank page. `vat-summary/print.tsx` violates React's
  hook-order rule by calling `useMemo` only after loading/error early returns;
  this High `VAT-001` defect needs a small route-render repair and regression
  test.
- Delivery Tracking generated normally with no date filters and reported zero
  deliveries. This is expected because no controlled container has been marked
  physically delivered, so the report's empty result is a verified pass.
- Exchange Rate History loaded normally and correctly returned no entries for
  the present live data; this read-only empty-state path has passed.
- Printable Invoice Aging renders, but repeats the cancelled-invoice error from
  the live aging view. `AR-002` therefore affects both on-screen and printable
  receivables reporting.
- The controlled Client Statement exposes a separate High `STMT-001` defect:
  cancelled invoice history is valid, but its cancelled ₦1,000 balance is
  included in Gross Outstanding and produces a false ₦999 Net Balance Owed
  instead of matching Accounts Receivable's zero balance.
- Disbursement Reconciliation confirms `FIN-002` is broader than the P&L and
  dashboard: it records the ₦200 Shipping disbursement, but omits the verified
  ₦200 Customs Duty payment from the controlled duty container's actual spend.
- Duty Reconciliation itself is correct for the controlled partial payment:
  `E2ED260901` shows Snapshot ₦200 and Ledger ₦200 as Matched.
- Monthly Summary is functional but confirms `RPT-002`: it labels budgeted
  container clearing charges and costs as Revenue and Expenses, even though
  those values are not the actual invoice and payment financial basis.
- Client Report repeats `RPT-002`: its controlled Lagos-client “Revenue” is
  the ₦3,000 total of two container budgets, not recognised invoice revenue.
- Operations Report reconciles to the current container population: nine
  containers with correct vessel and size distribution, and zero completed as
  expected because no job has reached Delivery/Closed.
- The Reports Financial tab also extends `RPT-002`: it presents budgeted
  clearing charges and costs as a financial report without clearly declaring
  the different basis from P&L and the Financial Dashboard.
- On 2026-09-02, the Reports Pending Verification filter correctly isolated
  controlled Abuja container `E2EA260901` and its expected operational values.
- Approval Queue was checked read-only on 2026-09-02: its empty state renders
  correctly with no pending submitted sections. Approval/rejection actions
  remain outstanding until a controlled pending submission can be reviewed.
- Pipeline Board preserves the controlled job's separate stage owners, but
  still presents a Terminal Advance action after that Terminal stage was
  released and Gate-In opened. This Medium `PIPE-001` consistency risk was
  recorded without attempting the potentially repeated action.
- Notifications render and correctly flag the controlled ₦200 unpaid duty, but
  workflow deadline alerts are misclassified as Low Profit Margin. This Medium
  `NOTIF-001` taxonomy defect is recorded; navigation was not clicked because
  it may mark live alerts as read.
- My Tasks renders as an unfiltered nine-container list with blank Review
  values and no ownership, due date, or task status. This Medium `TASK-001`
  workflow-usability defect is recorded without creating or changing tasks.
- Settings tabs were checked read-only on 2026-09-02. All eight sections load
  independently; Workflow and Container Aging current values render correctly,
  and no save action is enabled without a user change.
- Branch Management correctly lists the controlled active branches and their
  isolated active-container counts: Lagos 2 and Abuja 1. No branch changes
  were made.
- `SEC-002` production-access cleanup was completed on 2026-09-02 under the
  explicit instruction to retain only `ijehifeany@gmail.com`: seven unauthorised
  accounts, including the additional Super Admins and test accounts, are now
  Disabled rather than deleted. The owner account remains the sole Active
  Super Admin. A fresh owner-login verification remains advisable; the disabled
  accounts retain an Enable action for controlled recovery.

## Historical Release Status (as of 2026-09-01)

- Financial Dashboard implementation was pushed in `0f63688`.
- Its first Railway deployment failed because Operations View could reference
  dashboard statistics before they were available.
- The fix was pushed in `c06d356`.
- Local frontend typecheck and production build passed after the fix.
- On 2026-09-01, live browser testing confirmed Financial Dashboard renders
  under All Branches and its current all-time values reconcile to live P&L
  (₦1 revenue, ₦1 actual container cost, ₦500,002 actual paid overhead, and
  -₦500,002 net profit). Branch Comparison is not reconciled; see `RPT-003`.

## Historical Next Actions - 2026-09-01 (Superseded)

1. Complete `ENV-02` and catalogue the current test data without changing it.
2. Complete branch/date-range coverage for `FIN-01`; retain `RPT-001` for the
   final defect report and do not fix it before approval of the audit.
3. Use an upload-capable browser session to complete the `DOC-01` controlled
   upload/search/open/link check against `E2EL260901` and `UPL-01` actual
   file-validation/import check; do not delete any test document or imported
   record without explicit confirmation.
4. Complete the isolated `INV-002` API integration test and preserve the
   historic controlled ₦1 entry, invoice, AR balance, and Financial Ledger
   evidence for later correction. The deployed payment guard has passed its
   live UI verification, so further explicitly authorised financial tests may
   use only labelled E2E records and the controlled Lagos test bank.
5. Trace and correct `SCHED-001` only after the audit is approved; meanwhile,
   retain the controlled schedule and bank record as evidence and continue the
   remaining non-destructive lifecycle checks.
6. Obtain separate authenticated sessions or test credentials for at least one
   restricted profile and one branch-scoped profile before `SEC-01` can pass.
7. Execute the operational, documentation, financial, reporting, security,
   and UI cases in `docs/LIVE_E2E_TEST_REGISTER.md` in dependency order.
8. Update the defect log and project state after every verified result.
9. Produce a final audit report before any corrective implementation begins.

## Workstream Status

### Financial Reporting and Dashboard

- Reports use declared financial bases rather than silently mixing figures.
- P&L supports accrual revenue and budgeted or actual-paid container costs.
- Operational Dashboard remains a budgeted operational estimate.
- Financial Dashboard is a separate view that reuses the existing P&L request
  with `actual_paid` cost basis. It must match P&L for the same branch and
  period; do not duplicate its formulas in Dashboard.
- Related commits: `134458c`, `0f63688`, `c06d356`.
- 2026-09-02 dashboard re-check: Lagos scope correctly contains its two
  controlled containers. Financial View reconciles to its stated P&L basis
  at ₦2,000 accrual revenue, ₦200 actual container cost, ₦300 actual overhead,
  and ₦1,500 true net profit. This reconfirms `FIN-002`: the verified ₦200
  duty payment is absent from its actual container costs. Operations View
  still includes the cancelled invoice, reconfirming `DASH-001`.

### Live Bank Reconciliation

- 2026-09-02 read-only verification: `E2E-20260901 Lagos Test Bank` has six
  visible transactions, with ₦2,001 credits minus ₦700 debits producing its
  ₦1,301 closing balance. Its exact-reference search finds the controlled
  ₦200 duty payment. The same statement confirms the existing `SCHED-001`
  defect: the approved and paid ₦500 payment schedule is not a bank debit.
- No bank transaction was posted, edited, disabled, or deleted during this
  check. Branch and duplicate-entry tests are still pending.
- `BANK-002` was identified during the same check: Bank Statement Type filters
  omit Duty Payment even though it is a visible transaction type, and Clear
  filters does not reset an entered search term. This is a Low-priority
  financial-investigation usability defect; no financial amount is affected.

### Payment Schedule Views

- 2026-09-02: the controlled Lagos ₦500 schedule correctly remains Paid with
  a zero balance in Completed Schedules. `SCHED-002` is a new Low-priority
  UI/reporting defect: branch badges do not follow the selected schedule view.
  Completed shows six records but badges totaling seven; Cancelled shows zero
  records but the same badges.

### Container Payment Views

- 2026-09-02: the selected controlled container correctly shows its ₦200
  Shipping payment and its +₦200 variance against a zero charge budget.
  `CP-002` is a Low-priority landing-page message defect: the page initially
  says no payments exist, then reveals them after a container search.

### Overhead Expense Views

- 2026-09-02: the controlled ₦300 Lagos direct overhead is correctly shown as
  Paid and the Paid filter returns it. `OH-002` is a Low-priority refresh UI
  defect: initial load shows unexplained dashes and no records before the
  data arrives.

### Duty Payment Views

- 2026-09-02: the Duty Payments Partial filter correctly returns the one
  controlled record with ₦400 assessed, ₦200 paid, and ₦200 outstanding.
  No assessment, payment, approval, or reversal was made during the check.

### Accounts Receivable Branch Scope

- 2026-09-02: Receivables branch isolation passes. The Lagos scope contains
  only the controlled Lagos client, its ₦2,000 invoiced/₦2,001 collected/
  ₦0 outstanding/₦1 credit values; Abuja correctly shows no receivable client
  or amount. All Branches was restored after the read-only check.

### Analytics Re-check

- 2026-09-02: Analytics correctly limits its Lagos operational metrics to two
  controlled containers and labels those metrics as budgeted. It also confirms
  `INV-002` in another module: ₦2,001 collected versus ₦2,000 invoiced is
  capped at a 100% collection rate without explaining the ₦1 credit. All
  Branches was restored after the check.

### Client Financial Display

- 2026-09-02: `CLT-001` identified. The controlled Lagos client list and
  detail/wallet count cancelled `INV-202609-002` as ₦1,000 owed, yielding
  ₦3,000 invoiced and ₦999 outstanding. Accounts Receivable correctly shows
  ₦2,000 invoiced, ₦0 outstanding, and ₦1 credit. This extends the existing
  cancelled-invoice reporting problem into client-facing financial screens.

### Container Branch Scope

- 2026-09-02: Container Directory branch isolation passes. Lagos shows exactly
  controlled `E2EL260901` and `E2ED260901`; Abuja shows exactly pending
  verification `E2EA260901`. The global selector was returned to All Branches
  after the check.

### Branch-Scoped Creation Re-check

- 2026-09-02: A duplicate-container validation attempt selected the existing
  controlled Abuja container number and B/L plus the visible
  `E2E-20260901-Abuja` branch. The server nevertheless returned HTTP 400
  `Select a specific branch to create records.` No duplicate or other record
  was created. This confirms that `BRN-001` also blocks container creation
  when the global scope is All Branches, and prevents the remaining duplicate
  validation check from running.

### Container Print Summary

- 2026-09-02: Print summaries for controlled containers 25 and 26 are not
  reliable. They omit core identity values, render `Invalid Date`, and repeat
  the record's branch ID as a currency value in each charge section. Source
  tracing confirms a frontend/API field-shape mismatch and incomplete metadata
  filtering. High defect `CONT-RPT-001` is open; do not treat these printouts
  as valid reports until it is fixed and re-tested.

### Controlled Container Verification

- 2026-09-02: The dedicated Abuja controlled record `E2EA260901` (ID 25) was
  verified from Pending Verification. It changed to Registered, recorded
  `christian ifeanyi` with the verification time, and appeared in the
  Documentation Active queue. The Directory no longer displays a pending
  verification banner and Dashboard Recent Containers displays it as
  Registered. It still has zero charges, no invoice, no documents, no
  payments, and no delivery date. This was a deliberate, non-financial
  workflow test; do not progress it further without recording the next
  explicit test case.

### Controlled Approval Rejection

- 2026-09-02: `E2EA260901` was submitted for a Full Container Review and then
  rejected with the recorded reason `E2E test rejection: no charge sections
  were submitted.` No charges, invoice, payment, or external message were
  created. Reloading Approval Queue correctly moved the record from Pending
  Review to Recently Reviewed with a Rejected label. `APR-001` is open because
  the queue stayed visually stale immediately after the successful rejection
  until a page reload.
- The controlled container Audit Trail independently records the verification,
  review submission, and rejection actions, including actor, timestamp, and
  rejection reason. This audit-evidence path passed its live check.

### Operations Visibility

- 2026-09-02: After verification, `E2EA260901` is present in Documentation
  Active and on the Operations Board in its parallel Transire Processing,
  Shipping, and Terminal lanes. It has no owner or next action set there. This
  is expected independent-stage visibility, not duplicate creation; no board
  action was taken.

### Stage Separation Re-check

- 2026-09-02: The newly verified `E2EA260901` renders independently in the
  Transire, Shipping, and Terminal workspaces. Each has its own expected-date
  label and an Unassigned owner, with no carry-over value from another stage.
  Pull-Out correctly excludes the job before Terminal/TDO release. No stage
  owner, date, or release action was changed during this check.

### AI Assistant Exact-Record Check

- 2026-09-02: The read-only AI query `Show me E2EA260901.` returned the
  controlled Abuja job's correct client, Registered workflow state, unset
  stage data, and one cited record. Its cited-record control opened the
  matching `/containers/25` detail page. No business record was changed.
- 2026-09-03: the exact schedule query `Show the payment schedule for
  E2E-20260901 Scheduled Test Vendor.` failed. Instead of the controlled
  completed ₦500 schedule, the assistant answered the generic
  approved-schedules question and cited unrelated ₦25,000 schedule `tuykguh`.
  High `AI-005` is open. Exact named payment-schedule requests must resolve to
  the named record with matching status/amount evidence, or explicitly say
  that no exact record was found.
- The generic read-only transfer question passes: `Show recent bank transfers.`
  returned the one controlled ₦1 transfer, its exact source and destination
  E2E bank accounts, date, reference `E2E-20260903-BANK-TRANSFER-001`, and one
  matching cited record.
- The AI outstanding-duty query passes against the live Duty Payments totals:
  ₦2,000,401 assessed, the same amount paid, ₦0 outstanding, and zero unpaid
  duty containers. The empty result appropriately has no individual record to
  cite; direct Duty Payments verification shows the same values.
- AI current-briefing generation works with a specific branch: controlled
  Lagos refreshed to a 2026-09-03 briefing with zero configured exceptions.
  With All Branches selected, however, the enabled button failed with HTTP 400
  requiring a specific branch and left an August 19 briefing labelled Current.
  Medium `AI-006` is open: consolidated mode must be supported or prevented
  clearly, and stale content must be labelled after a refresh failure.
- High `AI-007` is open: the controlled `E2E-20260903-document-upload.csv`
  remains visibly linked to `E2ED260901` and labelled Searchable in the Lagos
  Documents tab, but the AI exact filename query returns zero indexed
  documents. Trace the searchable-document index and AI branch scope before
  relying on the assistant for document retrieval.
- AI controlled-action safety check passed for a deliberately labelled ₦1
  Lagos payment-schedule preview. It displayed Preview only and required
  `Confirm and execute` before it could create a normal pending-approval
  schedule. Cancelling the draft left zero matching schedules in the live
  Payment Schedule module; no payment or financial record was created.

### Live Test Cycle Closeout (2026-09-03)

- The complete live acceptance-test cycle is closed as **complete with defects
  and documented blockers**. All safe controlled paths were exercised and
  reconciled. The project must now move to fixing the logged defects and then
  targeted re-testing, rather than creating more production records merely to
  force coverage of unsafe duplicate or reversal scenarios.
- The remaining terminal blockers are isolated cross-role sessions, native
  manual due-date behavior, the delivery-date persistence failure `DEL-001`,
  duplicate bank-reference safety, a dedicated approved duty-reversal case,
  browser-surface file retrieval, and valid user-creation double-submit.

### AI Stage-Owner Reconciliation

- 2026-09-02: The AI correctly found delayed Transire job `HLCU8765432` and
  its expected date, but incorrectly named `Jdjdh` as the Transire owner. The
  dedicated Transire workspace shows Unassigned; only the generic Operations
  detail shows `Jdjdh`. High `AI-002` is open: the AI is reading the stale
  generic owner instead of the authoritative stage-specific owner. This is
  connected to existing `OPS-001` and must be fixed before relying on AI
  ownership recommendations.

### AI Terminal, Tasks, and Report-Draft Checks

- 2026-09-02: The AI terminal question passes: it correctly defines physical
  Terminal as Gate-In, Examination, and Final Release, returning zero and
  separating the nine open containers from Terminal occupancy.
- The AI task tool correctly reports zero actual open/overdue/high-priority
  tasks. The My Tasks page still displays all nine containers with blank
  review values, confirming `TASK-001` is a screen-design/data-source issue.
- High `AI-003` is open: the AI monthly finance draft counted Draft and
  Cancelled invoices as issued finance activity. Do not use its invoice count
  or issued-value result for management reporting until its status filtering
  is corrected and reconciled.
- The AI financial-control review correctly detects the existing controlled
  ₦1 invoice overpayment and cites its invoice. Direct invoice verification
  confirms the same ₦2,001 paid against a ₦2,000 total. This read-only control
  path passed; it created no payment or workflow action.

### Notification and AI Reconciliation

- 2026-09-02: read-only notification review confirms two live views: 7 active
  System Alerts and 67 unread Workflow History events. No alert card was
  opened and no item was marked read.
- High `AI-004` is open: a prior AI response reported 60 visible notifications,
  48 unread, and 14 types without identifying a source or reconciling to either
  live notification view. AI notification answers must name their scope and
  use the same count logic as the application.
- Medium `NOTIF-002` is open: Workflow History contains repeated identical
  payment-schedule events for the same transition. Preserve the existing audit
  history while tracing the duplicate event creation/query path.

### Container Dashboard Counter Reconciliation

- 2026-09-02: the consolidated Operations Dashboard reports 9 Total
  Containers, 9 In Progress, 0 Completed, and 0 Containers in Terminal. This
  matches the current container population and the established physical
  Terminal definition. It does not resolve the separate financial dashboard
  inconsistencies (`DASH-001` and `FIN-002`).

### Critical Invoice Payment Guard

- 2026-09-03: `INV-002` remediation is implemented locally. The invoice-payment
  API now locks the invoice, recalculates its live outstanding balance, and
  returns a validation error before inserting anything when the invoice is
  already paid or the requested amount exceeds the balance. The invoice-detail
  page no longer offers Record Payment at a zero balance.
- The deployed application was checked read-only with paid `INV-202609-001`:
  Record Payment is no longer rendered. No request was submitted and no live
  financial data changed during this verification.
- The regression test covers both an above-balance attempt and a second payment
  after settlement, confirming that neither should create an additional payment
  row. Full workspace typecheck plus the production frontend and API-server
  builds pass. The integration suite needs an isolated `TEST_DATABASE_URL`; it
  was deliberately not run against production. Deploy and verify one controlled
  rejected request before resuming financial writes.

### Documentation Search

- 2026-09-02: Documentation workspace search correctly isolates controlled
  `E2EL260901` after the active list loads. Actual document upload, open, and
  link verification remains blocked only by the current browser automation's
  inability to provide a file to the operating-system picker.

### Upload Data

- 2026-09-02: The Upload Containers screen renders both General and
  Customer-Linked import modes, its CSV/XLSX 10 MB constraint, file picker,
  format guide, and template-download control. The guide correctly identifies
  Customer Name, Container Number, and Bill of Lading as required columns. An
  actual file validation/import remains blocked by the browser-control
  environment's lack of OS file-picker input; no records were created.

### Usability Check

- 2026-09-02: A focused Container Directory desktop check found a labelled Add
  Container dialog with clear required-field validation. Empty submission kept
  the user in the dialog, showed the missing fields, and created no record.
  This is only partial UI coverage: mobile layout, keyboard-only navigation,
  repeated-submit protection, and the other module dialogs remain to test.

### Invoice Lifecycle

- Draft invoices are editable; issued invoices preserve their audit trail.
- Zero-value invoices cannot be issued.
- Payment, due date, cancellation, and write-off rules are protected by the
  backend, not only by the screen.
- Draft and cancelled invoices are excluded from active receivables and the
  relevant financial reports.
- Related commit: `956d965`.
- 2026-09-02 live re-check: the controlled paid invoice now visibly shows all
  three payment records and ₦2,001 Total Paid against its ₦2,000 total. This
  improves the evidence trail but does not resolve `INV-002`: Record Payment
  remains enabled at zero outstanding and the extra amount is not presented as
  an explicit, confirmed customer-credit/deposit workflow.
- The controlled cancelled invoice correctly blocks collection from its detail
  page. Its on-screen promise that cancelled invoices are excluded from active
  receivables and financial reports is not yet true across the application:
  the Invoice Aging and Client Statement defects remain recorded as `AR-002`
  and `STMT-001`.
- The Invoice status picker correctly narrows the list to the controlled
  cancelled invoice. Overdue and written-off lifecycle coverage still requires
  suitable controlled cases and must not create new live financial records
  until the remaining lifecycle cases have suitable, clearly labelled E2E
  records.
- 2026-09-02 invoice branch isolation passes: Lagos scope exposes only the two
  controlled Lagos invoices and Abuja scope exposes none. The browser was
  restored to All Branches after the check.

### Controlled Write-Test Continuation

- 2026-09-03: `E2ED260901` received its final controlled duty payment of ₦200
  from `E2E-20260901 Lagos Test Bank` with reference
  `E2E-20260903-DUTY-001-FINAL`. The duty record now shows ₦400 paid, ₦0
  outstanding, and Paid. The bank statement independently shows the exact ₦200
  debit; its reconciled balance changed from ₦1,301 to ₦1,101.
- The controlled paid schedule has no Pay control in Completed Schedules, which
  confirms the normal duplicate-payment UI route is blocked. It does not
  resolve `SCHED-001`: the existing ₦500 schedule payment is still absent from
  Financial Ledger and cash-flow reporting.
- The existing controlled ₦1 scheduled-overhead payment is correctly linked at
  the schedule level: Completed Schedules identifies `Source: Overhead Expense`,
  names `SYSTEM E2E TEST OVERHEAD - DIRECT AND SCHEDULE - DO NOT PROCESS`, and
  shows ₦1 requested, ₦1 paid, and a ₦0 balance. The remaining defect is the
  shared scheduled-payment financial-ledger and cash-flow omission in
  `SCHED-001`, not the overhead-to-schedule relationship.
- The paid ₦300 E2E overhead has no Pay Now action. A separate labelled ₦1
  overhead deletion candidate was created and deleted after its explicit
  warning; it disappeared, the outstanding total returned to ₦0, and the paid
  overhead remained unchanged. This confirms the tested delete path only
  removed the purpose-created E2E record.
- The 2026-09-03 report follow-up passes for the completed duty lifecycle:
  Duty Payment Ledger shows both labelled ₦200 payments, Financial Ledger
  shows both references within seven total entries and ₦900 money out, and
  Duty Reconciliation confirms `E2ED260901` at Snapshot ₦400, Ledger ₦400,
  Matched.
- `E2EA260901` was resubmitted for Full Container Review. A controlled Approve
  attempt correctly remained pending until the backend's required release
  fields existed: Documentation/PAAR, Transire, Shipping/DO, Terminal/TDO, and
  Pullout. This is a valid readiness block, not an approval-write failure. The
  same E2E record then completed those prerequisites and one final Approve
  action succeeded, moved the queue entry to Approved, and closed the record.

### Completed Controlled Workflow

- 2026-09-03: the Abuja E2E container `E2EA260901` completed the live
  operational acceptance path. It advanced from Registered through
  Documentation to Duty Payment, then recorded `E2E-PAAR-260901` with a
  Documentation owner and PAAR release date. Independent stage owners and
  releases were saved for Transire, Shipping/DO, Terminal/TDO, and Pullout.
- The final Full Container Review first refused approval while those releases
  were absent, then succeeded as soon as all prerequisites existed. Approval
  Queue immediately removed the item from Pending Review, showed Approved in
  Recently Reviewed, and `/containers/25` now reports Closed. This confirms
  the intended readiness guard and success path together.
- The Pull-Out release action itself succeeded, but its workspace still showed
  Active (0) and Released (0) immediately afterward. This is a fresh live
  reproduction of existing `OPS-002`, not a failure of the stored release.
- The generic container detail's Stage Control now displays the Documentation
  owner after the independent stage owners were saved. It remains
  non-authoritative legacy presentation covered by `OPS-001`; department
  workspaces are the authoritative source for stage ownership.

### Controlled Bank Transfer

- 2026-09-03: created the zero-balance, Lagos-scoped E2E-only account
  `E2E-20260903 Lagos Transfer Destination` for the remaining internal
  transfer acceptance check. It is separate from operational and customer
  money.
- A controlled ₦1 transfer from `E2E-20260901 Lagos Test Bank` used reference
  `E2E-20260903-BANK-TRANSFER-001`. The transfer list, source statement, and
  destination statement agree: source is ₦1,100 after its ₦1 Transfer Out and
  destination is ₦1 after its ₦1 Transfer In. The reference is retained as
  auditable test evidence.

### Controlled Invoice Cancellation

- 2026-09-03: created `INV-202609-003` only to verify the live invoice
  Draft-to-Sent-to-Cancelled path against `E2ED260901`. The note clearly marks
  it as an E2E-only invoice, not a customer receivable.
- It remains visible as Cancelled for audit purposes. Accounts Receivable
  correctly excludes it: Lagos still reports ₦0 outstanding and only the
  original paid invoice in its eligible population. Due-date/overdue testing
  remains a manual-browser acceptance item because the current browser driver
  did not preserve a typed date value in the creation form.

### Mobile Interface Re-check

- 2026-09-03: at a 390x844 viewport, the Invoice list reflowed into a
  readable single-column card layout without observed horizontal page overflow.
  The New Invoice, search, status filter, and record controls remained visible.
- The mobile Create User dialog retained all labelled controls and its Close,
  Cancel, and Create User actions within the viewport. `No users found` under
  the selected Lagos branch was expected; All Branches correctly showed the
  one active owner and seven disabled historical accounts. The same dialog
  closes correctly with Escape on desktop.
- Two consecutive empty Create User submissions retained one set of clear
  field-level errors and did not create an account. A valid double-submit is
  intentionally not exercised against production because it could create a
  live account; it remains a separate UI test gap.

### Controlled Document Upload

- 2026-09-03: a non-sensitive 107 B CSV named
  `E2E-20260903-document-upload.csv` was uploaded in the General section of
  controlled container `E2ED260901`. The record shows Searchable, the correct
  uploader, and the upload date, which confirms live file upload and document
  linking.
- Its row opens the stored-document dialog and exposes Open document. This
  browser session did not produce a new tab or download after that final
  action, so only file retrieval remains environment-limited; no app defect is
  recorded from that limitation.

### Controlled Import Validation

- 2026-09-03: the same non-sensitive E2E CSV was selected in Upload Containers
  General mode to test live validation without an import. The preview returned
  `Missing required fields (CON or B/Lading)`, reported 0 records ready, and
  disabled the import action. No container was created.

### Delivery Persistence Blocker

- 2026-09-03: the Date Delivered field on closed controlled container
  `E2EA260901` visibly accepted `2026-09-03` and returned `Delivery date
  saved.`, but the record reverted to `Not yet recorded` after each reload.
- The scoped Abuja Dashboard still lists the record as Closed while reporting
  Completed 0. This is documented as high-priority `DEL-001` and blocks the
  final delivered-stage acceptance check until the save path is corrected.

### Department Workspaces

- Architecture stores separate owner fields for Documentation, Transire,
  Shipping, Terminal, and Pullout.
- Automated tests confirm owner-field separation and no cross-stage carryover.
- 2026-09-02 read-only live re-test confirms the controlled Lagos job retains
  the correct independent owner in Documentation, Transire, Shipping, and
  Terminal, and those workspaces render their Active and submitted/released
  views. Pull-Out remains incomplete: its Released tab reports zero despite
  the controlled job having an existing Pull-Out release. `OPS-002` remains
  open. Expected-date browser-entry still requires a supported manual-browser
  acceptance test. Document upload has since been verified separately.

### AI Assistant

- Existing foundation includes governance, approved read tools, business
  glossary, conversation context, evidence links, report/document drafts,
  controlled action drafts, and evaluation controls.
- Do not start a new AI redesign from scratch. When resumed, review
  `docs/Smart_AI_Assistant_Plan.txt`, `artifacts/api-server/src/lib/ai-business-definitions.ts`,
  and `artifacts/api-server/src/routes/ai-assistant.ts` first.
- AI work is paused until the Financial Dashboard and deferred live acceptance
  checks above are complete.

### Roles and Permissions

- Legacy role authorization was retired after a staged migration to access
  profiles and workspaces.
- Preserve the rollback checkpoints listed above and retain auditability for
  user-access changes.
- 2026-09-02 continuation check: the authenticated owner session remains
  healthy after production account cleanup. User Management loads with
  `ijehifeany@gmail.com` as the sole Active Super Admin and all seven former
  test/legacy accounts Disabled. The owner can still see the full operations
  and administration navigation. This is a current-session verification only;
  a fresh owner sign-out/sign-in remains a later acceptance check.

## Verification Rules

- Local build success is not live deployment success.
- Live deployment success is not end-to-end business acceptance.
- Financial figures must be checked against the same P&L branch scope and date
  range before being described as reconciled.
- Production testing must use read-only checks unless a reversible controlled
  test record is explicitly required and recorded.

### Financial Integrity Remediation: Steps 1 and 3 (2026-09-03)

- Step 1 was re-verified. The invoice-payment API locks the invoice and
  recalculates its outstanding amount before a payment row can be inserted.
  It rejects both a payment against a fully paid invoice and an amount greater
  than the live outstanding balance. The paid-invoice UI also hides Record
  Payment when no amount remains. The existing API regression coverage passed.
- The historic `INV-202609-001` extra N1 collection remains intentionally
  untouched. It is an already-posted production accounting fact, not a new
  application behaviour. Reversing or reallocating it requires the real
  customer/bank evidence and an explicitly authorised credit-note or correction
  workflow; this release does not silently mutate live financial history.
- Step 3 is implemented for future financial activity. The new immutable
  `payment_schedule_payments` table records each paid standalone schedule with
  its amount, payment date, method, bank, reference, notes, and recorder.
  Overhead-linked schedules continue to use the existing expense-payment
  ledger, preventing double counting.
- Actual-paid P&L, Branch Comparison, Disbursement Reconciliation, Cash Flow,
  Financial Ledger, and Bank Management now use the aligned sources: container
  expense payments, customs-duty payments, overhead payments, and standalone
  schedule payments. Duty now contributes to Customs actual cost.
- Startup migration `payment_schedule_payments_v1` creates the new table and
  indexes once when the deployed API starts. A production deployment and a
  controlled new standalone-schedule payment re-test are still required before
  marking `FIN-002` and `SCHED-001` fully live-verified.
- The historic paid N500 controlled schedule remains without a reconstructed
  immutable payment row because its actual payment evidence was not supplied to
  this change. Its correction must use the actual bank, date, reference, and
  approval evidence; no financial details are invented.

### Workflow and Reporting Remediation: Steps 4-6 (2026-09-03)

- Step 4: Invoice issuing now prevents the invalid zero-value action in the
  interface and explains why it is unavailable. The API validates a supplied
  due date as a real `YYYY-MM-DD` calendar date and locks it, like invoice
  amounts, once an invoice has been issued. Draft, sent, partial, paid,
  cancelled, and written-off status rules remain server-controlled.
- Step 5: The generic Operations detail page now saves Transire, Shipping,
  Terminal, and Pull-Out owners through the existing stage-action endpoint.
  Each save therefore reaches the stage-specific owner field instead of the
  legacy shared `stageOwner` field. The pipeline also retains a released
  Pull-Out work item so the Pull-Out workspace can put it in its Released tab.
- Step 6: P&L now calculates average recognised profit using invoiced
  containers only and includes immutable overhead-payment rows even if their
  parent expense record is unavailable. Operational reports explicitly label
  their costs and profit as budgeted. The VAT printable route now obeys React
  hook ordering. Container printouts now normalise the detail API response,
  exclude metadata such as branch ID from money rows, and label their figures
  as budgeted rather than actual-paid.
- Verification before commit: API typecheck passed, frontend typecheck passed,
  and all 69 API tests passed. A production deployment and targeted re-tests
  are still required for `INV-001`, `OPS-001`, `OPS-002`, `RPT-001`, `RPT-002`,
  `RPT-003`, `VAT-001`, and `CONT-RPT-001` before their live-test entries are
  marked resolved.

### Approved Remaining Remediation Roadmap: Steps 6-11 (2026-09-03)

- **Step 6 completion: Consistent cancelled-invoice financial population.**
  Centralise the eligible invoice rule so cancelled invoices remain visible as
  audit history but have zero financial effect in Dashboard (`DASH-001`),
  Invoice Aging (`AR-002`), Client Statement (`STMT-001`), and Client/Wallet
  totals (`CLT-001`). This is remaining finance-consistency work, not a new
  standalone roadmap step.
- **Step 7: Correct branch scope.** Fix `BRN-001`: forms must create in the
  selected authorised branch, use the effective branch as their displayed
  default, surface actionable validation errors, and preserve branch isolation
  in all figures.
- **Step 8: Make AI answers trustworthy.** Fix `AI-002` stage-owner sourcing,
  `AI-003` invoice eligibility in finance drafts, `AI-004` notification
  counts, `AI-005` exact schedule lookup, `AI-006` All Branches briefing
  behaviour, and `AI-007` searchable-document retrieval.
- **Step 9: Fix workflow visibility and persistence.** Fix `NOTIF-001` alert
  taxonomy, `NOTIF-002` duplicate history events, `TASK-001` assigned-work
  queue, `APR-001` stale rejection view, `PIPE-001` released Terminal action
  display, and `DEL-001` delivery-date persistence and Dashboard completion.
- **Step 10: Fix smaller finance and UI problems.** Fix `BANK-002` statement
  filters/reset, `SCHED-002` selected-tab counts, `CP-002` loading/empty copy,
  and `OH-002` refresh loading presentation.
- **Step 11: Complete controlled verification.** Use approved controlled test
  records to verify overdue invoice behaviour with native date entry, duty
  reversal, duplicate bank-reference prevention, document retrieval outside
  the current browser limitation, and cross-role restrictions with separate
  non-production accounts.

### Remediation Follow-up: Steps 6-8 (2026-09-03)

- **Step 6 completion - implemented locally; deployment reconciliation
  required.** The shared eligible-invoice rule now excludes draft, cancelled,
  and written-off invoices from Dashboard invoice totals, Client list/detail
  totals, and wallet liability while retaining their audit records. Reconcile
  Dashboard, AR, Client Statement, Wallet, and P&L under one branch scope.
- **Step 7 - implemented locally; branch creation re-test required.** Create
  endpoints honour an explicitly selected authorised branch for a Super Admin
  in All Branches mode, reject invalid or unauthorised selections, and Client,
  Container, and Invoice forms initialise to the effective active branch.
- **Step 8 - implemented locally; AI evidence re-test required.** AI reads
  stage-specific owners, uses eligible finance invoices, identifies its
  notification view as Workflow History, performs exact schedule lookup,
  blocks false All Branches briefing refreshes, and searches indexed filenames
  as well as document text. Re-test `AI-002` through `AI-007` after deploy.
- **Verification before commit:** API typecheck passed, frontend typecheck
  passed, the API test suite passed (70 tests), and `git diff --check` passed.
  No live deployment verification has been recorded for these changes yet.

### Remediation Follow-up: Steps 9-11 (2026-09-03)

- **Step 9 - implemented locally; deployment re-test required.** Notifications
  now recognise operational due-date alerts instead of falling back to a profit
  label. Payment schedule decisions and stage releases reject repeat transitions
  so one user action cannot create another history event. My Tasks now derives
  its container list from open tasks assigned to the current user, and Approval
  Queue updates its cached row immediately before refetching. Recording a
  delivery date now also records delivery status and invalidates the Dashboard
  and container lists; the API refuses to report success if the date is absent
  from the returned persisted row.
- **Step 10 - implemented locally; UI re-test required.** Bank statement Clear
  filters now also clears the search term. Payment Schedule tab labels use
  server-provided bucket counts from the same filtered scope. Container
  Payments shows a loading state before an empty state, while Overhead Expenses
  retains the last verified result during a refresh and labels the refresh.
- **Step 11 - verification controls implemented; execution remains blocked.**
  `docs/CONTROLLED_VERIFICATION_RUNBOOK.md` defines the required isolated
  non-production records, reload checks, reversals, and role sessions. No
  production write was made for the overdue-date, duty-reversal, duplicate-bank
  reference, document-retrieval, or cross-role tests.
- **Verification before commit:** workspace typecheck passed, frontend
  typecheck passed, API typecheck passed, API suite passed (70 tests), and
  `git diff --check` passed. Deployment and the controlled re-tests described
  above remain required.

### Authorised Live Test Continuation (2026-09-04)

- The owner confirmed that the deployed data is test-only and authorised
  controlled dummy records for end-to-end verification. Every new record must
  remain clearly labelled `E2E verification only` and be captured in
  `docs/LIVE_E2E_TEST_REGISTER.md`.
- **TD-03 passed:** created `INV-202609-004` (ID 11) for `E2ED260901` with a
  native past due date of 2026-08-01. Sending it produced Overdue status, which
  persisted after reload. Accounts Receivable reported N1,000.00 gross overdue
  and N999.00 net receivable after the existing N1.00 credit. The Dashboard
  reconciled to N3,000.00 invoiced, N2,001.00 collected, and N999.00
  outstanding under the same E2E branch. Invoice Aging Report also listed the
  record in 31-60 days, 34 days overdue, with N1,000.00 outstanding.
- **DUTY-002 discovered:** controlled assessment and payment for `E2EL260901`
  persisted at N100.00 under reference `E2E-20260904-DUTY-REVERSAL-001`, but
  the application has no duty-payment reversal route or user action. A reversal
  test cannot continue until the system supports a traceable immutable reversal
  entry that reconciles the Duty, Bank, Ledger, Cash Flow, and P&L views.
- **BANK-003 discovered:** the transfer and fund-addition API routes insert
  optional references without checking for an existing reference. A duplicate
  runtime write was not attempted because the source confirms the missing
  protection; add validation before re-testing it.
- **DOC-01 / AI-007 passed; AI-008 discovered:** uploaded
  `E2E-DOCUMENT-RETRIEVAL-20260904.txt` to `E2EL260901`, verified its direct
  stored link, and confirmed AI exact search retrieves its indexed filename and
  contents. The AI citation opens the correct Documents tab but incorrectly
  labels the available target as `Page unavailable`.
- **USER-001 discovered:** User Management reports one active modern access
  profile but lists no users, including the signed-in owner Super Admin. Repair
  the user listing and account inventory before depending on it for cross-role
  verification.
- **SEC-01 partial pass:** created and signed into the dedicated Documentation
  test account for E2E Lagos. It reaches Documentation but is redirected from
  both `/users` and `/banks`, which confirms those restricted surfaces are
  denied. The remaining role accounts require the owner Super Admin session to
  be restored; the owner password is intentionally not stored in project files.
- **Next exact action:** repair `USER-001`, then create and execute cross-role
  tests using clearly labelled E2E accounts. Implement `AI-008`, `BANK-003`,
  and `DUTY-002` before attempting their blocked or failed cases again.

### Cross-Role Continuation (2026-09-04)

- **`USER-001` re-test passed.** A fresh Super Admin session showed the owner
  and test accounts, 9 modern profiles, and 0 legacy access paths. The earlier
  empty User Management table was not reproduced.
- **Created controlled E2E role accounts** in E2E Lagos for Accounts, Terminal
  Manager, Delivery / Transport, Branch Admin, and Operations. Credentials are
  deliberately excluded from repository files. The Accounts, Terminal, and
  Delivery accounts landed in their intended workspace; Branch Admin stayed
  branch-scoped; Operations required explicit workspace choices and, with
  Transire plus Shipping selected, correctly exposed only those workspaces.
- **New High finding `SEC-02`: route authorisation is incomplete.** The UI
  hides financial modules from Delivery, Terminal, and Operations Staff, but
  direct `/invoices` navigation still renders invoice totals, customer names,
  payment collection values, and overdue balances for their authorised branch.
  `artifacts/cost-analysis/src/App.tsx` applies admin guards to a few routes
  but renders `/invoices` and many other module routes without a capability
  guard. Navigation hiding is therefore not access enforcement.
- **Next exact action:** implement a reusable modern-profile route guard,
  apply it to every sensitive route, add allow/deny route tests, deploy, then
  repeat `SEC-02` with the current E2E role accounts. Do not run more
  departmental financial writes until this High issue is closed.

### SEC-02 Remediation (2026-09-04)

- **Implemented locally; deployment re-test required.** `finance.access` now
  permits the existing Branch Admin authority and the Accounts job function.
  `requireCapability` and `requireFinanceAccess` enforce that policy at the
  backend API boundary for invoices, payment schedules, reports, banks,
  overhead expenses, and container payments. Direct API calls can no longer
  rely on a hidden sidebar link as their only restriction.
- The frontend now derives `canAccessFinance` from the same modern profile.
  Finance pages and printable finance routes use a shared guard that redirects
  denied users to their assigned workspace. Workspace routes themselves now
  verify the exact assigned workspace, while User Management, Approvals,
  Pipeline, and generic Operations require administrative authority.
- **Verification before commit:** workspace type check passed; API suite
  passed (71 tests); web production build passed; server build passed; and
  `git diff --check` passed.
- **Next exact action:** push and deploy, then re-test `SEC-02` using the
  existing Delivery, Terminal, Operations, Accounts, and Branch Admin E2E
  accounts. Mark the issue closed only after both denied URL/API access and
  permitted finance access are observed live.

### Deployment Build Correction (2026-09-04)

- Railway rejected commit `b772158` before deployment because
  `payment-schedules/index.tsx` used an untyped `{}` fallback for
  `bucketCounts`; TypeScript therefore could not index it with a
  `PaymentScheduleBucket`. Production remains on the prior successful build,
  so `SEC-02` is not yet closed.
- The fallback now has the explicit type
  `Partial<Record<PaymentScheduleBucket, number>>`. The precise local Railway
  checks now pass: cost-analysis type check and production build. The existing
  server build had also passed before this frontend-only correction.
- **Next exact action:** commit and push the narrow build correction; confirm
  Railway marks it active; then repeat the denied Operations `/invoices` URL
  and API checks plus the allowed Accounts and Branch Admin finance checks.

### SEC-02 Scope Completion: Client Data (2026-09-04)

- During the live Delivery re-test, the corrected `/invoices` route redirected
  to Delivery Workspace as intended, but direct `/clients` still displayed an
  owed client balance and an `Add Client` control. This contradicted the
  Delivery quick-start promise that client records are unavailable.
- The same `finance.access` policy now protects the Clients router and both
  client web routes. This is an extension of the existing finance capability,
  not a new role or parallel permission model.
- **Local verification:** cost-analysis type check passed and API suite passed
  (17 files, 71 tests). Deploy and re-test Delivery `/clients` before closing
  the full route-authorisation finding.

### SEC-02 Live Verification Complete (2026-09-04)

- Railway deployed `b9942b9` successfully. The exact previously exposed
  direct URLs were re-tested with the existing E2E accounts: Operations,
  Terminal, and Delivery now redirect from `/invoices` to their assigned
  workspaces; Delivery also redirects from `/clients` to Delivery Workspace.
  No invoice totals, client balances, or create controls are shown.
- The Accounts E2E user still opens `/invoices` successfully, confirming the
  finance rule preserves intended Accounts access. The Branch Admin allowance
  is covered by the shared policy test and deployed capability rule.
- **Residual verification gap:** this browser environment blocks direct
  `/api/*` navigation, so an authenticated live API 403 response was not
  captured here. The deployed API middleware, successful production build,
  type check, and 71-test API suite provide code-level coverage; repeat the
  direct API request from a browser without that limitation when practical.
- **Next exact action:** continue the remaining documented controlled
  verification items (`DUTY-002`, `BANK-003`, and `AI-008`) from the live E2E
  register. Do not treat the browser API limitation as evidence of an access
  bypass.

### DUTY-002 Implementation: Immutable Duty Payment Reversal (2026-09-04)

- Implemented a true duty-payment reversal. The original payment remains
  immutable; a single linked negative transaction is created with a mandatory
  reference, reason, reversal date, user, and audit-log record. A database
  constraint prevents zero entries, invalid entry types, orphan reversals, and
  a second reversal of the same payment.
- The reversal atomically restores the Customs duty balance and uses the
  original cash or bank source. Duty history now exposes a History action and
  an explicit Reverse action only for unreversed original payments. It does
  not offer deletion or editing of historical payment facts.
- Bank statements show a reversal as a credit, while Financial Ledger and Cash
  Flow show it as an inflow. Duty ledger, duty reconciliation, P&L, analytics,
  and bank balances use the same signed transaction ledger, so their aggregate
  totals net the original payment and its reversal correctly.
- **Local verification:** API and web TypeScript checks passed; web production
  build and server production build passed. The normal unit suite passed (17
  files, 71 tests). A dedicated duty-reversal integration
  test now covers payment, linked reversal, restored balance, history, audit
  trail, and duplicate-reversal rejection; it could not execute here because
  `TEST_DATABASE_URL` is not configured. No production reversal has been made.
- **Next exact action:** commit and deploy this implementation, then conduct
  one controlled live reversal using a fresh labelled duty payment and verify
  Duty Payments, the original bank statement, Duty Payment Ledger, Financial
  Ledger, Cash Flow, P&L, and the audit history before closing `DUTY-002`.

### DUTY-002 Deployment Status (2026-09-04)

- Implementation commit `53a74e5` (`Add immutable duty payment reversals`) was
  pushed to `origin/master`. Railway completed the build and returned the
  production service to **Online**.
- The available browser session is the controlled Terminal E2E user for
  `E2E-20260901-Lagos`. It correctly exposes only Terminal Workspace and cannot
  perform the finance-only Duty Payments reversal test. No production payment
  or reversal was created from that restricted session.
- **Next exact action:** sign in as the owner Super Admin or a controlled
  Accounts user, make one fresh labelled duty payment, reverse it once through
  Duty Payment History, and record the Duty, Bank, Ledger, Cash Flow, P&L, and
  audit reconciliation results before closing `DUTY-002`.

### BANK-003, AI-008, and API Access Verification (2026-09-04)

- **Implementation commit:** `199d96d` (`Protect bank references and AI
  document evidence`) is pushed to `origin/master`.

- **BANK-003 implemented locally.** Non-empty bank references are now trimmed
  and treated as a branch-level bank-movement identifier across both bank
  transfers and fund additions. Each write takes a PostgreSQL transaction
  advisory lock before checking both movement tables, so concurrent requests
  cannot create duplicate references. A duplicate now returns HTTP `409`; a
  blank optional reference remains valid. The integration test creates a fund
  addition, retries it with casing/whitespace changes, then tries the same
  reference as a transfer and expects both duplicate attempts to be rejected.
- **AI-008 implemented locally.** AI document search no longer displays
  `Page unavailable` merely because a filename match has no page-text match.
  Search results now label the actual evidence as `Filename match`, `Text
  match`, `Indexed match`, or a verified `Page N`. The existing document link
  remains the container Documents tab.
- **Residual finance API check completed at the middleware level.** A new HTTP
  regression test signs an authenticated Delivery session and observes a real
  `403` from `requireFinanceAccess`; the same test observes `200` for Accounts.
  A direct production navigation attempt to `/api/banks` from the controlled
  Terminal browser session was blocked by the browser client with
  `net::ERR_BLOCKED_BY_CLIENT` before it reached the deployed application, so
  it cannot be claimed as a live API response.
- **Verification:** focused tests passed (12 tests), the API unit suite passed
  (19 files, 75 tests), workspace typecheck passed, the local Railway build
  command passed, and `git diff --check` passed. The database integration suite remains
  intentionally blocked because `TEST_DATABASE_URL` is not configured; it was
  not pointed at production.
- **Next exact action:** commit and deploy these three changes. Then, from an
  environment that permits same-origin API requests, repeat the live
  authenticated non-finance `403` check and run the controlled BANK-003 and
  AI-008 re-tests before resuming the DUTY-002 financial write test.

### Pre-Duty Fix Deployment Status (2026-09-04)

- After the `199d96d` implementation and `8b9da6c` state-record commits were
  pushed, Railway was observed showing the `Cost-Management-System` production
  service as **Online**. No live BANK-003 movement, AI query, or finance API
  request was made from the available Terminal-only session.
- **Next exact action:** use the owner Super Admin or Accounts session to run
  the documented BANK-003 and AI-008 re-tests. Use a browser/client that lets
  a same-origin `/api/banks` request reach the server for the remaining live
  `403` capture, then resume the controlled DUTY-002 reversal test.

### Live-Test Resumption Checkpoint (2026-09-04)

- The project handover was reviewed in full before resuming work. Git is clean
  on `master`; no completed test record, code change, or deployment has been
  overwritten.
- The available application browser session is now the controlled Documentation
  E2E user in `E2E-20260901-Lagos`. It correctly exposes Documentation only.
  It cannot access the AI Assistant, Bank Management, or Duty Payments.
- No live write or duplicate test was attempted. The remaining BANK-003,
  AI-008, and authenticated finance-API checks still require an Owner Super
  Admin or Accounts session. DUTY-002 remains after those checks.
- **Next exact action:** restore an authorised Owner Super Admin or E2E Accounts
  browser session, then perform the already documented targeted checks in this
  order: AI-008 exact document query, BANK-003 duplicate-reference rejection,
  authenticated finance API `403` capture, and the single controlled DUTY-002
  reversal reconciliation.

### Owner Authentication Attempt (2026-09-04)

- The supplied Owner Super Admin sign-in was attempted once and the application
  returned HTTP `401 Invalid credentials`. No credential is stored in this
  repository, and no live record or user access was changed.
- This is an authentication blocker, not an application defect: do not retry
  until the owner supplies a confirmed current sign-in or an authenticated E2E
  Accounts session is restored.
- **Next exact action:** obtain a valid Owner Super Admin or E2E Accounts
  session, then resume the documented checks in their existing order.

### AI-008 Live Re-Test (2026-09-04)

- Owner Super Admin access was restored and the exact Lagos query
  `Find E2E-DOCUMENT-RETRIEVAL-20260904.txt.` was run once.
- The assistant found one indexed document for `E2EL260901`, cited the correct
  container Documents tab, and labelled the evidence `Filename match`. The
  former `Page unavailable` label did not appear. `AI-008` is live-verified
  and closed.
- No operational or financial record was changed.
- **Next exact action:** run the one controlled BANK-003 fund-addition and
  duplicate-reference rejection check, then capture the remaining authenticated
  finance API `403` response before starting DUTY-002.

### BANK-003 Controlled Record Reservation (2026-09-04)

- The first planned reference `E2E-20260904-BANK-003-001` was rejected with
  HTTP `409` because a movement with that reference already exists somewhere in
  the Lagos branch. No new movement was created; neither active E2E bank
  statement contains that reference.
- To avoid conflating that historic record with this verification, the one new
  controlled record is reserved before posting: `E2E-20260904-BANK-003-LIVE-001-7A9C`,
  a N1.00 fund addition to `E2E-20260901 Lagos Test Bank` (bank ID 3,
  E2E Lagos). It will be posted once, then the identical reference will be
  retried once and must return `409` without a second movement.

### BANK-003 Guard Correction (2026-09-04)

- The attempted reserved N1.00 fund addition was rejected with HTTP `409` even
  though its reference was newly reserved. Source tracing found the fault: both
  duplicate queries return arrays, and the route treated empty arrays as truthy
  rather than checking their lengths. This made every non-empty reference look
  duplicated.
- The fund-addition and transfer paths now use one tested helper that normalises
  optional references and returns true only when either query has at least one
  match. The focused API suite passed 20 files / 78 tests, API typecheck passed,
  and `git diff --check` passed. No live financial movement was created.
- **Next exact action:** commit and deploy this guard correction. Once Railway
  is active, use the already reserved reference once, retry it once, and verify
  the first movement exists exactly once while the retry returns `409`.

### BANK-003 Live Re-Test Passed (2026-09-04)

- Railway deployed commit `d34706d` (`Correct bank reference duplicate guard`)
  successfully; the production service was shown as Active and Online before
  the live verification resumed.
- The reserved N1.00 fund addition
  `E2E-20260904-BANK-003-LIVE-001-7A9C` was accepted once by
  `E2E-20260901 Lagos Test Bank`. Its statement now has nine transactions,
  N2,002.00 total credits, and a N1,101.00 closing balance. The one matching
  row is a Fund Addition credit of N1.00 with the recorded E2E narration.
- Retrying the exact same reference was correctly rejected with HTTP `409`.
  The bank statement has no second matching movement. `BANK-003` is
  live-verified and closed.
- **Next exact action:** attempt the remaining authenticated non-finance API
  `403` capture only through a client that can reach `/api/*`. If the browser
  continues blocking that request before it reaches the app, retain the
  already-passing middleware regression evidence and record the environmental
  limitation. Then begin the documented fresh-record DUTY-002 reversal test.

### SEC-02 Authenticated API Capture Passed (2026-09-04)

- The existing controlled `E2E Delivery QA` profile (ID 12) was reused rather
  than creating another account. Its test-only password was rotated for the
  check and is not stored in the repository.
- An authenticated live HTTP request to `/api/banks` using that Delivery
  profile returned HTTP `403`. This proves the request reached production and
  `requireFinanceAccess` denied the non-finance profile as designed.
- The Owner Super Admin browser session was restored after the isolated check.
  The former direct-browser API limitation is no longer an open verification
  item. `SEC-02` is fully closed for both route and API access.
- **Next exact action:** register one fresh labelled duty payment in the live
  test register before creating it, then use the DUTY-002 History action to
  reverse it exactly once and reconcile Duty Payments, Bank, Financial Ledger,
  Cash Flow, and actual-paid P&L.

### DUTY-002 Controlled Record Reservation (2026-09-04)

- No unused Lagos duty assessment is available. The smallest reversible path
  uses the existing controlled container `E2EL260901`: temporarily change its
  already paid N100.00 assessment to N101.00, creating N1.00 outstanding.
  This is an assessment-only adjustment and will be restored to N100.00 after
  the reversal check.
- The only new payment is N1.00 from `E2E-20260901 Lagos Test Bank`, reference
  `E2E-20260904-DUTY-REVERSAL-LIVE-002-PAY`, narration `E2E verification only
  DUTY-002 payment`. It will be reversed once with reference
  `E2E-20260904-DUTY-REVERSAL-LIVE-002-REV` and the matching E2E reason.
- The historic `E2E-20260904-DUTY-REVERSAL-001` payment is not part of this
  test and must not be changed.
- **Next exact action:** save the N101.00 assessment, record the reserved
  N1.00 payment once, reverse only that new transaction once, reconcile all
  affected views, then restore the N100.00 assessment.

### DUTY-002 Live Re-Test Passed (2026-09-04)

- The reserved controlled payment
  `E2E-20260904-DUTY-REVERSAL-LIVE-002-PAY` was recorded once for N1.00 on
  `E2EL260901`, then reversed once through Duty Payment History with reference
  `E2E-20260904-DUTY-REVERSAL-LIVE-002-REV` and the required E2E reason. The
  historic `E2E-20260904-DUTY-REVERSAL-001` payment was not changed.
- History retains the original N1.00 payment as already reversed and shows one
  linked N1.00 reversal. The product did not offer a second reversal for that
  payment. This confirms the immutable, one-time reversal workflow.
- Reconciliation passed: Duty Payments and the Duty Ledger show the N1.00
  payment and -N1.00 reversal as a net-zero pair; Financial Ledger records a
  N1.00 Customs duty payment outflow and N1.00 Customs duty reversal inflow;
  the E2E Lagos bank statement returned to its N1,101.00 closing balance; and
  Cash Flow shows the matching duty outflow and reversal inflow.
- The actual-paid P&L also reconciles. It shows N500.00 Customs cost and
  N701.00 total cost of sales, with the new N1.00 payment-and-reversal pair
  contributing no net cost. September actual cost of sales remains N700.00.
- The temporary assessment adjustment was restored successfully: `E2EL260901`
  is again assessed at N100.00, paid N100.00, has N0.00 outstanding, and is
  marked Paid. The reversal audit trail remains intentionally retained.
- `DUTY-002` is live-verified and closed. No source code changed during this
  final live test.
- **Next exact action:** review the remaining open or environment-blocked cases
  in `docs/LIVE_E2E_TEST_REGISTER.md` before scheduling another live write
  test. Do not repeat completed BANK-003, AI-008, SEC-02, or DUTY-002 cases.

### Historical Remaining Work Order (2026-09-04; Superseded)

The completed BANK-003, AI-008, SEC-02, and DUTY-002 evidence supersedes the
older Step 11 notes that listed bank-reference and duty-reversal verification as
pending. Do not repeat those production writes.

1. Re-test the deployed Step 6 cancelled-invoice rule across Dashboard,
   Accounts Receivable, Aging, Client Statement, and Client/Wallet (`DASH-001`,
   `AR-002`, `STMT-001`, `CLT-001`).
2. Re-test selected-branch creation and isolation for the Step 7 correction
   (`BRN-001`).
3. Re-test the Step 8 AI corrections: authoritative stage ownership, eligible
   invoice finance totals, notification scope/counts, exact schedule lookup,
   consolidated briefing state, and uploaded-document retrieval
   (`AI-002` through `AI-007`). `AI-008` is already closed.
4. Re-test Step 9 workflow and persistence fixes: notification taxonomy and
   duplicate history, My Tasks, approval refresh, Pipeline Terminal display,
   and delivery-date persistence (`NOTIF-001`, `NOTIF-002`, `TASK-001`,
   `APR-001`, `PIPE-001`, `DEL-001`).
5. Re-test Step 10 bank and loading-state fixes (`BANK-002`, `SCHED-002`,
   `CP-002`, `OH-002`).
6. Leave only the true Step 11 environmental cases for an appropriate test
   surface: native overdue-date entry, actual uploaded-file retrieval, and
   isolated non-production cross-role sessions. These do not justify further
   uncontrolled production writes.

**Next exact action:** begin item 1 with the cancelled-invoice financial
population re-test, then update both project records with the observed result.

### Step 6 Live Re-Test - Partial Failure (2026-09-04)

- Invoices, Dashboard, Accounts Receivable, and the controlled Lagos Client
  now agree on the active financial population: the two cancelled invoices are
  presented separately, while the genuine overdue `INV-202609-004` drives the
  N1,000 gross / N999 net receivable after the existing N1 credit. This is
  consistent with the live Dashboard N3,001 invoiced, N2,002 collected, and
  N999 outstanding figures.
- The printable Invoice Aging report still fails `AR-002`. It labels cancelled
  `INV-202609-002` and `INV-202609-003` as two Current unpaid invoices for
  N2,000, then adds the genuine N1,000 overdue invoice for a false N3,000
  outstanding total. The report must apply the same eligible-invoice rule as
  AR before Step 6 can close.
- The current live data also demonstrates a native overdue case: invoice
  `INV-202609-004` has a persisted 2026-08-01 due date and is correctly shown
  as 34 days overdue in Invoices, AR, and Aging. This observation does not
  remove the remaining manual-browser verification requirement for a newly
  entered due date on a controlled record.
- **Next exact action:** continue with the Step 7 branch-scope re-test, then
  proceed through the remaining current work order without repeating this
  ageing query.

### Step 7 and Step 8 Live Re-Test - Partial Pass (2026-09-04)

- `BRN-001` passed its non-destructive UI scope check. With **All branches**
  selected, the Add Client form requires an explicit branch. After selecting
  **E2E-20260901-Lagos**, the same form defaults to that branch and explains
  that it follows the active branch. No extra client was created merely to
  exercise a backend rejection, so submission-time enforcement remains to be
  confirmed during an appropriate controlled write.
- `AI-002` passed. The all-branches delayed-stage answer cited
  `HLCU8765432 - Transire` with **Owner: Unassigned**, rather than reusing a
  generic or another-stage owner. `MSCU1234567` independently showed owner
  `john`.
- `AI-003` passed. A fresh all-branches monthly finance draft for
  2026-08-31 to 2026-09-04 reported three eligible invoices totaling
  N3,001.00 and cited the actual eligible records, including
  `INV-202609-004`; it excluded both cancelled invoices.
- `AI-004` passed. The assistant reported 88 visible workflow-history events
  and 72 unread. Notifications independently showed 88 of 88 workflow events
  and an Unread badge of 72; the separate System Alerts count was not mixed
  into the answer.
- `AI-005` failed. The exact question for `E2E-20260901 Scheduled Test
  Vendor` did not execute a search and demanded a schedule ID, invoice number,
  or client ID. Exact vendor-name lookup remains open.
- `AI-006` is partial. All-branches briefing generation is correctly disabled
  with an explanation, but the dated snapshot is still headed "Current Finance
  & Control Briefing". It should be labelled as a historical snapshot whenever
  no new all-branches briefing can be generated.
- `AI-007` passed. The assistant found and cited
  `E2E-20260903-document-upload.csv` for `E2ED260901` with one indexed match.
- **Next exact action:** complete the Step 9 workflow visibility re-test,
  beginning with notification taxonomy/idempotency and approval refresh.

### Step 9 Live Re-Test - Partial Result (2026-09-04)

- `TASK-001` passed. My Tasks now presents only the signed-in user's assigned
  follow-ups and clearly directs submitted section reviews to Approval Queue;
  it did not show the former broad container list.
- `NOTIF-001` remains open. System Alerts still labels a PAAR deadline alert as
  "Low Profit Margin" even though its text says "PAAR overdue".
- `NOTIF-002` remains open. Workflow History contains repeated identical
  Payment Scheduled and Payment Approved events for the same schedule and
  timestamp, including three identical E2E vendor events. This is evidence of
  duplicate history generation rather than a display-only count issue.
- **Next exact action:** continue Step 9 with Approval Queue immediate-refresh,
  Pipeline Terminal visibility, and delivery-date persistence; do not repeat
  the passed My Tasks check.

### Step 9 and Step 10 Continued Live Re-Test (2026-09-04)

- `PIPE-001` passed. Terminal Workspace shows the released E2E Abuja job
  `E2EA260901` in **Submitted** as Closed, and Pipeline independently shows
  it in the Closed lane. Released terminal work is no longer hidden.
- `APR-001` is blocked, not failed. Approval Queue correctly rendered its
  current empty Pending Review state and a recently approved E2E record, but
  there was no safe pending submission available to reject and observe an
  immediate in-page removal. This requires one explicitly controlled
  submit-and-reject cycle.
- `DEL-001` is still unverified. The closed job shows stage history but the
  Delivery actual-date field was not exposed in the inspected details; verify
  it through the Delivery & Empty Return workflow with a controlled record.
- `BANK-002` passed. The bank statement offers a **Duty Payments** filter,
  returned exactly the four duty transactions when selected, and exposed
  **Clear filters** after filtering.
- `SCHED-002` remains open. The **Today's Schedule (1)** tab displayed the
  only record as `8 days overdue` with a 2026-08-27 schedule date. A past-due
  record must not be counted or presented as today's schedule.
- `CP-002` and `OH-002` need a visual cold-load/refresh observation; the
  current static pages cannot prove the prior transient empty-state defect is
  gone.
- **Next exact action:** record this re-test result, then test Container
  Payments and Overhead Expenses with a cold load and refresh before deciding
  whether their loading-state issues can close.

### Step 10 Loading-State Live Re-Test Passed (2026-09-04)

- `CP-002` passed the observed cold-load and browser-refresh check. Container
  Payments retained its populated Recent Payments view and did not present a
  false "no payments" state while loading.
- `OH-002` passed the observed cold-load and browser-refresh check. Overhead
  Expenses retained its non-zero balances and populated expense list without a
  transient empty or zero state.
- This is visual runtime evidence only; no expense, payment, or bank record was
  created or changed.
- **Next exact action:** address the still-open functional defects in priority
  order: `AR-002`, `AI-005`, `AI-006`, `NOTIF-001`, `NOTIF-002`, and
  `SCHED-002`; retain `BRN-001`, `APR-001`, and `DEL-001` as controlled-write
  or workflow verification work.

## Update Format

When updating this file, change only what is needed and always record:

1. Commit hash and whether it was pushed.
2. Tests/builds actually run and their result.
3. Deployment or live-test evidence actually observed.
4. The next exact action, in priority order.

## Remaining Confirmed Defects - Source Fixes Implemented (2026-09-04)

The following fixes are implemented locally and verified by unit tests,
typechecks, and production builds. They are **not marked live-passed** until
the deployed application is re-tested.

**Implementation commit:** `c7db5bc` (`Fix remaining reporting, AI,
notification, and schedule defects`) was pushed to `origin/master` on
2026-09-04.

| Defect | Source correction | Live re-test required |
| --- | --- | --- |
| `AR-002` | Invoice Aging now applies `isInvoiceFinanciallyActive`, the same eligible-invoice rule used by Accounts Receivable. Draft, cancelled, and written-off invoices cannot enter aging totals or printable aging. | Confirm both the Aging page and its print route exclude `INV-202609-002` and `INV-202609-003`. |
| `NOTIF-002` | Payment-schedule group notices are now one untargeted business event instead of one row per recipient. Historical recipient rows are filtered by the signed-in recipient, preserving audit rows without showing an admin every copy. | Create and approve one controlled schedule; each signed-in recipient must see one Scheduled event and one Approved event. |
| `AI-005` | Exact singular payment-schedule questions now take a deterministic, punctuation-normalised vendor/description lookup path before model routing. The existing exact-match reader returns the named record or no match, never a substitute. | Query the full `E2E-20260901 Scheduled Test Vendor` name and confirm the paid N500 record is cited. |
| `AI-006` | In All Branches, saved briefings are rendered as **Historical finance & control briefing** with a Historical snapshot badge. No saved data is changed. | Confirm All Branches cannot generate a new briefing and no displayed saved briefing calls itself Current. |
| `NOTIF-001` | `paar_overdue` now has its own PAAR Overdue notification configuration instead of falling through to Low Profit Margin. | Confirm an existing PAAR deadline alert is labelled PAAR Overdue. |
| `SCHED-002` | Open schedules before today now enter a separate Overdue bucket. Today, Tomorrow, Upcoming, Completed, and Cancelled retain their exact date/status meanings. | Confirm the 2026-08-27 schedule is in Overdue and Today's Schedule contains only records due today. |

**Validation completed locally:** API unit suite (22 files, 83 tests), root
workspace typecheck, web typecheck, web production build, and API production
build all passed. The web build reported only pre-existing source-map and
chunk-size warnings.

**Next exact action:** push and deploy this correction, then perform the six
listed live re-tests in the table order. Do not repeat the already closed
`BANK-003`, `AI-008`, `SEC-02`, or `DUTY-002` controls.

### Six Confirmed Defects Live Re-Test Passed (2026-09-05)

**Implementation already pushed:** `c7db5bc`; the preceding documentation
checkpoint was `dc84f36`. The earlier local validation remains valid: API unit
suite (22 files / 83 tests), root and web typechecks, API production build,
and web production build all passed.

- `AR-002` passed in both views. Invoice Aging Analysis and printable Invoice
  Aging show only `INV-202609-004` at ₦1,000 outstanding; cancelled
  `INV-202609-002` and `INV-202609-003` are excluded.
- `NOTIF-002` passed. A single controlled ₦1 schedule,
  `E2E-20260905 Notification Idempotency Vendor`, was created and approved in
  E2E Lagos. Owner Workflow History shows one Payment Scheduled and one Payment
  Approved event for it, not duplicate rows.
- `AI-005` passed. The exact named-vendor question found one record and cited
  the paid ₦500 schedule with matching requested, approved, and paid amounts.
- `AI-006` passed. With All Branches selected, generation is disabled; the
  saved briefing is headed `Historical finance & control briefing` and marked
  `Historical snapshot`.
- `NOTIF-001` passed. The active PAAR deadline alert for `MSCU1234567` displays
  `PAAR Overdue`.
- `SCHED-002` passed. The 2026-08-27 `tuykguh` record is in Overdue and Today's
  Schedule contains only the 2026-09-05 controlled schedule.

The new ₦1 approved payment schedule remains in the E2E Lagos branch as a
clearly labelled, auditable test record. No payment was recorded against it.

**Next exact action:** perform `BRN-001` backend branch creation verification:
from All Branches, submit one controlled record for an explicitly selected
branch, then verify creation and data isolation in the target branch only.

### BRN-001 Backend Branch-Creation Re-Test Passed (2026-09-05)

- In All Branches, the New Client form explicitly selected
  `E2E-20260901-Lagos` and successfully created
  `E2E-20260905 BRN-001 Lagos Scope Client` (client ID 8).
- The new client is visible in All Branches and the Lagos branch, and absent
  from the Abuja branch. This is backend persistence evidence, not merely a
  form-default observation.
- The deployed shared `resolveCreateBranch` helper is the same creation guard
  used by clients, containers, and invoices, so this proves the repaired
  authorised selected-branch path under a consolidated global scope.
- The client remains as labelled E2E test data only; it has no containers,
  invoices, payments, or balances.

**Next exact action:** finish the remaining controlled workflow verification:
`APR-001` immediate Approval Queue rejection refresh, then `DEL-001` delivery
date persistence and its Dashboard/Delivery Tracking reconciliation.

### APR-001 Controlled Live Re-Test (2026-09-05)

DEL-001 follow-up: the existing Abuja job 25 now retains delivery date
2026-09-05 after save and full reload. Delivery Tracking returns that one job,
the same date, four days, and N1,000 budgeted revenue. Dashboard still returned
Completed 0: its API hard-coded `const completed = 0`. Replaced this with the
branch-scoped count of non-null deliveredAt records, matching Delivery Tracking.
Full railway:build passed. Added an integration reconciliation assertion;
it has not been run locally because it requires the seeded test database.
Next exact action: deploy this correction, then verify Abuja Dashboard Completed
1 against the already verified Delivery Tracking row. Do not create another job.

- Current work: finish APR-001 and DEL-001 using existing controlled jobs.
- APR-001 passed: submitted full container review for Lagos E2EL260901 (ID 26)
  once, then rejected it through Approval Queue with reason
  `E2E-20260905 APR-001 controlled rejection: verify immediate queue refresh.`
- Without navigation or reload after rejection, Pending Review became empty
  and Recently Reviewed displayed the same job as Rejected with that reason.
- Existing deployed correction passed; no source-code change was needed.
- Git was clean at start, HEAD follows pushed test checkpoint 251caed.
- Next: DEL-001 on existing Abuja E2EA260901 (ID 25), currently Closed with
  delivery date Not yet recorded. Save a controlled date, reload, and reconcile
  Dashboard Completed and Delivery Tracking. Retain rejection audit evidence.
