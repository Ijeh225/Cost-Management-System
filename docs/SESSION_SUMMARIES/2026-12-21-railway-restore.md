# Railway Outage and Restore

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
- Owner said 'Yes, fix both' after the video. The side-menu folder that holds the open page can now be closed (it shows again when you go to another page), and the theme box closes by itself once a theme is chosen. Code `dc41c25`, PR 38 merged `9d53119`, Railway SUCCESS, health ok. Checks: type check, build, preview and live check as Owner on a laptop-size screen: Home folder closed on Dashboard and reopened; after leaving and coming back it shows open again; theme box closed right after choosing Clean light; set back to Glass; 0 page errors.
- Next action: Owner tries the menu and theme box. Then: real launch data (opening balances, link real banks, chris Bank branch in a book, close checked months) and the final check.

## 2026-12-29 14:46 WAT - Owner video: side-menu folder will not close; theme box should close by itself (proposal, nothing changed)
- Owner sent a 47-second video (laptop, dashboard). Heard it after the owner approved adding Hugging Face download hosts (huggingface.co, cdn-lfs.huggingface.co, cas-bridge.xethub.hf.co, cas-server.xethub.hf.co, us.aws.cdn.hf.co) to the Default environment for a speech-to-text model; ElevenLabs is not a connector in this session. Two asks: (1) the side-menu folder holding the open page cannot be closed; cause: app-sidebar.tsx renderFolder forces isOpen when the folder has the active page. (2) Theme box stays open after choosing a theme until X; cause: theme-picker.tsx only sets the theme on click. Proposed: (1) let a click close that folder too; it opens again by itself when you go to another page; (2) close the theme box straight after a theme is chosen. Nothing changed; waiting for the owner's yes.
- Next action: Owner says yes or no to the two small menu/theme fixes.

## 2026-12-29 14:21 WAT - Tasks fix LIVE (PR 37, `55d1082`): only managers give tasks; My Tasks for everyone
- Owner said yes with the recommended answers. Only the Owner, Admin or Branch Admin gives, moves or deletes tasks (server refuses others); staff add reminders for themselves only; the person given a task changes only its status (Pending, In Progress, Completed) and note; the giver gets a 'Task done' alert; task created/moved/done/deleted go on the job history; My Tasks in every staff menu with an open count; Tasks box has quick titles, 'Give to a person', 'Given by', and is also on the job page. Code `f10cc74`, PR 37 merged `55d1082`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 225 database tests (6 new). Live on TEST job 31: Owner gave 'Verify this job' to the test delivery officer; test accountant could not give, change or delete it but could add and delete her own reminder; task showed only in the delivery officer's My Tasks (menu count 1); title change and cancel refused for her; she marked it Done on screen; Owner got 'Task done' alert; Owner job page box checked; test task deleted; users 34/35 switched back off.
- Next action: Owner tries giving a task. Then: real launch data (opening balances, link real banks, chris Bank branch in a book, close checked months) and the final check.

## 2026-12-29 14:06 WAT - Tasks check: giving a job to a named person (read only, draft)
- Owner asked how tasks work and wants Owner/Admin/Branch Admin to give a job to a named person that shows only on that person's My Tasks. Checked code: this exists on the container page Tasks tab (Assigned To list for admins; alert; shows only in that person's My Tasks). Found: staff menus have no My Tasks link; the server lets any staff member create, reassign or delete any task (only the screen hides it); tasks only on the container page, no quick titles. Draft `docs/TASKS_ASSIGN_DRAFT_2026-12-29.md` with 5 proposals and 3 questions. Nothing changed.
- Next action: Owner answers the 3 questions and says yes or no to the tasks proposal.

## 2026-12-28 22:07 WAT - Hold button LIVE (PR 36, `96eac9c`): Put on Hold / Lift Hold at Examination
- Owner said yes with the recommended answers (Examination only; block Final Release; warn after 3 days; reason list as drafted). Put on Hold (reason, note, optional expected date) and Lift Hold (note) for the Terminal Manager desk, Admins and the Owner; Final Release, Delivery and Close refused while held; red ON HOLD label with days on the desk, job pages, container list and Pipeline; hold history; app alerts to the Owner and branch Admins; Home warns after 3 days or a passed expected date. New table container_holds (start-up, no old data changed). Code `b5b7aba`, PR 36 merged `96eac9c`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 219 database tests (8 new). Live on TEST job 31 E2ER260907 (moved Gate-In to Examination by the test Terminal Manager): hold put on, second hold and empty note refused, Final Release refused for the Terminal Manager and the Owner, label on all 5 screens with 0 errors, lifted with the on-screen button, history and both app alerts seen; job left at Examination; user 32 switched back off. Home 3-day warning covered by a database test only.
- Next action: Owner tries the Hold button. Then: real launch data (opening balances, link real banks, chris Bank branch in a book, close checked months) and the final check.

## 2026-12-28 20:49 WAT - Hold button (RT-22) drafted (proposal, nothing changed)
- Owner asked for the draft. Checked code: at Examination the Terminal Manager desk has only 'Submit to Final Release'; holds are not stored, only a typed delay reason. Draft `docs/HOLD_BUTTON_DRAFT_2026-12-28.md`: Put on Hold (reason list, required note, optional expected date), red ON HOLD with days on desk, container page, list and Pipeline; Final Release blocked while held; Lift Hold with note; full history; app alerts to Owner/Admin; Home warning after 3 days. New table, no old data changed. 4 owner questions.
- Next action: Owner answers the 4 questions and says yes or no to the Hold button.

## 2026-12-28 17:54 WAT - Owner decided: leave the other 6 test banks unlinked
- Owner said: 'Leave them, they are test banks.' Nothing changed. Banks 3, 4, 5, 6, 7 and 8 stay unlinked in the TEST book, so their items cannot be posted (expected). The real book will link every bank before the first posting.
- Next action: Remaining launch items: real opening balances, close checked months, post waiting items, add the chris Bank branch to a book; then Hold button or launch data.

## 2026-12-27 21:51 WAT - Bank lines fix LIVE (PR 35, `f5a7708`): one ledger line per bank
- Owner said yes with the 3 recommended answers. The Owner links each bank to its own line on Accounting Access (reason, audited, no sharing, no VAT/duty lines, locked once used); bank payments fill that line by themselves and any other line is refused; a bank with no line cannot be prepared; reversals of older entries keep their original lines; a books-against-banks table shows each bank's app money, books money, gap and items not posted. New table accounting_bank_links (start-up, no old data changed). Code `1588a14`, PR 35 merged `f5a7708`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 211 database tests (3 new). Live on the TEST book: banks 9/10/11 linked to 1012/1013/1014; shared line, VAT line, empty reason and wrong line refused; a N1 Zenith deposit (deposit 13) posted by two test accountants (review 56, journal 124) landed on 1012. Old test money stays on 1010, so gaps show; accountants 35/36 switched back off.
- Next action: Owner looks at the new box; link the other test banks only if wanted. Remaining launch items: real opening balances, close checked months, post waiting items, add the chris Bank branch to a book; then Hold button or launch data.

## 2026-12-27 21:29 WAT - Bank lines fix drafted (proposal, nothing changed)
- Owner asked for a draft. Cause found in code: the app never remembers which ledger line belongs to which bank; the accountant picks it by hand each time from all asset lines (box says only 'Bank #9 ledger head'), so 1010 was picked for bank 9. Draft `docs/BANK_LINES_FIX_DRAFT_2026-12-27.md`: Owner links each bank to one line once (audited, no sharing, locked after posting); the line fills itself and the server refuses a different one; no link means no posting; a books-against-banks table. Posted history unchanged. 3 owner questions.
- Next action: Owner answers the 3 questions and says yes or no to the bank lines fix.

## 2026-12-27 21:22 WAT - Owner asked to check every accounting book page (read-only, nothing changed)
- All 10 book pages open with no errors. General Ledger agrees with Trial Balance on all 33 accounts; all 123 journals balance; Balance Sheet and Management Accounts agree; all 7 manual journals and every posted item are in the ledger; VAT page agrees with the ledger. Points: opening balances were checked but are all zero and never posted; Statement of Affairs is a separate valuation (by design); no month closed yet; payments from the new banks go into one general bank line (confirmed); branch 1 is in no book; items still wait to be posted.
- Next action: Owner decides: posting reminder, books-vs-banks check, one ledger line per bank; then Hold button or launch data.

## 2026-12-27 21:16 WAT - Owner asked: are the accounting books in step and working like real accounting? (read-only check, nothing changed)
- Live read-only check of the TEST book: Trial Balance balances (44.58M each side); Balance Sheet balances (assets 9.69M = liabilities 0.40M + equity 8.66M + profit 0.63M); receivables in the books match the open invoices. The books do NOT fill by themselves: each item waits until one accountant prepares it and a second posts it (Post to the Books). Now 14 Lagos items wait plus 3 old ones needing review, so the books show 177k less bank money than the bank pages. Bank lines 1012-1014 show 0 (money goes to the general 1010 line). Branch 1 (chris Bank, 42.5M) is in no book. Proposed (not done): a 'waiting to post' reminder for accountants, a 'books vs banks' check per bank, and launch setup with every branch and one line per bank.
- Next action: Owner decides on the proposed accounting reminders and books-vs-banks check; then Hold button or launch data.

## 2026-12-27 20:57 WAT - Phone Money tab opens Banks LIVE (PR 34, `b44b360`)
- Owner said yes: the phone Money button opens Bank Management instead of Invoices; anyone who cannot open Banks gets Invoices, then the first money page. Phone bar only; side menu unchanged. Code `2c85110`, PR 34 merged `b44b360`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests; live Owner PASS; Delivery and Accounts staff have no Money tab (unchanged), 0 errors, both switched back off.
- Next action: Owner tries the Money button on the phone; then next unfinished item (Hold button RT-22, real launch data, final check).

## 2026-12-27 20:47 WAT - Owner asked: Money tab on the phone opens Invoices; should it open Banks? (proposal, nothing changed)
- Checked: phone-tab-bar.tsx sends Money to /invoices; the Money group ('Customers & money') holds Clients, Invoices, Accounts Receivable, Duty, Payment Schedule, and for Admin and above Container Payments, Overhead and Bank Management. Agreed with owner: 'Money' reads as money in the bank. Proposed: Money tab opens Bank Management; anyone who cannot open Banks goes to Invoices instead (then the first money page). Invoices stay in the side menu (More). Phone only; desktop menu unchanged.
- Next action: owner yes/no.

## 2026-12-27 20:45 WAT - Owner decided: leave the AI Assistant page (and AI settings tab) as they are for now
- Nothing changed. AI stays on hold.
- Next action: Owner reviews the new words on the phone; then next unfinished item (Hold button RT-22, real launch data, final check). Smart upgrade ideas wait in docs/SMART_UPGRADE_IDEAS.md.

## 2026-12-27 20:27 WAT - Batch UI-F LIVE (PR 33, `c3d3dec`): plain words on every page
- Owner said yes: fix the wording, remove what is not useful. Changed words and small layout only (no money, data or permission change) per `docs/WORDING_REVIEW_2026-12-27.md`: My Tasks rewritten (plain words, no clutter when empty, Owner/Admin see 'Needs your attention', right link names); container page developer notes removed and plain labels; desk updates shown as 'Transire: person in charge changed'; Home long notes folded; Users migration box removed and roles in words; empty Settings tabs hidden; accounting, report, finance and desk pages given plain top lines with long notes folded; old UI check scripts updated. AI pages untouched (owner decision pending). Code `4b3f1b7`, PR 33 merged `c3d3dec`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests; live Owner 13/13 PASS; live Delivery staff PASS (user 34 on, checked, off).
- Next action: Owner reviews the new words on the phone; decide whether to hide the AI Assistant page and AI settings tab while AI is on hold; then next unfinished item (Hold button RT-22, real launch data).

## 2026-12-27 20:08 WAT - Wording review of every page written (owner: pages say things that don't fit our work); waiting for yes
- Owner said many pages, like My Tasks, show words that don't fit the business, and that the earlier review missed this. Accepted: the earlier review checked function, not wording. Read every sentence on all 50 pages and their tabs on the live app as Owner (694 lines). Wrote `docs/WORDING_REVIEW_2026-12-27.md`: old words beside plain replacements. Worst: My Tasks, Container page (e.g. 'Stage action: update_stage_owner for Transire', 'A shared snapshot...'), Dashboard accounting notes, Users (developer migration notes, 'staff | operations | Shipping'), Settings (empty tabs, 'server clock'), AI pages (AI on hold), accounting/report top lines. Owner decision asked: hide AI Assistant page and AI settings tab while AI is on hold. Nothing changed.
- Next action: Owner says yes to the wording fixes (with My Tasks), and yes/no to hiding the AI pages while AI is on hold.

## 2026-12-27 20:01 WAT - My Tasks page problems found from owner's phone screenshots; fix proposed, waiting for yes
- Owner sent 2 phone screenshots of My Tasks and asked what the issue is. Checked the page (pages/my-tasks/index.tsx) and how tasks are made (only on a container's Tasks tab, assigned by hand). Problems: (1) for the Owner it is always empty (all 0) even while 11 containers wait for verification and payment schedules wait for approval, because it lists only hand-made tasks assigned to you; it looks broken; (2) hard words: 'assigned task records, ordered by overdue work, today, undated work...', 'Department owner names do not automatically assign tasks', 'No recorded blockers only (verify readiness in the workspace)', 'This does not mean all jobs are complete'; (3) 'My department workspace' link for the Owner, who has no department (goes to the Operations Board); (4) a search box, a tick box and 5 filter buttons fill the screen even when there is nothing to show. Proposed (looks and words only, no data or permission change): plain short words; hide search/filters when there are no tasks and say how to give someone a task; for Owner/Admin show 'Waiting for you' using the same list as the dashboard 'Needs your attention'; link named 'Operations Board' for Owner, 'My desk' for staff. No code changed. Evidence: docs/evidence/MYTASKS_owner_phone.jpg.
- Next action: Owner says yes or no to the My Tasks fix.

## 2026-12-27 19:54 WAT - Owner asked what the Hold button is (explained, nothing changed)
- Explained RT-22 from docs/FIX_LIST_FROM_RETEST_2026-12-25.md: during the retest, when Customs held a container at Examination, the app had no Hold / Release button; the hold could only be shown by leaving the job at Examination and typing a delay reason. Proposed shape if wanted: a Hold button with a reason, a clear red 'ON HOLD' label on the job, desk card and lists, the days-on-hold count, and a Release button; history kept. Nothing built.
- Next action: Owner decides: build the Hold button, or move to real launch data.

## 2026-12-27 19:49 WAT - Batch UI-E LIVE (PR 32, `43391ec`): back arrow goes back to where you came from
- Owner said yes, and stressed: back must return to whichever page you came from, not one fixed page. Built `lib/back-nav.ts` (numbers each page change, so the app knows if there is an earlier page; if not, e.g. opened from a link, it goes one step up; leaving sign-in starts fresh), a back arrow in the top bar of every page (hidden on the home page when there is nowhere to go back to), and switched the 6 existing in-page arrows (bank, client, invoice, container, job, cash flow) to the same behaviour. Code `9001bb1`, PR 32 merged `43391ec`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests pass; 12 phone journeys PASS on preview and live (incl. the owner's video path Home -> bank -> back -> Home, opened-from-link, after reload); Delivery staff live PASS (test user 34 on, checked, off).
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
- Owner said proceed. Looks only. Dashboard Berthing Overview: ETA date on its own line on phones (it was printed over the client name); VAT box full width. Bank list: buttons under the bank on phones. Reports: branch badge on one line. Client wallet: 2 boxes per row. Reports and Cash Flow amounts smaller on phones. Bank detail: CSV/Print under the name. Code `0edd47e`, PR 31 merged `9b84102`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests pass; 50-page phone sweep on preview; live phone check of 6 pages PASS (no text spilling; remaining flags are '...' names and scroll boxes). 2 extra live screenshot sign-ins timed out (likely sign-in rate guard); stopped.
- Next action: Owner reviews the phone view. Then: make existing features smarter (owner's wish), starting with a short list for the owner to choose from.

## 2026-12-27 14:54 WAT - Phone check for overlapping words and numbers (owner asked); fixes proposed, waiting for yes
- Owner asked: before the smart work (making existing features smarter, not new ones), check the phone view for overlapping words and numbers. Owner said some words and numbers overlap on a phone. Checked all 50 pages on the live app at phone size (390 px wide) with a new automatic check for text running into other text, text spilling out of its box and numbers cut short, then looked at each flagged spot. Real problems: (1) Dashboard Berthing Overview: client name runs under the ETA date; (2) Bank Management list: bank name cut to 'chris Ba' by the 5 small buttons, balance wraps; (3) Reports container list: branch badge breaks over 3 lines and its border cuts through the words; (4) Client page wallet: 5 money boxes squeezed in one row; (5) Big money amounts on Cash Flow and Reports fill their box edge to edge (a larger amount would spill); (6) Bank detail: bank name squeezed beside CSV/Print. Not problems: long names shortened with '...' on purpose, wide tables and the Pipeline board that slide sideways. No code changed. Evidence: docs/evidence/UID_phone_overlap_check_*.png.
- Next action: Owner says yes or no to the 6 phone fixes (Batch UI-D, looks only). Then the smart-upgrade of existing features.

## 2026-12-27 14:32 WAT - New look Batch UI-C LIVE and checked (PR 30, `8894a36`); new look finished
- Owner said: start Batch UI-C. Looks only. Light themes: page status colours made for dark backgrounds (amber-400, emerald-400, zinc-400 ...) swap to Tailwind's darker shades in one place (`index.css`, `html.light` only). Phone: Delivery and Terminal Manager job cards put buttons under the details; Documentation header wraps; Accounting Access table scrolls; Reports ledger cards wrap and stay inside the screen; bank detail amounts no longer cut off. Code `00a1f4c`, PR 30 merged `8894a36`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests pass; automatic sweep of 50 pages (Clean light computer, Glass phone) with nothing cut off and no faint text left on Clean light; Warm on 4 pages. Live: Owner Clean light 5 pages and phone 4 pages PASS; Delivery and Terminal Manager phone PASS (test users 34, 32 switched on, checked, switched off). Small remaining: bank name squeezed beside buttons on the bank detail page on phone.
- Next action: New look done (UI-A, UI-B, UI-C live). Owner reviews it. Then choose: the smart-feature plan (late-job warning, return countdown, payment reminder drafts, bank statement matching, profit check before invoicing, morning summary), the Hold button (RT-22), or real launch data.

## 2026-12-27 14:07 WAT - New look Batch UI-B LIVE and checked (PR 29, `7bcf972`)
- Owner said: start Batch UI-B. Looks only (no server, database, money or permission change). Dashboard: greeting with first name; 'Needs your attention' (verification for branch members, approvals for managers, money past its due date only with finance access, then top alerts); 'Where the jobs are' stage bars with a note that one job can be at several desks at once; 'Money in the banks' heading; all old dashboard cards and views kept below. Phone bottom bar from the same menu rules. Code `cdd8338`, PR 29 merged `7bcf972`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests pass. Live: Owner desktop and phone PASS; Accounts staff bar My desk/Books/More and Delivery staff bar My desk/More PASS (test users 35, 34 switched on, checked, switched off). Found for UI-C: Delivery desk job card buttons overflow on phone.
- Next action: Owner looks at the new dashboard and phone bar live and says go for Batch UI-C (every page tidy-up: shared status colours for the light themes, phone layout fixes such as the Delivery job card buttons).

## 2026-12-27 13:49 WAT - New look Batch UI-A LIVE and checked (PR 28, `3ee8758`)
- Owner said: start building Batch UI-A. Looks only (no server, database, money or permission change). Four themes with Glass as default and a theme picker; 7-folder menu with every access rule copied unchanged (`use-nav.ts`); smaller search (Ctrl K) that also opens pages by name; Glass login; tables and form boxes on a darker panel in Glass; printed pages stay white. Code `db1108f`, PR 28 merged `3ee8758`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests all pass; local preview in all 4 themes and phone. Live: Owner menu, picker and page search PASS; staff Delivery, Accounts, Terminal Manager menus match today's rules (test users 34, 35, 32 switched on, checked, switched off). Known: some yellow text pale on the 2 light themes, fixed in UI-C.
- Next action: Owner looks at the new look live and says go for Batch UI-B (new dashboard and phone bottom bar), then UI-C (every page tidy-up).

## 2026-12-27 13:30 WAT - Plan written: new look build plan (waiting for owner yes)
- **Owner asked:** write the build plan. Written as `docs/UI_UPGRADE_PLAN.md` after a read-only code check: 67 page files, 56 shared parts, colours in `index.css`, theme switch in `theme-provider.tsx`, 38-line menu in `app-sidebar.tsx`, search already has Ctrl K, 23 files with hard-set grey/white, about 900 status-colour uses made for dark backgrounds (main risk on the light themes).
- **Plan:** 3 batches, each tested and put live with screenshots: UI-A themes + picker + 7-folder menu + top bar + login; UI-B dashboard + phone bottom bar; UI-C every page tidied with shared status colours, checked in all 4 themes. Looks only: no server, database, money or permission change; printed pages stay white; test markers kept; old dark choice becomes Glass, light becomes Clean light.
- Next action: Owner approves docs/UI_UPGRADE_PLAN.md; then build Batch UI-A (themes, picker, 7-folder menu, top bar, login), test, go live, screenshots; then UI-B (dashboard, phone), then UI-C (every page tidy-up).

## 2026-12-27 13:28 WAT - Draft: Glass on more pages, plus the theme picker (proposal only)
- **Owner asked:** draft more pages first, remembering the change touches every page.
- **Added to the private canvas (no app code changed):** https://claude.ai/artifact/MnoTqjdsvfxCM5LVfvmjoG, section "Glass (default theme) on more pages": Containers list (folder menu with Jobs open, waiting-for-verification banner, filter chips, table on a more solid glass panel so it stays readable), one invoice (INV-202612-008 from live test data: fees with 7.5% VAT, reimbursable duty with no VAT, balance, history, books status), phone home with a bottom bar (Home, Jobs, Money, Books, More), and a theme picker (Glass marked Default; choice saved on the device; printed pages stay white).
- Rule kept: tables and forms in Glass use a darker, more solid panel than the cards, so numbers are easy to read on every page.
- Next action: owner reviews the drafts; then a build plan for approval (theme system first, then menu, top bar, then every page in turn).

## 2026-12-27 13:23 WAT - Decision: Glass is the default theme; the other three are optional themes; menu approved
- **Owner decided:** the 7-folder menu is okay. Look 1 (Glass) becomes the default theme. Looks 2 (Clean light), 3 (Modern dark) and 4 (Warm professional) stay as extra themes anyone can switch to.
- **Checked (read-only):** today the app has a light/dark switch saved in each browser (`components/layout/theme-provider.tsx`, localStorage key `theme`, default dark). Plan: replace it with a 4-theme picker saved the same way (no database change); a person's choice stays on their device.
- **Proposed plan (not started, needs owner yes):** 1 theme system + picker; 2 new 7-folder menu; 3 small search and top bar; 4 dashboard 'Needs your attention' and bank balances from existing data; 5 tidy the ~25 pages with hand-set colours and make tables and forms easy to read on glass; 6 check every main page in all 4 themes and on phone, tests, put live, screenshots. Printed pages stay white.
- Next action: Owner approves the build plan (or asks for Glass drafts of the containers list, an invoice and the phone view first). Then build in steps: theme system with 4 themes and a picker, new 7-folder menu, top bar, dashboard, page tidy-up, tests, live, screenshots.

## 2026-12-27 13:17 WAT - Draft: the real menu, before and after (proposal only)
- **Owner asked:** is the short menu in the draft how the real one will look? The real Owner menu has 38 lines in one list (checked in `artifacts/cost-analysis/src/components/layout/app-sidebar.tsx`).
- **Draft added (no app code changed):** a board "The real menu: before and after" on the private canvas https://claude.ai/artifact/MnoTqjdsvfxCM5LVfvmjoG. Every page kept, put into 7 folders that open and close: Home (2), Jobs (6), Desks (4), Customers & money (8), Accounting books (10), Reports (3), Admin (4); Notifications move to the top bell; Ctrl K search opens any page; staff keep today's job-based rules (Delivery example: Home, My desk, Jobs).
- Next action: owner reviews the menu and picks a look; then more page drafts, then a plan for approval.

## 2026-12-27 13:11 WAT - Discussion: the new look covers every page, not only the dashboard
- **Owner asked:** is it only the dashboard that changes? Explained (no work done): the draft shows the dashboard only as a sample; the chosen look would change the whole app, because colours, fonts, buttons, cards, tables and forms come from one shared style file (`artifacts/cost-analysis/src/index.css`, 156 style settings) and 56 shared parts; about 25 page files also have a few hand-set colours that need a touch-up. Printed invoices and reports stay white paper. Offered to draft more pages (containers list, one invoice, a desk, phone view) in the chosen look before any build.
- Next action: owner picks a look; then more page drafts, then a plan for approval.

## 2026-12-27 13:10 WAT - Proposal: new look (UI) options and smart feature ideas (draft only)
- **Owner asked:** upgrade the app's look to a modern style (maybe "glass"), a smaller search box, and ideas to make the system smarter. Owner then said: show a draft before implementing anything new.
- **Checked first (read-only):** screenshots of the live login, dashboard, containers list and phone view (`docs/evidence/UI_current_dashboard_2026-12-27.png`). Today: dark navy theme, one long flat menu (about 20 items), many equal cards, wide search bar.
- **Draft made (no app code changed):** a private design canvas "Cost app: new look options" (https://claude.ai/artifact/MnoTqjdsvfxCM5LVfvmjoG) showing the same dashboard in four looks: 1 Glass, 2 Clean light, 3 Modern dark (bento), 4 Warm professional. All use a grouped menu (Work, Money, Books, Admin), a small search box with Ctrl K, a 'Needs your attention' list and live test numbers.
- **Recommendation given (proposed):** Look 2 as the main light look with Look 3 as its dark mode (the app already has a light/dark switch); glass only for the login page if wanted. Smart feature ideas listed for the owner to choose; none built.
- Next action: Owner picks a look (1 Glass, 2 Clean light, 3 Modern dark, 4 Warm professional, or a mix) and which smart features to plan; then a detailed plan for owner approval before any app code changes. Real launch data and test-data clean-up still pending.

## 2026-12-27 13:05 WAT - Decision: test-data clean-up waits until real data is ready
- **Owner decided:** clean up the test data "when real data is ready". Nothing deleted or changed now.
- Next action: Owner gathers real launch data (banks, staff, customers, book start date and opening balances, VAT setup). Test-data clean-up happens only when that real data is ready (owner decided 2026-12-27), then real data goes in, final check, launch. Hold button (RT-22) later. Email, WhatsApp and AI stay on hold.

## 2026-12-27 08:08 WAT - Decision: old hand-typed duty lines left as they are
- **Owner decided:** "Leave them as they are." The old RT1225 test invoices (26-32) with hand-typed duty lines stay counted as sales in the P&L; no code change. Reason: they are test data that will be cleared before launch, and new invoices use the standard no-VAT duty line, which the P&L already leaves out.
- Next action: Owner to decide when to do the test-data clean-up (just before real data goes in) and to gather real launch data (banks, staff, customers, book start date and opening balances, VAT setup). Hold button (RT-22) later. Email, WhatsApp and AI stay on hold.

## 2026-12-27 00:42 WAT - Batch 9 live and retested: four bigger fixes pass on the live site
- PR 27 merged (a6d928b); Railway deploy SUCCESS; health ok. RT-19: with N1 unpaid duty put on the idle test job RTCU1225010 (container 52), the Transire desk card showed a red 'Duty not paid: N1' chip; duty then set back to 0 (pipeline dutyNotPaid 0 again). RT-24: Terminal Manager (rt.tmanager) My Tasks now shows 'Jobs waiting on your desks: Terminal Manager desk 2 waiting' (two old E2E jobs at gate in); Delivery (rt.delivery) shows 'Delivery desk 2 waiting' (FTCU1222003, RTCU1225009). Both users switched off again. RT-42: on old test invoice 15 (balance N400) a N500 payment without the tick was refused with the new message; a N401 payment with the tick paid the invoice (paid, N1,000) and saved N1 as customer deposit #13 (RT1227-B9-OVERPAY-CREDIT, RT1225 Operating Bank). RT-53: P&L print opens on Actual Paid with the short 'How to read this' note; Dec 2026 all branches: net revenue 10,259,522.42, cost of sales 7,713,002.00, gross profit 2,546,520.42, net 850,270.42. LIMIT: the live RT1225 invoices 26-32 were made before batch 1 with hand-typed duty lines (VAT charged), so they still count as sales and their duty stays as Customs cost (7,100,000 in Dec); standard no-VAT duty lines are left out, proven by the integration test, not observable live without a new invoice. Small wording note: the refusal says tick 'Keep the extra as customer credit' while the box reads 'If the customer paid more than the balance, keep the extra as the customer's credit'. Screens: docs/evidence/B9_duty_chip.png, B9_pl_print.png, B9_mytasks_tmanager.png, B9_mytasks_delivery.png.
- Next action: Owner: decide whether old hand-typed duty lines should also count as duty in the P&L (or leave them, since test data will be cleared); Hold button (RT-22) later; test-data clean-up before real data.

## 2026-12-27 00:37 WAT - Batch 9 programmed and tested: the four bigger fixes the owner chose
- Owner chose fixes 1-4 ('build 1 to 4'); the Hold button (RT-22) stays for later. RT-53 Profit and Loss: customs duty billed back to customers (invoice duty lines) is left out of revenue, and the matching duty paid is left out of cost of sales, per container up to the amount billed; duty never billed back stays as a Customs cost; new figures dutyBilledExcluded, dutyPassThroughExcluded, dutyNotBilled, dutyBilledNotYetPaid. The Reports page and the P&L print now use Actual Paid costs by default (Budgeted still selectable), and the print opens with a short plain 'How to read this' note (long notes folded under 'More detail'). The Financial Dashboard uses the same P&L, so it follows. RT-24 My Tasks: new 'Jobs waiting on your desks' section for staff with desk workspaces (Transire, Shipping, Terminal, Pull-out, Terminal Manager, Delivery), from the same desk lists the workspace pages use; assigned tasks unchanged. RT-19: every desk card (Transire, Shipping, Terminal, Pull-out, Terminal Manager, Delivery) shows a red 'Duty not paid: N...' chip while duty is unpaid, e.g. after a duty reversal. RT-42: the invoice payment forms (invoice page and Accounts Receivable) have a 'keep the extra as the customer's credit' tick box; with it, a payment above the balance pays the invoice and saves the extra as a customer deposit in the same bank (reference + '-CREDIT'), in one step; without it the old refusal stays, now telling staff about the tick box; finance staff only. New integration tests (2) fail on the old code and pass now. Unit 519 passed; integration 208 passed; typecheck and build pass. Not live yet.
- Next action: Put Batch 9 live and check each fix on the live site.

## 2026-12-27 00:25 WAT - Discussion: why fixes 1-4 and not the Hold button (5)
- **Owner asked:** why build 1 to 4 and not 1 to 5. Explained only; nothing built or changed.
- **Reasons given:** a hold can already be shown today by leaving the job at Examination with a delay reason, so no money or work is lost without the button; a real Hold touches the working container desks and stage flow (and likely the database), so it is the riskiest of the five to a working module (owner rule 1) and adds the most testing time before launch. A judgement call, not a hard rule: building all 5 is fine if the owner wants it.
- Next action: owner chooses 1-4 or 1-5.

## 2026-12-27 00:23 WAT - Discussion: the 5 bigger leftovers explained
- **Owner asked:** explain the 5 bigger fixes in simple words. Explained only; nothing built or changed.
- **Advice given (proposed, owner to decide):** RT-53 (P&L uses budgeted costs and counts customer duty as income) most important; RT-24 (My Tasks empty for desk staff) and RT-19 (no warning when duty is undone) recommended before launch; RT-42 (overpayment kept as credit in one step) good to have, a two-step workaround exists; RT-22 (real Hold button) can wait.
- Next action: owner picks which of RT-19, RT-22, RT-24, RT-42, RT-53 to build before launch.

## 2026-12-27 00:21 WAT - Discussion: what to do next
- **Owner asked:** what comes next: is it cleaning up the test data?
- **Advice given (no work done, nothing changed):** not yet. Test data is still needed to test any bigger fix the owner chooses; deleting it now would mean making it again. Clean-up should be the last step before real data goes in.
- Next action: Recommended order (proposed, owner to confirm): 1) owner decides which of the 5 bigger leftovers (RT-19 duty-reversal warning, RT-22 Hold button, RT-24 My Tasks, RT-42 overpayment as credit, RT-53 P&L basis) are needed before launch; 2) build those; 3) owner gathers real launch data (banks, staff, customers, book start date and opening balances, VAT setup); 4) only then clean up test data, as the step just before entering real data; 5) final check and launch. Email, WhatsApp and AI stay on hold.

## 2026-12-26 21:58 WAT - Batch 8 live and retested: all small notes pass
- PR 26 merged (f4d3251); Railway deploy SUCCESS; health ok. Live checks (Owner, Lagos): RT-45 /ar and /credit-notes open /accounts-receivable. RT-32 Payment Schedules opened straight on 'Overdue Schedules (3)' with the list showing (Today has 0). RT-33 a N1 test schedule (#26, created and cancelled straight away by me) answered with the requester's real name on create and on cancel, not 'Unknown'. RT-6 bank cards show 'Balance: N...' (5 cards checked). RT-3 Notifications and Other Settings show no Save button; Workflow still has one. RT-25 'Negative profit' alerts: none now (before: four RT1225 containers flagged only because duty was counted as a loss). RT-52 cash flow lists the bounced-cheque reversal (100,000) under 'Payment reversal'. RT-20 stage owner save confirmed earlier (200, shown on the Transire desk). Screens: docs/evidence/B8_schedules.png, B8_banks.png. Still for the owner to decide: RT-19, RT-21, RT-22, RT-24, RT-42, RT-53, RT-1.
- Next action: Owner: decide on the bigger leftovers and say yes/no to the test-data tidy-up (morning).

## 2026-12-26 21:53 WAT - Batch 8 programmed and tested: small notes
- Done (safe, small): RT-45 old links /ar and /credit-notes now open Accounts Receivable instead of a 404. RT-32 Payment Schedules opens the first tab that has schedules (Overdue, Today, Tomorrow, Upcoming, Completed) instead of an empty Today tab. RT-33 answers after approve/pay/cancel etc. now carry the requester's real name instead of 'Unknown'. RT-6 each bank card on the Banks page shows its balance (red if below zero). RT-3 Notifications and Other Settings tabs no longer show a Save button (only tabs that can save do). RT-25 'Negative profit' alerts (notifications and intelligence) leave out customs duty, which is billed back to the customer (owner Q1/Q6). RT-52 a reversed customer payment in the cash flow is labelled 'Payment reversal' instead of 'transfer'. RT-20 checked live, no code change: saving 'RT1226 Transire officer' as stage owner on RTCU1225010 answered 200 and the Transire desk list shows it (other desks unchanged); the first retest script simply did not catch the call. Left for the owner to decide (bigger or by design): RT-19 duty-reversal warning on desks, RT-22 a real Hold button, RT-24 My Tasks for desk staff, RT-42 overpayment kept as customer credit in one go, RT-53 P&L basis redesign, RT-21 (by design), RT-1 (book had no lines at the start). Unit 519 passed; integration 206 passed; typecheck and build pass. Not live yet.
- Next action: Put Batch 8 live and check each fix on the live site.

## 2026-12-26 21:47 WAT - Batch 7 live and retested on screen: Post to the Books works with two accountants
- PR 24 (2585159) and follow-up PR 25 (905037f) merged; Railway deploy SUCCESS. Part M rerun on screen with the new 'Post to the Books' page (Lagos, TEST book): the Accounts Officer saw 'Waiting for the Books (18)' (25 older items before the book start hidden with a note). Accountant 1 pressed Prepare on Container cost payment #15 (N1 shipping), chose version #3, Exempt, 1.00 and bank line 1010: preview showed 5020 Shipping Dr 1.00 / 1010 Cr 1.00; prepared journal #122. Accountant 1 pressed Prepare on Bank transfer #6 (N1, banks 4 and 3 mapped to 1011 and 1010), previewed, saved and submitted it (review #55). The list then showed both items as waiting for a second accountant. The Senior Accountant pressed 'To Check and Post' (2 items), checked and posted journal #122 and review #55 (journal #123). List went from 18 to 16 waiting. Trial balance (Lagos, 2026-10-14 to 2026-12-31) still balanced: Dr = Cr 44,580,602.84. Limits: this is a sample of Part M (one item from each review family), not all 17 Part M steps; invoices 25 and 31 (adjusted before posting, the old RT-48 cases) and the four 25-Dec delivery/operations payments stay on the list because they can never be posted; the old receipt 44 depends on invoice 31. Screens: docs/evidence/B7_*.png. Test accountants switched off again.
- Next action: Batch 8: the small notes (owner said to do them tonight; only safe ones).

## 2026-12-26 21:41 WAT - Batch 7 follow-up: hide items dated before the book start
- On the live Post to the Books list, 22 old test items dated before the book start (2026-10-14) appeared as waiting, though they can never be posted (opening balances cover them). The page now hides them and shows a one-line note with their count. Frontend only; typecheck and build pass.
- Next action: Put the follow-up live, then rerun Part M on screen.

## 2026-12-26 21:36 WAT - Batch 7 programmed and tested: Post to the Books screen
- Code: new page 'Post to the Books' (/accounting/posting, in the finance menu above General Ledger). It lists everything in one book branch that is not in the books yet, from the book start date: invoices, duty payments and Shipping/Terminal/Delivery/Operations cost payments (new server list GET .../tax-configuration/waiting, which first checks the user's read right), plus deposits, receipts, credit notes, write-offs, overheads, bill payments, schedule payments, bank funding and transfers (existing transaction-review list). Each row shows its status (not in the books yet / prepared, waiting for a second accountant / returned with the reason) and one button: Prepare, Check and Post, Fix or View. The button opens the item in the existing, already-tested review panels on the same page (the VAT page panels are reused; tax setup parts are hidden here), so the two-person rule, audit and posting checks are unchanged. Filters: Show All / To Prepare / To Check and Post. New batch7-waiting.integration.test.ts (1 test). Unit 519 passed; integration 206 passed; typecheck and build pass. Not live yet.
- Next action: Put Batch 7 live, then rerun Part M on screen (prepare and post items through the new page with two accountants).

## 2026-12-26 21:29 WAT - Batch 6 live and retested: all 6 steps pass (one data note)
- PR 23 merged (602b13a); Railway deploy SUCCESS. Live retest on the TEST book (book 1). Step 145 (RT-47/RT-8): Owner added ledger lines 1012/1013/1014 (one per new bank 9/10/11) and 5040 Test Delivery expense, 5050 Test Operations expense (ids 29-33); a repeated code 1010 answered 409; the Senior Accountant (no configure right in Abuja) was refused. PASS. Step 152 (RT-49): with the old version the delivery payment now says 'This delivery cost needs a Delivery expense head. Approve a new VAT and cost setup version that names it'. A new VAT and cost version #3 (from 2026-12-26; Delivery 5040, Operations 5050, recoverable duty 1120) was prepared by the Owner, self-approval refused, approved by the Senior Accountant. A first attempt dated 2026-12-25 (version #2) was refused by the existing rule 'Choose a future effective date; posted history cannot be overwritten' and was cancelled. A N1 delivery payment (container RTCU1225007, bank 9, reference RT1226-B6-DELIVERY-POST-CHECK, payment id 16) was posted by two accountants to 5040 Test Delivery expense (journal 121). PASS. DATA NOTE: the four older delivery/operations test payments dated 2026-12-25 (ids 9, 10, 11, 13; 125,000 total) stay unposted: no version can start on that day because shipping costs were already posted on it, and the transaction-review path does not cover container payments. In real use, set the lines up before paying. Step 150 (RT-48): on a temporary test invoice (id 35, container RTCU1225001, then cancelled) a credit note and a write-off were refused with 'This invoice is not in the accounting books yet. Ask the accountant to post the invoice first'; posted invoice 32 passed the new check (refused only for the too-large test amount). PASS. Step 160 (RT-51, owner Q6): preview of invoice 35 under version #3 credits the N1,200,000 duty line to 1120 Recoverable client disbursements and only the N450,000 fee to 4000 income (nothing posted). Earlier duty already posted as expense stays as it was (history is not rewritten). PASS. Steps 12 and 30 (RT-4/RT-7): Owner added test branch RT1225 Apapa (id 6) to the TEST book (empty reason refused, second add refused 'already in this book', audit shows branch_linked); after giving the Owner a read right there, its opening balances page opens (before: 'Branch is outside this book'). PASS. Screens: Owner Access page shows 'Add a branch to this book'; VAT page shows 'Add a Ledger Line' and version #3 with the three new lines (screenshots docs/evidence/B6_*.png). Test accountants 35/36 switched on for the retest and off again.
- Next action: Batch 7: the posting screen (fix 28, RT-46), then rerun Part M on screen.

## 2026-12-26 21:21 WAT - Batch 6 programmed and tested: accounting book rules
- Code: (1) RT-48 credit notes and write-offs are refused with 'This invoice is not in the accounting books yet. Ask the accountant to post the invoice first' when the invoice's branch is in an approved book, the invoice is dated on/after the book start, and its invoice entry is not posted (new lib/invoice-book-guard.ts). (2) RT-49 the VAT and cost setup can name optional Delivery and Operations expense lines; once an approved version names them, those container payments post like Shipping and Terminal; without them the message says to approve a version that names them. (3) Owner Q6 / RT-51: an optional 'duty paid for customers' asset line (e.g. 1120 Recoverable client disbursements); when set, duty payments post to it instead of Duty expense, and the invoice's reimbursable duty line clears it instead of going to income. Versions without the new lines behave exactly as before. (4) RT-47/RT-8 'Add a Ledger Line' form on the VAT and Direct Expenses page (needs the configure right in every branch of the book; recorded in the accounting audit; repeated codes refused). Note: the plan said 'two-person rule'; adding a line uses the existing configure right plus audit, not a second approver; the lines only become active in postings through a two-person approved VAT/cost version. (5) RT-4/RT-7 'Add a branch to this book' card on the Owner's Accounting Access page (Owner only, reason required, one book per branch, audited). Tests: 5 new accounting database tests (3 fail on the old code; the other 2 check behaviour that already held); 519 unit and 205 database tests pass; typecheck and build pass. Not live yet.
- Next action: Put Batch 6 live, then retest steps 12, 30, 145, 150, 152, 160 on the live site.

## 2026-12-26 21:03 WAT - Batch 5 live and retested: all 5 steps pass
- PR 22 merged (80fe404); Railway deploy SUCCESS. Live retest (Lagos). Container RTCU1225001's Timeline now shows 28 steps instead of 1: verified, duty paid, the four desk releases, gate-in, final release, gate-out, stage moves and cost approvals (step 90 PASS). Submitting the empty Operations section on RTCU1225010 was refused with 'Enter at least one amount...' (step 104 PASS). With the Branch Admin switched on briefly (then off again), unlocking the approved Shipping costs on RTCU1225001 was refused: 'Only the Owner can unlock costs that were already approved'; shipping and terminal stay locked (step 107 PASS). A 1 naira shipping payment on RTCU1225007 (reference RT1226-B5-OVERBUDGET-CHECK, payment id 15) was recorded with the warning '... N20,001 over the budget (budget N80,000, paid N100,001)' (step 112 PASS). This 1 naira test payment stays in the test data. Editing branch 6 with isActive=true answered 'use the Reactivate action' and the branch stayed off (step 179 PASS). Note: one retest call first failed with 'Session expired' because a second Owner sign-in ends the first (the app allows one session at a time); it was redone.
- Next action: Batch 6 (accounting books rules, owner Q6) is next. It is the largest batch, so start it in a fresh step.

## 2026-12-26 20:59 WAT - Batch 5 built (sections, timeline, small fixes)
- Built and tested, not live yet. An empty cost section cannot be sent for approval: 'Enter at least one amount in this section before submitting it for approval' (RT-27). Owner Q5: approved costs can only be unlocked by the Owner; the Unlock button is hidden from others on approved sections (RT-28). The Container Payments answer now warns when a section is paid above its budget ('... is now N20,000 over the budget'), or when no budget was entered; the payment is still recorded, and the screen shows the warning (RT-31). The Timeline tab also shows the main steps from the Audit Trail: verified, duty paid, desk releases, stage moves (now with from/to stage names), gate-in/out, costs approved, sent back or unlocked. No money amounts are shown, and these rows cannot be deleted (RT-23). Also fixed: the Timeline answered for containers in other branches; it now checks the branch. Editing a branch with isActive=false now says 'use the Deactivate action' instead of answering OK and changing nothing (RT-57). The section sums moved unchanged into lib/section-charges.ts so both checks use them. New batch5-sections.integration.test.ts (5 tests) fails on the old code and passes on the new. Unit 519 passed / 3 skipped; integration 200 passed; typecheck and build pass.
- Next action: Put Batch 5 live and retest steps 90, 104, 107, 112, 179.

## 2026-12-26 20:43 WAT - Batch 4 live and retested: all 4 steps pass
- PR 21 merged (3df8881); Railway deploy SUCCESS. Live retest as Owner (Lagos). Customer-Linked upload for RT1225 Bad Payer Traders (agreed rate 250,000), 3 rows with one repeat: 2 created, the repeat listed as a duplicate. The container without a file price got 250,000; the one with 275,000 in the file kept it (steps 51 and 54 PASS). General upload: '  rt1225 over payer   PHARMA ltd ' linked to RT1225 Over Payer Pharma Ltd with its 300,000 rate; 'RT1226 Nobody Ltd' came back as not matched and was left unlinked at 0 (step 53 PASS). Upload page preview (nothing imported): first copy 'New', the later copy 'Duplicate in file', '2 new · 1 duplicate detected'. Customer template download has the AGREED CLEARING RATE column, and the upload help text names it (step 45 PASS). The 4 test containers (ids 59, 60, 62, 63) were deleted straight after; none left.
- Next action: Start Batch 5 (cost sections, timeline and small server fixes; owner Q5).

## 2026-12-26 20:39 WAT - Batch 4 built (uploads)
- Built and tested, not live yet. Container upload: price follows the hand-form rule. A price in the file is used when the uploader may set prices; otherwise the customer's agreed clearing rate (RT-16). General mode links each row to the branch customer whose name matches, ignoring capitals and spaces; unmatched names come back and are shown on the page (RT-15). Customer-Linked mode also fills the customer name. The preview keeps the first copy of a repeated row and marks only later copies 'Duplicate in file' (RT-14). The customer template and upload carry an AGREED CLEARING RATE column; a rate that is not a number is listed as an error (RT-11). New batch4-uploads.integration.test.ts (3 tests) fails on the old code and passes on the new. Unit 519 passed / 3 skipped; integration 195 passed; typecheck and build pass.
- Next action: Put Batch 4 live and retest steps 45, 51, 53, 54.

## 2026-12-26 19:18 WAT - Batch 3 live and retested: all 10 steps pass
- PR 20 merged (05bf38b); Railway deploy SUCCESS. The Branch Admin menu now shows Upload Data once, and the upload page opens. Test users 26, 27, 34 and 35 were switched off again (all four answered isActive false). Batch 3 is complete: all 10 retest steps PASS live.
- Next action: Start Batch 4 (container uploads).

## 2026-12-26 19:15 WAT - Batch 3 live (a990c09): all 10 steps pass; double menu link fixed
- PR 19 merged (a990c09); Railway deploy SUCCESS. Test users 26, 27, 34 and 35 were switched on for the retest. Nothing was saved: each check sent one empty field, so 400 means 'allowed', 403 means 'refused'. Branch Admin: shipping and terminal costs reached the 'Label is required' check (step 103 PASS); screens show Add Container (46), Container Payments, Overhead Expenses and Approvals stay open (123), invoice INV-202612-004 shows Raise Credit Note, Apply Deposit and Apply Credit (130); Upload Data opens (47). Accounts Officer: container-cost payment reached validation and its three data screens answered 200 (108); deposit reached validation (136); reversing a payment on INV-202612-004 refused 403, paid total unchanged at 510,000 (133); sidebar shows Container Payments and the page opens. Delivery user: paying refused 403; delivery figures show 12 deliveries with no clearing fee and no total revenue, Owner still sees money (173). Documentation user: container 48 has no Create Invoice button (68). All 10 steps PASS. Small flaw found: the Branch Admin menu listed Upload Data twice (the user also has 'can upload' on); fixed in the code, typecheck and build pass.
- Next action: Put the menu fix live, check it, switch the four test users off again, then start Batch 4 (uploads).

## 2026-12-26 19:08 WAT - Batch 3 built (who can do what)
- Built and tested, not live yet. Branch Admin: Add Container button shown (RT-12); may enter costs in every section of the branch (RT-26, server rule changed from Admin to Branch Admin); Container Payments, Overhead Expenses and Approvals screens open (RT-35); Apply Deposit, Apply Credit, Raise Credit Note and Reverse Payment buttons shown on invoices, and the Apply-to-invoice button on customer deposits (RT-39). Sidebar shows Upload Data only to people the upload page lets in (RT-13). Owner Q4: Accounts Officer may pay container costs (payment screen and its data opened to finance access, link added to the Accounts sidebar) and record customer deposits; removing deposits and reversing payments stay with the Branch Admin and above (RT-29, RT-40). Delivery figures hide the clearing fee and total revenue from users without price access (RT-56). Create Invoice and invoice links on the container page show only to users with finance (invoice) rights (RT-17). New batch3-access.integration.test.ts (4 tests) fails on the old code and passes on the new. Unit 519 passed / 3 skipped; integration 192 passed; typecheck and build pass.
- Next action: Put Batch 3 live and retest steps 46, 47, 68, 103, 108, 123, 130, 133, 136, 173.

## 2026-12-26 01:00 WAT - Batch 2 live and retested: all 8 steps pass
- PR 18 merged (879af84), Railway deploy SUCCESS. Retest as Owner (Lagos): a repeated customer name typed with different capitals and spaces was refused 409 (step 38 PASS). The bulk upload listed both repeated names as duplicates and created none (step 44 PASS). No new customers were made. With steps 6, 14, 76, 110, 121 and 134 already passing on e363382, all 8 Batch 2 steps PASS live. Note: the earlier retest created two customers by mistake (ids 22 and 23); both were deleted at once, and neither had containers or money. Lesson: tests for name checks now use names with 's' and extra spaces.
- Next action: Start Batch 3 (who can do what: owner Q4, hide money on the deliveries screen, Create Invoice button, Branch Admin screens).

## 2026-12-26 00:57 WAT - Batch 2 live (e363382): 6 of 8 pass; customer-name check fixed
- PR 17 merged (e363382); live in about 2.5 minutes. Live retest as Owner, every refusal before anything was saved: duty reference reused on RTCU1225010 refused 409 naming RTCU1225002 (step 76 PASS, no duty entry made); cost reference RT1225-CP-001 refused (step 110 PASS); invoice reference rt1225-rcpt-b1 refused naming INV-202612-004 (step 134 PASS); email RT.DOCS@EXAMPLE.COM refused 409 (step 14 PASS); repeated overhead category refused 409 (step 121 PASS); branch code rt1225a refused 409 (step 6 PASS). FAIL: a repeated customer name was still accepted by hand (step 38) and in the bulk upload (step 44). The two customers made by mistake (ids 22 and 23, no containers or money) were deleted straight away. Cause: in the database check, the space pattern was written so that it became the letter 's'; the local test name had no 's' in the compared part, so it passed. Fixed with a plain space pattern; the test now uses 'Steady Importers' and was shown to fail on the slip and pass on the fix. Unit 519 passed / 3 skipped; integration 188 passed; build passes.
- Next action: Put the customer-name fix live and retest steps 38 and 44.

## 2026-12-26 00:51 WAT - Batch 2 built (repeats refused, clear messages)
- Built and tested, not live yet. (1) Repeated bank reference refused (409 with a clear message) for duty payments (RT-18), container cost payments (RT-30) and invoice payments (RT-41), per branch, capitals and spaces ignored. A reference frees up again if its earlier payment was reversed, and one cost payment may still cover several containers in the same batch (new lib/payment-reference.ts). (2) The 'already exists' check was missed in 8 places because the database library wraps the error; new lib/db-errors.ts fixes users, branches, customer upload, overhead and container cost categories and the setup screen. So a repeated email (RT-5) or overhead category (RT-34) now gets a clear 409, not 'Server error'. (3) Owner Q3: a repeated customer name in a branch is refused by hand and on rename; the bulk upload lists names repeated in the file or already saved as duplicates (RT-9, RT-10). (4) Branch short codes must differ (RT-2). (5) Print tidy-up: the duty line no longer says '(no VAT)' twice. Tests: new batch2-duplicates.integration.test.ts (7 pass). Unit 519 passed / 3 skipped; integration 188 passed, 0 failed; typecheck and build pass.
- Next action: Put Batch 2 live and retest steps 2/6, 14, 38, 44, 76, 110, 121, 134 live.

## 2026-12-26 00:45 WAT - Batch 1 live (196661c) and retested
- PR 16 merged; Railway rebuilt in about 2.5 minutes. Live retest as Owner in Lagos: new draft for RTCU1225001 got the clearing line 450,000 (VAT) and a duty line 1,200,000 marked no VAT; VAT 33,750 = 7.5% of fees only; total 1,683,750 (step 126 PASS). Print and invoice page show 'Fees (VAT applies)', 'Reimbursable (no VAT)' and 'VAT (7.5%)' (step 128 PASS). Draft for RTCU1225004 used the container price 260,000, not the client rate 250,000 (step 138 PASS). After issuing the test invoice, the VAT summary for 26 Dec showed taxable 450,000, outside VAT 1,200,000, rate 7.5% on screen (step 142 PASS). Both test invoices removed afterwards (INV-202612-009 cancelled, the draft deleted); the 26 Dec VAT summary is back to 0. Small cosmetic slip found: the print shows '(no VAT)' twice on the duty line; fix goes with Batch 2.
- Next action: Batch 2 (repeated references and names, clear messages) plus the print tidy-up.

## 2026-12-26 00:40 WAT - Batch 1 built
- Batch 1 built (invoice VAT and price; RT-36, 37, 38, 43, 44). Each invoice line can be marked 'no VAT' (new column invoice_items.vat_exempt, plus invoices.vat_rate keeping the chosen rate; startup migration invoice_line_vat_exempt_v1 adds both safely, old lines count as taxable). New invoices add customs duty already paid as a separate 'reimbursable, no VAT' line (owner Q1; 'Add customs duty paid' tick on the Create Invoice box, on by default). VAT is worked out on taxable lines only; the invoice page, print and VAT rate show the true rate (7.5%) with 'Fees (VAT applies)' and 'Reimbursable (no VAT)'. The container price goes on the invoice; the agreed rate is used only when a container has no price (owner Q2). VAT summary and quarterly VAT reports keep no-VAT lines out of taxable turnover. Accounting: when no per-line codes are chosen, a 'no VAT' line takes the approved exempt code. Edit Line Item now loads the chosen line's values and has a 'No VAT on this line' tick. Tests: new invoice-vat.test.ts (5) and a duty-line integration test; the old price-rule integration test updated to the owner's new rule; two test tidy-up fixes (shipments) and the accounting test table gets the new column. Unit 519 passed / 3 skipped; integration 181 passed, 0 failed (local test database); typecheck and build pass. Not live yet.
- Next action: Put Batch 1 live (merge to master), then retest steps 125, 126, 128, 138, 142 live.

## 2026-12-26 00:27 WAT - Owner decisions Q1-Q6
- Owner accepted Q1-Q6 as recommended (duty auto-added as a no-VAT line; container price goes on the invoice; refuse repeated customer names in a branch; Accounts Officer may pay container costs and add deposits but not reverse payments; only the Owner unlocks approved costs; reimbursable duty goes to recoverable disbursements in the books) and gave a standing yes to build, check, put live and retest each batch in turn. Starting Batch 1.
- Next action: Build Batch 1 (invoice VAT and price), run checks, put live, retest steps 125, 126, 128, 138, 142.

## 2026-12-25 23:50 WAT - Batch fix plan written
- Owner asked for the section-4 faults to be planned so they are done batch by batch. Code checked (read only, no change). Batch plan written: `docs/FIX_PLAN_FROM_RETEST_2026-12-25.md` - Batch 1 invoice VAT and price; 2 repeated references and names; 3 who can do what; 4 uploads; 5 cost sections, timeline, small server fixes; 6 accounting book rules; 7 posting screen (fix 28, then rerun Part M on screen); 8 small notes the owner picks. 6 owner questions (Q1-Q6) with recommendations. RT-55 closed as BY DESIGN (owner decision D2: Terminal Managers see prices). RT-54 is an owner task (company details).
- Confirmed vs proposed: plan only; nothing built. Next action: Owner answers Q1 and Q2 and says yes to Batch 1 (invoice VAT and price); then build, check, go live (with owner yes), retest, and move to Batch 2.

## 2026-12-25 23:18 WAT - Retest Parts P
- Part P: record counts compared with the start (only test records added); 12 test users and 2 test branches switched off (nothing deleted); final report written (docs/REAL_LIFE_RETEST_REPORT_2026-12-25.md). Whole retest: 180 steps, 123 PASS, 29 FAIL, 28 NOTE. All money the app could record matches the hand workings; the trial balance matches on all 28 accounts. Totals so far: 123 PASS, 29 FAIL, 28 NOTE.

## 2026-12-25 23:16 WAT - Retest Parts O
- Part O: All 8 desk users are refused invoices, banks, users, customers, accounting, settings, overheads, schedules and P&L, and cannot create invoices; the Apapa user cannot see Lagos data; a user turned off mid-session is cut off at once; phone screens fit. Faults: Terminal Manager's container list shows prices although 'see prices' is off; delivery analytics gives every desk user the fees and revenue. Totals so far: 121 PASS, 29 FAIL, 27 NOTE.

## 2026-12-25 23:14 WAT - Retest Parts N
- Part N: All 32 report, print, accounting and desk pages opened without errors. Client statement, delivery report, aging and cash flow agree with the work done and with the real bank balances. Notes: cash flow labels a reversal as 'transfer', P&L mixes budgeted cost with actual revenue, prints still say company details not set. Totals so far: 116 PASS, 27 FAIL, 27 NOTE.

## 2026-12-25 23:10 WAT - Retest Parts M
- Part M: Accounts Officer prepared and the second accountant posted 50+ items (capital, transfers, deposits, receipts, 5 invoices with per-line tax codes, 11 duty payments incl. reversal, shipping/terminal costs, overheads, schedule payments) plus a manual accrual and a reversed journal. Two-person rule and return-for-correction work. Trial balance for 25 Dec matches paper on all 28 accounts and balances (42,597,250). Faults: no posting screen (known fix 28); invoice D adjusted before posting can never be posted; delivery/operations container costs cannot be posted; no way to add bank lines; duty billed sits in income. Totals so far: 111 PASS, 27 FAIL, 24 NOTE.

## 2026-12-25 23:04 WAT - Retest Parts L
- Part L: Invoices for all 4 customers. A paid from wallet + bank; B part-paid with a bounced payment reversed; C overpaid (app refused, split by hand into invoice + 55,000 wallet credit); D got a credit note, part-paid and was written off; a draft was deleted; receivables and aging match paper (4,134,250 owed; Operating bank 4,999,500). Faults: VAT charged on reimbursable duty (no 'no VAT' line) so prints show 2.0%/2.6% and the VAT report is wrong; invoice silently uses customer rate over container price; Branch Admin lacks Apply Deposit/Credit Note buttons; repeated payment reference accepted. Totals so far: 99 PASS, 24 FAIL, 21 NOTE.

## 2026-12-25 22:57 WAT - Retest Parts K
- Part K: Desk users entered section costs line by line; approve, reject with reason, correct and resubmit all worked; container 48 total 1,438,000 matches paper. Branch Admin paid container costs (Accounts Officer could not); payment schedules (approve, part-approve, reject, part and full pay, overdue) and overhead expenses (pay, part pay, top-up, schedule) all correct; banks match paper (Operating 1,522,000, Petty 85,000). Faults: Branch Admin cannot enter costs; empty sections can be submitted and approved; Accounts cannot pay container costs; repeated payment reference accepted; repeated category name gives Server error; Branch Admin is sent away from Container Payments, Overhead and Approvals screens. Totals so far: 89 PASS, 18 FAIL, 17 NOTE.

## 2026-12-25 22:52 WAT - Retest Parts J
- Part J: Delivery officer filled delivery details, could not close any job without the empty return date and container card (EIR) (screen and server both block it), then closed 8 jobs; Gate Security recorded empty gate-in/out; RTCU1225009 left with empty overdue and the 'overdue by 5 days' alert fired; delivery report total 3,150,000 matches paper; delivery user blocked from invoices and banks. No new faults. Totals so far: 76 PASS, 12 FAIL, 13 NOTE.

## 2026-12-25 22:50 WAT - Retest Parts I
- Part I: Accounts paid duty from the Duty Account (6,850,000 for 9 containers, one in two parts); Petty Cash refused for lack of money; reversal and re-pay worked and the bank came back to 150,000, matching paper. Transire, DO, TDO and Pull-out desks released all 9; wrong desks and out-of-order steps were refused. Terminal Manager and Gate Security took all 9 to Delivery with gate-in, examination (RTCU1225005 held, then released), final release and gate-out. Faults: duty reference reused on another container was accepted; Timeline tab shows almost nothing (Audit Trail has it all). Notes: no Hold button, My Tasks empty, negative-profit alerts count duty as cost. Totals so far: 68 PASS, 12 FAIL, 13 NOTE.

## 2026-12-25 22:41 WAT - Retest Parts H
- Part H: Documentation Officer saved progress without PAAR (job stayed), then entered PAAR, release date and duty for 9 containers (all moved to duty payment, total duty 6,850,000); idle container left; PDF and photo uploaded to the Documents tab. Note: desk user can open the full container page with a Create Invoice button (checked in Part O). Totals so far: 52 PASS, 10 FAIL, 7 NOTE.

## 2026-12-25 22:38 WAT - Retest Parts G
- Part G: 10 containers in Lagos (5 typed by the Owner, 5 uploaded by the Branch Admin from Excel and CSV), all linked to customers, priced, and verified by the Branch Admin as Verification Officer; repeated container refused; edit, print and B/L search work. Faults: Branch Admin cannot add containers by hand; Excel upload skips both copies of a repeated row (a container was lost until re-uploaded); General-mode upload does not link containers to customers with matching names; uploaded containers get price 0 instead of the customer's rate. Workarounds used: rename duplicate customers, link and price containers by hand. Totals so far: 46 PASS, 10 FAIL, 6 NOTE.

## 2026-12-25 21:58 WAT - Retest Parts E, F
- Parts E-F: Lagos TEST book ready (opening balances verified, December open); accountants can open their pages; Apapa branch cannot get a book (same blocker as step 12). 4 customers with agreed rates created by the Branch Admin; wallet deposits and repeated-reference refusal correct; wallet A 2,000,000 and Operating bank 5,050,000 match paper. Faults: same customer name accepted twice; bulk Excel upload created a repeated row (says 0 duplicates). Notes: bulk template has no rate column; new banks have no sub-accounts in the chart yet. Totals so far: 34 PASS, 6 FAIL, 5 NOTE.

## 2026-12-25 21:32 WAT - Retest Parts A, B, C, D
- Parts A-D: baseline taken; test branch RT1225 Apapa (id 6) made and set up; 12 staff users (ids 26-37) each land on their own desk; accounting rights given; 3 Lagos banks (9, 10, 11) funded and transferred, statements match paper. Faults: repeated branch short code accepted (step 6); no way to add a branch to an accounting book (step 12, launch blocker); repeated user email gives 'Server error' instead of a clear message (step 14). Notes: empty Notifications/Other Settings tabs still show Save; bank cards do not show balances. Totals so far: 22 PASS, 3 FAIL, 3 NOTE.

## 2026-12-25 21:16 WAT - Real-life retest planned
- Owner wants a detailed real-work retest before the tidy-up, with everything documented. Plan written (16 parts, ~184 steps). Waiting for yes.

## 2026-12-25 21:11 WAT - Step 1 on hold; tidy-up checked
- Owner put email/WhatsApp/AI on hold. Tidy-up needs a planned clean start; proposed doing the full retest first, tidy-up last. Waiting for owner.

## 2026-12-25 19:12 WAT - Stage 8 step 1 checked
- Email works (3 alert emails accepted 09:00 WAT); AI connected; WhatsApp not set up and Head Office sender set to 'own'. Waiting for owner.

## 2026-12-25 17:06 WAT - Stage 7 live and checked
- PR 15 merged (98258bb). All 4 screen fixes look right on the live site. Stages 1-7 done. Next: Stage 8 check.

## 2026-12-25 16:08 WAT - Stage 7 built
- 4 screen-only fixes built; typecheck/tests/build pass. Waiting for go-live yes.

## 2026-12-24 19:15 WAT - Stage 7 checked
- 4 small screen fixes proposed (7.1, 7.2, 7.4, 7.5); 7.3 by design. Waiting for owner.

## 2026-12-24 18:38 WAT - Stage 6 live and retested
- PR 14 merged (8553ac3). Live: overdue card matches tab, stuck count correct, wallet correct, client rate auto-fills. All pass. Next: Stage 7 check.

## 2026-12-24 18:30 WAT - Stage 6 built
- Owner approved all fixes plus auto-fill. Built 6.1-6.4 and 6.8; all local tests pass (179/179 integration). Waiting for go-live yes.

## 2026-12-24 16:32 WAT - Stage 6 checked
- 3 real faults (6.1, 6.2, 6.3), 1 owner choice (6.4), 3 no-change (6.5-6.7), test-only fix (6.8). Plan proposed; waiting for owner.

## 2026-12-24 16:05 WAT - Stage 5 Branch Admin retest passed
- Branch One switched on briefly with owner's yes, then off again. Branch Admin: Duty Payments, Overhead, prices all pass; no hidden 403s. Stage 5 fully retested. Next: Stage 6 check.

## 2026-12-24 10:32 WAT - Stage 5 live and retested
- PR 13 merged (2a8b482), Railway SUCCESS. Live: 5.1, 5.2, 5.3, 5.5 (desk) pass. 5.4 Branch Admin not testable (its branch is off). My retest mistake created a ₦1 TEST transfer (id 6). Waiting for owner on both.

## 2026-12-24 00:05 WAT - Stage 5 built
- Owner approved Stage 5 with Q8/Q9 yes. All five parts built; local tests pass (13 new). Old tests that paid from empty test banks now fund them first. Commit 7ddef7f. Go-live held by a safety check; waiting for the owner's allow.

## 2026-12-23 23:39 WAT - Stage 5 checked
- Plan for 5.1-5.5 written. Questions Q8 (Branch Admin sees Duty Payments / Overhead?) and Q9 (Branch Admin sees prices?). Waiting for owner.

## 2026-12-23 22:19 WAT - Stage 4 live: PASS
- All 12 prints use the Company Profile; WRITTEN OFF, wording and VAT rate fixed; app name in menu, tab and login. Duplicate Save button found and fixed (PR 12). TEST profile cleared. Owner to type real details. Next: Stage 5.

## 2026-12-23 22:08 WAT - Stage 4 built
- Owner said build and go live. Company Profile (Settings tab, owner only) feeds all 11 prints and the app name; written-off label, wording and VAT rate fixed. Tests pass. Going live.

## 2026-12-23 19:11 WAT - Stage 4 checked
- 11 prints hard-code made-up names; no company details stored. Plan: Company Profile in Settings (owner), shared print header, app name everywhere; plus labels (written off), wording (receipt, deposit, credit note), real VAT rate. Waiting for yes.

## 2026-12-23 18:04 WAT - Step 68 PASS; Stage 3 complete
- Owner chose A. Tiny accrual by two people, then reversal: PASS. Accounting retest 68-73 done (invoice 25 left out). ft.accounts off. Next: Stage 4.

## 2026-12-23 18:02 WAT - Is option A the standard?
- Explained: the rules behind A are standard practice; the 1.00 entry is only a test. Waiting for yes.

## 2026-12-23 18:01 WAT - Recommendation A
- Owner asked A or B; recommended A (keep the lock; profit already matches; no new code). Waiting for yes.

## 2026-12-23 17:56 WAT - Unlock not possible
- Owner approved a one-off unlock of 4000/6100; the code allows no change to an approved classification. Nothing changed. Options A (leave invoice 25 out, tiny accrual for step 68) or B (new reclassification workflow) put to owner.

## 2026-12-23 11:44 WAT - Fix 46 live; accounting retest mostly PASS
- December 2026 opened from the page. 17 items posted by two people; reports match paper except invoice 25 (sales/bad debt; profit matches). Invoice 25 journal refused: 4000 and 6100 locked against manual journals. Waiting for owner choice.

## 2026-12-23 11:38 WAT - Step 3.3 built
- Owner: proceed (yes to 3.3 + live; option (a) for fix 47). Accounting months routes + page section built, 9 tests pass. Going live.

## 2026-12-22 22:45 WAT - Step 3.2 blocked
- Dry run good for most items; real run stopped: no open December month. New fix 46 (no screen to open/close months) and fix 47 (changed invoices cannot be entered). Nothing posted. Proposed step 3.3 for fix 46; fix 47 needs owner choice.

## 2026-12-22 22:20 WAT - Fix 28 live: PASS
- Accounting Access page live (9d0e3da). Owner gave ft.accounts read + prepare on the Lagos test book from the page (201, 201; shown in history). Time labels in records had drifted ahead of the real clock; corrected newest two and added a note (git commit times are true). Next: step 3.2 retest of 68-73.

## 2026-12-22 21:58 WAT - Stage 3.1 built
- Owner said proceed. Accounting Access routes + owner-only page built and tested. Going live; then retest steps 68-73.

## 2026-12-22 16:29 WAT - Stage 3 checked
- Rights code exists but no screen. Plan: owner-only routes + "Accounting Access" page to give/remove rights with a reason (all recorded). Then retest steps 68-73. Waiting for yes.

## 2026-12-22 23:20 WAT - Step 2.3 live and retested
- Live (ea5aba0). Owner view: Lagos settings shown, save works, All branches shows the pick-a-branch message. PASS. Delivery Report lists the delivered test job (step 79 PASS). Stage 2 complete.
- Next action: owner picks the next fix-plan item.

## 2026-12-22 23:05 WAT - Step 2.3 built
- Owner said yes. Branch Settings uses the shared helper; clear message on All branches. Going live.

## 2026-12-22 22:50 WAT - Step 2.3 checked
- Branch Settings page doesn't tell the server which branch the owner picked, so it says "No branch assigned". Plan: use the shared request helper; clearer message on All branches. Waiting for yes.

## 2026-12-22 22:30 WAT - Fix 45 live and retested
- Live (d2bdeeb). Test job 47 moved to Delivery: job page close button greyed with reason, turned on after return date + container card. Delivery delay reason saved and shown (fix 42). PASS.
- Next action: owner's yes for step 2.3.

## 2026-12-22 22:05 WAT - Fix 45 built
- Owner said yes. Job page Mark as Closed greyed with the reason until return date + container card number. Going live.

## 2026-12-22 21:55 WAT - Mark as Closed still showing (fix 45)
- Owner: the button still shows. Found on the job page (desk is greyed). Server already refuses. Proposed: grey it with the reason. Waiting for yes.

## 2026-12-22 21:40 WAT - Fixes 43 + 44 live and retested
- Live (fa55249). Note typed in the browser on job 46 stays after reload and is in the history. New test job 47 verified with the stage time set. Both PASS.
- Next action: owner's yes for step 2.3.

## 2026-12-22 21:20 WAT - Fixes 43 + 44 built
- Owner: fix 43 and 44, then go live. Save Changes now uses PATCH (saves the note); Verify sets the stage time. Tests pass. Going live.

## 2026-12-22 20:55 WAT - Fixes 38-42 live and retested; fix 43 found
- Live (9c55c85). PASS: note cleared on stage change with history; closed job box hidden and locked; days in stage correct. Delivery delay reason box not clicked live.
- Found: Stage Actions Save Changes never saved the note (sent to the wrong address) - fix 43 (High, older). Verify step doesn't set stage time - fix 44 (Low).
- Next action: owner's yes for 43 + 44.

## 2026-12-22 20:25 WAT - Fixes 38-42 built
- Owner: fix all five, then go live. Built: closed job box hidden + server lock; follow-up note cleared on stage change with history; AI label; days in stage from stage entry; delivery delay reason. Tests pass (same 2 old failures).
- Next: go live and retest.

## 2026-12-22 19:45 WAT - Stage Actions box check
- Owner asked if Stage Owner / Next Action / Due Date / Delay Reason fit the delivery work. Checked read-only.
- Fits in principle; Delivery stage uses its own box. 5 faults proposed as fixes 38-42 (closed job still editable, delay reason carries over, shared stage owner name, days-in-stage resets on save, no delay reason in Delivery Execution). Nothing changed.
- Next action: owner decisions on 38-42.

## 2026-12-22 19:20 WAT - Fix 37 done: uploads work again
- Owner said yes. Storage secret on Railway replaced with the bucket's real one (not shown or saved). App restarted fine.
- Retest: container card upload as the transport test user 201, file opens 200. PASS.
- Note: upload the card before Mark as Closed; closed jobs hide the Delivery Execution box.
- Next action: owner's yes for step 2.3 (fix 3).

## 2026-12-22 18:40 WAT - Steps 2.2 + 2.2b live and retested; fix 37 found
- PR 4 merged (`e6458f5`), deployed. Live retest on job 45 as the Delivery & Transport test user: delivery date auto-saved, close refused (Delivery user and admin), desk button greyed, return details saved, close then worked. All PASS.
- Container card upload failed 500: storage secret key on Railway does not match the bucket. All document uploads are affected. Recorded as fix 37 (High). Proposed: copy the bucket's real secret into the app's setting. Waiting for owner's yes.
- Next action: owner's yes for fix 37.

## 2026-12-22 18:05 WAT - Container card upload added
- Owner: transport users (Delivery & Transport role) key in and upload the container card.
- Added "Container card (EIR)" document type and an upload button in Delivery Execution; tested.
- Owner said go live after adding it. Next: merge, deploy, live retest.

## 2026-12-22 17:40 WAT - Steps 2.2 + 2.2b built (not live)
- Owner explained EIR = "container card" and approved the EIR number as required to close.
- Built: auto delivery date; close refused until return date + container card number (admins too); Empty Gate-Out no longer counts as returned; two new optional columns; Delivery Execution boxes; desk button greyed with reason.
- Tests: 5 new (fail on old code, pass now); 2 older tests updated to the new rule; same 2 old failures 6A/6C.
- Owner asked for a container card file upload; proposed adding a "Container card (EIR)" type to the existing Documents tab. Waiting for yes.
- Next action: owner's yes to go live; decide on the upload.

## 2026-12-22 16:55 WAT - Owner correction on closing
- Owner: empty back at the terminal is not closing; only return to the shipper (shipping line) closes the job.
- Plan corrected (not done): terminal empty gate events no longer count as returned; closing needs "returned to shipping line" date + EIR number recorded by Delivery.
- Next action: owner's yes to the corrected plan.

## 2026-12-22 16:45 WAT - Steps 2.2 + 2.2b check
- Owner said yes to 2.2 and 2.2b.
- Found: "Mark as Closed" closes with no check; "Delivered" saves no date unless typed; no place or paper number for the empty return.
- Proposed (not done): auto delivery date; refuse closing until empty return recorded; greyed close button with reason; "Empty returned to" and EIR number fields (small database change).
- Next action: owner's yes.

## 2026-12-22 16:20 WAT - Step 2.1 live and retested
- Owner said put 2.1 live.
- Done: pull request 3 merged (f2f0080), deployed. Fresh test job FTCU1222001 walked through the desks: Gate screen named the missing release, Terminal Manager's "Move to Gate-In" worked without an Admin, Security recorded Gate-In. Test users switched on for the retest, then off again.
- Next action: owner's yes for 2.2 and 2.2b.

## 2026-12-22 15:50 WAT - Step 2.1 done in code
- Owner approved the 2.1 plan.
- Done: desk list keeps the real stage; Terminal button "Move to Gate-In" uses the proper door; job listed once; Gate screen follows the server rule and names missing releases; new Terminal Manager test; local checks pass (same 2 old failures).
- Not done: not live; live retest with a fresh test job.
- Next action: owner's yes to go live.

## 2026-12-22 15:20 WAT - Step 2.1 check
- Owner said start Stage 2 with 2.1.
- Found: desk list labels a released job "gate_in" while it is really at Transire, so the Terminal button asks to skip stages (refused); Gate screen rule stricter than the server's.
- Proposed (not done): real status kept; "Move to Gate-In" button uses the proper server door; Gate screen follows the server rule and names missing releases.
- Next action: owner's yes.

## 2026-12-22 14:55 WAT - Steps 1.4 + 1.5 live; Stage 1 complete
- Owner said put 1.4 and 1.5 live.
- Done: pull request 2 merged (2f940ae), deployed; c26 repaired (not paid 1 -> 0); typed Duty Paid ignored live; notices and locks seen on both screens.
- Stage 1 complete (fixes 26, 27, 29, 21, 34, 36).
- Next action: owner's yes to start Stage 2, step 2.1.

## 2026-12-22 14:25 WAT - Steps 1.4 + 1.5 done in code
- Owner approved the plan.
- Done: server ignores typed Duty Paid / Not Paid and works Not Paid out; Customs payments no longer change Duty Paid; duty lines read-only with a link on both pages; 3 new tests (fail on old code, pass now); local checks pass (same 2 old failures).
- Not done: not live; c26 repair and live retest after going live.
- Next action: owner's yes to go live.

## 2026-12-22 13:55 WAT - Step 1.4 check; plan for 1.4 + 1.5
- Owner said start the duty-not-paid check, then remove duty from Container Payments.
- Found: Duty Paid / Not Paid can be typed by hand; Customs payments on Container Payments add to Duty Paid (new fix 36); live c26 shows 1 unpaid wrongly. No Customs payments exist live.
- Proposed (not done): duty paid changes only on the Duty Payments page; read-only duty lines with a link; re-save c26 after going live.
- Next action: owner's yes.

## 2026-12-22 13:30 WAT - Stage 1 fixes 26, 27, 29 live and retested
- Owner asked if 1.1 was live (it was not; none were), then said put 26, 27, 29 live.
- Done: pull request 1 merged to master (b61d6db); Railway deployed it; live retest on job 41 passed (customs paid 250,000; report budget 370,000 not 620,010; Customs box 250,000 not 500,000; no minus sign). Test steps 52 and 81 now pass.
- Next action: owner's yes for step 1.4 (fix 21 check) and 1.5 (fix 34).

## 2026-12-22 13:05 WAT - Steps 1.2 and 1.3 done in code
- Owner said continue with 1.2 and 1.3.
- Done: Customs box no longer adds Duty Paid / Not Paid (container page and Container Payments page); reconciliation report budget counts only real costs (was 500,148 instead of 250,000 in the test). Checks pass locally (same 2 old failures).
- Not done: not live, no live retest.
- Next action: owner's yes to put Stage 1 fixes 26, 27, 29 live, then live retest.

## 2026-12-22 12:40 WAT - Step 1.1 (fix 26) done in code
- Owner approved the plan and the delivery/closing rule; asked if all is recorded (yes: PROJECT_STATE and this session summary).
- Done: duty payments now count as Customs paid on the container summary and reconciliation; new automated test; typecheck, unit tests, database tests (2 old failures, not caused by this) and build checked locally.
- Not done: not live yet (needs the owner's yes to merge into master), no live retest.
- Next action: owner chooses live now or after 1.2 and 1.3.

## 2026-12-22 12:05 WAT - Owner decisions Q1, D3, D4, D6; accounting procedure
- Decided: duty only on the Duty Payments page (fix 34); block bank overdrafts (fix 18); job closes only after empty return to the shipper (new fix 33); old test user 18 turned off (done).
- Proposed, not yet approved: delivery date saved at Delivery desk; accounting "two keys" procedure (docs/ACCOUNTING_PROCEDURE_PROPOSAL_2026-12-22.md).
- Next action: owner confirms the proposals and says yes to step 1.1.

## 2026-12-22 11:35 WAT - Owner answers D1, D2, D5
- Decided: Company Profile settings for all prints and app name (D1); prices for Admin, Terminal Manager and Accounts plus a tick option (D2); keep test deposit (D5).
- Explained again in plain words: Q1, D3, D4, D6, D7 (not yet answered). Fix plan steps 4.1 and 5.3 updated. No code changed.

## 2026-12-22 11:15 WAT - Developer's questions before fixing
- Owner invited questions. Asked Q1 (where duty is paid, needed for fix 26) and D1-D7. No decisions yet.
- Next action: owner answers.

## 2026-12-22 11:05 WAT - Fix plan for all faults
- Owner asked for a plan for all the fixing, done step by step. Wrote docs/FIX_PLAN_2026-12-22.md after read-only code checks. Proposal only; nothing built.
- Order: owner decisions first, then wrong money (26, 27, 29, 21), stuck jobs (17, 30, 3), accounting rights (28) plus owed retest, prints, safety rules, checks, tidy-ups, then email/WhatsApp/AI and a full retest.
- Next action: owner approves and says yes to step 1.1 (fix 26); answers D1-D7.

## 2026-12-22 10:35 WAT - Full live test finished (Part P)
- Discussed: owner chose to leave posting until fix 28 and go on to Part P. Confirmed done live.
- Results: 83-89 PASS. Whole test: 84 PASS, 4 FAIL (8, 42, 52, 81), 2 BLOCKED (68-69), 1 not done (67).
- Done with owner's earlier agreement: test users 19-25 and branches 4-5 turned off; nothing deleted.
- Report written: docs/FULL_E2E_TEST_REPORT_2026-12-21.md. Fix list 32 items (new: 32, branch-admin page/server mismatch).
- Next action: owner chooses which fixes to start.

## 2026-12-22 09:40 WAT - Will the posting retest be remembered?
- Owner asked if the developer will remember to rerun steps 68-73 after fix 28. Explained that memory lives in the records, not in the assistant.
- Recorded the retest in START HERE, fix 28 and the test plan. Not yet decided: option A or B.
- Next action: owner's choice, then Part P.

## 2026-12-22 09:25 WAT - Full live test Part N-O (accounting and reports)
- Discussed: owner said continue with Part N-O and fix step 52 later. Confirmed done live, read-only; nothing proposed was built.
- Results: 66, 70-80, 82 PASS (70-73 for the book as it stands); 81 FAIL (reconciliation budget 620,010 vs 370,000); 67 already done in October; 68-69 BLOCKED.
- Decision needed: posting needs a second accounting user and there is no screen to grant rights (fix 28). Options (A) new password for old test user 16, or (B) wait for the fix.
- Evidence limit: the book does not yet hold any Part D-M money, so "book matches paper" is not proven; the operational P&L and cash flow do match paper.
- Next action: owner picks A or B; then Part P.

## 2026-12-22 08:15 WAT - Full live test Part I-M (payments, approvals, invoices, wallet, credit note, write-off, expenses)
- Discussed: owner said "Proceed with part i-m". Confirmed done live; nothing proposed or changed in code.
- Results: steps 49-51, 53-65, 60a, 60b PASS; step 52 FAIL (duty paid on the Duty page is not counted as paid out on the container money summary; staff view shows customs 500,000).
- New faults 23-27: duplicate deposit reference allowed; wallet balance looks wrong; invoice print wording; duty not in "disbursed"; Duty + Duty Paid added in staff view.
- Evidence limit: the TEST ONLY accounting book was not checked in this part (that is Part N).
- Data left for owner decision: an extra 50,000 test deposit (id 7, same reference as id 8).
- Next action: owner OK to start Part N-O.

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
- **Owner request:** keep a record of every fault to fix after the test. Done: [docs/FIX_LIST_FROM_TESTS_2026-12-21.md](../FIX_LIST_FROM_TESTS_2026-12-21.md) now holds 16 items (review problems plus test finds), each OPEN, TO CHECK or OWNER DECISION. Nothing is fixed yet.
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
- **Written:** [docs/FULL_E2E_TEST_PLAN_2026-12-21.md](../FULL_E2E_TEST_PLAN_2026-12-21.md), 89 numbered steps to be done one by one, each with a result column. NOT started.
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

