# Live End-to-End Test Register

## 2026-12-29 14:59 WAT - Menu folder and theme box fix LIVE (PR 38, `9d53119`)
- Owner said 'Yes, fix both' after the video. The side-menu folder that holds the open page can now be closed (it shows again when you go to another page), and the theme box closes by itself once a theme is chosen. Code `dc41c25`, PR 38 merged `9d53119`, Railway SUCCESS, health ok. Checks: type check, build, preview and live check as Owner on a laptop-size screen: Home folder closed on Dashboard and reopened; after leaving and coming back it shows open again; theme box closed right after choosing Clean light; set back to Glass; 0 page errors. Evidence: docs/evidence/2026-12-29-menu-theme-live-check.json

## 2026-12-29 14:21 WAT - Tasks fix LIVE (PR 37, `55d1082`): only managers give tasks; My Tasks for everyone
- Owner said yes with the recommended answers. Only the Owner, Admin or Branch Admin gives, moves or deletes tasks (server refuses others); staff add reminders for themselves only; the person given a task changes only its status (Pending, In Progress, Completed) and note; the giver gets a 'Task done' alert; task created/moved/done/deleted go on the job history; My Tasks in every staff menu with an open count; Tasks box has quick titles, 'Give to a person', 'Given by', and is also on the job page. Code `f10cc74`, PR 37 merged `55d1082`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 225 database tests (6 new). Live on TEST job 31: Owner gave 'Verify this job' to the test delivery officer; test accountant could not give, change or delete it but could add and delete her own reminder; task showed only in the delivery officer's My Tasks (menu count 1); title change and cancel refused for her; she marked it Done on screen; Owner got 'Task done' alert; Owner job page box checked; test task deleted; users 34/35 switched back off. Evidence: docs/evidence/2026-12-29-tasks-fix-live-check.json

## 2026-12-28 22:07 WAT - Hold button LIVE (PR 36, `96eac9c`): Put on Hold / Lift Hold at Examination
- Owner said yes with the recommended answers (Examination only; block Final Release; warn after 3 days; reason list as drafted). Put on Hold (reason, note, optional expected date) and Lift Hold (note) for the Terminal Manager desk, Admins and the Owner; Final Release, Delivery and Close refused while held; red ON HOLD label with days on the desk, job pages, container list and Pipeline; hold history; app alerts to the Owner and branch Admins; Home warns after 3 days or a passed expected date. New table container_holds (start-up, no old data changed). Code `b5b7aba`, PR 36 merged `96eac9c`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 219 database tests (8 new). Live on TEST job 31 E2ER260907 (moved Gate-In to Examination by the test Terminal Manager): hold put on, second hold and empty note refused, Final Release refused for the Terminal Manager and the Owner, label on all 5 screens with 0 errors, lifted with the on-screen button, history and both app alerts seen; job left at Examination; user 32 switched back off. Home 3-day warning covered by a database test only. Evidence: docs/evidence/2026-12-28-hold-button-live-check.json

## 2026-12-27 21:51 WAT - Bank lines fix LIVE (PR 35, `f5a7708`): one ledger line per bank
- Owner said yes with the 3 recommended answers. The Owner links each bank to its own line on Accounting Access (reason, audited, no sharing, no VAT/duty lines, locked once used); bank payments fill that line by themselves and any other line is refused; a bank with no line cannot be prepared; reversals of older entries keep their original lines; a books-against-banks table shows each bank's app money, books money, gap and items not posted. New table accounting_bank_links (start-up, no old data changed). Code `1588a14`, PR 35 merged `f5a7708`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 211 database tests (3 new). Live on the TEST book: banks 9/10/11 linked to 1012/1013/1014; shared line, VAT line, empty reason and wrong line refused; a N1 Zenith deposit (deposit 13) posted by two test accountants (review 56, journal 124) landed on 1012. Old test money stays on 1010, so gaps show; accountants 35/36 switched back off. Evidence: docs/evidence/2026-12-27-bank-lines-live-check.json

## 2026-12-27 21:22 WAT - Owner asked to check every accounting book page (read-only, nothing changed)
- All 10 book pages open with no errors. General Ledger agrees with Trial Balance on all 33 accounts; all 123 journals balance; Balance Sheet and Management Accounts agree; all 7 manual journals and every posted item are in the ledger; VAT page agrees with the ledger. Points: opening balances were checked but are all zero and never posted; Statement of Affairs is a separate valuation (by design); no month closed yet; payments from the new banks go into one general bank line (confirmed); branch 1 is in no book; items still wait to be posted. Evidence: docs/evidence/2026-12-27-accounting-all-book-pages-check.json

## 2026-12-27 20:57 WAT - Phone Money tab opens Banks LIVE (PR 34, `b44b360`)
- Owner said yes: the phone Money button opens Bank Management instead of Invoices; anyone who cannot open Banks gets Invoices, then the first money page. Phone bar only; side menu unchanged. Code `2c85110`, PR 34 merged `b44b360`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests; live Owner PASS; Delivery and Accounts staff have no Money tab (unchanged), 0 errors, both switched back off. Evidence: docs/evidence/2026-12-27-money-tab-live-check.json

## 2026-12-27 20:27 WAT - Batch UI-F LIVE (PR 33, `c3d3dec`): plain words on every page
- Owner said yes: fix the wording, remove what is not useful. Changed words and small layout only (no money, data or permission change) per `docs/WORDING_REVIEW_2026-12-27.md`: My Tasks rewritten (plain words, no clutter when empty, Owner/Admin see 'Needs your attention', right link names); container page developer notes removed and plain labels; desk updates shown as 'Transire: person in charge changed'; Home long notes folded; Users migration box removed and roles in words; empty Settings tabs hidden; accounting, report, finance and desk pages given plain top lines with long notes folded; old UI check scripts updated. AI pages untouched (owner decision pending). Code `4b3f1b7`, PR 33 merged `c3d3dec`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests; live Owner 13/13 PASS; live Delivery staff PASS (user 34 on, checked, off). Evidence: docs/evidence/2026-12-27-uif-words-live-check.json

## 2026-12-27 19:49 WAT - Batch UI-E LIVE (PR 32, `43391ec`): back arrow goes back to where you came from
- Owner said yes, and stressed: back must return to whichever page you came from, not one fixed page. Built `lib/back-nav.ts` (numbers each page change, so the app knows if there is an earlier page; if not, e.g. opened from a link, it goes one step up; leaving sign-in starts fresh), a back arrow in the top bar of every page (hidden on the home page when there is nowhere to go back to), and switched the 6 existing in-page arrows (bank, client, invoice, container, job, cash flow) to the same behaviour. Code `9001bb1`, PR 32 merged `43391ec`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests pass; 12 phone journeys PASS on preview and live (incl. the owner's video path Home -> bank -> back -> Home, opened-from-link, after reload); Delivery staff live PASS (test user 34 on, checked, off). Evidence: docs/evidence/2026-12-27-uie-back-arrow-live-check.json

## 2026-12-27 16:22 WAT - New look Batch UI-D LIVE (PR 31, `9b84102`): phone fixes for overlapping words and numbers
- Owner said proceed. Looks only. Dashboard Berthing Overview: ETA date on its own line on phones (it was printed over the client name); VAT box full width. Bank list: buttons under the bank on phones. Reports: branch badge on one line. Client wallet: 2 boxes per row. Reports and Cash Flow amounts smaller on phones. Bank detail: CSV/Print under the name. Code `0edd47e`, PR 31 merged `9b84102`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit, 208 database tests pass; 50-page phone sweep on preview; live phone check of 6 pages PASS (no text spilling; remaining flags are '...' names and scroll boxes). 2 extra live screenshot sign-ins timed out (likely sign-in rate guard); stopped. Evidence: docs/evidence/2026-12-27-uid-live-check.json

## 2026-12-27 14:32 WAT - New look Batch UI-C LIVE and checked (PR 30, `8894a36`); new look finished
- Looks only. Light themes: page status colours made for dark backgrounds (amber-400, emerald-400, zinc-400 ...) swap to Tailwind's darker shades in one place (`index.css`, `html.light` only). Phone: Delivery and Terminal Manager job cards put buttons under the details; Documentation header wraps; Accounting Access table scrolls; Reports ledger cards wrap and stay inside the screen; bank detail amounts no longer cut off. Code `00a1f4c`, PR 30 merged `8894a36`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests pass; automatic sweep of 50 pages (Clean light computer, Glass phone) with nothing cut off and no faint text left on Clean light; Warm on 4 pages. Live: Owner Clean light 5 pages and phone 4 pages PASS; Delivery and Terminal Manager phone PASS (test users 34, 32 switched on, checked, switched off). Small remaining: bank name squeezed beside buttons on the bank detail page on phone. Evidence: docs/evidence/2026-12-27-uic-live-check.json

## 2026-12-27 14:07 WAT - New look Batch UI-B LIVE and checked (PR 29, `7bcf972`)
- Looks only (no server, database, money or permission change). Dashboard: greeting with first name; 'Needs your attention' (verification for branch members, approvals for managers, money past its due date only with finance access, then top alerts); 'Where the jobs are' stage bars with a note that one job can be at several desks at once; 'Money in the banks' heading; all old dashboard cards and views kept below. Phone bottom bar from the same menu rules. Code `cdd8338`, PR 29 merged `7bcf972`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests pass. Live: Owner desktop and phone PASS; Accounts staff bar My desk/Books/More and Delivery staff bar My desk/More PASS (test users 35, 34 switched on, checked, switched off). Found for UI-C: Delivery desk job card buttons overflow on phone. Evidence: docs/evidence/2026-12-27-uib-live-check.json

## 2026-12-27 13:49 WAT - New look Batch UI-A LIVE and checked (PR 28, `3ee8758`)
- Looks only (no server, database, money or permission change). Four themes with Glass as default and a theme picker; 7-folder menu with every access rule copied unchanged (`use-nav.ts`); smaller search (Ctrl K) that also opens pages by name; Glass login; tables and form boxes on a darker panel in Glass; printed pages stay white. Code `db1108f`, PR 28 merged `3ee8758`, Railway SUCCESS, health ok. Checks: type check, build, 519 unit tests (3 skipped), 208 database tests all pass; local preview in all 4 themes and phone. Live: Owner menu, picker and page search PASS; staff Delivery, Accounts, Terminal Manager menus match today's rules (test users 34, 35, 32 switched on, checked, switched off). Known: some yellow text pale on the 2 light themes, fixed in UI-C. Evidence: docs/evidence/2026-12-27-uia-live-check.json

## 2026-12-27 00:42 WAT - Batch 9 live and retested: four bigger fixes pass on the live site
- PR 27 merged (a6d928b); Railway deploy SUCCESS; health ok. RT-19: with N1 unpaid duty put on the idle test job RTCU1225010 (container 52), the Transire desk card showed a red 'Duty not paid: N1' chip; duty then set back to 0 (pipeline dutyNotPaid 0 again). RT-24: Terminal Manager (rt.tmanager) My Tasks now shows 'Jobs waiting on your desks: Terminal Manager desk 2 waiting' (two old E2E jobs at gate in); Delivery (rt.delivery) shows 'Delivery desk 2 waiting' (FTCU1222003, RTCU1225009). Both users switched off again. RT-42: on old test invoice 15 (balance N400) a N500 payment without the tick was refused with the new message; a N401 payment with the tick paid the invoice (paid, N1,000) and saved N1 as customer deposit #13 (RT1227-B9-OVERPAY-CREDIT, RT1225 Operating Bank). RT-53: P&L print opens on Actual Paid with the short 'How to read this' note; Dec 2026 all branches: net revenue 10,259,522.42, cost of sales 7,713,002.00, gross profit 2,546,520.42, net 850,270.42. LIMIT: the live RT1225 invoices 26-32 were made before batch 1 with hand-typed duty lines (VAT charged), so they still count as sales and their duty stays as Customs cost (7,100,000 in Dec); standard no-VAT duty lines are left out, proven by the integration test, not observable live without a new invoice. Small wording note: the refusal says tick 'Keep the extra as customer credit' while the box reads 'If the customer paid more than the balance, keep the extra as the customer's credit'. Screens: docs/evidence/B9_duty_chip.png, B9_pl_print.png, B9_mytasks_tmanager.png, B9_mytasks_delivery.png. Evidence: docs/evidence/2026-12-26-batch9-live-retest.json

## 2026-12-26 21:58 WAT - Batch 8 live and retested: all small notes pass
- PR 26 merged (f4d3251); Railway deploy SUCCESS; health ok. Live checks (Owner, Lagos): RT-45 /ar and /credit-notes open /accounts-receivable. RT-32 Payment Schedules opened straight on 'Overdue Schedules (3)' with the list showing (Today has 0). RT-33 a N1 test schedule (#26, created and cancelled straight away by me) answered with the requester's real name on create and on cancel, not 'Unknown'. RT-6 bank cards show 'Balance: N...' (5 cards checked). RT-3 Notifications and Other Settings show no Save button; Workflow still has one. RT-25 'Negative profit' alerts: none now (before: four RT1225 containers flagged only because duty was counted as a loss). RT-52 cash flow lists the bounced-cheque reversal (100,000) under 'Payment reversal'. RT-20 stage owner save confirmed earlier (200, shown on the Transire desk). Screens: docs/evidence/B8_schedules.png, B8_banks.png. Still for the owner to decide: RT-19, RT-21, RT-22, RT-24, RT-42, RT-53, RT-1. Evidence: docs/evidence/2026-12-26-batch8-live-retest.json

## 2026-12-26 21:47 WAT - Batch 7 live and retested on screen: Post to the Books works with two accountants
- PR 24 (2585159) and follow-up PR 25 (905037f) merged; Railway deploy SUCCESS. Part M rerun on screen with the new 'Post to the Books' page (Lagos, TEST book): the Accounts Officer saw 'Waiting for the Books (18)' (25 older items before the book start hidden with a note). Accountant 1 pressed Prepare on Container cost payment #15 (N1 shipping), chose version #3, Exempt, 1.00 and bank line 1010: preview showed 5020 Shipping Dr 1.00 / 1010 Cr 1.00; prepared journal #122. Accountant 1 pressed Prepare on Bank transfer #6 (N1, banks 4 and 3 mapped to 1011 and 1010), previewed, saved and submitted it (review #55). The list then showed both items as waiting for a second accountant. The Senior Accountant pressed 'To Check and Post' (2 items), checked and posted journal #122 and review #55 (journal #123). List went from 18 to 16 waiting. Trial balance (Lagos, 2026-10-14 to 2026-12-31) still balanced: Dr = Cr 44,580,602.84. Limits: this is a sample of Part M (one item from each review family), not all 17 Part M steps; invoices 25 and 31 (adjusted before posting, the old RT-48 cases) and the four 25-Dec delivery/operations payments stay on the list because they can never be posted; the old receipt 44 depends on invoice 31. Screens: docs/evidence/B7_*.png. Test accountants switched off again. Evidence: docs/evidence/2026-12-26-batch7-live-retest.json

## 2026-12-26 21:29 WAT - Batch 6 live and retested: all 6 steps pass (one data note)
- PR 23 merged (602b13a); Railway deploy SUCCESS. Live retest on the TEST book (book 1). Step 145 (RT-47/RT-8): Owner added ledger lines 1012/1013/1014 (one per new bank 9/10/11) and 5040 Test Delivery expense, 5050 Test Operations expense (ids 29-33); a repeated code 1010 answered 409; the Senior Accountant (no configure right in Abuja) was refused. PASS. Step 152 (RT-49): with the old version the delivery payment now says 'This delivery cost needs a Delivery expense head. Approve a new VAT and cost setup version that names it'. A new VAT and cost version #3 (from 2026-12-26; Delivery 5040, Operations 5050, recoverable duty 1120) was prepared by the Owner, self-approval refused, approved by the Senior Accountant. A first attempt dated 2026-12-25 (version #2) was refused by the existing rule 'Choose a future effective date; posted history cannot be overwritten' and was cancelled. A N1 delivery payment (container RTCU1225007, bank 9, reference RT1226-B6-DELIVERY-POST-CHECK, payment id 16) was posted by two accountants to 5040 Test Delivery expense (journal 121). PASS. DATA NOTE: the four older delivery/operations test payments dated 2026-12-25 (ids 9, 10, 11, 13; 125,000 total) stay unposted: no version can start on that day because shipping costs were already posted on it, and the transaction-review path does not cover container payments. In real use, set the lines up before paying. Step 150 (RT-48): on a temporary test invoice (id 35, container RTCU1225001, then cancelled) a credit note and a write-off were refused with 'This invoice is not in the accounting books yet. Ask the accountant to post the invoice first'; posted invoice 32 passed the new check (refused only for the too-large test amount). PASS. Step 160 (RT-51, owner Q6): preview of invoice 35 under version #3 credits the N1,200,000 duty line to 1120 Recoverable client disbursements and only the N450,000 fee to 4000 income (nothing posted). Earlier duty already posted as expense stays as it was (history is not rewritten). PASS. Steps 12 and 30 (RT-4/RT-7): Owner added test branch RT1225 Apapa (id 6) to the TEST book (empty reason refused, second add refused 'already in this book', audit shows branch_linked); after giving the Owner a read right there, its opening balances page opens (before: 'Branch is outside this book'). PASS. Screens: Owner Access page shows 'Add a branch to this book'; VAT page shows 'Add a Ledger Line' and version #3 with the three new lines (screenshots docs/evidence/B6_*.png). Test accountants 35/36 switched on for the retest and off again. Evidence: docs/evidence/2026-12-26-batch6-live-retest.json

## 2026-12-26 21:03 WAT - Batch 5 live and retested: all 5 steps pass
- PR 22 merged (80fe404); Railway deploy SUCCESS. Live retest (Lagos). Container RTCU1225001's Timeline now shows 28 steps instead of 1: verified, duty paid, the four desk releases, gate-in, final release, gate-out, stage moves and cost approvals (step 90 PASS). Submitting the empty Operations section on RTCU1225010 was refused with 'Enter at least one amount...' (step 104 PASS). With the Branch Admin switched on briefly (then off again), unlocking the approved Shipping costs on RTCU1225001 was refused: 'Only the Owner can unlock costs that were already approved'; shipping and terminal stay locked (step 107 PASS). A 1 naira shipping payment on RTCU1225007 (reference RT1226-B5-OVERBUDGET-CHECK, payment id 15) was recorded with the warning '... N20,001 over the budget (budget N80,000, paid N100,001)' (step 112 PASS). This 1 naira test payment stays in the test data. Editing branch 6 with isActive=true answered 'use the Reactivate action' and the branch stayed off (step 179 PASS). Note: one retest call first failed with 'Session expired' because a second Owner sign-in ends the first (the app allows one session at a time); it was redone. Evidence: docs/evidence/2026-12-26-batch5-live-retest.json

## 2026-12-26 20:43 WAT - Batch 4 live and retested: all 4 steps pass
- PR 21 merged (3df8881); Railway deploy SUCCESS. Live retest as Owner (Lagos). Customer-Linked upload for RT1225 Bad Payer Traders (agreed rate 250,000), 3 rows with one repeat: 2 created, the repeat listed as a duplicate. The container without a file price got 250,000; the one with 275,000 in the file kept it (steps 51 and 54 PASS). General upload: '  rt1225 over payer   PHARMA ltd ' linked to RT1225 Over Payer Pharma Ltd with its 300,000 rate; 'RT1226 Nobody Ltd' came back as not matched and was left unlinked at 0 (step 53 PASS). Upload page preview (nothing imported): first copy 'New', the later copy 'Duplicate in file', '2 new · 1 duplicate detected'. Customer template download has the AGREED CLEARING RATE column, and the upload help text names it (step 45 PASS). The 4 test containers (ids 59, 60, 62, 63) were deleted straight after; none left. Evidence: docs/evidence/2026-12-26-batch4-live-retest.json

## 2026-12-26 19:18 WAT - Batch 3 live and retested: all 10 steps pass
- PR 20 merged (05bf38b); Railway deploy SUCCESS. The Branch Admin menu now shows Upload Data once, and the upload page opens. Test users 26, 27, 34 and 35 were switched off again (all four answered isActive false). Batch 3 is complete: all 10 retest steps PASS live. Evidence: docs/evidence/2026-12-26-batch3-live-retest.json

## 2026-12-26 19:15 WAT - Batch 3 live (a990c09): all 10 steps pass; double menu link fixed
- PR 19 merged (a990c09); Railway deploy SUCCESS. Test users 26, 27, 34 and 35 were switched on for the retest. Nothing was saved: each check sent one empty field, so 400 means 'allowed', 403 means 'refused'. Branch Admin: shipping and terminal costs reached the 'Label is required' check (step 103 PASS); screens show Add Container (46), Container Payments, Overhead Expenses and Approvals stay open (123), invoice INV-202612-004 shows Raise Credit Note, Apply Deposit and Apply Credit (130); Upload Data opens (47). Accounts Officer: container-cost payment reached validation and its three data screens answered 200 (108); deposit reached validation (136); reversing a payment on INV-202612-004 refused 403, paid total unchanged at 510,000 (133); sidebar shows Container Payments and the page opens. Delivery user: paying refused 403; delivery figures show 12 deliveries with no clearing fee and no total revenue, Owner still sees money (173). Documentation user: container 48 has no Create Invoice button (68). All 10 steps PASS. Small flaw found: the Branch Admin menu listed Upload Data twice (the user also has 'can upload' on); fixed in the code, typecheck and build pass. Evidence: docs/evidence/2026-12-26-batch3-live-retest.json

## 2026-12-26 01:00 WAT - Batch 2 live and retested: all 8 steps pass
- PR 18 merged (879af84), Railway deploy SUCCESS. Retest as Owner (Lagos): a repeated customer name typed with different capitals and spaces was refused 409 (step 38 PASS). The bulk upload listed both repeated names as duplicates and created none (step 44 PASS). No new customers were made. With steps 6, 14, 76, 110, 121 and 134 already passing on e363382, all 8 Batch 2 steps PASS live. Note: the earlier retest created two customers by mistake (ids 22 and 23); both were deleted at once, and neither had containers or money. Lesson: tests for name checks now use names with 's' and extra spaces. Evidence: docs/evidence/2026-12-26-batch2-live-retest.json

## 2026-12-26 00:45 WAT - Batch 1 live (196661c) and retested
- PR 16 merged; Railway rebuilt in about 2.5 minutes. Live retest as Owner in Lagos: new draft for RTCU1225001 got the clearing line 450,000 (VAT) and a duty line 1,200,000 marked no VAT; VAT 33,750 = 7.5% of fees only; total 1,683,750 (step 126 PASS). Print and invoice page show 'Fees (VAT applies)', 'Reimbursable (no VAT)' and 'VAT (7.5%)' (step 128 PASS). Draft for RTCU1225004 used the container price 260,000, not the client rate 250,000 (step 138 PASS). After issuing the test invoice, the VAT summary for 26 Dec showed taxable 450,000, outside VAT 1,200,000, rate 7.5% on screen (step 142 PASS). Both test invoices removed afterwards (INV-202612-009 cancelled, the draft deleted); the 26 Dec VAT summary is back to 0. Small cosmetic slip found: the print shows '(no VAT)' twice on the duty line; fix goes with Batch 2. Evidence: docs/evidence/2026-12-26-batch1-live-retest.json

## 2026-12-25 23:18 WAT - Real-life retest Parts P
- Part P: record counts compared with the start (only test records added); 12 test users and 2 test branches switched off (nothing deleted); final report written (docs/REAL_LIFE_RETEST_REPORT_2026-12-25.md). Whole retest: 180 steps, 123 PASS, 29 FAIL, 28 NOTE. All money the app could record matches the hand workings; the trial balance matches on all 28 accounts. Evidence: docs/evidence/2026-12-25-retest-part-{P}.json

## 2026-12-25 23:16 WAT - Real-life retest Parts O
- Part O: All 8 desk users are refused invoices, banks, users, customers, accounting, settings, overheads, schedules and P&L, and cannot create invoices; the Apapa user cannot see Lagos data; a user turned off mid-session is cut off at once; phone screens fit. Faults: Terminal Manager's container list shows prices although 'see prices' is off; delivery analytics gives every desk user the fees and revenue. Evidence: docs/evidence/2026-12-25-retest-part-{O}.json

## 2026-12-25 23:14 WAT - Real-life retest Parts N
- Part N: All 32 report, print, accounting and desk pages opened without errors. Client statement, delivery report, aging and cash flow agree with the work done and with the real bank balances. Notes: cash flow labels a reversal as 'transfer', P&L mixes budgeted cost with actual revenue, prints still say company details not set. Evidence: docs/evidence/2026-12-25-retest-part-{N}.json

## 2026-12-25 23:10 WAT - Real-life retest Parts M
- Part M: Accounts Officer prepared and the second accountant posted 50+ items (capital, transfers, deposits, receipts, 5 invoices with per-line tax codes, 11 duty payments incl. reversal, shipping/terminal costs, overheads, schedule payments) plus a manual accrual and a reversed journal. Two-person rule and return-for-correction work. Trial balance for 25 Dec matches paper on all 28 accounts and balances (42,597,250). Faults: no posting screen (known fix 28); invoice D adjusted before posting can never be posted; delivery/operations container costs cannot be posted; no way to add bank lines; duty billed sits in income. Evidence: docs/evidence/2026-12-25-retest-part-{M}.json

## 2026-12-25 23:04 WAT - Real-life retest Parts L
- Part L: Invoices for all 4 customers. A paid from wallet + bank; B part-paid with a bounced payment reversed; C overpaid (app refused, split by hand into invoice + 55,000 wallet credit); D got a credit note, part-paid and was written off; a draft was deleted; receivables and aging match paper (4,134,250 owed; Operating bank 4,999,500). Faults: VAT charged on reimbursable duty (no 'no VAT' line) so prints show 2.0%/2.6% and the VAT report is wrong; invoice silently uses customer rate over container price; Branch Admin lacks Apply Deposit/Credit Note buttons; repeated payment reference accepted. Evidence: docs/evidence/2026-12-25-retest-part-{L}.json

## 2026-12-25 22:57 WAT - Real-life retest Parts K
- Part K: Desk users entered section costs line by line; approve, reject with reason, correct and resubmit all worked; container 48 total 1,438,000 matches paper. Branch Admin paid container costs (Accounts Officer could not); payment schedules (approve, part-approve, reject, part and full pay, overdue) and overhead expenses (pay, part pay, top-up, schedule) all correct; banks match paper (Operating 1,522,000, Petty 85,000). Faults: Branch Admin cannot enter costs; empty sections can be submitted and approved; Accounts cannot pay container costs; repeated payment reference accepted; repeated category name gives Server error; Branch Admin is sent away from Container Payments, Overhead and Approvals screens. Evidence: docs/evidence/2026-12-25-retest-part-{K}.json

## 2026-12-25 22:52 WAT - Real-life retest Parts J
- Part J: Delivery officer filled delivery details, could not close any job without the empty return date and container card (EIR) (screen and server both block it), then closed 8 jobs; Gate Security recorded empty gate-in/out; RTCU1225009 left with empty overdue and the 'overdue by 5 days' alert fired; delivery report total 3,150,000 matches paper; delivery user blocked from invoices and banks. No new faults. Evidence: docs/evidence/2026-12-25-retest-part-{J}.json

## 2026-12-25 22:50 WAT - Real-life retest Parts I
- Part I: Accounts paid duty from the Duty Account (6,850,000 for 9 containers, one in two parts); Petty Cash refused for lack of money; reversal and re-pay worked and the bank came back to 150,000, matching paper. Transire, DO, TDO and Pull-out desks released all 9; wrong desks and out-of-order steps were refused. Terminal Manager and Gate Security took all 9 to Delivery with gate-in, examination (RTCU1225005 held, then released), final release and gate-out. Faults: duty reference reused on another container was accepted; Timeline tab shows almost nothing (Audit Trail has it all). Notes: no Hold button, My Tasks empty, negative-profit alerts count duty as cost. Evidence: docs/evidence/2026-12-25-retest-part-{I}.json

## 2026-12-25 22:41 WAT - Real-life retest Parts H
- Part H: Documentation Officer saved progress without PAAR (job stayed), then entered PAAR, release date and duty for 9 containers (all moved to duty payment, total duty 6,850,000); idle container left; PDF and photo uploaded to the Documents tab. Note: desk user can open the full container page with a Create Invoice button (checked in Part O). Evidence: docs/evidence/2026-12-25-retest-part-{H}.json

## 2026-12-25 22:38 WAT - Real-life retest Parts G
- Part G: 10 containers in Lagos (5 typed by the Owner, 5 uploaded by the Branch Admin from Excel and CSV), all linked to customers, priced, and verified by the Branch Admin as Verification Officer; repeated container refused; edit, print and B/L search work. Faults: Branch Admin cannot add containers by hand; Excel upload skips both copies of a repeated row (a container was lost until re-uploaded); General-mode upload does not link containers to customers with matching names; uploaded containers get price 0 instead of the customer's rate. Workarounds used: rename duplicate customers, link and price containers by hand. Evidence: docs/evidence/2026-12-25-retest-part-{G}.json

## 2026-12-25 21:58 WAT - Real-life retest Parts E, F
- Parts E-F: Lagos TEST book ready (opening balances verified, December open); accountants can open their pages; Apapa branch cannot get a book (same blocker as step 12). 4 customers with agreed rates created by the Branch Admin; wallet deposits and repeated-reference refusal correct; wallet A 2,000,000 and Operating bank 5,050,000 match paper. Faults: same customer name accepted twice; bulk Excel upload created a repeated row (says 0 duplicates). Notes: bulk template has no rate column; new banks have no sub-accounts in the chart yet. Evidence: docs/evidence/2026-12-25-retest-part-{E,F}.json

## 2026-12-25 21:32 WAT - Real-life retest Parts A, B, C, D
- Parts A-D: baseline taken; test branch RT1225 Apapa (id 6) made and set up; 12 staff users (ids 26-37) each land on their own desk; accounting rights given; 3 Lagos banks (9, 10, 11) funded and transferred, statements match paper. Faults: repeated branch short code accepted (step 6); no way to add a branch to an accounting book (step 12, launch blocker); repeated user email gives 'Server error' instead of a clear message (step 14). Notes: empty Notifications/Other Settings tabs still show Save; bank cards do not show balances. Evidence: docs/evidence/2026-12-25-retest-part-{A,B,C,D}.json

## 2026-12-25 17:06 WAT - Stage 7 live check (98258bb)
- 7.1 sign stays with figure: PASS. 7.2 short axis labels: PASS. 7.4 no Save on General: PASS. 7.5 2-line declarations: PASS. Look only. Evidence: docs/evidence/2026-12-25-stage7-live-check.json

## 2026-12-24 18:38 WAT - Stage 6 live retest (8553ac3)
- 6.1 overdue card = tab: PASS. 6.2 stuck count unique: PASS. 6.3 client wallet: PASS. 6.4 client rate auto-fill: PASS (dialog cancelled, nothing saved). Read-only. Evidence: docs/evidence/2026-12-24-stage6-live-retest.json

## 2026-12-24 16:05 WAT - Stage 5 Branch Admin retest (2a8b482)
- Branch One on briefly (owner yes), then off. 5.4 Branch Admin Duty Payments: PASS. Overhead: PASS. 5.5 Branch Admin hidden 403s: PASS. Evidence: docs/evidence/2026-12-24-stage5-safety-live-retest.json

## 2026-12-24 10:32 WAT - Stage 5 safety rules live retest (2a8b482)
- 5.1 repeat deposit reference: PASS (409). 5.2 bank below zero: PASS (409, balance unchanged); note TEST transfer 6 (₦1) created by my first, mistaken attempt. 5.3 container prices: PASS (desk hidden, tick works). 5.5 desk hidden 403s: PASS. 5.4 Branch Admin Duty Payments: NOT TESTED LIVE (test branch switched off). Evidence: docs/evidence/2026-12-24-stage5-safety-live-retest.json

## 2026-12-23 22:19 WAT - Stage 4 printed papers live retest: PASS
- Versions 65abe92 / e68d11a. Company Profile saved from Settings; 12 prints show it with no old names; WRITTEN OFF stamp; friendly payment words; bank details; VAT rate 7.5% on taxed invoices; app name in sidebar, tab and login. TEST profile emptied afterwards. Evidence `docs/evidence/2026-12-23-stage4-printed-papers-live-retest.json`.

## 2026-12-23 18:04 WAT - Step 68 manual journal retest: PASS
- TEST 1.00 accrual prepared by ft.accounts, posted by owner (journal 68); reversal the same way (journal 69); accounts back to 0; TB balanced. Steps 68-73 retest complete (invoice 25 left out by owner choice). Evidence `docs/evidence/2026-12-23-stage3-step68-manual-journal-retest.json`.

## 2026-12-23 11:44 WAT - Fix 46 and step 3.2 (steps 68-73) live retest
- Fix 46 PASS: December 2026 opened from the owner page (201).
- Steps 69-73: 17 sources posted with two people (ft.accounts prepares, owner posts). TB balanced (1,970,000.50). Banks, VAT, job costs, overhead, receivables, deposits and net profit (-227,500) match paper: PASS. Sales and bad debt differ by invoice 25 (130,000 each): OPEN (fix 47).
- Step 68 (manual journal): refused PROTECTED_ACCOUNT for 4000/6100; waiting for owner choice.
- Evidence `docs/evidence/2026-12-23-stage3-step32-accounting-retest.json`.

## 2026-12-22 22:45 WAT - Step 3.2 retest of steps 68-73: BLOCKED
- ft.accounts dry run previews correct for 8 items. Real run refused at first prepare: no open December 2026 period (fix 46). Invoice 25 / credit note 7 / write-off 27 cannot be entered (fix 47). Nothing posted. Evidence `docs/evidence/2026-12-22-stage3-step32-accounting-retest-blocked.json`.

## 2026-12-22 22:20 WAT - Fix 28 Accounting Access live retest: PASS
- Version 9d0e3da. Owner menu link, book/branch pickers, rights table, give read + prepare to ft.accounts on book 1 / Lagos (201, 201), history updated. Evidence `docs/evidence/2026-12-22-stage3-fix28-accounting-access-live-retest.json`.

## 2026-12-22 23:20 WAT - Step 8 retest (fix 3, Branch Settings)
- Version `ea5aba0`. Owner, Lagos picked: settings shown; save 200 with branch sent; All branches shows pick-a-branch message. RETEST PASS.
- Step 79: Delivery Report lists FTCU1222001 delivered 22 Dec 2026. RETEST PASS. Stage 2 batch retest complete.
- Evidence: `docs/evidence/2026-12-22-step23-branch-settings-live-retest.json`.

## 2026-12-22 22:30 WAT - Fix 45 retest (+ fix 42 clicked live)
- Version `d2bdeeb`. Test job FTCU1222003 (id 47) at Delivery. Job page close button greyed with reason before the return; enabled after return date + container card saved. Delivery delay reason saved and shown. PASS. Job 47 not closed.
- Evidence: `docs/evidence/2026-12-22-fix45-live-retest.json`.

## 2026-12-22 21:40 WAT - Fixes 43 + 44 retest
- Version `fa55249`. Job 46: note saved with PATCH 200, still there after reload, in history. PASS. New test job FTCU1222003 (id 47) verified: stage time set. PASS.
- Evidence: `docs/evidence/2026-12-22-fixes43-44-live-retest.json`.

## 2026-12-22 20:55 WAT - Fixes 38-42 retest (Stage Actions box)
- Version `9c55c85`. Test job FTCU1222002 (id 46) created; job 45 (closed), job 26 (documentation) used.
- PASS: note cleared on stage change with history; closed job box hidden, note change refused 409, card correction 200; days in stage 111d after a save today.
- Not clicked live: Delivery Execution delay reason. FAIL found (older): Stage Actions Save Changes saves nothing (fix 43).
- Evidence: `docs/evidence/2026-12-22-fixes38-42-live-retest.json`.

## 2026-12-22 19:20 WAT - Fix 37 retest: document upload (container card)
- Railway storage secret corrected (settings only). As the Delivery & Transport test user: container card upload to job 45 returned 201 (doc 16), opens 200 with the same file. PASS.
- Limit: sent the same request as the button from the user's browser, because job 45 was already closed.
- Evidence: `docs/evidence/2026-12-22-fix37-document-storage-key-retest.json`.

## 2026-12-22 18:40 WAT - Steps 2.2 + 2.2b retest (fixes 30, 33) and container card upload
- Version `e6458f5`. Job FTCU1222001 (id 45), Lagos, test data. Actor: Delivery & Transport test user; owner for the admin check.
- PASS: delivery date saved automatically; close refused 409 (Delivery user and admin) before the empty return; desk button greyed with reason; return date, source and container card number saved; close 200 afterwards (job 45 closed).
- FAIL: container card upload 500 (`SignatureDoesNotMatch`); storage secret key mismatch on Railway, affects all uploads (fix 37).
- Evidence: `docs/evidence/2026-12-22-stage2-step22-close-rule-live-retest.json`.

## 2026-12-22 16:20 WAT - Live retest of Stage 2 step 2.1, fixes 17, 19 (version f2f0080)
Users: Owner (verify), ft.docs, ft.ops, ft.tmanager, ft.security (switched on for this test, then off). Fresh test job FTCU1222001 (id 45), Lagos branch 2.
- Verify, PAAR, Transire, DO, TDO releases: all 200.
- Gate screen before pull-out release: greyed with "Waiting for: Pullout release". PASS.
- After pull-out release: Gate-In enabled. PASS.
- Terminal Manager: job listed once, "Move to Gate-In" -> 200, status gate_in, no Admin. Then "Submit to Examination". PASS.
- Security Gate-In: 200. Full-test step 42 now PASS.
Evidence: `docs/evidence/2026-12-22-stage2-step21-gate-in-live-retest.json`.

## 2026-12-22 14:55 WAT - Live retest of Stage 1 fixes 21, 34, 36 (version 2f940ae)
User: Owner.
- c26 Customs re-saved: Duty Not Paid 1 -> 0, other fields unchanged. PASS (fix 21).
- Typed Duty Paid 999,999 / Not Paid 5 ignored by the server. PASS (fixes 21, 34).
- Container page and Container Payments show the Duty Payments notice; Duty locked on Container Payments; Valuation typeable. PASS (fix 34).
- Customs payment no longer changes Duty Paid: proved by automated test only (no live payment made). Fix 36.
Evidence: `docs/evidence/2026-12-22-stage1-duty-rules-live-retest.json`.

## 2026-12-22 13:30 WAT - Live retest of Stage 1 fixes 26, 27, 29 (version b61d6db)
User: Owner, Lagos test branch (2), test job 41. Read-only.
- Customs paid 250,000, outstanding 0 (was paid 0). Container reconciliation 370,000/370,000/0. PASS (fix 26).
- Customs box 250,000 Settled on container page and Container Payments page (was 500,000). PASS (fix 27).
- Disbursement reconciliation report job 41 budget 370,000 (was 620,010). PASS (fix 29).
- Disbursed shown as 370,000 without minus; Cash P&L -208,750. Full-test steps 52 and 81 now PASS.
Evidence: `docs/evidence/2026-12-22-stage1-fixes-live-retest.json`.

## 2026-12-22 10:35 WAT - Full live E2E test, Part P (steps 83-89) and test close
- 83 access by desk PASS (pages redirected, APIs 403; fix 32 small branch-admin mismatch). 84 branch-admin scope PASS. 85 phone PASS (7 screens, no overflow). 86 before/after counts PASS. 87 test users 19-25 and branches 4-5 turned off PASS (login refused 401). 88 report written. 89 records updated.
- Whole test: 91 steps, 84 PASS, 4 FAIL (8, 42, 52, 81), 2 BLOCKED (68-69, fix 28; retest 68-73 after it), 1 not done (67).
Report: `docs/FULL_E2E_TEST_REPORT_2026-12-21.md`. Evidence: `docs/evidence/2026-12-21-full-e2e-part-p-access-finish.json`.

## 2026-12-22 09:25 WAT - Full live E2E test, Part N-O (steps 66-82)
User: Owner, Lagos test branch (2), TEST ONLY book 1. Read-only.
- 66 paper totals PASS. 67 opening balances already verified 14 Oct (not re-entered).
- 68 manual journal and 69 posting of Part D-M items BLOCKED: maker-checker needs a second named accounting user; no grant screen (fix 28). ft.accounts gets 403 on accounting.
- 70-73 Trial Balance, GL, Management Accounts, Balance Sheet open and balance (13,347.34; closing 10,905), unchanged from Part A.
- 74 Statement of Affairs opens. 75 P&L print PASS (matches paper, net -227,500). 76 cash flow PASS (Bank One closing 478,749.50). 77 VAT summary PASS (fix 31). 78 client statement PASS. 79 delivery report print PASS but job missing (fix 30). 80 branch comparison PASS (new branches show). 81 disbursement reconciliation FAIL (budget 620,010 vs 370,000, fix 29). 82 dashboards PASS.
Evidence: `docs/evidence/2026-12-21-full-e2e-part-no-accounting-reports.json`.

## 2026-12-22 08:15 WAT - Full live E2E test, Part I-M (steps 49-65, 60a, 60b)
Users: ft.accounts (Accounts) and the Owner, Lagos test branch (2), Bank One (7) / Bank Two (8).
- 49 duty reversal PASS; 50 re-pay PASS; 51 container shipping/terminal payments PASS.
- 52 cost totals FAIL: total 370,000 right, but duty paid (250,000) is not counted as disbursed; Cash P&L +41,250 instead of -208,750; staff view customs 500,000 (fix 26, 27).
- 53 approve PASS; 54 reject with reason PASS.
- 55 invoice INV-202612-001 161,250 PASS; 56 print PASS (fix 1, 25); 57 part payment PASS; 58 receivables PASS; 59 paid in full PASS; 60 aging PASS.
- 60a deposit PASS with fault (saved twice with the same reference, fix 23); 60b deposit applied PASS (wallet balance to check, fix 24).
- 61 invoice INV-202612-002 PASS; 62 credit note CN-202612-001 + print PASS (fix 1); 63 write-off 130,000 PASS, print says DRAFT (fix 2).
- 64 overhead expense OHE-17 from Bank Two PASS; 65 print PASS (fix 1).
Evidence: `docs/evidence/2026-12-21-full-e2e-part-im-payments-invoices.json`.

## 2026-12-21 22:27 WAT - Full live E2E test, Part H finish (steps 42 override, 43-47)
| Step | Result | Evidence |
| --- | --- | --- |
| 42 Owner override to Gate-In | DONE (owner-approved) | 200; fix 17 stays OPEN |
| 43 Gate-In (Security) | PASS | 200 |
| 42a-d Examination, Final Release, Delivery (Terminal Manager) | PASS | 200 each |
| 44 Gate-Out | PASS | 200 |
| 45 Delivery closes job | PASS | status closed |
| 46 Empty Gate-In / Gate-Out | PASS | 200 each |
| 47 History | PASS | 23 audit entries with users |

## 2026-12-21 21:02 WAT - Full live E2E test, Part G and Part H (steps 31-42, 48 early)
| Step | Result | Evidence |
| --- | --- | --- |
| 31-35 Create, upload, edit, print containers | PASS | ids 41, 42 + 2 imported; edit kept; print opens |
| 36 Verify + Documentation (PAAR, duty) | PASS | 200; job to Duty Payment |
| 37 Lists, tasks, alerts | PASS | in desk lists; negative-profit alert |
| 38-41 Transire, DO, TDO, Pullout | PASS | 200 each |
| 48 (early) Duty payment 250,000 from Bank One | PASS | 200; auto-advanced; bank -212,500.50 (fix 18) |
| 42 Terminal Manager / Gate-In | FAIL | 403 stage navigation; Gate-In disabled (fix 17) |

Evidence: `docs/evidence/2026-12-21-full-e2e-part-gh-containers-desks.json`.

## 2026-12-21 18:35 WAT - Full live E2E test, Part E-F (steps 26-30)
| Step | Result | Evidence |
| --- | --- | --- |
| 26 Aging/reminder settings change and restore | PASS | 200/200; values back to 7,7,30,60,90 |
| 27 VAT setup (read only) | PASS | config #1 approved; no change |
| 28-29 Create/edit client | PASS | client id 13 Lagos; edit kept |
| 30 Client page and statement | PASS | opens; statement has the made-up brand (fix 1) |

Evidence: `docs/evidence/2026-12-21-full-e2e-part-ef-settings-clients.json`. Faults: `docs/FIX_LIST_FROM_TESTS_2026-12-21.md`.

## 2026-12-21 18:26 WAT - Full live E2E test, Part D (banks, steps 20-25)
| Step | Result | Evidence |
| --- | --- | --- |
| 20-21 Create 2 banks (Lagos) | PASS | ids 7, 8; 201 |
| 22 Add funds 50,000.00 | PASS | 201; duplicate reference refused 409 |
| 23 Transfer 12,500.50 | PASS | 201; balances 37,499.50 / 12,500.50 |
| 24-25 Statements | PASS | opening + in - out = closing on both |

Evidence: `docs/evidence/2026-12-21-full-e2e-part-d-banks.json`. TEST ONLY book unchanged (check in Part N).

## 2026-12-21 18:21 WAT - Full live E2E test, step 9 and Part C (steps 10-19)
| Step | Result | Evidence |
| --- | --- | --- |
| 9 New branch in filters / All / comparison | PASS | branch data separate; both branches listed |
| 10-16 Create 7 role users in UI | PASS | ids 19-25, all 201, correct branch and desks |
| 17 Change desks | PASS | sidebar 4 -> 3 desks; removed desk URL redirects |
| 18 Disable / enable user | PASS | login 401 while disabled, 200 after enable |
| 19 Branch Admin scope | PASS | sees only Branch One; Branch Settings works for them |

Evidence: `docs/evidence/2026-12-21-full-e2e-part-c-users.json`.

## 2026-12-21 18:14 WAT - Full live E2E test, Part B (steps 5-8)
| Step | Result | Evidence |
| --- | --- | --- |
| 5 Create branch 1 | PASS | UI, 201, id 4 FT1221A |
| 6 Create branch 2 (Head Office senders) | PASS | UI, 201, id 5 FT1221B |
| 7 Edit branch | PASS | phone saved, kept after reload |
| 8 Branch Settings for chosen branch | FAIL (screen) | "No branch assigned"; page omits X-Branch-Id; server GET/PATCH 200 with header |
| 9 Filters / All branches | NOT RUN | test paused after step 8 failure |

Evidence: `docs/evidence/2026-12-21-full-e2e-part-b-branches.json`.

## 2026-12-21 18:08 WAT - Full live E2E test, Part A (steps 1-4)
| Step | Result | Evidence |
| --- | --- | --- |
| 1 Health and Owner login | PASS | healthz 200 ok; login 200 super_admin |
| 2 Starting counts | PASS | branches 3, users 18, banks 5, clients 9, containers 22, invoices 17 |
| 3 Bank balances | PASS | 5 banks recorded |
| 4 TEST ONLY book totals | PASS | Dr = Cr 13,347.34; closing 10,905 balanced; profit 230.50 |

Evidence: `docs/evidence/2026-12-21-full-e2e-part-a-baseline.json`. Plan: `docs/FULL_E2E_TEST_PLAN_2026-12-21.md`. No records changed.

## 2026-12-21 17:10 WAT - Full live UI review and staff access check
| Check | Result | Evidence |
| --- | --- | --- |
| Owner screens (46 main + 14 detail/print) | PASS, with 1 error screen | All load in about 2.5 to 3.5 s (VAT about 11.7 s); `/branch-settings` returns 400 `/api/my-branch`. |
| Phone width 390 px (6 screens) | PASS (usability notes) | No page-level overflow; wide tables show only 2 columns. |
| Create staff user via UI | PASS | CLAUDE TEST Operations Staff, Lagos test branch, Transire and Shipping, POST 201. |
| Staff access control (17 routes) | PASS | Forbidden finance/admin routes redirect to `/workspace/transire`; sidebar limited to the 2 desks. Container directory is reachable and shows prices: owner to decide. |
| Invoice print for written-off invoice | FAIL | INV-202610-008 prints "DRAFT"; the print code has no written_off label. |
| Print branding | FAIL (launch blocker) | Four different generic company names; no Don Climax legal details. |

Evidence: `docs/evidence/2026-12-21-app-review-walkthrough.json`. Only the test user was created; no other records changed.

## 2026-12-21 16:51 WAT - Backup restore test PASS
| Check | Result | Evidence |
| --- | --- | --- |
| Nightly backups exist | PASS with gap | 126 bucket objects, 2026-06-01 to 2026-12-21; none from 2026-10-22 to 2026-12-20. |
| Latest backup restores | PASS | The 2026-12-21 15:25 UTC archive was rebuilt into a throwaway local PG16 DB with no data errors; 77 tables. |
| Restored financial figures | PASS | Book 1, 14 Oct: 75 lines/36 journals, Dr=Cr 13,322.84; 28 accounts in the chart; matches the live report. |

Restore ran only in the cloud container and was deleted afterwards; no Railway, live-app or bucket changes. PG16 tools were used with compatibility edits, so use PG18 tools for any real recovery.

## 2026-12-21 16:35 WAT - Post-restore live data check PASS (read-only)
| Check | Result | Evidence |
| --- | --- | --- |
| Railway restore | PASS | Production DBs `5ea63af5`/`265b9e26`/`cb3bd68a` and app `3ccce7c3` (commit `5f6caa1`) SUCCESS 2026-12-21; `/api/healthz` ok. |
| Owner sign-in | PASS | super_admin user 1 via `/api/auth/login`; the login was owner-supplied and is not stored. |
| GL / Trial Balance, book1, all branches, 14 Oct | PASS | 28 accounts, 75 entries, Dr=Cr 13,322.84, closing 10,900.00/10,900.00, difference 0, matches the accepted 2026-10-16 values. |
| Management Accounts, same scope | PASS | Income 900.00, expenses 669.50, profit 230.50, matches the record. |

Read-only API GETs only; nothing was created, changed or posted. The logout POST returned 403 (likely a CSRF or session-check rule); the local cookie was discarded. This was not investigated and no defect is claimed.

## 2026-10-16 15:39 WAT - Final native-print acceptance COMPLETE
| Output | Final result | Actual evidence |
| --- | --- | --- |
| General Ledger | Native PASS / PRINT001 CLOSED, not repeated | Prior26page/75transaction/28single-summary/zeroheader-only acceptance retained. |
| Nonzero Management Accounts | Native PASS, not repeated | Prior10page/92table-row/24cash-source-once/all-page acceptance retained. |
| Approved Statement of Affairs1 | Native PASS / CLOSED | New actual Print Valuation..pdf,168359bytes/2pages/Chrome154Skia/hash32b8ac8e9535dbf7a1cd2ad00d5aeb6abee8bbfa718a9d1eb1e66e21cbb8fc84. Entire retained UI text present and key facts match accepted reference; book1/branch2/version1/14Oct/APPROVED/preparer1/reviewer16,100.01assets/20liabilities/80.01net, estimated equipment/unknown-not-zero amount/supplier evidence, both original audits once and limitations intact. Both rendered pages individually reviewed: no observed clipping/overlap/detached heading/missing text. |

Evidence `docs/evidence/2026-10-16-step12-native-affairs.json` now CLOSED_NATIVE_OUTPUT_PASS; original handoff preserved. Poppler emitted2Type3 bounding-box warnings with no observed visual defect. No repeat GL/Management/finance tests, replacement valuation, financial/app/schema/grant/gate write or physical printing. Remaining native-print checks: NONE. Real company launch approvals, openings, history/reconciliation/training remain distinct requirements, not failed QA checks. All3 records/index/matrix updated for evidence publication; c5d5085 earlier publication retained. Older pending rows below are history.

## 2026-10-16 15:08 WAT - Remaining output status
| Output | Current result | Evidence / exact continuation |
| --- | --- | --- |
| General Ledger | CLOSED, not repeated | Existing26page native acceptance retained. |
| Nonzero Management Accounts | Native PASS | New10page owner Chrome PDF/92rows across11tables,24cash rows once, all10pages individually inspected; verified JSON retained. |
| Statement of Affairs valuation1 | Original approved UI PASS; native output PENDING | Existing book1/branch2/as-of14Oct/version1: assets100.01/liabilities20/net80.01, estimated equipment/unknown book value/supplier evidence and original2audit events intact. No new valuation or approval/posting. Owner asked once for native Print Valuation PDF; tab2003695602 prepared and marked for continuation. On DONE inspect actual scope/values/evidence/warnings/audit and all rendered pages, then close only if passed. |

`docs/evidence/2026-10-16-step12-native-affairs.json` records the precise handoff and prior native-control guard. No guard bypass, direct-export substitute, new financial data or duplicated accepted tests. Records/index/matrix updated; company launch/source-completeness requirements remain distinct.

## 2026-10-16 15:04 WAT - Native nonzero Management Accounts PASS
- Actual owner-saved10page `managememt account.pdf NEW.pdf`,539096bytes/hash4446ca324bd58c4f3c911bac5b1b8fcab5cb90291f6a6a51fc69d21e974e2f5a/snapshot13:57:49.136Z: book1/wholebook2+3/14Oct,92 printed data rows/11tables match applied UI.18BS/10P&L/24cash rows and totals match retained direct reference;24cash rows printed once. Income900/expense669.50/profit230.50/cash10177.50/equity10230.50/DrCr13322.84/difference0;13 warnings retained. All10pages rendered/individually visually accepted, no observed clipping/overlap/missing continuation. Applied report header establishes whole-book scope despite older branchId=2 URL footer.
- Evidence `docs/evidence/2026-10-16-step12-native-management-verified.json`. GL PRINT001 remains CLOSED; do not repeat completed financial/GL tests. Last remaining native output check: approved Statement of Affairs valuation1/net80.01, using its existing Print Valuation. No app/data/permission/gate writes. Prior native tool safety stop was a tooling limitation, not a confirmed app error. Records currently local until publication.

## 2026-10-16 13:26 WAT - PRINT001 CLOSED on actual native output
| Component | Result | Evidence / next action |
| --- | --- | --- |
| Single final totals | Native PASS | Exactly28 summaries for28 accounts, no repeats; all values match accepted reference. |
| Account headings and continuation | Native PASS | Zero header-only blocks across26 rendered pages;1011/1120 start with rows on5/8; long1010 repeats context on2-4 and totals only at its end. All-page overview and8 detailed-page visual checks accepted. |
| Financial content | PASS | All75 account/journal/source/debit/credit/running-balance rows match accepted reference; Dr=Cr13322.84/difference0; correct TEST ONLY book1/whole book/both dates14Oct, warnings retained. |
| Deployed source | SUCCESS | Functional04e3a7c previously accepted; latest equivalent-code7cf518f exact Railwayd5a2410e-430c-4754-a2ee-111909a3a290 SUCCESS/publichealthok. Prior16 focused tests/fulltypes/build PASS. |
| Separate native output checks | Still pending | Nonzero Management Accounts14Oct and approved Statement of Affairs valuation1; already accepted direct PDFs are not native-print proof. No repeated financial fixtures required. |

Actual `general-ledger NEW PDF.pdf`,763329bytes/26pages/snapshot12:19:10.866Z/hash3fb861d51676ca9a674e9196af5b71d59d4c489a48e95a9896ce2e75bbffc79c is retained unchanged. Evidence `docs/evidence/2026-10-16-step12-native-print-verified.json`. Both GL layout failures are CLOSED; earlier FAIL/pending entries below are historical. This is read-only output acceptance plus records, no app/finance/schema/grant/gate changes. More pages are intentional; source completeness is not independently certified.

## 2026-10-16 13:18 WAT - Current PRINT001 result
| Component | Result | Evidence / next action |
| --- | --- | --- |
| Repeated account totals | Native PASS | Both post-first-fix PDFs contain exactly 28 summaries and 75 unchanged source rows. |
| Heading correction implementation | Deployed | Latest `04e3a7c`, exact Railway `8f048055-5b0c-4322-ba46-b1443c6201c0` SUCCESS/health ok; populated accounts start on fresh pages, empty accounts compact, long-account headers retained. |
| Focused regressions and production build | PASS | 16 print/export tests, all typechecks/frontend/server build. No finance/API/data changes. |
| Latest native heading acceptance | Pending actual output | Owner request after latest release is outstanding. Latest 13:01 PDF predates it. Inspect new scope/75 rows/28 totals/zero header-only blocks and all rendered pages; do not close from tests or reuse the old file. |

Implementation is committed/pushed/deployed, not a failed deployment. PRINT001 remains awaiting final native acceptance, not CLOSED. Native Management/Affairs checks are separately pending. All original/partial evidence is retained; no new financial transactions or duplicate tests. This record accompanies final publication.

## 2026-10-16 13:14 WAT - Explicit populated account starts deployed
-04e3a7cf485fb49468c8ac388ca248dbe602f71a / Railway8f048055-5b0c-4322-ba46-b1443c6201c0 SUCCESS/publichealthok,16focused/fullbuildPASS. Owner newChromePDF request active afterthisrelease; expected morepages/accountstarts explained. Prior28totals/75rows nativePASS retained, remaining heading acceptance awaits actualnewfile, not assumed. No financechanges or repeatedfixtures.

## 2026-10-16 13:05 WAT - Explicit page-start local verification PASS
-16focused/fulltypes/productionbuildPASS on populated-account fresh-page rule. Screen/data/export preserved, print-only. Publishing then exactrelease/newnativecheck; totals/content alreadynativePASS, headingsnotyetaccepted. No API/schema/financechanges, no repeatedfinancialfixtures.

## 2026-10-16 13:04 WAT - Second native output: totals/content PASS, same two heading failures
-16page nativegeneral ledger day14.pdf NEW.pdf/snapshot12:00:37Z/hash617e73d2307d93793d8e1ea7529f2daad8eaeb1df1c8d944e813f3033f8f245a preserves75rows/28correctsummaryvalues/exactly28copies. Same1011p4/1120p6 headers still orphan after all-section avoid hints; actualpages confirmed. Evidence2026-10-16-step12-native-print-final.json records actual FAIL, not final acceptance.
- Current correction explicitly starts populated accounts on fresh print pages (morepages/readabilitytradeoff disclosed), compact empty sections/oversizedcontinuation/repeatedheaders preserved.16regressionsPASS/fullbuild running. SamePRINT001, no new financial/API/data changes or repeatedcash tests. Next release/newnative verification, not false closure from hints.

## 2026-10-16 13:00 WAT - Current print status and exact continuation
- Repeatingtotals nativePASS28/28, unchanged75rows. Headergrouping refinement6cc54b6 deployed exactRailwaya58574e6 SUCCESS/healthok,16focused/fulltypes/buildPASS. No financial/data changes. PRINT001 remains FIXED_DEPLOYED_AWAITING_FINAL_NATIVE_ACCEPTANCE, not CLOSED.
- No file newer than first-revision12:46 GENERAL LEDGER T.pdf atlastcheck. Owner pendingfreshChrome14OctwholebookPDF request; inspectnewoutputfor28totals/75rows/noheader-onlyblocks/longcontinuation beforeclosure. Preserve original/partialPDFs and evidence; no repeatedfinancefixtures. Records accompany finalpublication; separate nativeManagement/Affairs outputs stillpending.

## 2026-10-16 12:56 WAT - Grouping refinement exact release SUCCESS
-6cc54b6a7f1ef6725c57a1d147871d4c66b79f7d / Railwaya58574e6-cef4-4239-9e62-234e29c9cb97 SUCCESS/healthok,16focused/fulltypes/buildPASS. Whole short-populated section grouping now released, no forcedpages/heights or financechanges. Owner requestedNEWnativePDF afterrefresh; actual refined pagination still pending, priorpartialPDF not substituted. IAB session returnedlogin while Chromeowner active; avoid re-login until owner finishes print. Next newfile inspection, no repeated financial tests.

## 2026-10-16 12:50 WAT - Populated grouping refinement local PASS
-16regressions/fulltypes/frontend-server productionbuildPASS on refinedall-account section grouping. Same report/data, no forcedpageperaccount/fixedheight/duplicatefirstrow. Original post-fix nativePDF remains partial: totals/contentPASS/two populated headingsFAIL. Publishing refinement then actual native recheck; do not reuse earlier snapshot or close from tests alone.

## 2026-10-16 12:49 WAT - Actual post-fix native output: totals PASS, two populated headers FAIL
- Owner's GENERAL LEDGER T.pdf19pages/snapshot11:45:51Z/hash047e28de317a7fd33b233f376e87900796ce346a3eee852dd244e40a88eee018 confirms75unchangedrows/28correcttotals and exactly28summarycopies. Repeated totals now native PASS, no cash/accounting change. Original empty header-only cases resolved.
- Same PRINT001 remains partially FAIL:1011page4 and1120page6 headings detach before source rows. Actual pages rendered/visually confirmed. Refined existing grouping rule to prefer whole sections for short populated accounts too, without forcedpageperaccount/heights/duplicatedfirstrow; longtables may continue.16focused regressions PASS again, fullbuild running. Requires exact refined release and native reprint, no false closure.
-4130a98 evidence-only deployment2b182e05 SUCCESS confirmed. Native evidence2026-10-16-step12-native-print-acceptance.json retains partial results and originalbadPDFs. No new financial tests or duplicate issue ID.

## 2026-10-16 12:44 WAT - PRINT001 correction deployed; live DOM PASS, native output still pending
-7ad1f977256ec7670a9014cd9c22a056b5933a5a / exactRailwaycc519eae-8099-4ac8-8fd4-7635eed12d04 SUCCESS/publichealthok.16focused regressions/fulltypes/build PASS. SameexistingGL, not duplicate exporter/calculation; no financial data/API/schema changes.
- Actual Owner UI wholebook1/14Oct ApplyFilters snapshot11:41:18Z PASS:28accounts/75entries/28single-last-body summaries/0tfoot/9empty groupedsections; realthead+firstcontent/emptyprintguards present, DrCr13322.84/difference0/historicalwarnings unchanged. Actual28summaries and all75rows retained in2026-10-16-step12-print-live-dom.json, linked correction evidence. Ordinary existing Owner sign-in refreshed after expiry, no password/grants changed.
- Native pagination NOT yet PASS: one owner request for fresh Chrome GENERAL LEDGER FIXED 16 OCT.pdf after deployed refresh, oldfailed12:13output/directPDF not substituted. PRINT001 statusFIXED_DEPLOYED_AWAITING_NATIVE_ACCEPTANCE, not CLOSED. Next inspect newGL28totalcopies/noorphanheaders/unchangedrows, then other pending nativeManagement/Affairs outputs; no repeated accounting writes. Records/evidence accompany final publication.

## 2026-10-16 12:35 WAT - Print release candidate accepted locally
-16print/export checks and complete production types/build PASS; only existing nonfatal warnings. Native closing row/empty-account grouping correction is frontend-only; no changes to sources, decimal amounts, direct exporter, APIs or database. Protected checkpoint unchanged. Publish/deploy and actual liveDOM read-back next; actual Chrome PDF still required before PRINT001 closure. Evidence2026-10-16-step12-print-fix.json; original failed PDF retained.

## 2026-10-16 12:34 WAT - PRINT001 narrow correction / local regression PASS
- Existing GL template amended, no duplicate report: closing totals last row in normal tbody (not repeatedtfoot), empty-account header/summary kept together; true multi-page headers preserved with first-content guards. No finance/API/schema changes, old test records untouched.
-16print/export tests PASS (8native contracts/render cases +8unchanged direct-export cases); actual renderer cases0/1/120rows with28accounts preserve exact once-per-account summary, all source IDs, warnings and input snapshots. Fulltypes/build running; exactdeployment/live DOM/nativePDF verification pending. PRINT001 remains OPEN until real Chrome output checked, not closed by markup assertions.

## 2026-10-16 12:22 WAT - STEP12-PRINT-001 actual native PDF received and reviewed
| Check | Result | Evidence |
| --- | --- | --- |
| Native output availability / correct scope | PASS | Owner DONE; fresh GENERAL LEDGER TODAY.pdf,18pages/756952bytes, Skia/PDFm154,16Oct11:12:35Z snapshot;book1/wholebook/14Oct only. SHA256d68e3fbb90a4dab171c0e005218979e9cd91a7c4247713c838883e7e852bdbac. Not a new direct export. |
| Native financial content | PASS | All75 transaction rows/account-journal-source/debit-credit-running match accepted directPDF;28account total values correct;DrCr13322.84/difference0, historical warnings retained. No financial writes/repeated tests. |
| Native account totals pagination | FAIL / same Low PRINT001 |36total copies for28accounts.1010 repeats2/3/4;1100pages5/6,1120pages6/7,2100pages9/10,3000pages11/12,4000pages12/13,5010pages13/14. Defaulttfoot repeated byChrome; summary can precede unfinished transactions. |
| Native header/content grouping | FAIL / same PRINT001 | Header-only1000/page1,2300/page10,6010/page15. Repeatingthead retains context but not first-content/empty-account grouping. All18pages rendered/overview reviewed,1/2/6/7 detailed. |
| Other native outputs | Still pending | Nonzero Management Accounts and approved Affairs native outputs not newly provided. Prior accepted directPDFs remain separate/unchanged. |

Exact next action: narrow print-only non-repeating closing summary and first-row/zero-account grouping correction, then fresh native GL output. No duplicate issue ID or financial retest, no app implementation in this review turn. Updated3records/evidence locally, uncommitted. Original allocation/recovery/scan closures remain; Step12 NOT fully closed. Evidence `docs/evidence/2026-10-16-step12-native-print-review.json` supersedes the prior no-file status only.

## 2026-10-15 20:14 WAT - Final remaining-fix live results (supersedes earlier FAIL/BLOCKED financial/scan statuses)
| Check | Current result | Exact evidence / boundary |
| --- | --- | --- |
| STEP12-ALLOC-UI-001 | CLOSED / live UI PASS | Retained28/review11/native46; original deposit mapping/evidence revalidated, no fake allocation bank mapping or second cash. |
| Dependent credit/writeoff staff writes | PASS | CN6/12/47, application30/13/48, writeoffaudit22/14/49, preparer15/reviewer16 actual screens, one posted audit each. |
| Written-off debt recovery | Implemented / live PASS, bank-only | Invoice23, sole bank cash source8/.25, review15/native50; linked immutable reversal9/-.25/review16/native51. Actual owner/preparer/reviewer screens. Bank/cash/native/legacy P&L +.25 then0, exact two cash rows/directions; service sales/VAT/writeoff/invoice payments unchanged. No ordinary invoice receipt or duplicate cash source. Cash-only recovery explicitly unsupported here. |
| STEP12-SCAN-ROTATION-001 | CLOSED / reproduced fixture PASS | Same originalPNG15 reindex,42 ->94%; correct B/L/phrase, owner UI94.0%/review-required suggestion;210768bytes/hash unchanged. No duplicate/new version or automatic field acceptance. Local90/180/270 coverage is bounded, not arbitrary scan guarantee. |
| Final current-source reconciliation | PASS | Book1/Lagos2/14-31Oct income904/expense673.50/profit230.50/cash10178.50/ARAPdeposit0/assets10231.50;DrCr13347.34/closingTB10905, bridges0;49posted/0currentmissing. Historical31precutover/3reviewrequired/unclassifiedcash-30 retained. |
| STEP12-PRINT-001 | BLOCKED actual native output only | No fresh browser-generated PDF/window; latest files are earlier accepted direct exports. Owner asked once asynchronously for Chrome Print Snapshot PDF. 3printcontracts/directPDF do not prove native pagination; do not repeat financial fixtures. |

Functional release ef8a855 / Railway198cae52 SUCCESS/migration/health confirmed. Four new isolated DB tests,498API/3prior skips,6OCR and fulltypes/build PASS. Protected checkpoint/private backup unchanged. `docs/evidence/2026-10-15-step12-final-fixes.json` retains before/positive/after snapshots, actual UI/audits, correct cash directions and scan bytes. Exact stop: Owner restored, all software/live finance+scan items accepted; inspect actual new native GL/Management/Affairs output when available. Not overall company launch certification or unconditional Step12 closure. This final acceptance record accompanies the evidence-only publication; no additional financial writes are needed.

## 2026-10-15 20:04 WAT - Retained allocation/credit/writeoff UI chain PASS
- STEP12-ALLOC-UI-001 CLOSED: preparer15/reviewer16 actual screens, allocation28/review11/native46; dependent CN6/12/47, application30/13/48, writeoffaudit22/14/49 each independently posted once. Cash effect0 for all four. Test book profit230.50/cash10178.50/ARAPdeposit0,47posted/0currentmissing. Historical31precutover/3reviewrequired retained. Full actual snapshots in final-fixes JSON; no duplicate records. Recovery and scan live acceptance still pending; native output not claimed.

## 2026-10-15 20:00 WAT - Exact remaining-fix release confirmed
- ef8a855f821a825e232df9ae28aa44cfd6adcba8 / Railway198cae52-222b-4ae1-8aef-8fc881080d49 SUCCESS; healthok. Existing28/CN6/credit30/writeoff22 live15/16screen checks now proceeding. Deployment is not their pass. Native print requests actual Chrome PDF only; direct export not repeated. New source fixtures not recreated.

## 2026-10-15 19:50 WAT - Corrections locally/isolated verified; not deployed/live closed yet
- PASS4new isolated network PostgreSQL cases: retained-mapping allocation/no duplicatecash/changedsource and wrongcontrol refusal; prewriteoff credit/no postwriteoff backdating; capped/idempotent/immutable bank recovery with originalwriteoff dependency and exact independent income post/reversal; different concurrent recovery requests cap/date/foreignbank/idempotent migration. Public11source baseline/owned namespace cleanup/tunnel closure preserved. Three source tests505.72s plus capacity51.98s, not another completed live-fixture run.
- PASS498unit/API/63files with3unchanged network skips;5new HTTP security/strict-body controls and6OCRtests (3newquarterturns). Types/build PASS, nativeprint3contracts PASS, actualprint pending. Backup fullrestore77tables/baseline verified; archive private, original checkpoint untouched.
- Implemented allocation and credit guards, linked bank-only recovery/reversal on existing bank ledger with separate native income review, recovery income/report/cash direction integration and conservative OCRorientation. Live continuation exactly retained28/CN6/credit30/writeoff22 and scan15, minimal .25recovery/reversal after originalwriteoff native posted. Do not repeat reviews4-10 or oldfive PDFs. No release/newlivepass asserted. Details `docs/evidence/2026-10-15-step12-final-fixes.json`.

## 2026-10-15 19:18 WAT - Corrections authorised, not yet accepted
- Implement allocation retained receipt mapping validation and pre-writeoff credit dependency; resume actual15/16 screens on28/CN6/credit30/writeoff22, not new sources. Add traceable bank-linked debt recovery with independent income posting and reversal; test scope/concurrency/cap/no duplicate cash. Improve bounded scan orientation then re-index existing15, original bytes must remain identical. Native Print requires actual browser output, never a relabelled direct-download test. Preserve current partial totals, original fixtures/checkpoint and uncommitted prior records; no new pass/deployment claimed.

## 2026-10-15 19:06 WAT - Remaining Step12 batch results (authoritative continuation)
| Check | Result | Retained evidence / next action |
| --- | --- | --- |
| Initial staff source writes | PASS seven cases | Preparer15/reviewer16 actual UI; reviews4-10/native39-45: funding7, cash27, deposit6, overhead15, schedule payment14, topup6, expense payment13. Original bill1/topup1/settlement2, no duplicate expense; one posted audit per review. Prior transfer UI remains accepted, not repeated. |
| STEP12-ALLOC-UI-001 | FAIL / High | Allocation28 preview400, no draft/native. No original bank mapping exposed; settlementDraft rebuild/hash also uses allocation mapping/evidence instead of retained receipt mapping. Fix both without bypassing source validation. |
| Dependent credit and write-off staff writes | BLOCKED | Creditnote6 -> application30 -> writeoffaudit22 await allocation28. No preparation/posting API substitute; reuse IDs after correction. |
| APR-001 immediate browser refresh | PASS | Owner rejected approval5/job39; Pending emptied and Recently Reviewed displayed same rejection without page reload. Retained correction/approval record, no deletion. |
| Written-off debt boundary | Guard PASS; recovery capability UNIMPLEMENTED | Invoice23 ordinary .01 payment400, no payment/bank mutation; UI Written Off/no recovery action. Not proof of a successful recovery accounting process. |
| Additional early-start/size/role variant | PASS bounded | Ops14 authorization403; Owner-authorized/verified40FT job40 Shipping released before PAAR; gate-in409 lists PAAR/Transire/TDO/Pullout. Shared-BL20FT job39 remains independently pending/unreleased. First pending-status closure returned400 not409, no state change. |
| Image-only PDF OCR | PASS bounded | New doc14 via actual upload;94% OCR, correct B/L and cobalt scan lantern text; original138920bytes/hash match; no auto-review. |
| STEP12-SCAN-ROTATION-001 | Medium observed limitation | New sideways PNG15,42%/gibberish, no suggestions, manual review warning; original210768bytes/hash match. No automatic orientation normalization; manual rotate/retained new version is current procedure. Not OCR accuracy PASS. |
| STEP12-PRINT-001 | BLOCKED unchanged | No actual new native Print PDF; existing IAB no-window issue. Accepted direct downloads not repeated or substituted as native output proof. |
| Partial financial reconciliation | PASS partial, NOT complete books | Income908/expense672.50/profit235.50/cash10178.50/AR6/AP0/deposit1; DrCr13339.84/closingDrCr10910, BS and cash bridge0;43posted/4missing exactly blocked chain. Original14Oct profit230.50/cash10177.50/DrCr13322.84 unchanged. |

Exact stop: Owner restored, applied Management Accounts/book1/branch2/14-31Oct. Retain all IDs and new dummy records; no repeats/deletions. Next correction is deposit allocation, followed ONLY by allocation28/CN6/credit30/writeoff22 actual staff UI and final reconciliation (target profit230.50, cash10178.50, AR/deposit0). Evidence: `docs/evidence/2026-10-15-step12-remaining-verification.json` includes source ledger,18+UI events, actual reports/audits/scan extraction/hash and explicit findings. No product fixes or deployment this batch; records/helpers local/uncommitted. Original seven defects remain CLOSED; new allocation failure is additional, not silently merged into old closure.

## 2026-10-15 18:51 WAT - Remaining generic staff screen coverage
- PASS actual preparer15/reviewer16 UI: funding7/review4/native39; cash27/5/40; deposit6/6/41; overhead15/7/42; schedule payment14/8/43; topup6/9/44; expense payment13/10/45. Original obligation1 + topup1; settlement2 clears payable without duplicate expense. No generic API/SQL posting substitute.
- FAIL new STEP12-ALLOC-UI-001 High: allocation28 bank-origin mapping unavailable on screen; preview400 Valid account and memo are required. Native settlementDraft revalidates deposit6 using mapping requiring bank5; candidate28 bankIds empty hides head. No draft/post created. Credit note6 enforces prior settlement dependency; application30/writeoff22 blocked downstream, NOT accepted. Continue independent controls/read reconciliation; do not claim expected all-posted totals as actual.

## 2026-10-15 18:38 WAT - Remaining source-review write fixtures ready, not yet accepted
- Actor15/16 logins PASS; no account/password/grant changes. Missing-write-only new fixtures stored docs/evidence/2026-10-15-step12-remaining-verification.json with per-step/inFlight duplicate protection. Jobs39/40/invoices22/23/native invoice prerequisites37/38 and eleven generic candidates created; no helper generic review/post actions. New sources funding7/receipt27/deposit6/allocation28/note6/clientcredit30/writeoffaudit22/overhead15/topup6/expensepayment13/schedulepayment14(schedule19). Existing accepted sources/transfer reviews untouched.
- Full final expected delta explicit in JSON: income+4/expense+4/profit0/cash+1/equity+1; no real financial services. Intermediate native report may show unmatched prerequisite recognition until UI batch completes; not a final reconciliation. Wrapped expense-payment response ID recovered from retained bill rather than repeating payment. Actual staff-screen prepare/submit/post tests now in progress; no generic family live-UI pass yet. Native print output remains unavailable, not retried or closed by existing direct PDFs.

## 2026-10-15 18:28 WAT - Remaining verification batch started, accepted tests excluded
- Owner requests all remaining checks continuously, no repeat of completed tests, three-file updates. Active coverage: new initial staff UI posting for remaining generic source families; browser approval rejection refresh; written-off-debt recovery boundary; bounded additional cargo/role/scan scenarios; native Print001 only if supported actual output becomes available. Existing seven fixes/PDFdownloads/transfer-review lifecycle stay CLOSED, no duplicate source/test creation.
- Clean master/origin before record update; prior final PDF evidence dd2d8db already published/deployed as recorded in Project State. No new live results yet. Use clearly labelled minimal dummy sources only where genuinely necessary, retain IDs and audit. No grants/passwords/flags/actual financial services/destructive operations or guessed company records. PASS/FAIL/BLOCKED and source-vs-live evidence kept separate.

## 2026-10-15 17:56 WAT - ACCT-PDF-001 CLOSED: five actual in-app downloads accepted
- f72262e23c513b59609317dd9b36bbc420f765ae / exact Railway1fabec5e-89bf-4d54-a324-9aa3e078bc63 SUCCESS; publichealthok. Fresh IAB applied original TEST ONLYbook1/wholebook/Oct14, actual Download PDF events returned saved GL18/TB8/BS8/Management15/Affairs2page files. No native window/user save needed; no new financial records, schema, permissions or accounting flags changed. Five SHA256 and snapshots retained in docs/evidence/2026-10-15-accounting-pdf-download.json.
- Independent actual-PDF acceptance:75GL transaction rows/all28unique account totals match UI; TB28account values/totals match; DrCr13322.84/TBclosing10900/BS10230.50/income900/expense669.50/profit230.50/cash10177.50. Retained approvedAffairs1:100.01/20/80.01, unknown amount not zero, preparer1/reviewer16/original2audits/warnings. All51pages content-extracted, bounded glyphs and page numbering/no active annotations checked; all-page rendered contact-sheet layout review plus detailed sample-page inspection PASS. Scope/policy/completeness/exceptions/unclassified-cash limits retained.
- Live branch-change hides obsolete valuation export immediately; no duplicate valuation/source created. Existing CSV/Print retained. Captured app warn/error logsempty. Initial TB native-date tool edit did not persist; verified explicit date-link scope used instead, no wrong-date file downloaded/no app bug inferred. Independent Affairs reviewer-label casing assertion corrected in harness only. Export tests8 + nativecontracts3 + API490/3prior networkskips + fullbuild PASS already recorded above.
- New direct-export acceptance CLOSED for bounded retained scopes, not universal font/volume/statutory acceptance. Native STEP12-PRINT-001 remains awaiting actual corrected browser Print output; direct renderer does not prove CSS route. Originalsevenfunctional findings remain CLOSED; company launch controls distinct. Publish final evidence/threefiles; no further app fixes or repeated financial writes needed for this download task.

## 2026-10-15 17:40 WAT - Accounting direct-download local verification; live acceptance pending
- New approved read-only feature ACCT-PDF-001 covers existing GL/TB/BS/Management/Affairs applied snapshots using installed jsPDF/AutoTable. No source records/financial writes, new backend endpoint or activation. Existing authorised scope, exact money strings, unknown-versus-zero, original warnings/exceptions/state/audit retained; original CSV/Print kept. Busy/error and obsolete scope/unmount cancellation tested.
- PASS: eight new export tests, three existing native-print contracts, existing API suite62files/490tests (same three pre-existing network skips). Five real fixture PDFs generated; independent full-field/text/page/bounds checks PASS over30pages, representative visual inspection including both Affairs pages. Local default-import mismatch corrected; local orphan source-exception heading caught visually and corrected with avoid/repeating table headers, now contract-protected. No universal unsupported-Unicode or extreme-volume claim; Poppler font-display warnings nonfatal in inspected pages.
- Final railway:build/types PASS with existing nonfatal warnings; release and actual browser-download evidence pending, not a live pass. Continue on IAB retained book1/Oct14four reports and approved Affairs1 only. Keep native STEP12-PRINT-001 OPEN awaiting corrected native print pagination; new renderer is not evidence for that route. Full details/evidence: docs/evidence/2026-10-15-accounting-pdf-download.json. Three records updated; commit/push/deploy not yet complete.

## 2026-10-15 17:10 WAT - Owner confirms no print window in IAB
- No window observed by owner; retained GL header still readable and captured page warning/error logs empty. Do not repeat Print Snapshot, claim a generated PDF or close PRINT001. App records/calculations untouched. This is a bounded browser-output limitation, not a newly proven financial defect.
- Source capability review confirms native accounting screens expose CSV/browser print, not direct PDF download. Proposed direct PDF export is awaiting owner approval, not implemented or tested. If approved, its new export tests must stay distinct from native browser print-layout acceptance; it cannot retroactively close PRINT001. Nonzero Management and Affairs native output remain pending; continuity notes local/uncommitted.

## 2026-10-15 17:07 WAT - User-requested IAB works; native PDF not yet produced
- PASS IAB routine Owner login/app navigation and retainedGLbook1/wholebook/Oct14only snapshot16:06:07.356Z,28actualtheadcontextrows/deployedheaderavoid rule. No new financial writes/fixtures, grants/flags/password changes or new valuation. Existing Railway tab untouched; new app tab2 shown/markedhandoff. Prior Chrome connection blocker is not a current IAB navigation blocker; own-tool telemetry warnings are not product failures.
- Actual IAB PrintSnapshot attempted once; click acknowledgement/subsequentDOM timeout atprint, nativewindow/save not observable. No new PDF inDownloads. PRINT001 remains deployed/awaitingactualPDF, not CLOSED or a newly proven print-generation failure. Ask owner if print/save window appeared; save ledger final.pdf only if present. NonzeroOct14Management/Affairs1 PDFs also still pending. No repeated financial tests; newnoteslocal/uncommitted.

## 2026-10-15 16:57 WAT - Reconnect retry cannot reach report pages
- Owner acknowledged reconnect. One inventory retry plus fresh CUA-session reset still returns browser request-header-policy load failure before page access. This is a testing-tool blocker, not a confirmed application defect; security warnings/policies were not bypassed. No new print command, records, role/accounting changes or financial writes.
- Downloads unchanged: no three requested native outputs. Do not repeat accepted earlier PDF tests or close PRINT001 from an acknowledgement. Wait for supported browser access or actual manually saved PDFs. Originalsevenfixes remain CLOSED; latest release success retained from16:51, not newly reverified. Local continuity notes updated/uncommitted.

## 2026-10-15 16:51 WAT - No new PDF; Chrome connection blocker
- Latest183a480/Railwayf91aef28-ffd9-470c-a069-a2cd74ad7bed SUCCESS confirmed. Current worktree clean before these local notes. Downloads has no new correctedGL/nonzeroManagement/Affairs output; last PDF remains13:51day14, already reviewed. PRINT001 remains awaiting native output, not CLOSED.
- Prepared Ledger print action could not start: previous Chrome connection unavailable; inventory replacement Chrome has no accessible tabs/header-policy loading error. No new print command, financial write, duplicate fixture, security override or role change. Ask owner to reopen app/reconnect browser extension, then inspect/rebind actual authorised session and continue retained outputs. Not an application defect. New continuation notes local/uncommitted.

## 2026-10-15 14:09 WAT - Exact robust print release SUCCESS; output-only handoff
-515182b11fc1daf42289dc51695908da54733377/Railway13083454-1dd9-4564-8ef7-30ca352c4a01 SUCCESS; healthok. FreshGLsnapshot13:08:34.971Z has28/28accountcontext rows inthead/colspan6 plus actual deployed header break-insideavoid rule. Actual live DrCr13322.84unchanged. STEP12-PRINT-001 deployed/awaiting nativePDF, not CLOSED by DOM.
- PASS retained approvedAffairs1 UI and1903byte actual CSV: assets100.01-liabilities20=net80.01; unknown bookvalue blank,4warnings/2originalaudit events/version1approved retained. No new valuation/journal/source/grant/flag. Existing old-tab extension blockage recovered via fresh samebrowser tab, no security changes.
- Batched owner handoff asks only native SaveasPDF: ledger final.pdf from preparedfresh14:08WATGL/Oct14only, management14.pdf from fresh14:08WATwholebook/Oct14only, affairs.pdf from approved1. User not asked for new figures or another financial test. Await actual files; inspect metadata/scope/pages before closure. TB/BS/ManagementOct15carry-forward acceptance remains bounded; fullcompany launch/coverage limits unchanged.

## 2026-10-15 13:59 WAT - Saved report PDF results; GL pagination still open
- PASS actual native TB4pages/BS4pages: whole TEST ONLY book1/Oct15carry-forward. All pages text/render/visual checked; TB28unique rows/OpeningDr=Cr10900/Period0/ClosingDr=Cr10900; BSassets=equity10230.50/liabilities0/equation0/yearprofit230.50. Warnings/scope/columns retained. Not Oct14period acceptance.
- PASS actual Management8page output content/layout for Oct15empty day only: periodzero/cash10177.50/yearprofit230.50/BS10230.50. Nonzero Oct14pack still not saved/verified. No new writes or tests fabricated from done replies.
- Actual latest day14.pdf15pages snapshot12:51:25.557Z has all28accounts, independently parsed unique per-account period totals13322.84each side, and retained controls; first-page visual still splits1010context/table. Previous day14GL15pages also split. Known fresh handoff snapshot was12:49:27/range14-15, unlike supplied12:51:25/range14-14/plain URL; caching is possible, NOT confirmed. STEP12-PRINT-001 remains open/awaiting actual corrected output.
- Robust follow-up moves single account code/name/category/opening/closing into actual table thead, repeats account context with columns and avoids splitting the header. Three durable AST/PostCSS checks PASS; all typechecks/fullproductionbuild PASS, existing nonfatal sourcemap/chunk warnings only. Initial PowerShell quoting error in PDF totals harness corrected; actual structured parse PASS, no app failure. Publication/deployment/native reprint pending at this checkpoint. Original seven defects remain CLOSED. No financial/approval/permission/valuation changes.

## 2026-10-15 13:39 WAT - Exact print release SUCCESS; reprint proof pending
- a1158b4241c0a28ccc46cf79d2c2c89ad8db3bcc / Railway3e5942f1-8ffc-4ee8-b259-088f9c2464b3 SUCCESS, public health=ok. Fresh live GL/TB/BS/Management DOM confirms new print-only rules. No financial or permission writes. STEP12-PRINT-001 remains AWAITING NATIVE REPRINT, not live CLOSED.
- Four applied-snapshot tabs prepared: GL wholebook1/allaccounts/Oct15/includezero+inactive to match actual baseline PDF; TB/BS/Management branch2/book1/Oct14. Owner asked to save four PDFs in Downloads/distinct names and reply done. Actual prior PDF content accepted; post-fix native pagination and other report PDFs not yet observed.
- Affairs print is not covered by the four snapshots. Read-only navigation attempted; Chrome extension UI blocks automation before existing approved valuation selection. No new valuation or replacement. Respect owner printing, resume from visible page after popup/print UI clears. Remaining coverage limits and actual company launch gates retained, no broad certification.

## 2026-10-15 13:29 WAT - Real native PDF content accepted; Low pagination correction ready
- Discovered user's real Chrome/Skia PDF in Downloads427108bytes/eight A4 landscape pages, created13:19WAT, SHA25642ce0a3a37db7b8b31347482e5ba27e9aee29be99a1fb0315b8c2ece1e501cc6. Full text plus all8rendered-page visual inspection: all28account headings once, no column clipping/amount loss/navigation shell; policy/scope/warnings/coverage retained. This closes the earlier no-output-received blocker for this supplied snapshot only.
- Important scope: whole book1, all accounts, zeros/inactive shown,2026-10-15to2026-10-15. No new dated postings means period Dr/Cr0, while prior bank10152.50/25, advances50, inputVAT3, capital-10000 and income-900 remain opening/closing. Not the Oct14Lagos account9 report, not transaction-row-heavy GL, TB/BS/Management/Affairs PDF acceptance.
- New Low STEP12-PRINT-001: account heading/opening paragraph separated from its table at several page boundaries (1010,1300,2200,3000,5010,6100). Existing h3break-after rule insufficient across the paragraph/table wrapper. Print-only paragraph/table break-chain correction implemented; frontend typecheck,4parsed print-only CSS contracts/fullrailway:build PASS. Native reprint after exact deployment still required; no false live closure. No data/finance/API change. Original source PDF retained ignoredtmp before user reprints.

## 2026-10-15 13:22 WAT - Output and posted-source selection coverage extended
- PASS real current Management Accounts read/CSV: income900/expense669.50/profit230.50/cash10177.50, BS and profit bridge differences0. Actual UI debit=credit13322.84 now includes final accepted native35/36. Actual CSV15438bytes SHA256 d700b4d36b49a81d3e0e6db37cb17fb8840119fd298ac08204b96ae34b1a25cd parsed; each final transfer appears once/net0; scope/policy/source-completeness/unclassified-cash warnings retained. Not a statutory cash-flow classification sign-off.
- PASS eleven posted selections/ten families in existing source-review UI: deposit5->6; receipt20->5; noncash allocation21->7; credit3->18; writeoff14->19; overhead11->13; topup5->25; expense12->26; schedule10->17; funding3->3; transfer3->36. All read-only/no duplicate preparation. Pre-cutover credit allocation17 merely inspected, not prepared/reclassified. No new review/journal/payment/fixture or grant; full per-family write UI coverage is not claimed.
- Three normal-mode skips are conditionally network-only CAP02 document concurrency cases, not uncompleted accounting tests. Prior2026-10-05 six-case actual Railway run already covered all three races; current source definitions and historical evidence checked. No repeated DB fixture run needed for this record clarification.
- BLOCKED native print/PDF: real Print Snapshot attempted, but connected Chrome controls expose only underlying page, no native preview/PDF export capability. Download-event wait also detached after successful CSV save; recovered browser through a fresh tab. No application print failure/blank PDF inferred without output. User acknowledged request to Save as PDF/attach; no PDF received yet. Dedicated retained GL tab handed off. Remaining broader role/scenario/write-UI coverage limits and actual company launch approvals retained, not falsely CLOSED. Evidence: docs/evidence/2026-10-15-step12-output-selection.json; screenshot ignored tmp/step12-live/source-readonly-20261015.png.

## 2026-10-15 12:04 WAT - Latest release verified; no repeated financial tests
- Latest deployment da710d6a-87d5-4465-8925-f998d59adad8 SUCCESS at e60adcc30b45f144846da6fea15c9a775e3e178d confirmed via authenticated Railway CLI; public /api/healthz status=ok. Prior evidence/helper publication is no longer awaiting deployment. No financial writes, repeated fixtures, source reposts or accounting-flag changes today.
- All seven confirmed Step12 defects/gap remain deployed/live CLOSED. Historical acceptance evidence is unchanged: 490 unit/API passes, three existing skips, three distinct source-review real isolated DB controls and all 28 closing controls matched. Today's checks do not constitute rerunning those tests or refreshing financial totals.
- Overall Step12 is not universally certified: native report print-layout/PDF verification remains pending; explicit source-family UI/browser/role/scenario limits in STEP12_LIVE_ACCEPTANCE.md remain limits, not new confirmed defects. Next technical action is the bounded output check and explicit acceptance of remaining coverage. Actual company approvals/openings/historical evidence or approved test reset/import/training/launch are separate prerequisites; do not reopen closed IDs or guess historical account mappings.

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

## 2026-10-14 18:20 WAT - Source-review implementation authorised, not yet accepted
- Owner approves existing review-screen extension with selected transactions and independent submission/posting. STEP12-SOURCE-UI-001 implementation in progress; no automatic queue/poster, no accepted posting UI claim yet. Reuse current adapters/dependencies/source keys and retained correction/audit history.
- Owner Super Admin browser session visibly confirmed after popup clearance; prior handback blocker resolved. Native current fixture32source postings/28control balances retained. No new data created by this read/decision phase, no repeated old financial tests.

## 2026-10-14 17:38 WAT - Published evidence and browser handback limitation
-151772d final records/helpers pushed, Railwayda1e7217 BUILDING, not fresh SUCCESS. Functional57aa5c7/5dc9974 exact deployments/live corrections remain confirmed. All accepted tests/figures unchanged; no further financial writes or repeat fixture creations.
- Actual reviewer16 manual UI after full28head role review removes incomplete-chart block, originalposted1/reversal2 immutable. Owner-session handback attempted, but Chrome extension UI blocks automation; logout/owner sign-in NOT confirmed. User asked to dismisspopup, then inspect actual current state before continuing. This is not an application finance defect or the old print modal.

## 2026-10-14 17:34 WAT - Invoice defects CLOSED through deployed same-record re-test
- CLOSED STEP12-INV-001:5dc9974/85a0e30d SUCCESS, genuinely unpaid20/native33/refusal409 and reviewed CN5/native34 retained;18/20reconfirmed409. CLOSED STEP12-INV-002:57aa5c7/9cfa3c3a SUCCESS; same21/INV-202610-006cancelled/detail-list outstanding0/originaltotal0.01/ARexclusion/repeatrefusal accepted. Health200:ok.
- Complete28head TEST ONLY role review/actual staffUI block removal accepted, protected controls/4adjustmentheads retained.230.50profit/10177.50cash/BSdifference0 unchanged; new evidence invoice-cancel-live JSON. No new fixture/posting in resume. Wrong AR UI path corrected to actual JSON API; failed read not new product defect, strict JSON guard added. All prior29data evidence contains JSON metadata.
-483unit/API/3prior skips/full build/typechecks/two isolated controls accepted; final28source controls/CSV/mobile/source evidence retained. STEP12-SOURCE-UI-001 still OPEN as user-facing posting implementation gap, workflow-choice question awaiting response. Native ON TEST ONLY; live print-layout/company-launch certification not accepted. No blanket full module/staff readiness claim.

## 2026-10-14 17:25 WAT - Final controls and current output proof
- PASS actual deployed final source review all28controls/no differences/missing/new missing-draft-stale;32posted/31pre-cutover/13excluded/3review-required, complete=false. PASS real staff Management390px width/no page overflow/reset and current CSV15300bytes/profit230.50/cash10177.50/scope/warnings; previous CSV is retained historical snapshot. Native-ui-live/final-reconcile evidence added, no print-layout/PDF claim.
-57aa5c7 pushed and exact9cfa3c3a BUILDING; same-ID21formatter/live resume pending SUCCESS. Source-UI design question presented; extension versus auto-review queue, both preserve independent posting. Full Step12 IN PROGRESS pending this implementation gap/output and real company launch gates.

## 2026-10-14 17:22 WAT - Final formatter suite accepted / retained re-test next
-483unit/API PASS/3prior skips/61files, complete typechecks/build/helper syntax/diff PASS. STEP12-INV-002 cancelled-display fix release-ready, exact same21detail/list/AR/normal-repeat refusal and18/20native guard plus28head review next; run resume-cancel only.
- Consolidated coverage/training in `docs/STEP12_LIVE_ACCEPTANCE.md`; actual scoped staff management screenshot13322.82balanced/230.50profit/10177.50cash retained. All method limitations and generic source-review gap explicit; no blanket system/staff-launch acceptance claimed.

## 2026-10-14 17:17 WAT - Exact native guard deployment and live cancelled-display defect
- STEP12-INV-001 High live protection PASS at5dc9974/Railway85a0e30d SUCCESS: retained18/native21 refuses409; truly unpaid20/native33 refuses409, Sent/0.01AR/no payments unchanged; CN5/native34 reviewed offset restores native totals without cash. Both live gatesON verified. Existing119.35s/61.29s isolated protection/race evidence retained.
- STEP12-INV-002 Medium OPEN: actual unrecognized issued invoice21 cancels normally but shared GET/list formatter still returns outstanding0.01; AR excludes it. Narrow cancelled/written-off display guard with original total retained added;12focused tests PASS. Build/release and `resume-cancel` next, no new records. Earlier test helper counted noncash CN as cash before any write; corrected, not product defect.
- Actual VAT staffUI native segmenteddate entry/register PASS: purchases300/VAT22.50/recoverable3/nonrecoverable19.50/net exempt sales900/output0. Management current13322.82debit=credit/profit230.50/cash10177.50 visible. Source completeness/historical caveats remain explicit.
- Actual retained AI audit44 document_search confirms explicit indexed-content question on12/13; original43container_documents metadata qualification is not content proof. Exact vendor14 one match accepted. No raw transcripts retained.
- STEP12-SOURCE-UI-001 High implementation gap: generic receipt/deposit/overhead/schedule/bank native adapters accepted through deployed engine only; ordinary public staff source-review/posting routes/UI absent. Existing configured invoice/duty/container UI does not cover them. Requires controlled workflow extension, not permission bypass or freehand protected-account corrections. Full Step12/staff launch NOT accepted; print-layout and actual books approval remain bounded outstanding work.

## 2026-10-14 17:05 WAT - Cancellation concurrency accepted / deployment next
- Actual isolated source prepare waits on row-locked invoice cancellation, then refuses SOURCE_REVIEW_REQUIRED with zero journal; race case PASS (61.29s suite), cleanup/tunnel verified. Retained native recognition protection/old-risk characterization separately PASS119.35s.480unit/API/3prior skips/full build/final typechecks PASS.
- STEP12-INV-001 locally corrected, NOT live CLOSED yet. Publish and verify exact release; re-use18/native21 for refusal, one necessary unrecognized issued cancellation control for normal behavior, then verify current230.50profit/10177.50cash unchanged. Original fixture phases must not be repeated.

## 2026-10-14 17:03 WAT - STEP12-INV-001 isolated-confirmed / focused guard verification
- High STEP12-INV-001: source-confirmed unpaid cancellation changes operational status without checking native recognition; owned isolated fixture retains107.50AR/income after prior cancellation. Not reproduced destructively against production. Correction guards retained draft/posted source events within invoice-row-locked state/payment/audit transaction; missing native schema remains compatible, OFF cannot bypass retained postings.
-480unit/API/3prior skips/full typechecks/build PASS including9new guard/actual cancel-route cases. One isolated119.35s characterization/protection case PASS with namespace/baseline/tunnel cleanup. Concurrent native preparation versus operational cancellation verification running; release/live same18retention409 and ordinary unrecognized cancellation pending. OPEN until exact release and live proof.
- Browser PASS GL native3source/balanced10000/preparer15/poster16/evidence; BS13322.80debit=credit/assets/equity10230.50/difference0; opening1verifiedzero/audit, valuation1approved80.01/unknownbook/noGL effect. Manual28head review required following new bank head, a functioning guard rather than defect.
- PASS direct document_search phrase on retained12/13 and exact vendor schedule14reader (one match). Natural query44cites correct versions/reportsphrase but tool-routing/contentprecision not certified. No raw assistant text retained.

## 2026-10-14 16:46 WAT - Latest Step12 support, controls and browser evidence
- PASS retained overhead11 top-up5/payment12/native25-26, asset20 purchase/recovery/native27-28, loan50 borrowing/repayment/native29-30, supported recoverable0.01/native31-32. Principal/recovery do not affect P&L. Current cash10177.50 (bank5=10152.50/bank6=25), income900/expense669.50/profit230.50, AR/AP/deposits0, advance50/inputVAT3, BSdifference0; earlier exported250.50 snapshot predates top-up.
- PASS actual deployed source reconcile with28 independently expected controls: zero differences/missing controls, no new missing/draft/stale sources. Historical31pre-cutover/3review-required remain, complete=false; not actual company certification. Evidence `2026-10-14-step12-native-reconcile.json` and support JSON; raw settings/user values/AI transcript excluded.
- PASS text documents12/13 versioning/indexing/exact downloaded bytes/foreign-scope404/retention409; approval4 rejected/resubmitted/approved/locked and correction task5 completed via API. AI metadata citations correct, qualified content claim NOT accepted as indexed-content accuracy; targeted follow-up pending.
- PASS actual reviewer16 mobile Trial Balance390x844, document/body widths390 and contained table overflow; override reset. Bank General Ledger visually closes10152.50. Print modal cancelled by closing our temporary tab; no printer output/PDF or live print-layout PASS. Step12 continues from journal drill-down and remaining UI/AI/lifecycle controls, no repeated creations.

## 2026-10-14 16:17 WAT - Signed-in report/CSV/penny refund acceptance; print/mobile incomplete
- Actual finance16 UI native report matches bank/GL/TB/BS/P&L900income/649.50expense/250.50profit/10197.50cash. Real14551byte CSV retains exact figures/scope/timestamp/warnings. Observer timed out but local downloaded file proves export PASS; no repeat export or fabricated preview.
- Job38/invoice18: zero draft send/pay refusal, tiny positive issue/Paid23/native22, originalrecognition21, refund24/native23/backSent/AR0.01, duplicate409, noncashCN4/native24 offsets revenue and receivable, final totals unchanged. Unissued cancel refused/draft19delete accepted. Cancelled issued/native-recognised edge is not covered by this scenario.
- Live Print Snapshot modal blocks browser automation; no print/mobile PASS. Owner asked to cancel preview; continue API checks. Screenshot proof saved; reset any partial mobile viewport override afterward. Source completeness remains explicitly false for historical31pre-cutover/3unclassified fixtures; no actual statutory/book-completeness certification.

## 2026-10-14 16:01 WAT - Alternate status live closure / bank-role-module data checks
-73296dc/Railway61673bc7 SUCCESS; same37 PUT all5final statuses409 with no partial vessel/status write. STEP12-OPS-001 CLOSED.471unit/API/3prior skips/build/typechecks retained.
- Bank6transfer2/native20 exactly25: bank5=10172.50/bank6=25/total10197.50, no income/expense/netcash; duplicate cross-table references409. Actual operations14 financial/native reads/writes403 and foreign17scope/container read404/administrativebank403 accepted.
-29broader module endpoints200 with sanitized metadata/numeric-summary evidence. Availability/access checks are not full calculation/UI/control acceptance. Actual signed-in output/browser/mobile and remaining acceptance still IN PROGRESS; no system-wide PASS claim.

## 2026-10-14 15:52 WAT - STEP12-OPS-001 local correction PASS / period service live PASS
-7real PUT route regressions plus471unit/API/3skips/build/typechecks PASS. Deploy/retest37final statuses pending; normal metadata editing and ready administrator navigation preserved.
- Deployed native head1011/id28 created zero for second QA bank. Empty future period2 close/reopen grants/review/closed-write-negative/no-journal/exact audit PASS; October remainsOPEN. Evidence native-bank-chart/native-periods JSON; actual service tests, not UI or company-wide reconciled close.

## 2026-10-14 15:46 WAT - More genuine deployed writes / STEP12-OPS-001 HIGH
- Standalone14/15(payment9/10/native16/17), CN3/native18, writeoff200/audit14/native19/BadDebt13 accepted; cash unaffected by CN/writeoff, advance50notexpense. Bank10197.50/AR0/inputVAT3/advance50/profit250.50 and all4native report totals reconcile. Safety negatives accepted; not a complete real-company reconciliation.
- Job36 actual assigned verification, PAAR/independent department controls/releases, gates/immutable retry, examination/release/delivery/empty/closed passed;37sameBL independent. Task4assigned15foundin dailyQueue/completed, originaltaskhistory retained.
- FAIL STEP12-OPS-001: owner PUT basic edit bypasses final-workflow checks and permits unfinished37Closed. Restored pending state with audit retained; fix shared prerequisite guard at route source, test/build/deploy/retest. No full Step12 acceptance yet. Runner response-shape/negative-status expectations corrected after read-only failures, not product defects.

## 2026-10-14 15:40 WAT - STEP12-OH-001 CLOSED / expense/VAT live acceptance
- Exact91a3088/Railway2e43bbae SUCCESS; unchanged retained payment10 accepted native14.40linked schedule13 settlement creates expense-payment11/native15, not standalone cash duplicate. Bill100/native13 expense recognised once/AP0. Repeat overpayment refused, paid deletion409, disposable unpaid12delete accepted.
- Operational/nativebank10277.50, VATrecoverable3, duty107.50/shipping107.50/terminal104.50/overhead100/nativeprofit580.50/TBbalanced/BSdifference0. Taxregister originalSTDduty/reversaloffsets, finalCOST/MIXED matches actual322.50directcash/319.50expense. Evidence expenses-live JSON/eventlog.
- Runner list-shape and initial wrong tax basis were test-input errors, corrected without duplicate source; not bugs. Adjustments14/advancepayment9 in progress. Remaining module/UI/control coverage pending; no full acceptance claim.

## 2026-10-14 15:33 WAT - STEP12-OH-001 local correction PASS / release pending
-1network owned case105.23s accepts same-day entered-later obligation, historical retry after later settlement, exact cash/AP/expense and future recognition refusal. Own namespace/source baseline/tunnel cleanup verified.464unit/API/3prior skips/build/typechecks PASS.
- Exact deployed receipt10 retest remains pending; preserve source IDs and resume-overhead after patch SUCCESS. Do not mark full module/system passed yet.

## 2026-10-14 15:30 WAT - STEP12-OH-001 HIGH / live FAIL, exact fixtures preserved
- Native payable rejects expense_payment10(60 dated12:00) although overhead11/native13(100) recognised same day. Root cause timestamp-based existedBefore excludes bill entered14:27. Source correction/test in progress; no closure claimed yet. Resume bill11/payment10, not duplicate duty/expense phase.
- Duty8/full recovery/reversal9/native8/9/bank restoration10700/duplicate409 PASS. Replacement duty10,shipping3,terminal4 native10/11/12 exercise nonrecoverable and40percent VAT. Initial wrong VAT-only input correctly refused; helper corrected to full inclusive gross107.50, not an app defect.

## 2026-10-14 15:22 WAT - STEP12-DEPOSIT-001 CLOSED by exact deployed live retest
- a64df51 / Railway9d3d9bd1 SUCCESS. Actual retained deposit5 Bank Transfer receipt posts once(native6) without method rewrite. Allocation21/native7 stable request retry accepted; native cashMovement0.00, no second bank receipt.
- Actual operational bank10700/nativebank10700/AR300/deposit0/profit1000; native TB balanced and BSdifference0. Evidence transactions-live JSON/event log. No duplicate client/bank/job/invoice/deposit created.
- Core/receipt phases accepted; full Step12 still IN PROGRESS, next expense/VAT/overhead/schedule/credit/write-off/operational/UI/period scenarios. Both native gatesON under explicit owner live-test authority; protections retained.

## 2026-10-14 15:08 WAT - STEP12-DEPOSIT-001 local tests PASS; live closure pending
-464unit/API PASS/3prior skips includes4real form-label/evidence and bank-negative cases.1network isolated actual Bank Transfer source receipt/idempotency/independent posting/source-preservation regression PASS, namespace/financial baseline/tunnel cleanup verified. Build/typechecks PASS.
- Alias correction does not rewrite source, weaken bank/grant checks or infer a bank. Deploy and retest retained deposit5, then allocate300once and reconcile expectedbank10700/AR300/deposit0/profit1000 before closing defect.

## 2026-10-14 15:03 WAT - STEP12-DEPOSIT-001 HIGH / actual live FAIL
- Client Deposits/native settlement integration: deployed deposit5 using valid `Bank Transfer` method recorded300 in bank5, native receipt refuses SOURCE_REVIEW_REQUIRED even with explicit valid bank mapping. Root cause known-label mismatch (`bank transfer` versus accepted `bank_transfer`), not missing bank or actual source corruption.
- Before failure: real client12/bank5, funding3 and duplicate reference409(no second funding), jobs36/37 share B/L/shipment18, draft/issued invoice17(total1000/2items)/native recognition4, partial cash20(400)/native5/outstanding600 accepted. Deposit5 retained; no native posting/allocation yet.
- Preserve exact IDs; fix builder alias/evidence compatibility and test before resuming retained deposit. No historical data deletion or silent method rewrite. Full system remains IN PROGRESS.

## 2026-10-14 14:49 WAT - STEP12-ROUTE-001 CLOSED by live retest; native core PASS
- Exact25557b7 release25c0b3cd SUCCESS, live finance staff15/16 authenticated/CSRF requests succeed without elevated authority. Foreign finance17 scope mismatch and unauthenticated calls refused;9real chain regressions included in460unit/API PASS.
- Actual live opening1: all27explicit zero new-QA-book accounts, bad unbalanced preview refused, stable prepare retry retained one ID, staff self-verification refused, independent16 verifies once; journalIdnull. Not actual company opening balances.
- Actual live VAT config1:5hypothetical codes, explicit Duty/Shipping/Terminal heads, independent review, owner self-approval refused. Manual1:0.12 depreciation supported chart, submit/post/retry controls; linked posted reversal2 offsets once. Valuation1:assets100.01/liabilities20/netassets80.01,1unknown carrying amount, independent review/no self approval/no journal.
- Actual live GL/TB/Balance Sheet/management: exact period0.24debit/credit and all closing/profit0 after manual reversal; four retained line entries, valuation has no financial posting. Evidence JSON/event log saved, no credentials.
- Bounds: this is new-book native core acceptance, NOT full operational source/bank/legacy opening reconciliation, whole-system UI or professional launch acceptance. Next operational write/source-link and UI/output/role/period verification. Both gates remainON for owner-authorised live testing; no old records deleted.

## 2026-10-14 14:41 WAT - Routing correction tests PASS, release pending
-460unit/API PASS/3prior skips/58files includes9real entire-router-chain regressions; complete typechecks/build PASS, live helper syntax PASS. Publish and verify staff access before closing STEP12-ROUTE-001. Initial live failure remains a confirmed defect, not a guess.

## 2026-10-14 14:39 WAT - STEP12-ROUTE-001 local correction acceptance
-9full-router composition regressions PASS: finance staff reaches catalog/options/openings/manual/tax/affairs/TB, unauthenticated/non-finance/foreign scope remain refused, AI admin access unchanged, unrelated paths404 rather than caught by AI. Full build/typechecks PASS; full units running.
- Live release/retest pending; do not close the defect before actual staff request succeeds. No opening/native financial journals posted yet; ledger-zero control has not been tested live.

## 2026-10-14 14:36 WAT - STEP12-ROUTE-001 HIGH / live FAIL
- Module: native Opening Balances/all accounting siblings for finance staff. Actual preparer15 GET `/api/accounting/books/1/opening-balances?branchId=2`403 `Admin access required` despite valid profile/grants. Bootstrap only; no opening/financial writes yet.
- Source-confirmed cause: AI router middleware is global, blocks routes mounted after it. Individual router tests cannot detect this composition defect.
- Corrective scope `/ai-assistant` only; keep AI rollout/admin and native finance/branch/grant checks intact. Full real-router-chain tests +live retest required; IN PROGRESS, not fixed/deployed claim yet.

## 2026-10-14 14:31 WAT - Step12 protection/activation/setup PASS (bounded)
- Fresh protected c816352 tag +286834byte private DB backup/hash verified; full isolated restore62tables/financial baseline PASS, restore DB removed. Existing operational baseline:11invoices/17containers/3banks/8clients; no historical invoice deletion or source financial mutation during activation/setup.
- Actual production config release6f8caa78 SUCCESS; remote current runtime accountingEnabled/schemaEnabled true, native tables exist. This is the explicitly authorised live rehearsal, superseding earlier OFF instructions; no actual accountant certification claimed.
- Live Users API created controlled finance15/16 and other-branch17; deployed engine created clearly labelled test book1/period1,27chart heads and restricted grants for test branches2+3 only, no HeadOffice book. Evidence IDs saved without credentials.
- Native opening/financial postings/VAT/valuation/workflow/report live tests not yet passed. Keep full system status IN PROGRESS until module-by-module acceptance and reconciliation, not from successful activation alone.

## 2026-10-14 14:18 WAT - Step12 real deployed write acceptance authorised
- User authorises controlled live test data mutations and native gate enablement. First create/verify new backup and restore rehearsal, then test with explicit dummy book/configuration/openings and independent test actors. Preserve application safeguards and retained record identity; no blind restore/wipe or invented professional approval.
- No new live acceptance PASS claimed yet. Track per-module UI/API/source/accounting reconciliation, write/reversal/retry, branch/role/period/output failures with exact IDs and expected/observed balances. Previously completed tests remain historical evidence, not substitutes for these new live scenarios.

## 2026-10-14 14:13 WAT - Step 12 acceptance scope only
- Explained Step12 from both approved roadmap records; no new tests or implementation started. Inventory existing acceptance first, then cover integration/source completeness, retries/concurrency/partial failures, finance/non-finance role and branch boundaries, periods/reversals, multiple containers/B/L and outputs; rehearse backups/restores/migrations in isolation.
- Step11 records-only release dbc06888 SUCCESS at c816352 and repeat deployed health/auth/OFF checks were observed in the preceding publication turn; old 'publish records' instruction is already completed. No fresh live test/deployment is claimed by this read-and-explain turn.
- Production accounting remains OFF under retained release evidence. Real opening balances, actual accountant/owner acceptance and reconciliations/training precede separate activation. No repeated records, test-data wipe or blind production database restore.

## 2026-10-14 14:00 WAT - Step 11 exact inactive deployment PASS
- `e1129183df8cffda72c45028fb2ad68d746ecbdd` pushed; Railway production `ca724baa-63cb-4113-8e21-7d1b719114d3` SUCCESS with matching commitHash observed. No generic push-only success claim.
- Post-release live health200:ok; new workspace/version API GETs401 unauthenticated. Official SSH current deployed NEW Step11 pure valuation/all4workflow OFF smoke and retained foundation/report smoke PASS with zero native connections/writes.
- Both production native accounting/schema variables unset/defaultOFF before/after release; actual runtime asserts inactive. No official native schema/posting/valuation record, live financial write, balance reconciliation or statutory certification claimed.
- Retained451unit/API PASS/3prior skips and5distinct isolated DB migration/workflow cases +build/typechecks/dummy browser/CSV/print/mobile acceptance. Original live test data, audit and checkpoints preserved. No new defect observed in this bounded deployment acceptance.
- Step11 implemented and deployed INACTIVE. Next separately authorised Step12/actual setup/reconciliation before separate activation. Publish these release records; older local/pending entries are historical, not new unfinished functional work.

## 2026-10-14 13:53 WAT - Step 11 inactive publication started
- User authorised commit/push/deploy and explicit OFF verification. Production native accounting/schema variables unset/defaultOFF before publication; local built Step11/native OFF smoke PASS with zero native connections/writes.
- Retained accepted451unit/API +5distinct controlled DB/UI/print cases; deployment health/auth/current-runtime acceptance pending exact release. No live financial write test or activation performed.

## 2026-10-14 13:49 WAT - Step 11 local acceptance
- 451unit/API PASS/3pre-existing skips;5distinct isolated cases PASS:3new valuation identity/concurrent decisions/immutable correction/scope controls (196.53s),2schema repeat/atomic rollback regressions (20.39s). Approval/retries retain one decision and create no journal; audit/payload/final-version deletion and unaudited decisions refused.
- Accepted built loopback UI: explicit unknown/book versus estimate input, interrupted-response same-identity retry, independent review, CSV formula-injection protection, print review state/evidence/totals/audit, mobile width, branch reset, refresh retains same-scope data but disables writes/export, inactive and failure displays. Dark-theme printed background fixed; final browser rerun and both rendered pages visually accepted.
- All typechecks/full build PASS (retained Vite sourcemap/chunk warnings); native OFF bundle checks include all4new affairs methods and refuse before connection. Isolated schemas cleaned; final namespace inspection `[]`; public11-source baseline unchanged; tunnel closed.
- No official/live valuation write or deployment performed. Step11 is local-only, not yet committed/pushed/deployed. Existing production Step10 release remains385c02f. Pending publication proof is distinct from actual accountant valuation/completeness/statutory acceptance.

## 2026-10-14 13:48 WAT - Step 11 controlled evidence
- New calculator/API cases included in451PASS/3prior skips. Network isolated PostgreSQL:3new Step11 tests PASS plus2existing migration idempotency/rollback tests PASS; public source totals unchanged, own schemas removed and tunnel closed.
- Concurrency/retry identity, independent approval, review-state conflict, scope/access refusal, unaudited raw SQL decision refusal, final payload/audit immutability, cancelled/rejected corrections and superseded lineage verified. Approval creates no journal.
- Built loopback dummy UI and OFF smoke PASS. Print visual review found dark unused-page background; fixing locally before final visual acceptance. No new live test record or production accounting activation.

## 2026-10-14 13:31 WAT - Step 11 implementation scope
- Statement of Affairs has no existing implementation. Build/test a separate reviewed valuation schedule; do not repeat accepted Step 10 tests or interpret a valuation as a posted Balance Sheet.
- No live write test, new test record, posting or activation performed. Official accounting stays inactive.
- Pending: calculator, permissions/scope, independent review, immutable history/idempotency, isolated database and UI acceptance.

## Current Test and Defect Register - Authoritative as of 2026-10-14

### Step 10 Exact Inactive Release PASS - 2026-10-14 13:00 WAT

- Functional d183db0 exact Railway bba983ec-3e36-4962-90fb-ff0fe792ad3a SUCCESS at
  matching full hash. Post-success health200:ok, new BS/management endpoints401
  unauthenticated. Official SSH NEW deployed statements/retained due/native OFF
  smoke PASS, zero native connections/writes; both production switches defaultOFF.
- Retained11distinct DB/435unit/API/3prior skips/full build and built new/shared
  report/dashboard/CSV/print/mobile acceptance PASS. Owned namespace[]/closed tunnel,
  public11source preservation and protected checkpoint accepted. No new open defect.
- NO signed-in official posting, native schema activation, real opening/balance/
  due schedule reconciliation or professional certification claimed while inactive.
  Missing legacy/bill terms, opening allocations, cash purpose and budget basis
  limitations remain explicitly disclosed. Actual setup/activation is separate.
- Next Step11 on instruction; publish release records, not more functional changes.

### Step 10 Controlled Acceptance PASS / Release Pending - 2026-10-14 12:51 WAT

- 11DISTINCT owned DB cases PASS:3new BS/management/VAT/control +2retained/legacy
  invoice terms +4shared GLTB +2shared invoice/idempotency. Final7PASS797s and4PASS358s.
  Equation, accrual/cash differences, deposits, allocations, unpaid bill/settlement,
  noncash adjustment, original duty VAT/reversal, drafts, grants/date/branch, source
  uniqueness, shared B/L allocation, budgets and legacy immutable hashes accepted.
- 435unit/API PASS/3prior skips (55files), full build/typechecks/new OFF zero-native-DB
  smoke and built BS/pack/shared GLTB CSV/print/mobile/scope/refresh/error/drilldown/
  accessibility/dashboard entry PASS. Six-page management print text/render reviewed;
  split KPI cards corrected. Source guard rejects wrong inclusive VAT test input.
- Every owned run preserves public11source aggregates; final namespace inspection[]
  and tunnel closure confirmed. No production native schema/config/posting or actual
  company reconciliation claimed. No new confirmed open defect from this task.
- Exact inactive commit/push/deployment/health/auth/bundle proof pending. Missing
  historical/bill due and opening allocations remain explicit data/review limitations,
  not fake zero/overdue balances. Real setup/cutover approval remains separate.

### Step 10 Seven DB Cases PASS / Final Terms Regression - 2026-10-14 12:48 WAT

- Final7DB PASS797s/62filtered: BS/P&L/cash bridge/ARAP/jobs/budgets, duty VAT/reversal/
  draft, scoped control gates, plus4existing GLTB cases. Public11sources preserved.
- 434units/API/3prior skips/full build/OFF/built reports and dashboard entry PASS.
  Print cards kept together; generated print content/render inspected. Dummy branch
  selector/dashboard schema fixtures corrected; no product workaround required.
- New due retention/legacy hash compatibility and2existing invoice concurrency cases
  still running; final unit count435 pending. Earlier network run and mistaken VAT
  test input are superseded by accepted reruns, not unresolved financial bugs.
- No production posting/schema/flag change; exact inactive publication pending.

### Step 10 Local PASS / DB Connection Recovery - 2026-10-14 12:15 WAT

- 433unit/API PASS/3existing skips; full build/typechecks and built new BS/pack plus
  shared GLTB CSV/print/mobile/OFF/error/scope/drilldown checks PASS. Final hardening
  reruns and rendered-print review pending. Two initial test assertions corrected:
  allocations have NO cash entry; existing CSRF refuses writes with403.
- Main controlled DB invoice/deposit/allocation/collection/unpaid bill/settlement/
  noncash adjustment/GLTB/shared-BL budget reconciliation PASS. Subsequent network
  ECONNRESET invalidated remainder; not a financial assertion defect. Exact owned
  namespace inspected/recovered, public11aggregate baseline preserved; rerun next.
- No new live writes or native activation. Legacy immutable due details are absent,
  explicitly Undated; unallocated controls/cash purposes and budget bases disclosed.

### Step 10 Acceptance Planned - 2026-10-14 11:50 WAT

- Authorised read-only reporting engineering; not yet accepted. Test balance-sheet
  equation/earnings, accrual versus cash, VAT/control balances, reversals/drafts,
  branch/book/date/grants, source uniqueness, aging gaps, job allocations, CSV/print,
  refresh/mobile/OFF. Owned isolated fixtures only; no production activation.
- Previous 11distinct VAT DB/419unit/API acceptance retained. Clean 8ed5e52 verified.

### VAT / Direct Expense Exact Inactive Deployment PASS - 2026-10-13 19:46 WAT

- Functional d8722c5 exact Railway8bf3da50-b5e2-457d-ac81-181020b70193 SUCCESS
  at matching full hash. Post-success health200:ok and unauthenticated setup401.
  Official SSH updated deployed VAT/direct/source/register and prior native OFF
  smoke PASS; zero native connections/writes. Both production switches defaultOFF.
- Final11distinct owned DB/419units/API/3prior skips/full build and built new/shared
  browser/mobile tests PASS. Source aggregates preserved; namespaces []/tunnel closed.
- No signed-in official VAT/source posting/live configuration/real tax return or
  company-specific reconciliation claimed while inactive. Those need separately
  approved real setup and activation; they are not failed engineering tests.
- Existing app records/checkpoints retained; no new open defect from this task.
  Step10 reporting remains unimplemented. Records publication follows.

### VAT / Direct Expense Controlled Acceptance PASS - 2026-10-13 19:38 WAT

- Final10DB PASS1147s/55filtered + focused1PASS115s/65filtered =11distinct accepted
  cases:7new setup/VAT/direct-source controls and4shared invoice/opening/manual/GLTB.
  SQL tax-control protection, audit linkage, idempotent migration and zero source
  mutation verified. Initial4PASS/2FAIL findings corrected and final rerun accepted.
- Final419units/API PASS/3prior skips,54files; full typechecks/railway build/OFF smoke
  PASS. Built new setup stable retry, independent configure/post, source gross/VAT
  preview, exempt versus zero invoice item selections, posted register, branch
  clearing, refresh/error/OFF, mobile/accessibility PASS. Shared opening/manual and
  GLTB CSV/print UI PASS; screenshots inspected and mobile bounds asserted.
- Public11source aggregates unchanged; owned namespaces [] and closed tunnel after
  final inspection. No production fixtures/source writes, professional tax approval
  or official activation inferred. Exact inactive publication is the remaining gate.

### VAT / Direct Expense Final Local PASS / Ten DB Cases Running - 2026-10-13 19:22 WAT

- Final419unit/API PASS/3prior skips, all typechecks/builds/OFF zero-DB gates PASS.
  Built new setup/source/register and shared opening/manual/GLTB CSV/print checks
  PASS. Mobile dialog viewport/scroll bounds and screenshots inspected, no clipping
  or accessibility errors after explicit dropdown-label/child-width correction.
- Initial6owned DB cases4PASS/2FAIL; fixed invoice rule-array ordering and outdated
  test config selection. Final6new+4shared run active, not accepted until completed.
  Added plain-text unrelated journal exclusion and configured draft inspection proof.
- Original source data not changed; all UI writes dummy loopback and DB writes owned
  isolated namespace only. No push/official native activation/live VAT write claimed.

### VAT / Direct Expense Initial Local Acceptance - 2026-10-13 19:12 WAT

- Initial419unit/API PASS/3existing skips and full typechecks/build PASS.
  Six owned network DB cases and built dummy UI currently running; not accepted yet.
- Review hardening includes rule-array order equivalence after storage, explicit
  configured draft inspection (posted-report route intentionally remains posted
  only), tax account protection, audit scope and avoiding JSON casts on unrelated
  freeform journal evidence. Final complete reruns pending.
- No new production source records, official VAT decision, activation or live
  financial write acceptance claimed. Flags remain OFF pending publication proof.

### VAT / Direct Expense Acceptance Planned - 2026-10-13 18:40 WAT

- Authorised configuration implementation pending, not a passed live write test.
  Check exact inclusive/exclusive VAT, exempt versus zero-rated, recoverable versus
  cost VAT, duty/shipping/terminal heads, branch/date/access, independent approval,
  immutable versions, duplicate source prevention, reversals and posted GL/TB/VAT.
- Use owned isolated fixtures and built UI; preserve production records and OFF
  flags. No second ledger or automatic source replay. Exact deployment proof required.

### Opening Setup Exact Inactive Deployment PASS - 2026-10-13 18:16 WAT

- Functional9d2d070 exact Railway6acdcd78-6a60-4816-950e-f2e84cbf4c9d
  SUCCESS/matching hash; post-success health:ok, opening unauthenticated401.
  Official deployed updated opening/native bundle smoke PASS with zero native
  DB connections/writes. Both native switches false/defaultOFF verified.
- Nine distinct owned DB/405units/3existing skips/build/built dummy browser
  acceptance retained. Isolated residual namespace inspection [] and tunnel closed;
  recovery preserved11public source aggregates. Original production records untouched.
- No signed-in live financial opening entry/real bank reconciliation/official
  activation or launch cleanup claimed while inactive. Next VAT/direct-cost setup
  and Step10 remain unimplemented; actual professional launch controls outstanding.

### Opening Setup Final Controlled Acceptance PASS - 2026-10-13 18:05 WAT

- Final8DB PASS709s/50filtered and focused2PASS159s/57filtered:9distinct scenarios
  (5opening controls+4shared opening/source/manual/GLTB). Includes direct SQL
  readiness refusal, exact posted schedule, explicit-zero no-journal, rejected
  version preservation/current reviewer after preparer revocation, and legacy
  cancellation without opening-readiness bypass. Native/source/money guards retained.
- Focused first attempt lost tunnel after legacy case passed, so owned teardown
  incomplete. Verified exact failed-run namespace/time, removed only that schema;
  public11source preservation during recovery PASS. Final fresh focused run and
  schema/tunnel cleanup PASS. No production/source/actual-role mutations.
- Final405unit/API PASS/3existing skips,52files; full build/typechecks/OFF zero-DB
  smoke, built opening stable retry/preview/independent reviewer/explicit-zero/
  changed-chart/refresh/scope/mobile/accessible dialogs/OFF/errors and shared
  manual/GLTB/CSV/print browser checks PASS. Screenshots visually inspected.
- Accounting remains INACTIVE; no official live opening figures or launch test
  claimed. Exact deployment proof pending push; future live reset is separate.

### Opening Setup Local PASS / Shared Timeout Retest - 2026-10-13 17:29 WAT

- Final405units PASS/3existing skips,52files; typechecks/build/OFF smoke and built
  opening/manual/report browser checks PASS. Opening form retains existing figures
  on refresh, blocks incomplete changed charts, starts added accounts blank, and
  independent reviewer/dialog/mobile checks passed. Screenshots visually reviewed.
- DB7PASS/1timeout after canonical hash fix:4new plus opening/invoice/GLTB shared
  passed; old manual case120s timeout corrected with case-only240s allowance.
  Current8rerun running. No guard weakened, final acceptance not inferred yet.
- Added raw-SQL readiness refusal and owned legacy-draft cancellation control;
  focused post-change DB proof pending. Test trigger changes only in owned shadow
  schema, never production. Live flags false; no production figures/schema/reset.

### Opening Setup Initial Acceptance / Canonical Hash Correction - 2026-10-13 17:07 WAT

- Initial404unit/API PASS/3existing skips. Initial8isolated cases1PASS/7FAIL:
  stored JSONB key ordering caused unchanged opening evidence to fail its hash
  comparison. Fixed using existing stableEvidence; new unit regression covers
  reversed key order after storage. Type errors also corrected, rebuild pending.
- Owned failed-run tunnel closed; no production changes/publishing. Eight-case
  DB rerun and updated unit/build/dummy desktop/mobile acceptance still pending.
- Complete zeros/current grants/independent decisions/readiness/source and GL/TB
  controls remain required. No official approval, launch or fresh live acceptance.

### Opening Setup Controlled Acceptance Authorised - 2026-10-13 16:36 WAT

- Test complete chart/zeros, exact balance, dates/scope/current grants, distinct
  reviewer, rejection/correction retention, idempotency/concurrency, mandatory
  initial readiness and matching GL/TB. Use owned isolated/dummy browser fixtures.
- Owner confirms staff not launched and existing figures test-only. Future cleanup
  not performed/implemented; no live deletion, source rewrite or native activation.
- New opening work pending. Earlier Step9 acceptance retained; VAT/Step10 separate.

### Setup Verification Sequence Proposed - 2026-10-13 16:09 WAT

- Proposed, NOT performed: isolated opening-entry/reviewer/readiness acceptance,
  typed VAT/purchase treatment and direct-cost mappings, then Step10 report
  reconciliation. Reuse existing engine acceptance; no duplicate live fixtures.
- Real date/chart/balances/tax evidence required for activation, not for controlled
  isolated development. Owner asked next steps only; no code or live data changed.

### Accounting Policy Source Review / Verification Still Pending - 2026-10-13 16:03 WAT

- Recorded four owner requirements in ACCOUNTING_POLICY_REQUIREMENTS_2026-10-13.md.
  Source inspection, NOT new live write acceptance: reviewed opening/cutover
  engine exists; public opening setup/whole-chart-zero completeness/mandatory
  verified first-posting gate and typed VAT/purchase-tax treatment remain required.
- These are new setup/policy requirements, not reproduced production defects;
  do not renumber/reopen accepted ACCT-001..007 or Steps6-9 engineering tests.
- No balances, flags, source rows or test fixtures changed. Step9 acceptance
  retained. Future controlled checks must cover approved expense heads, taxable/
  zero-rated/exempt and inclusive VAT, recovery rules, opening permissions/current
  reviewer/readiness/duplicates/date/scope and no historic cash double counting.
- Exact go-live date, all-GL/bank opening schedule and actual tax/approval evidence
  still outstanding. No legal exemption or fresh live financial totals verified.

### Step 9 Exact Inactive Deployment PASS - 2026-10-12 18:18 WAT

- Functional710f58e exact Railway85a1facf-8e6b-40eb-82c9-4e6fb7bd3a76
  SUCCESS/matching commitHash. Post-success public health:ok; unauthenticated
  manual API401. Official deployed SSH smoke PASS, including all6manual methods
  and existing engine/report OFF gates, zero DB connections/writes. Both live
  native flags independently false/defaultOFF. No production schema/source writes.
- Final9owned-DB cases/390unit/API/full build/built dummy browser acceptance
  retained. No open Step9 engineering failure. Official real-book/live manual
  posting acceptance awaits actual professional controls and separate activation.
- Pre-Step9 remote checkpoint verified at578a43d and retained. Step10 remains
  not started; exact resume point is the accepted inactive Step9 release.

### Step 9 Final Controlled Acceptance PASS - 2026-10-12 18:07 WAT

- Final isolated9/9PASS/45filtered,736s:6manual cases and3shared invoice, GL/TB
  and prior-engine concurrency regressions. Preserved owned namespace/public
  source assertions and closed isolated tunnel. Earlier identity conflict fixed
  using adjustment:* without rewriting legacy manual:* identities or fixtures.
- Full390unit/API PASS/3prior skips (50files), full typechecks/build, built native
  OFF zero-DB smoke, manual dummy desktop/mobile/accessibility/stable retry and
  shared report browser regression PASS. Failed validation/revision rollback,
  rejected version retention, exact reversal, protected controls and grants covered.
- Native production remains OFF; approved real books and live adjustment posting
  are NOT tested/activated. Exact inactive deployment confirmation follows push.

### Step 9 Post-Correction Local Acceptance - 2026-10-12 18:05 WAT

- Full50unit files390PASS/3prior skips after adjustment:* correction. Rebuilt
  native OFF zero-connection smoke and manual built loopback desktop/mobile
  workflow smoke PASS. Nine isolated DB cases pending; production native OFF.
- No live manual accounting writes or official approval implied. Publication
  waits for final owned database acceptance and preservation/cleanup evidence.

### Step 9 Namespace Compatibility Finding - 2026-10-12 17:54 WAT

- Expanded run7PASS/1FAIL/46filtered: all6manual scenarios and shared invoice
  integration passed; older GL fixture surfaced a regression in newly reserved
  manual:* event IDs. New reviewed workflow now uses adjustment:*; old engine
  identities/fixtures preserved. Controlled final9case rerun pending.
- Namespace/public11source guard and tunnel cleanup passed even on failure.
  No release pushed/deployed yet; native production still OFF, no live records.

### Step 9 Interface and Build Verification PASS - 2026-10-12 17:51 WAT

- Final50unit files390PASS/3prior skips, full typechecks/build and local rebuilt
  native OFF zero-connection smoke PASS. Manual dummy-only browser workflow PASS
  for stable response retry, own submission/no self approval, separate reviewer
  posting, evidence/audit, control exclusion, branch isolation/refresh/OFF/errors,
  mobile dialog viewport bounds and accessibility. Screenshots visually reviewed.
- Prior built GL/TB/CSV/printed snapshot UI regression PASS; no live book totals
  or live accounting mutation implied. Final8owned DB cases still running.
- Production native flags independently false/defaultOFF; pre-Step9 remote tag
  protected at578a43d. Inactive deployment confirmation still pending publication.

### Step 9 Controlled Engineering Verification Started - 2026-10-12 17:15 WAT

- Test the existing engine's manual workflow: exact balanced amounts, evidence,
  reviewed control-account restrictions, immutable revisions, submission/rejection,
  independent posting, duplicate/concurrent retries, reversals and GL/TB integration.
- Verify named grants, book/branch boundaries, stale state and closed periods;
  blocked actions must leave no audit/financial side effects. Add inactive zero-DB
  and desktop/mobile interface checks. Isolated fixtures only, no production books.
- Tests and deployment pending. Step8 acceptance remains closed; official native
  accounting inactive until separately approved rules/openings/cutover.

### Step 9 Initial Acceptance - 2026-10-12 17:44 WAT

- Initial6owned DB scenarios PASS: exact manual/reversal GLTB, duplicate prepare/
  submit/post/reject, rejection/revision retention, protected/unreviewed controls,
  branch/grants/revocation/closed period, source bypass refusal, inactive gates and
  repeatable schema. 481s;48 prior scenarios filtered. Owned schema cleanup,
  eleven public isolated source aggregates and tunnel closure passed.
- Unit/API390PASS/3prior skips, typechecks/full build/local inactive zero-DB smoke
  PASS. Initial5API fixture failures were missing CSRF; fixed fixture, not auth.
- Built UI found ambiguous select labels; explicit accessible names added. Final
  browser test and6manual+2shared isolated source/report cases still running.
- No fresh official/live financial acceptance or production write inferred. OFF
  deployment/publication still pending. Current real accounting approvals required.

### Step 8 Exact Inactive Deployment Acceptance - 2026-10-11 22:30 WAT

- Functional187703d6d003a408ec78dee67c908a18c275bde1 deployed as exact
  Railwaycc0d733a-0941-423a-8a92-19dd5f8cb096 SUCCESS/matching commitHash.
  Live healthz:ok; public unauthenticated /api/accounting/catalog returns401.
- Official deployed SSH smoke PASS for exact GL/TB and OFF catalog/options/
  report/journal/source/opening/reconciliation gates, zero native DB connections.
  Both live native switches false/defaultOFF; no native production migration,
  financial fixtures or source changes. Protected pre-Step8 remote tag verified.
- Final5owned-DB/369unit/all build and built dummy browser/CSV/PDF checks retained.
  No fresh authenticated live GL/TB figures or approved official-accounting
  source/control completeness claimed while inactive. Real professional rules,
  reviewed openings/cutover and later separately authorised activation pending.

### Step 8 Final Engineering Acceptance PASS - 2026-10-11 22:26 WAT

- Final5/5owned-schema DB PASS (373s,43prior cases filtered): posted opening/
  movement/reversal/running/closing, drafts/cancelled excluded, read-only journal/
  audit preservation, immutable posted accounts/unused visibility, pre-cutover/
  unknown exceptions, whole-book all-grants/revocation, period/date/account scope,
  closed-period reads, disabled-before-native-connection and shared source proof.
  Schema/public11source guard/tunnel cleanup PASS; no production dummy records.
- 48unit files369PASS/3prior skips; full build/typechecks/inactive local smoke PASS.
  Final built-frontend loopback dummy GET smoke PASS for CSV/snapshot printing,
  source/journal dialog, branch and refresh states, mobile, inactive/error and no
  dialog warnings. Both rendered PDF pages reviewed; final coverage is not clipped.
- Exact inactive deployment acceptance next. No live native financial write or
  approved-accountant/control completeness inferred. Professional activation stays
  gated; prior closed operational/accounting correction defects not reopened.

### Step 8 Acceptance Milestone - 2026-10-11 22:25 WAT

- 369unit/API/calculation PASS/3existing skips (48files), full build/typechecks
  and updated local OFF smoke PASS, including exact GL/TB and zero connections.
- Initial built-browser dummy GET smoke PASS for TB/CSV/journal/branch isolation,
  same-scope refresh/mobile/OFF/error boundaries. Visual PDF inspection detected
  scrolling-layout print clipping; corrected before publication. Final rerun and
  rendered PDF review pending; this is not a live financial report pass.
- Initial owned-schema report run3PASS/1invalidfixture. Existing immutable posted
  account definition correctly blocked deactivation. Fixture corrected to assert
  that protection and deactivate only unused account; no engine guard change.
  Final4new report +1shared coverage cases running. No production financial writes.
- Official accounting activation, independent control balances and professional
  policy/opening/cutover approval remain outside this engineering acceptance.

### Step 8 Read-only Accounting Reports Started - 2026-10-11 21:57 WAT

- GL/TB engineering authorised; test exact balances, posted-only inclusion,
  opening/date/period semantics, inactive/zero accounts, per-branch/book grants,
  journal scope, CSV/print consistency and separate source coverage warnings.
- Prior Step7 acceptance stays closed. No fresh live financial writes or posting
  activation: test in owned isolated namespaces, deployed inactive checks later.
- Implementation and all Step8 acceptance/publication are pending.

### Remaining Step 7 Exact Deployment Acceptance - 2026-10-11 13:15 WAT

- fd5e13146cb1d40ed02e95cfaa17cd7b0c62a52d deployed successfully as
  Railway2e7d718f-df0c-4041-8c97-b60fb9a876e8; matching commitHash/SUCCESS
  confirmed. Public healthz:ok; deployed SSH inactive bundle checks PASS for
  settlement/invoice/operational/reviewed opening/reconciliation gates, zero DB.
- Both native flags absent/defaultOFF. Isolated accepted21distinct Step7 cases,
  final13shared regression,353unit/3prior skips and build evidence retained.
- No live financial write/retest or official acceptance inferred: posting is
  inactive pending real approved policy/cutover/opening/historical controls.
  Next public accounting interfaces belong to Step8, not this completed scope.

### Remaining Step 7 Supported Engineering Acceptance PASS - 2026-10-11 13:10 WAT

- Accepted21 distinct Step7 source/opening cases through final hardened5 and
  corrected16 runs. Final shared13 rerun PASS (743s;31filtered), including the
  last same-client invoice reassignment check. No claim that all44foundation
  cases ran fresh together;23prior foundation cases retain previous acceptance.
- Final46unit files:353PASS/3prior skips, full typecheck/build and rebuilt inactive
  zero-DB smoke PASS. SQL alias failure fixed before publication; isolated
  run-owned schemas/public11source guard/SSH tunnel cleanup all verified.
- Publishing inactive engineering. No live financial write or production schema
  migration performed. Actual professional approval/cutover/legacy controls and
  later public General Ledger/Trial Balance interfaces remain outside this pass.

### Corrected Sixteen PASS / Final Trace Regression - 2026-10-11 12:59 WAT

- Corrected overhead +2opening +13shared cases PASS:16/16,28filtered,942s.
  The five other hardened operational cases already PASS. Namespace cleanup,
  public isolated eleven-source preservation and SSH tunnel closure verified.
- Final353unit/3prior skips and all build/typecheck/inactive smoke checks PASS.
  Last settlement payload adds invoice identity; final13 shared cases now run
  to verify same-client invoice reassignment is rejected. Publication pending.
- No financial fixtures in production. These are isolated internal-engine
  tests, not live official posting approval or proof of public accounting UI.

### Hardened Five PASS / Final Overhead Regression - 2026-10-11 12:36 WAT

- Final operational run5PASS/1FAIL/38filtered. Failure was SQL ORDER BY paid_at
  ambiguity in new overhead UTC alias reader; corrected with qualified input
  columns before publication. Owned schema/public11source guard/tunnel cleaned.
- Final overhead+2openings+13shared source cases running. Initial8case PASS is
  not substituted for this corrected-code acceptance. No live fixtures created.
- Final352units/3prior skips/full build/typechecks/inactive zero-DB smoke PASS;
  one test-only treatment enum corrected. Publication/deployed proof pending.

### Initial Eight Remaining Source Cases PASS / Final Run - 2026-10-11 12:27 WAT

- Eight new cases PASS,36old cases filtered; initial schema/public isolated
  cash-source baseline/tunnel cleanup verified. Final six operational cases now
  rerunning because new balance/origin/timezone safeguards followed initial import.
- New final tests include UTC23:30 -> next Lagos date, funded loan/capital
  reductions, asset recovery, direct and scheduled overhead, changed prior cash
  refusal at write-off, broader eleven-source preservation. No live write records.
- Shared13invoice/settlement and2opening cases still pending final run. Full352
  units/3prior skips/build/typechecks/inactive zero-DB smoke passed before final
  legacy/opening delta; final build/unit acceptance and publication remain next.

### Remaining Step 7 Acceptance Started - 2026-10-11 12:06 WAT

- 41 new calculation/opening-review cases and API typecheck PASS. Added eight
  owned-schema database cases for remaining sources/openings; not yet passed.
- Includes duty reversal and bank transfers without artificial income, overhead
  top-ups/payment dedupe, five standalone classifications, non-cash credit excess/
  application/reversal, exact write-off, stale facts/control coverage and cutover.
- Prior settlement/invoice integration will be rerun because shared approval
  dispatch changed. No duplicate live fixtures or official posting activation.
- Publication/deployment acceptance pending; real policy/opening approval is not
  replaced by dummy isolated evidence. Prior closed application defects stay closed.

### Exact Inactive Invoice Source Release Accepted - 2026-10-11 11:00 WAT

- d0d8c0ceb81f71c3ea82b749bdb5b85e41d814c3 pushed; exact Railway
  f4ddb2b0-c713-4b0a-a6b8-0fc1e0149b86 SUCCESS/matching commitHash verified.
  Public healthz:ok, official SSH deployed native bundle smoke PASS: invoice/
  settlement/opening previews and fail-closed gates, zero DB connections/writes.
  Native schema/posting flags inactive; no production financial write scenario.
- Final5invoice cases PASS after retry-order delta; earlier combined13source
  cases PASS,23previous foundation controls not rerun this turn. Final311unit/
  3prior skips/build/typechecks PASS; both isolated schemas/baseline guards and
  tunnel closures PASS. No duplicate fixtures or source facts created in live app.
- Acceptance is INACTIVE Step7 source engineering, not full Step7/official books.
  Next source families, approved openings/reconciliation/cutover and real6A
  accountant approval remain outstanding. Prior closed Part A/CAP findings stay
  closed. Protected code/DB checkpoints preserved; records-only publication next.

### Final Step 7 Invoice Acceptance PASS / Release Pending - 2026-10-11 10:55 WAT

- Final5/5invoice cases PASS after object-key-order hardening;31other cases
  filtered. Earlier combined13/13PASS =5invoice+8settlement;23prior foundation
  cases deliberately not rerun this turn. Both owned-schema/public isolated
  three-source baseline/tunnel cleanup checks PASS. No production dummy records.
- Final311units/3prior skips (45files;19new mapping cases), full typechecks/build
  and inactive rebuilt bundle smoke PASS. Acceptance includes multi-container/
  shared-B/L invoice totals once, actual collection and zero-cash allocation,
  independent approval/retry dedupe, source/category/branch/cutover/period refusals.
- Publication/exact inactive deployment proof pending. Real6A professional rules,
  remaining Step7 source families, approved openings/reconciliation/cutover not
  complete. Existing source reports remain unchanged; no native official posting.

### Combined Step 7 Source Acceptance PASS - 2026-10-11 10:49 WAT

- Isolated13/13PASS:5new invoice +8existing deposit/collection controls.23prior
  foundation cases deliberately filtered. Owned schema removed, public isolated
  invoice-payment/deposit/schedule-payment baseline guards PASS, tunnel closed.
- Invoice/AR/tax recognition once per source, no shared-B/L/item multiplication,
  zero cash at issuance, actual receipt once and deposit allocation no second
  receipt. Concurrent source/post retry and status-change dedupe, stale linkage,
  cancelled drafts, unsupported credit/write-off history, branch/account/grant/
  policy/cutover/period restrictions accepted. No production financial write test.
- Final canonical object-key-order fix remains in focused5invoice acceptance;
  combined run predates that delta. Final311unit/3prior skips/build/typechecks/
  inactive local smoke PASS. Deployment/official accounting approval still pending.

### Final Invoice Mapping Units / Build PASS - 2026-10-11 10:45 WAT

- Final45unit files311PASS/3prior skips,19new mapping cases, full typechecks/
  railway:build and rebuilt inactive bundle smoke PASS. Added equivalent object-
  key ordering protection; no false retry conflict from rearranged JSON fields.
  Smoke asserts invoice and settlement gates before any DB connection/write.
- Combined13isolated source cases (8settlement+5invoice) still running; the
  process imported code before final canonical key-order hardening, so a final
  five-invoice run will confirm that delta. Do not claim final DB acceptance yet.
- Production native variables absent/inactive defaults; no configuration changes.
  Existing pre-Step7 checkpoint tag preserved. Publication remains pending.

### Step 7 Issued-Invoice Mapping / Isolated Acceptance Running - 2026-10-11 10:38 WAT

- Owner requests continuing Step7 while professional rules are pending. Existing
  deposit/collection engine reused, no duplicate accounting register or live data.
  Added internal issued-invoice preview/preparation and approval revalidation:
  reviewed recognition date (source has no immutable issued date), exact per-item
  income/client-funds splits, recorded tax control and source-ID deduplication.
  Invoice creation/status/collections and existing live reports are untouched.
- New18mapping units PASS: multi-container header once, zero cash at recognition,
  exact decimals, split/tax evidence, canonical retries and disabled-before-connect.
  Railway isolated Step7 source regressions running, full unit/build pending;
  do not describe these as passed, deployed or a production financial write test.
- No real policy/grant/opening approval inferred. Both production native switches
  remain off. Next: accept isolated invoice+existing settlement controls, publish
  inactive engineering only, then remaining Step7 families/reconciliation/cutover.

### Inactive Source Release Verified - 2026-10-11 02:23 WAT

- Functional5eee7675926d8d6e69308213d64d5b27e5fa2060 pushed; Railway
  b19f20c5-a54a-491b-8882-cb40845c0fe4 SUCCESS, exact commitHash match,
  public healthz:ok. Official SSH deployed bundle smoke PASS with no database
  connection/write: mapping/opening previews and fail-closed posting/preview
  gates. Both production accounting switches inactive, no production source test.
- Accepted31distinct cases across full30/30 (23foundation+7initial source)
  and final focused8/8 (23filtered), NOT a final single31run. Final source run
  covers receipt integrity, allocation/reversal, concurrency, stale approval,
  forbidden/ambiguous mappings, source identity, branch/period/cutover controls.
  Public isolated financial guard, owned-schema cleanup and tunnel closure PASS.
- Full292unit/3prior skips (44files), build/typechecks/local/deployed inactive
  smoke PASS. Source implementation accepted for FIRST Step7 FAMILY ONLY;
  no official openings/revenue/GL/TB or complete source coverage claimed.
- Outstanding: real6A professional policy approval; remaining Step7 mappings,
  dated openings/import/reconciliation and separately authorised activation.
  Notifications fix already deployed/bounded live-accepted at ec7a8f4; do not
  reopen old closed Part A finance/CAP/role findings or repeat completed fixtures.

### Final Step 7 Source Acceptance PASS / Release Pending - 2026-10-11 02:15 WAT

- Final focused8/8PASS;23foundation tests intentionally filtered, not failures.
  Earlier full30/30PASS included23foundation+7initial source cases.31distinct
  cases accepted across full/focused runs, not one final31-run. Added final
  allocation reversal/unchanged-parent receipt/freehand offset protections PASS.
- Owned-schema cleanup and public isolated three-source baseline guard passed;
  both authenticated test tunnels closed. No production fixtures/source writes.
- Final44unitfiles292PASS/3existing skips; full build/typechecks/inactive bundle
  smoke PASS. Exact inactive Step7 deployment/health/runtime smoke still pending.
  Step7 remains partial: other source families/approved openings/reconciliation
  and real6A sign-off still required before official source activation.

### Step 6 Full Fresh PASS / Final Source Cases Running - 2026-10-11 02:08 WAT

- Isolated PostgreSQL30/30PASS (23existing foundation +7initial Step7). Schema
  and tunnel cleanup passed; public isolated financial baseline guard unchanged.
  No live accounting writes. Final eight-case source run remains in progress,
  covering the final parent-receipt/allocation reversal safeguards separately.
- Final unit44files292PASS/3prior skips; final complete build/typechecks PASS;
  local inactive-bundle smoke PASS, zero DB connections/writes. Production
  schema/posting flags still false. No duplicate foundation or source register.
- This is technical acceptance, not accountant approval/full Step7 coverage,
  approved opening import or new live source posting. Exact release pending.

### Notification Live Acceptance / Step 7 Isolated Acceptance Running - 2026-10-11 01:52 WAT

- BRN-SCOPE-UI-002 bounded live PASS on ec7a8f4/Railway
  3bde9bfc-b62c-4154-8574-80003183e4f9 successful, matching exact GitHub link,
  public healthz:ok. Owner All->Lagos sidebar loads without old23 then17;
  bell settles83 versus All131. Cached reverse switch shows own23, not17.
  No live read/history writes or new records; those broader actions remain
  covered by local scoped fixtures, not freshly claimed live production tests.
- Step6 existing six technical phases/23distinct isolated checks reviewed,
  not rebuilt. Real professional approval and live activation remain separate.
- Step7 first source family is inactive engineering, not completed Step7 or
  official source cutover. Deposit receipt/allocation/invoice collection and
  linked reversal reuse the foundation; pure opening preview makes no writes.
  No guessed classification for credit notes, write-offs or excess collections.
- Mapping units12PASS/full44files292PASS/3existing skips; buildPASS before final
  safeguards. Existing isolated PostgreSQL tunnel is running the full foundation
  and seven new source controls in a run-owned schema; results pending. Public
  isolated source baseline must remain unchanged and owned schema/tunnel removed.

### Release And Step 7 Work Authorised - 2026-10-11 01:34 WAT

- Publish notification fix using prior local PASS evidence; deployment and fresh
  live badge/bell/history acceptance pending. No new production records needed.
- Step6 23distinct isolated controls/deployed inactive technical acceptance
  retained; policy sign-off not inferred. Start Step7 inactive source/opening
  engineering and controlled isolated tests, not an official cutover/backfill.

### BRN-SCOPE-UI-002 Local Regression PASS / Live Pending - 2026-10-11 01:32 WAT

- Branch-bound query/cache and captured request scope now cover system alerts,
  workflow events and alert history in sidebar, bell and Notifications page.
  All five read/viewed hooks capture the selected branch; existing endpoint
  permissions and invalidation prefixes retained. No duplicate functionality.
- Five focused tests PASS: distinct all/branch/filter keys, explicit headers
  despite different local storage, cancellation, captured read/viewed writes
  through CSRF, sibling/history invalidation and optional-call compatibility.
  Full API unit suite 43 files/280 PASS/3 prior skips. Full railway:build and
  final client rebuild PASS with existing sourcemap/chunk-size warnings only.
- Local built-UI eight groups PASS: slow All->Lagos without old/partial count;
  cached all/head-office/Lagos identity; single workflow plus all-read refresh
  preserving other-branch unread records; history/workflow rows drop on scope
  switch; rapid switching/late response; empty versus failed branch; mobile;
  explicit three-source headers/allowed read writes only/no render errors.
  Existing dashboard eight groups and Documentation/Invoice smoke also PASS.
- Test harness ESM-context and incomplete dashboard-fixture errors corrected,
  not logged as application defects. mark-viewed is intentionally a no-op in
  the UI fixture to isolate explicit read tests; the hook request is tested.
  This is not fresh deployed acceptance or an isolated database write test.
- Local only, uncommitted/unpushed/undeployed. No live read-state, financial,
  schema, role or configuration writes. BRN-SCOPE-UI-002 remains awaiting exact
  release confirmation and live All/Lagos/Head Office badge/bell/history check.

### BRN-SCOPE-UI-001 Live Acceptance PASS - 2026-10-11 01:08 WAT

- Pushed functional3c2c149; exact Railway1764574f-a2e5-48aa-af1f-285df10e50cf
  successful with matching GitHub commit link. Public healthz:ok after release.
- Fresh owner reload. Immediate All->Lagos Operations: accessible loading state,
  no old17container card/Head Office bank. Loaded Lagos10containers. Immediate
  Lagos->All Finance: accessible loading state, no previous4200/2231.50 values.
  Loaded All4201revenue/-15707770.50net. Cached Lagos revisit correctly shows
  4200/2231.50, and restored All shows4201/-15707770.50. Financial records
  unchanged; no live fixtures/payment/setting/role mutations.
- Closed BRN-SCOPE-UI-001 for dashboard sources. Bounded live acceptance only;
  local slow/error/mobile/empty/late-response tests remain distinct evidence.
- Separate Low BRN-SCOPE-UI-002: sidebar Notifications badge briefly retains old
  count on switch (23All versus17Lagos); settled count correct. Shared unscoped
  notification key in source. Not fixed here or proof of financial/cross-role
  leakage. Review notification cache scope separately; no duplicate prior ID found.

### BRN-SCOPE-UI-001 Release In Progress - 2026-10-11 01:02 WAT

- Owner authorises commit/push/deploy; local regression evidence retained.
  Exact Railway release/health/live branch-switch acceptance still pending.
  No live test fixtures or financial changes required for this display fix.

### BRN-SCOPE-UI-001 Local Regression PASS / Live Pending - 2026-10-11 00:59 WAT

- Fix all eight dashboard data sources with branch-specific query identity and
  matching explicit request scope; retain existing endpoint calculations and
  permissions. No database/schema change or production data mutation.
- Five focused cache/header tests PASS; full unit 42 files/275 PASS/3 prior skips;
  complete railway:build/typechecks PASS. Local headless built-UI eight assertions
  PASS: All->Lagos Operations, Lagos->All Finance, cached revisits, failed new
  branch, loaded empty branch, rapid switches/late response, mobile, all eight
  request-source headers. GET-only fixtures, no uncaught page errors or writes.
- Existing Documentation/Invoice keyboard/responsive built-UI smoke PASS.
  Test-only selector and rootDir import issues corrected before final acceptance.
- Engineering acceptance only: no commit/push/deployment or fresh live acceptance
  yet. Status implemented locally; bounded live re-test remains after exact
  release verification. Other modules' cache behavior not claimed fixed/tested.

### Branch Meaning Correction - 2026-10-11 00:42 WAT

- Existing branch rows can be separate managed business units, including sister
  companies or individual locations in the owner's operating model. No separate
  group/company hierarchy requirement has been confirmed; absence is NOT a bug.
- This supersedes the earlier company configuration capability-gap framing.
  Existing scoped records/combined viewing retained; official policy mapping is
  distinct. BRN-SCOPE-UI-001 remains unfixed. No new live test or source mutation.

### Branch Positioning Read-Only Check - 2026-10-11 00:32 WAT

- Inspected existing owner session: Branches, branch selector, User Management,
  Branch Comparison, All Branches and Lagos dashboards. No duplicate fixtures,
  source writes, role changes or new staff login/API negative test.
- Branch list #1 Head Office/#2 test Lagos/#3 test Abuja; no Merit/Ace. All-time
  financial dashboard matches comparison: Lagos4200-700-301-967.50=2231.50;
  combined4201-701-15710303-967.50=-15707770.50. Operational counts settle
  at10Lagos/17combined. This is bounded UI reconciliation, not all ledger balances
  or statutory consolidation acceptance. Original All Branches Finance restored.

| Issue | Priority | Evidence / cause | Correction required | Status |
|---|---|---|---|---|
| BRN-SCOPE-UI-001 | Medium | All->Lagos initially labels17containers and prior combined amounts as Lagos; settled count10. Lagos->All Finance initially labels4200revenue/2231.50net as combined; settled4201/-15707770.50. BranchProvider changes label and invalidates shared queries; original dashboard keys omitted scope. | Eight dashboard sources now key/bind requests to branch scope; unseen scopes load without old figures, cached revisits retain only own snapshot. | CLOSED:3c2c149 pushed, Railway1764574f successful, bounded live re-test PASS at01:08WAT. Prior unit/build/local-UI PASS retained. No persistent mismatch or cross-role leakage proved. |
| BRN-SCOPE-UI-002 | Low | During prior live acceptance sidebar badge temporarily showed All23 in Lagos or Lagos17 in All; settled count correct. Shared notifications cache lacked branch identity. | Existing helper now scopes sidebar/bell/page system, workflow and history queries plus read/viewed hooks; loading and animation boundaries prevent prior-scope display. | Fixed locally 2026-10-11 01:32 WAT; focused/full-unit/build/browser regression PASS. Commit/push/deployment and bounded live re-test pending. No persistent/cross-role or financial error proved. |

- Operational model is flat branch scope, not company/group hierarchy. Generic
  management overview exists but all-branch authority is Super Admin-only in
  source. Absence of company parents is an architectural observation, not a
  confirmed gap against the stated requirement (clarified00:42WAT). Prior
  inactive accounting evidence remains unchanged.

### Branch Requirement Clarified / No New Test - 2026-10-11 00:22 WAT

- Owner confirms separate branch records and authorised overall management
  visibility. Record as requirement, not newly tested branch/access acceptance.
- No source mutations, fixtures, runtime changes, deployment checks or repeated
  suites. Retain prior acceptance and unresolved official-policy decisions.

### Group Naming Clarification / No New Test - 2026-10-11 00:16 WAT

- Owner corrects Donclimax head-office name and describes Merit/Ace/future sister
  companies. Recorded in policy draft; no new defect or verified legal mapping.
- Prior inactive engineering acceptance unchanged. No live remapping, source
  changes, test repetition, new fixtures, activation or provider check.

### Partial Owner Policy Facts / No New Test - 2026-10-10 23:54 WAT

- Group/location arrangement and all-inclusive commercial quoting recorded in
  existing spec. Legal book scope, approved chart and year-end still unconfirmed;
  proposed31December is not a verified setting. Not a new defect or tested policy.
- No live data/schema/config change, repeated tests, fixtures or provider check.
  Prior inactive engineering acceptance retained; no official source posting or
  group consolidation acceptance claimed. Next clarify registrations/sign-off.

### Business Clarification / Acceptance Unchanged - 2026-10-10 23:30 WAT

- Explained pending business-policy questions; owner supplied no new policy facts
  or approval. No new tests, live writes, duplicate fixtures or deployment checks.
- Retain prior inactive engineering acceptance; official accounting activation
  and source adapters remain pending approved business rules and authority.

### Policy Review Only / No New Live Test - 2026-10-10 22:58 WAT

- Expanded existing foundation specification into14-field plain-language review
  with a conditional dummy journal example. Not a tested live job or approved
  posting policy. Published engineering acceptance below remains unchanged.
- No tests repeated, duplicate fixtures, new defect reproduction, source mutation,
  production schema/grant/config change or provider/deployment check this turn.
- Business/entity/charging/year-end/chart answers and professional sign-off
  pending. Recorded NGN501/10,210,000 exceptions not reclassified or freshly
  remeasured. Test data must not become unsupported official opening balances.
- Next refine approved policy facts before separately authorised Step7 adapters;
  no live journal/GL/TB/BS acceptance is claimed by this document review.

### Step 6 Inactive Production Release Verified - 2026-10-10 22:35 WAT

- Final functional40aec3d exact Railwayc687034c-b1e8-48fa-aaa1-a6cf4ad3e725
  SUCCESS; public healthz ok. Deployed internal bundle SSH smoke PASS: posting
  inactive, exact conversion, import without DB connection or financial write.
- Read-only production verification PASS: both switches false,62tables, current
  financial counts/totals match pre-foundation baseline, saved archive checksum
  unchanged. No native ledger migration/book/chart/grant/journal or live fixture.
- Engineering evidence:23distinct foundation controls across full20/focused3/5/3
  (not full23single run); fresh original43/43; latest unit270PASS/3prior skips;
  full typechecks/build/smoke PASS. Own namespaces/tunnels cleaned up.
- No outstanding failure in Step6 tested scope. Remaining gates are professional
  policy/cutover/named grants and later Step7 adapters/openings, not completed
  live journal/GL/TB/BS testing. Do not repeat old live fixtures or claim official
  accounting activation. Documentation-only follow-up records this release proof.

### Final Foundation Reversal Acceptance PASS - 2026-10-10 22:30 WAT

- Latest targeted3/3 PASS (20not-selected) in113.49s: repeat migration, exact
  original reversal and corrected replacement after cancellation. New case proves
  legacy index upgrade twice, concurrent request reuse, exact zero posted account
  offset, retained3 source links, cancellation audit and immutable history.
- Combined23distinct controls have PASS evidence across full20/focused3/5/3;
  not one full23 run. Own schema/tunnel cleaned up, source baseline unchanged.
- Final unit270PASS/3prior skips/typechecks/full build/inactive smoke PASS.
  Fresh full existing finance43/43 PASS before this native-only follow-up retained.
- Initial6c7ee61 exact Railwaya3d90e70 SUCCESS. Post-release production archive
  checksum and62-table financial baseline unchanged/read-only PASS. No live native
  posting, schema/grant seeding or new live fixtures. Final follow-up release proof next.

### Foundation Review Follow-Up / New Reversal Case - 2026-10-10 22:28 WAT

- Source-confirmed internal edge: cancelling a draft reversal stranded later
  correction because the original event key/index allowed only one attempt.
  Live posting remains off; not a failure observed in existing cash workflows.
- Added immutable cancelled-attempt history plus deterministic replacement keys,
  single-active-reversal index and schema-local upgrade. New23rd foundation
  case targets repeat upgrade/concurrent replacement and exact posted offset.
- Targeted rerun/build pending. Prior22distinct PASS, unit270/legacy43 retained
  as timestamped evidence, not proof of this latest code change.

### Step 6 Final Engineering Acceptance PASS - 2026-10-10 22:24 WAT

- Final foundation subset5/5 PASS,17not-selected in211.09s; tests cover pending
  drafts, grants/revocations/disabled profiles, database specialist profiles,
  abandoned-draft cancellation and all-branch shared-book configuration.
- Combined evidence covers all22 distinct foundation cases (prior full20,
  focused3, final5), NOT one uninterrupted full22 run. Own schemas cleaned up,
  source baseline assertions PASS, isolated SSH tunnel verified closed.
- Fresh complete existing accounting-cash43/43 PASS in921.23s; owned fixture
  namespace counts restored. Unit270PASS/3pre-existing skips in97.79s; all
  typechecks, full build and inactive bundle no-connection/write smoke PASS.
- No new live write test records, production grants or accounting activation.
  Inactive code publication/deployment proof next. Policy sign-off, source
  completeness adapters, cutover and user-facing accounting reports remain future.

### Existing43 Regression PASS / Final Foundation Checks - 2026-10-10 22:20 WAT

- Complete fresh accounting-cash integration43/43 PASS in921.23s. Includes
  deposits, credit notes, bad debts, standalone classifications, aging, races,
  access restrictions and report reconciliation. Fixture counts restored;
  owned isolated tunnel verified closed. No repeated live write suite.
- Final five-case foundation permission/cancellation rerun, unit suite and build
  running after shared-book scope and valid historical-date hardening. Outcomes
  pending; not yet a single full22 foundation run or new production release.
- Existing21 distinct controls retain prior PASS evidence. No accountant policy
  approval, production activation or source adapter inferred from test results.

### Foundation21 Controls Accepted / Legacy43 Running - 2026-10-10 22:02 WAT

- Full20 foundation PASS (515s), then focused3PASS/18not-selected (124s) on final
  grant audit/cancellation changes; total21distinct controls, not full21single run.
  Owned schemas removed and tunnels closed; existing source baselines unchanged.
- Final unit269PASS/3prior skips, full build/typechecks and built inactive-module
  import without a database connection PASS. Backup/checksum/current production
  62-table financial source baseline unchanged/read-only verification PASS.
- Full43existing integration regressions started; outcome pending. No live write,
  source adapter, policy approval, posted accounting journal or production grant.

### Foundation First Acceptance PASS - 2026-10-10 21:54 WAT

- 18 original isolated controls PASS in452s; temporary schema removed, existing
  source counts/totals unchanged, owned tunnel closed. Includes exact large amount,
  concurrent prepare/post idempotency, conflicting retry, rollback, direct-SQL
  unbalanced commit, immutable posted facts, exact reversal, close/post races,
  branch/role grants and disabled/invalid profiles.
- Unit269PASS/3existing skips across41files; final20-case hardened run in progress.
  Added schema-push ownership guard and same-book audit/workspace constraints.
- Actual production switch read-only check: schema=false, posting=false.
  No live records created/repeated, no production accounting activation or release.

### Foundation First Acceptance Running - 2026-10-10 21:42 WAT

- Fresh pre-foundation backup/full restore PASS; production retained 62 tables,
  standalone payment facts8/507, deposit total50,001,000, invoice payments2,708.50,
  overhead15,710,302, duty2,000,501. These are raw source totals, not net P&L.
- New exact validation unit suite and 18 isolated foundation controls launched.
  Run-owned schemas only; no new live fixtures or repeated Part A writes.
- Initial typecheck errors repaired; final build and integration outcomes pending.
  No production deployment/activation or professional accounting approval claimed.

### Step 6 Foundation Acceptance Started - 2026-10-10 21:25 WAT

- All6A-6F authorized; new checks will target existing isolated database only.
  Baseline Part A fixtures and source facts must remain unchanged.
- Planned: migration repeatability/rollback, exact money, balanced journals,
  immutable postings/audits, duplicate/conflicting retry, independent approval,
  branch/currency isolation, closed periods and close-versus-post races.
- No new test executed yet. Policy approval and production activation are not
  inferred from implementation authorization; no historical source backfill.

### Native Accounting Roadmap Decision - 2026-10-10 21:17 WAT

- Native accounting selected by owner; implementation plan uses existing Steps6-12.
  Step6A-6F and each later step have explicit isolated/permission/reconciliation/
  deployment/live acceptance gates; these are planned tests, not executed results.
- No new financial write, fixture, isolated/live test or deployment this turn.
  Part A accepted fixes retained; native journal/GL/TB/BS not yet implemented.
- Exact next6A chart/policy review; architecture approved, accounting rules,
  cutover/openings and named permission grants not presumed approved.

### Accounting Foundation Decision Review - 2026-10-10 10:29 WAT

- Part B Step6 requested with explicit native-versus-integration/accountant gate.
  Source/schema/API duplicate check confirms missing foundation by design, not
  a newly reproduced failure in the previously corrected cash reports.
- No new isolated/live test or financial mutation performed. Part A all-seven
  recorded acceptance remains closed; no duplicate fixtures created.
- Draft ACCOUNTING_FOUNDATION_DECISION_2026-10-10.md defines future posting/
  precision/idempotency/period/concurrency/permission/reversal acceptance gates.
  Not executed tests or implemented controls. Owner requested explanations;
  architecture choice and accountant mappings/cutover are still unapproved.

### ACCT-006/007 Closed / Live Accepted - 2026-10-10 02:44 WAT

- Runtime92e59d1, Railwayd45f37a1 SUCCESS/healthz ok. Final aging print now says
  Over90days; branch footer states first-active-invoice cost recognition and
  separate paid overhead/non-cash debt. No malformed escaped dash, totals unchanged.
- All-seven accounting corrections have isolated/current-source acceptance;
  all43 distinct cases passed across full/selective runs, not one uninterrupted
  full43PASS run. Unit248PASS/3prior skips/typecheck/build PASS. Setup fixture
  corrections documented; cleanup restores namespace counts/closes SSH tunnels.
- One new controlled schedule12/NGN6, facts3..8, all six categories; existing
  cash and originalACCT1..5 fixtures preserved. Review audit2/stale409 and paid
  overhead deletion409/non-finance403 PASS. Inspect-only reconciliation after
  source follow-up PASS; no repeated live mutation suite. Original501 reviewed
  unknown rather than guessed, plus new unknown1 => review queue502/3facts.
- DashboardFinance/P&L/branch print: rev4,201/cost701/OH15,710,303/non-cash
  loss967.50/net -15,707,770.50. Operations estimate54,295,697 is budgeted,
  same overhead source. Bank3 1,593/LagosLedger+CF1,494/AR1,400/VAT unchanged.
- Aging Dashboard/AR/print current400/61-90 1,000/over90 0,total1,400;
  invoice004/day70 correctly61-90. Live91day record not fabricated; exact90/91
  isolated and unit-tested. Queue/reviewer/evidence/audit/mobile required fields
  PASS with no saved UI edits; screenshot evidence ignored tmp/.
- Remaining evidence boundaries, not unimplemented fixes: original501 purpose
  unavailable; old expense4 category unavailable for10,210,000 retained costs;
  P&L CSV downloaded-file retrieval unverified after browser timeout. No guessed
  historical repair, statutory certification, or full accounting suite claimed.
- Closure records8fc11f1 pushed/remote verified, clean checkout at02:45 WAT.
  Exact stopping point: implementation/deployment/live acceptance and records
  publication complete; no outstanding ACCT test within scope. Part B unapproved.

### Final Runtime and Print Acceptance - 2026-10-10 02:38 WAT

- Exact168ab4f/496b4d2f SUCCESS/healthz ok. Inspect-only all-seven reconciliation
  PASS; no duplicate controlled writes. Operational paid overhead now301/P&L301.
- Fresh owner UI consolidated budgeted net54,295,697 and five aging cells PASS.
  Branch printable all-time net -15,707,770.50 and Lagos2,231.50 PASS; printable
  aging two invoices/current400/61-90 1,000/day70/over90 0/total1,400 PASS.
- Correcting print-only 90+dd label, escaped dash and stale cost-basis footer.
  Numeric results unchanged; label deployment/UI confirmation pending.
- Mobile390x844 review dialog fits366px width with labels/required fields, no
  saved UI mutation. P&L CSV click timed out without returned file path, so file
  retrieval/content not verified; no confirmed export failure inferred.

### Live UI Follow-up - 2026-10-10 02:30 WAT

- Financial View corrected totals/warnings PASS; Operations estimate source
  omitted standalone expense1, now corrected locally using existing reader.
- Extended isolated expense/reclassification/dashboard test1PASS/42filtered;
  stats initially500 because isolated schema lacked CAP-01 shipment columns.
  Reused production ensureShipmentSchema in test setup, no product workaround.
  Cash unchanged; cleanup/tunnel/build PASS. Follow-up release still pending.
- Queue all categories/reviewer/evidence and source audit timeline PASS. Required
  evidence/head blocks empty submission; dialog labels/title/no Dialog warnings
  verified without saved UI mutations. Mobile/print/final release proof next.

### Classification Release and Live API Acceptance - 2026-10-10 02:24 WAT

- Exact01e9de4/4900a0fc SUCCESS, /api/healthz ok, migration6fields/check PASS;
  production original facts/totals remained unchanged before controlled writes.
- Historical1/2 unknown with documented reasons/version1; dummy schedule12,
  payments3..8 (6xNGN1) retained. Expense3->asset->expense audits2/stale409;
  cash unchanged by review, paid overhead8 deletion409, no deletion occurred.
- Bank3 1,593/Lagos Ledger+CF1,494; paidOH301/net2,231.50 matches branch P&L.
  Unknown3/502 flagged, not expensed. AR1,400/VAT unchanged; aging61-90 1,000
  (invoice004/day70), over90 0/current400, AR and print same five buckets.
- Existing operations user403 review/P&L/classification, no write. Pairwise
  isolated staff cases2PASS/41filtered, namespace restored/tunnel closed.
- Browser UI/print acceptance underway; not yet final ACCT-006/007 closure.

### Accounting Release Published - 2026-10-10 02:20 WAT

- Runtime01e9de4 and protected84ea03b checkpoint tag pushed/remote verified.
  Exact Railway4900a0fc BUILDING; migration/health and live acceptance pending.
- Both separate staff cases rerunning together after duplicate fixture repair.

### Accounting Isolated Acceptance Complete - 2026-10-10 02:19 WAT

- All43 distinct cases passed across full/selective execution: full42PASS,
  one duplicate-email fixture failure corrected; final evidence/concurrency
  and separate staff2PASS/41filtered. Not a single full43PASS run claim.
- No app defect inferred from fixture collision. Both runs restored namespace
  counts and closed private tunnel. Unit248PASS/3existing skips/build PASS.
- New ACCT-006/007 deployment and controlled live acceptance still pending.

### Final Local Release Checks - 2026-10-10 02:16 WAT

- Final unit248PASS/3existing skips and complete production build/typecheck PASS.
  Explicit evidence required for reviews, including retaining unknown purpose;
  separate payment forms reset classification/evidence rather than copying it.
- Existing private archive checksum/unchanged financial baseline reverified.
  Full43-case isolated run still in progress; old84ea03b remains deployed.

### Historical Source Review - 2026-10-10 02:04 WAT

- Production READ ONLY: payment1/schedule9/NGN1 dummy reconciliation; payment2/
  schedule7/NGN500 reconstructed from Paid event22, not new cash. No supporting
  docs or supported business-purpose classification. Both stay unclassified.
- Orphan overhead facts1/2/3 reference missing expense4, total10,210,000. Loss of
  source category/description proved; preserve cash/costs, label missing evidence.
- Corrected legacy migration case1PASS/42filtered; cleanup counts/tunnel PASS.
  Full43-case isolated rerun in progress; deployment/live checks still pending.

### Accounting Verification Continued - 2026-10-10 02:01 WAT

- Unit40files/248PASS/3existing skips; complete final Railway build/typecheck PASS.
- First all-seven isolated run incomplete:29PASS, one failed migration test due
  to TEMP FK target, process600s timeout before completion/afterAll. No suite pass.
- Fixed TEMP users fixture and extended process cap1200s. Namespace-only recovery
  of exact suffix1791593359136-1ps88ilb23z removed32run-owned branches; counts
  restored and tunnel closed. Recovery output is not test acceptance.
- Migration selective re-test, full regression, publication and live proof remain.

### ACCT-006/007 Protection and Reproduction - 2026-10-10 01:50 WAT

- Checkpoint84ea03b/new protected tag and verified private full DB backup/restore
  PASS;62tables and financial baseline verified, temporary DB cleaned up.
- Pre-fix isolated selective run: classification404 FAIL as expected; existing
  AR/print five-bucket case PASS,32filtered cases not run. Dashboard61-90+90+
  merge confirmed in source. Later pure tests exercise Lagos-midnight boundaries.
- Additive migration, classification/review API/UI and cash-independent P&L
  mapping implemented locally, current typecheck PASS. Unit/full isolated tests
  running; deployment and new live checks still outstanding. No historical guess.

### Accounting Steps 4/5 Authorised - 2026-10-10 01:40 WAT

- ACCT-006/007 implementation, isolated all-seven regression and release/live
  acceptance authorised. Prior closures/fixtures retained; no duplicate live writes.
- Classify each standalone payment with supporting reason and auditable review;
  existing501 cannot be guessed as overhead. Shared Lagos-calendar aging and
  separate 61-90/90+ display to reconcile Dashboard/AR/print.
- IN PROGRESS, no pass claimed. New session: SESSION_SUMMARIES/2026-10-10-payment-classification-aging.md.


### Accounting Step 3 Live Write Acceptance Passed - 2026-10-10 01:26 WAT

- Guarded existing acceptance utility Step3 mode ran once, exit0. Client11/job35/
  invoice16 INV-202610-002/note2 CN-202610-002/evidence10 retained for audit.
- ACCT-004 nonzero-VAT proof PASS: invoice1,075 (VAT75), note107.50 split100 net/
  7.50VAT; net sales900/VAT67.50/outstanding967.50, no cash movement.
- ACCT-005 live write-off PASS: remaining967.50 becomes one audited non-cash loss,
  invoice outstanding0/settlement107.50, client P&L net -67.50; VAT67.50 retained.
  Duplicate HTTP400, non-cash overhead payment HTTP409; evidence balance0/paid0.
- Scoped Bank3 balance1,599, Ledger net1,500 and Cash Flow closing1,500 unchanged
  across both adjustments. Lagos AR stays1,400, net2,232.50, paid overhead300.
- Fresh owner browser verifies Written Off banner, non-payable overhead evidence,
  Financial View and P&L net -15,707,769.50, revenue4,201, loss967.50;
  VAT print same net revenue, VAT67.50, note split and retained original invoice.
- Branch print verifies Lagos loss967.50/net2,232.50/AR1,400 and other branch
  isolation; consolidated net matches. Local screenshot retained, owner invoice16
  left open. Helper syntax and git diff whitespace checks PASS; no full suite rerun.
- Publication01:29 WAT: test/records commit57e414d pushed, exact remote hash
  verified and clean worktree. Existing deployed runtime passed this acceptance;
  no claim of a subsequent records-only automatic deployment's completion.
- Earlier twelve isolated cases retain rounding/concurrency/period/permission
  proof; this is bounded live acceptance, not a new full-suite or statutory pass.
  No external money, messages, deletions, historical edits or duplicate fixtures.


### Accounting Step 3 Live Write Acceptance In Progress - 2026-10-10 01:20 WAT

- Completing ACCT-004 nonzero-VAT note and ACCT-005 live write-off under existing
  owner dummy-data authority. One guarded new fixture, no repeated cash writes.
- Planned subtotal1,000/VAT75, note107.50, write-off967.50. Reconcile invoice,
  AR, P&L, VAT, branch totals and unchanged Bank/Ledger/Cash Flow; test refusals.
- No pass yet. Retain created IDs/audit history; stop duplicate recreation on error.


### Accounting Step 3 Deployment and Read-Only Acceptance - 2026-10-10 01:00 WAT

- a50c321 committed/pushed, remote hash verified. Exact Railway deployment
  47eb5a30-30e0-4892-82a7-a5797a094287 SUCCESS, provider/public healthcheck PASS.
  Fresh owner browser reload verifies deployed Financial View, P&L print,
  VAT Summary print, Branch Comparison print and preserved invoice #15.
- Existing CN #1 (700) reduces all-time revenue4,001->3,301; Q4 taxable
  1,000->300. P&L/Financial View/Branch totals: costs701, gross2,600,
  overhead15,710,302, losses0, net -15,707,702. VAT Summary same net3,301.
  Invoice settlement600/outstanding400/history retained; displayed bank #3
  stays1,599. No live financial write or duplicate fixture created this turn.
- ACCT-004 bounded existing zero-VAT note read-only check PASS, not a new
  proportional nonzero-VAT mutation test. ACCT-005 live write-off NOT TESTED;
  twelve isolated cases remain its mutation/concurrency proof, not live closure.
- Remaining acceptance: controlled live write-off and nonzero-VAT note if requested.
  Presentation observations retained for triage: legacy VAT filing header and
  literal escape dash in branch print, not a newly reproduced calculation error.

### Accounting Step 3 Release Authorised - 2026-10-10 00:53 WAT

- User explicitly authorised push/deploy after review of the recognition rules.
  Release and provider verification IN PROGRESS, not yet live accepted.
  Twelve distinct isolated passes and 234 unit/mocked passes preserved.
  Prior fixture/history retained; no new financial write or duplicate live test.

### Accounting Step 3 Final Local Verification - 2026-10-10 00:28 WAT

- ACCT-004/005 FIXED LOCALLY / ISOLATED VERIFIED, not live-closed. Twelve
  distinct cases passed: ten main cases; four follow-up passes adding legacy
  cash double-count protection; one final pass for due-today/fully-settled
  write-off refusal. Last run 1 PASS / 31 intentionally filtered; no claim
  that every historical integration case was re-run. Original three failures
  reproduced before fixes. Isolated namespace restored and tunnels closed.
- Scope includes note net/VAT/date/penny rounding, partial/full/paid-invoice
  credit, concurrent notes/write-offs, invoice lifecycle and branch/staff access,
  non-cash evidence/payment/schedule/reversal guards, Lagos midnight periods,
  undated historical loss warnings and preservation of actual legacy cash facts.
- Latest safe API run 234 PASS / 3 prior network-only skips in 39 files.
  Library/API/frontend typechecks, server/frontend builds and diff check PASS.
  Frontend existing sourcemap/chunk warnings remain. No live/browser UI pass.
- No production mutation, new live fixture, reset, migration, push or deploy.
  Recognition policy awaiting owner confirmation before release; fixtures and
  cash closures ACCT-001/002/003 preserved. Details and release/live plan:
  ACCOUNTING_ADJUSTMENTS_2026-10-10.md. ACCT-006/007 remain OPEN, not worked here.

### Accounting Step 3 Milestone - 2026-10-10 00:16 WAT

- Three baseline failures reproduced: P&L ignores credit-note net reduction,
  bad-debt loss omitted, cumulative notes exceed invoice face. Isolated fixtures
  cleaned and secure tunnel closed after each completed run; no production writes.
- Nine targeted cases PASS after local fixes. Two earlier partial-run failures
  were resolved: period-fixture UTC/Lagos midnight mismatch and floating-point
  remainder after full notes. Final ten-case run covers explicit Lagos day/month
  boundaries and is still IN PROGRESS. Previous 20 cash cases filtered, not failed.
- Initial latest unit run: 39 files / 234 passed / 3 existing skips. Library/API
  typechecks pass; final frontend/build checks pending. No release/live pass.
- Date/VAT management convention is a local draft awaiting owner confirmation
  before release. ACCT-004/005 not closed; ACCT-006/007 not implemented here.

### Accounting Step 3 - 2026-10-09 23:36 WAT

- ACCT-004/005 newly authorised and IN PROGRESS, not closed or deployed.
  Existing note/write-off paths and P&L/VAT/branch sources inspected; cash
  corrections remain closed. New isolated regressions pending; production
  records and previous acceptance fixture preserved. Date/VAT policy question
  sent before changing recognition. No new live test result claimed.

Use this register before selecting the next test or fix. The detailed test rows
and defect log below preserve their original observation date and are therefore
historical evidence. An older `Open`, `Failed`, `Blocked`, or `Next exact
action` label below does not override this current register.

### Accounting Steps 1/2 - 2026-10-08 14:05 WAT

- LIVE FINAL 2026-10-08 15:33 WAT: ACCT-001/002/003 CLOSED / LIVE ACCEPTED.
  ACCT-DEPLOY-001 also CLOSED after db68c79 exact deployment
  05de367d-7c1d-429d-8e7f-1719ddeebaa9 SUCCESS, provider healthcheck/startup
  migration/schema/index verification. One new guarded acceptance fixture,
  no completed historical test repeated. Existing 50M receipt appears once;
  original Ledger/Cash Flow net both 32,290,497. Allocation/retry/CN/credit and
  both non-cash reversals passed; invoice/AR settlement retained. Final fixture
  #10 client/#34 job/#15 invoice/#4 deposit/#1 CN left auditable, not deleted.
  Bank #3 1,599; final consolidated cash net 32,291,497, exactly +1,000 original
  dummy receipt. Future opening excludes non-cash settlement. Original source
  counts/totals match checkpoint excluding only exact acceptance fixture IDs.
  Details: ACCOUNTING_LIVE_ACCEPTANCE_2026-10-08.md. Original 19 isolated passes
  plus new existing-schema migration case PASS; final 228 API passed/3 existing
  skips, API typecheck/server build PASS. Browser invoice totals/history verified;
  owner signed-in session restored. ACCT-004..007 remain OPEN/unimplemented.

- 2026-10-08 15:23 WAT: ACCT-DEPLOY-001 source fix verified with one new
  isolated older-schema upgrade test (1 PASS, 19 intentionally filtered).
  Prior row preserved, repeated additive upgrade safe, unique retry-key index
  rejects duplicates. API typecheck/server build PASS; fixture counts restored
  and tunnel closed. Production read-only metadata confirms missing fields and
  old migration recorded. New versioned migration awaits corrected deployment.

- 2026-10-08 15:21 WAT: release d37d4b4 pushed, exact Railway deployment
  158f6fce-9d41-4174-abe1-78dfdee1a6e3 SUCCESS/healthz OK, but first live
  GET Financial Ledger failed 500. New High ACCT-DEPLOY-001: cash fields added
  under already-recorded invoice_payment_reversals_v1, so startup skipped them.
  No test client/job/invoice/payment created. Source counts/backup verified
  unchanged after deploy. Separate versioned additive migration being fixed
  before continuing; do not claim ACCT-001/002/003 live acceptance yet.

- 2026-10-08 15:14 WAT: release authorised. Pre-release read-only production
  baseline and saved archive checksum match. Reuse the 19 distinct isolated
  passes; commit/push, exact production deployment and bounded live acceptance
  are in progress. No new live test result yet; prior protected records retained.

- FINAL 2026-10-08 14:33 WAT: ACCT-001/002/003 FIXED / ISOLATED VERIFIED,
  not deployed/live-accepted. 19 distinct DB cases passed: original 14, three
  targeted controls, then two final AI/fractional cases. Last run's other 17
  tests were intentionally filtered, NOT new failures or unverified cases.
  Test implementation: artifacts/api-server/src/tests/accounting-cash.integration.test.ts.
  Cash Ledger, Cash Flow current/opening, Bank statement/balance, partial/full
  invoice settlement, concurrent shared-deposit/shared-credit consumption,
  identical-key retries, changed-key-payload rejection, balance-restoring
  reversals, immutable linked receipt history, actual cash reversal, input/
  client/branch guards, non-finance denial, old bank-linked non-cash rows, AI
  cash tools and stored fractional balances are covered. Optional request keys
  deduplicate the same attempt; no universal content-based duplicate guard claimed.
  All fixtures restored to pre-run counts; temporary SSH tunnels closed.
  Full unit/mocked API suite 38 files/228 passed/3 existing network-only skips;
  final API typecheck and server rebuild passed; prior library/web typechecks
  and web build passed with existing sourcemap/chunk warnings.
  Production source totals/checksum unchanged; no production writes/DDL/release.
  Fix source and updated records are saved locally, not committed/pushed.
  Remaining gate: release/deployment confirmation and bounded live acceptance.
  ACCT-004/005/006/007 remain OPEN and unimplemented under this authorisation.

- 2026-10-08 14:24 WAT milestone: first 14 isolated cases PASS, then three
  additional cases PASS (bank-linked non-cash rows; fully settled invoice;
  separate non-finance staff HTTP 403 on four settlement paths). Original
  fixtures/counts restored and secure tunnels closed after both successful runs.
  Full API suite 228 passed/3 pre-existing network-only skips. Typechecks/builds
  PASS; existing frontend build warnings retained, not new failures.
- Read-only production source counts/totals and saved archive checksum unchanged.
  No live financial edits or production DDL; cash patches remain local.
- AI cash-summary population received the same predicate after source tracing;
  first targeted check failed because SSH/DB connection reset, including cleanup.
  NOT classified as an arithmetic/product failure. Exact isolated run branches
  #47/#48 identified and cleaned through SSH; zero ACCT fixture branches verified.
  New clean AI/fractional run IN PROGRESS; do not claim that test passed yet.
- Source coverage note: broader AI bank draft omits duty and standalone schedule
  sources. Scope limitation now explicit; not a complete Bank Management balance
  certification. Existing duty/schedule population support in Bank Management and
  Cash Flow remains unchanged. Broader AI reconciliation is a separate follow-up.

- User authorised protection and ACCT-001/002/003 only, with duplicate-work check.
- Checkpoint cf29433/tag checkpoint-before-accounting-cash-fixes-2026-10-08
  and verified production archive/full temporary isolated restore are complete.
  See ACCOUNTING_CHECKPOINT_2026-10-08.md. Existing isolated DB was not reset.
- Corrected isolated pre-fix run: eight genuine failures (deposit missing;
  allocation/credit/credit-note cash miscount; concurrent deposit/credit over-use;
  deposit/credit reversals fail to restore balances). Initial admin fixture access
  failures excluded from defect evidence. Run-owned fixtures cleaned afterward.
- Fixes implemented locally; expanded 14-case isolated verification NOT yet run.
  Do not mark these issues closed or deployed. Production remains unchanged.
  ACCT-004/005/006/007 remain OPEN and outside approved Steps 1/2.

### Accounting Review - 2026-10-08 12:08 WAT

Original planning update 2026-10-08 12:18 WAT: proposed dependency-ordered 12-step roadmap
saved as `ACCOUNTING_REMEDIATION_PLAN.md`. Steps 1-5 cover the seven ACCT issues;
Steps 6-12 cover separately approved full-accounting expansion. Isolated failure
reproduction, historical-link exceptions, concurrency, branch/role restrictions,
source-to-control reconciliation and exact deployment/live acceptance are gates,
not completed tests at that time. No tests/fixes had been executed at that
planning point. Current fix statuses below incorporate the later Steps 1/2 work.

Review only: `ACCOUNTING_FEATURE_REVIEW_2026-10-08.md` contains the full six-feature
status matrix, source pointers, live reconciliations and evidence limits.
No accounting module implemented; no live financial writes or duplicate fixtures.
Latest production 5f67dff confirmed SUCCESS (d9b14b32-a6c4-4eba-8bb9-55e516335f88).
Five existing unit/mocked-HTTP files passed 16 tests; not a fresh DB concurrency run.

| New ID | Priority | Status/evidence | Confirmed problem or implementation gap |
| --- | --- | --- | --- |
| ACCT-001 | High | CLOSED / LIVE ACCEPTED 2026-10-08 | Original NGN50M receipt now appears once; Ledger/Cash Flow net reconciles. Additional labelled receipt counted once. |
| ACCT-002 | High | CLOSED / LIVE ACCEPTED 2026-10-08 | Source-linked allocation/retry changes invoice balances but not Bank/Ledger/Cash Flow; reversal restores available deposit. Concurrency remains independently isolated-verified. |
| ACCT-003 | High | CLOSED / LIVE ACCEPTED 2026-10-08 | Credit note/client credit and their non-cash reversals do not create cash/current/opening movements; invoice/AR settlement remains accurate. |
| ACCT-DEPLOY-001 | High | CLOSED / LIVE ACCEPTED 2026-10-08 | First release skipped new fields under old migration. New independently versioned additive migration applied; fields/index and authenticated finance reads verified. |
| ACCT-004 | High | CLOSED / LIVE ACCEPTED 2026-10-10 | Deployed a50c321; live note2 on invoice16 splits107.50 into net100/VAT7.50, reflected in P&L/Dashboard/VAT/Branch without cash movement. Twelve isolated cases retain rounding/date/concurrency proof. |
| ACCT-005 | High | CLOSED / LIVE ACCEPTED 2026-10-10 | Invoice16 remaining967.50 written off once; audit/evidence10, AR0, non-cash P&L loss967.50, VAT retained67.50. Bank/Ledger/Cash Flow unchanged; duplicate400 and evidence payment409. UI and matching reports verified. |
| ACCT-006 | High | CLOSED / LIVE ACCEPTED 2026-10-10 | Existing standalone facts support six evidence-based categories, expense head, reviewer/version and auditable review. Only operating expense enters paid overhead once; cash unchanged by classification. Schedule12 six-category live test, stale409 and staff403 PASS. Historical501 remains visibly unclassified with review reasons, not a guessed expense. |
| ACCT-007 | Medium | CLOSED / LIVE ACCEPTED 2026-10-10 | Five separate Dashboard/AR/print buckets; day90 in61-90, day91 over90, Lagos-calendar boundaries isolated/unit verified. Live70-day invoice004 correctly61-90; current400/61-90 1,000/over90 0,total1,400. All-seven regressions and exact deployed/live acceptance recorded above. |

Positive bounded observations: Dashboard and P&L match revenue NGN3,001, COGS
NGN701, paid overhead NGN15,710,302 and net -NGN15,708,002. Bank #3 credits 2,003
less debits 1,404 = NGN599, including existing duty/payment reversals and NGN501
standalone schedules. Cash Flow All-Banks excludes internal transfer NGN1 on
both sides; this is expected and not a duplicate. AR/Invoices totals match and
cancelled history stays outside aggregates. Previous recorded repair closures
remain valid for their bounded scopes; none certifies the newly requested full GL.

Additional review-stage verification included deposit/credit/credit-note concurrency,
historic expense metadata retention and accountant-approved recognition/classification
policy. Deposit/client-credit concurrency now passed under Step 2; credit-note
recognition/concurrency, expense metadata and accounting policy remain separate.
No new live corruption or universal duplicate guard claimed. Those were
the review-stage gates; Steps 1/2 were subsequently authorised and verified
above. Deployment/live acceptance and later accounting steps are still pending.

### CAP-02 Implementation and Bounded Acceptance - 2026-10-05

- 2026-10-06 13:47 WAT: records-only reconciliation, no new live testing. Current
  closures supersede old defect-log OPEN labels, including both OCR parser fixes.
  Remaining OCR quality coverage is real clearing documents/handwriting, not an
  uncompleted replay of the 12-receipt sample or the six isolated CAP-02 checks.
  Wider AI provider rollout acceptance is a separate evidence gate in
  AI_Assistant_Phase_8_Acceptance.md; no consolidated pass was located in these
  records. Do not infer it from closed AI-002 through AI-008 individual defects.
  Railway tooling verification, manual-edition refresh and future CAP proposals
  are maintenance/planning work, not newly reproduced application failures.

- 2026-10-06 13:14 WAT: CAP02-OCR-001/002 RESOLVED (bounded parser regressions),
  superseding earlier OPEN/pending entries. Commit 8f65890 deployed SUCCESS as
  4aaf2eb9-801b-45d3-94fa-20dbabba41cd; provider /api/healthz passed.
  Live smoke only: opened existing #11 review on #32 after refresh. Source PDF
  renders; identifier CAP02-LIVE-20261005, amount NGN500.00 and date 2026-10-05
  suggestions appear with source page/confidence. Verified fields empty, both
  review actions disabled before confirmation. Closed without using suggestions,
  reviewing, re-indexing, uploading or changing any application record.
  Screenshot: C:/Users/SONOFGRACE/AppData/Local/Temp/cap02-ocr-fixes-live-20261006.png.
  Malformed/conflicting-field failures were reproduced and fixed in local tests
  and identical-source benchmark, not new live business records. General OCR
  accuracy, human handwriting and Nigerian domain coverage are NOT certified.

- 2026-10-06 13:07 WAT: CAP02-OCR-001/002 FIXED/LOCAL VERIFIED, awaiting deployment.
  Whole-label/context-aware numeric amounts; calendar-validated isolated dates;
  conflicting/unreadable evidence yields no suggestion, never a guessed value.
  Full API suite: 226 passed, 3 prior network-only skipped, 37 files. Read-route
  regression proves original OCR and accepted history remain identical.
  Fresh real-scan benchmark on identical source hashes/raw text: 8 correct,
  12 absent, zero wrong date/amount suggestions out of 20 evaluated fields;
  10 scans processed, two >12MP safely refused. All suggestions require review.
  Detailed before/after in CAP02_REAL_RECEIPT_BENCHMARK_2026-10-06.md.
  Old OPEN entries below describe pre-fix evidence; no fresh live parser test yet.

- 2026-10-06 11:50 WAT: download-label live acceptance PASS after production
  deployment `e737b841-29fc-42df-9601-8ef0374b94a4` SUCCESS, commit `d3c7f1a`.
  #32 lists named PNG v1/v2 and PDF v1 buttons with matching type/title attributes.
  Enter on the PDF control opens /api/documents/11 in a new tab. Native viewer
  inspection was blocked by another Chrome extension UI; no fresh rendering
  or saved-download result is claimed. Local Enter/Space checks already passed.
  Screenshot: C:/Users/SONOFGRACE/AppData/Local/Temp/cap02-download-labels-live-20261006.png.
  No uploads/reviews/profiles/workflow/financial records changed. This supersedes
  the earlier pending-publication label entry, not the two open OCR findings.

- 2026-10-06 11:40 WAT: download-label correction locally PASS: exact per-file/
  version accessible name, explanatory tooltip, Enter/Space open original target
  with no data writes. Production build/typechecks and CAP-02 UI fixture passed.
  Deployment/live label acceptance still pending at this entry.
- Public real-receipt OCR benchmark completed, NOT an accuracy pass: 12 fixed
  offsets, 10 processed, 2 >12MP rejected; raw value presence 15/20, exact field
  suggestions 2/20. All emitted suggestions still require review. No production
  attachments or transactions created. Scope/source/results in
  CAP02_REAL_RECEIPT_BENCHMARK_2026-10-06.md; handwritten/Nigerian sources untested.
- OPEN Medium CAP02-OCR-001: tax total selected as amount (1.26 versus visually
  verified total 46.20); no context-aware monetary validation in suggestFields.
- OPEN Medium CAP02-OCR-002: date suggestions include time/noise or misread month;
  parser copies line tails and does not validate a complete date. Both need
  conservative parsing/abstention regressions; no automatic financial posting.

- 2026-10-06 10:53 WAT: fresh restricted-account acceptance PASSED. Existing QA
  #14/branch2 authenticated using user-supplied credential, not a changed role or
  duplicate account. scripts/cap02-live-access-check.py completed 24 expected HTTP
  responses including auth lifecycle. Permitted #32/#33 reads and PDF #11 binary
  retrieval returned 200; forbidden review/profile/application returned 403;
  forged branch headers all/1/3 did not expose other-branch #24/#25 (404);
  banks/invoices/payment-schedules/users returned 403. Documents, histories,
  profiles, applications and readiness items identical before/after. API logout
  succeeded. No credential or cookie stored in project files.
- Separate browser login PASSED: landed at /workspace/transire, #32 Documents
  operational view omitted configuration control; review #10 displayed original
  and disabled classification/issuer/expiry/verified fields/confirmation/approval
  controls. No mutation submitted. Staff in-app session retained, owner in Chrome.
- Chrome native PDF preview PASSED for existing #11: one page visibly shows
  labelled dummy source, identifier CAP02-LIVE-20261005, NGN500.00 and 2026-10-05.
  This resolves the outside-in-app-viewer verification, not IAB PDF support.
  No new source/version/review created. Prior expiry/OCR/concurrency passes stand.
  Evidence: Temp/cap02-staff-readonly-20261006.png and
  Temp/cap02-chrome-pdf-verified-20261006.png.
- Remaining scope limits: broader real-world/handwriting OCR quality unverified;
  minor download-button accessible-name defect still open. No critical CAP-02
  defect discovered in this round; bounded functional acceptance complete.

- 2026-10-06 10:45 WAT: Chrome control now works. Profile menu proves current
  browser account is owner Super Admin. User Management confirms existing QA #14
  active, Lagos, Staff/Operations, Transire+Shipping; not a staff-session test.
  Existing account Edit form opened only, blank New Password left untouched.
  Password entry/submission handed to user; no role, branch or account changes.
  Fresh restricted login and CAP-02 denials remain pending credentials.

- Additional low-priority accessibility observation: all three document download
  icon buttons on #32 have no visible text, title or aria-label; nested SVG is
  aria-hidden. Screen-reader action names are missing. Needs accessible labels;
  no product fix applied in this verification turn. Evidence records pushed in
  `9b28fc1`; previous acceptance statuses unchanged.

- Follow-up 2026-10-06 10:40 WAT: restricted-session/PDF acceptance not completed.
  Existing Chrome tab moved from login to app homepage during the interrupted
  browser attempt; identity is unknown because browser control is unavailable
  (debugger unattached). Existing #11 download action opened its API source tab;
  recovered tab returned session-expired JSON, not a rendered PDF. Browser wait
  timed out and no downloaded path was obtained. Do not interpret cached owner
  page, homepage URL, or attempted click as an auth/access/preview pass.
  No repeat writes, uploads, account changes or confirmed new application defect.
  Resume using existing #14 and #11 after working authenticated browser access.

- Verification evidence and runners committed/pushed as `8bb5b7c`; API typecheck
  and diff checks passed. Fresh staff acceptance is still not run; publication
  does not convert the remaining evidence limits into passes.

- 18:20 WAT: synthetic quality probes completed: printed assessment 3/3 exact
  fields (94% page confidence), skewed serif receipt 3/3 (93%), faded low-res
  permit 3/3 (88%), blurred scan simulation 0/3 (73%), script-font simulation
  2/3 (78%, identifier had an extra space). Total 11/15 fields on five synthetic
  examples only. Script font is NOT human handwriting; confidence is not field
  accuracy. Five passing probe tests mean safe processing/measurement, not five
  accurate documents. Broader phone-photo/handwriting quality remains unverified.
- Full regression completed: 36 files, 169 passed and 3 network-only skipped;
  the separate private-tunnel PostgreSQL run passed all six including those
  three simultaneous-write cases. Existing release bf24fb0 unchanged.
- Fresh restricted-user acceptance remains BLOCKED on existing test credentials;
  user #14 Operations QA has not been freshly authenticated in this round.
  Prepared scripts/cap02-live-access-check.py for guarded API denials, branch
  isolation, binary PDF retrieval and unchanged-history comparison; syntax check
  only, not evidence of a live pass. No account/password/permission changes.
- Resume there, not at upload or expiry. #9 historical; #10 reviewed but expired
  2026-10-04; #11 Other/unreviewed scanned PDF. Four review entries across #9/#10.
  Native PDF preview in the in-app browser remains unverified/blank, not labelled
  a confirmed application defect. Expiry screenshot: Temp/cap02-expiry-verified.png.

- 18:10 WAT: scanned-PDF fixture #11 stored once on #32, Other/unreviewed. Live
  Linux OCR recovered CAP02-LIVE-20261005, NGN500.00, 2026-10-05 at 93% confidence;
  verified amount remained blank (no implicit acceptance). Existing #10 still
  expired after reload. Native embedded PDF viewport is blank in in-app browser;
  OCR pass does not imply this browser's PDF preview passed. No approval submitted.
- Six real network-PostgreSQL API cases passed in isolated cost_management_integration_test,
  including competing reviews/applications/replacements producing exactly one
  201 and one 409 with no duplicate history or version fork. Random namespace
  removed and private tunnel closure verified. No production DB access for these
  tests. First runner attempt failed; corrected incomplete fixture review body
  and increased network-test timeout, then all six passed. Not an app defect.

- 18:03 WAT: live expiry verification PASSED. Existing #10 native calendar set
  2026-10-04 (confirmed by AX date value before save), review submitted once;
  readiness returned expired/needs attention. No duplicate profile/file. Four
  review entries now exist across #9/#10. Continue remaining checks independently.

- 14:51 WAT: code `bf24fb0` committed/pushed, exact Railway deployment
  `67edc83f-5abf-45c7-bbc0-85f19a7d420a` SUCCESS, startup migration logged,
  /api/healthz ok. Fresh owner login used; no credentials saved in records.
- Live existing visit #32: created profile #1 (CAP02-LIVE-20261005 Dummy Release),
  applied once; missing -> received (#9 PNG v1) -> reviewed/ready passed. Original
  displayed beside OCR; identifier CAP02-LIVE-20261005, amount NGN500.00 and date
  2026-10-05 matched at 93% page confidence. Explicit suggestions/source check
  used; none of these values were posted as money or job-release facts.
- Replaced #9 once with #10 v2 using the same labelled synthetic source to test
  version semantics: readiness reset to received; v1 historical/read-only and
  its reviews preserved. v2 rejected with reason; rejected/needs-attention state
  persisted on reload. Two source files and three review entries retained. Two
  entries on v1 include an expiry attempt that actually retained a blank date.
  Never count that attempt as a live expired-status pass.
- Browser native date entry did not set a value despite fill/segment attempts.
  No confirmed application expiry defect: isolated date/expiry rules pass.
  Remaining bounded live check: enter a real date using a capable browser on #10,
  verify expired state, then retain a clearly documented dummy-test final state.
  Do not recreate the profile, files or completed test steps.
- #33 under the same B/L remains Pending Verification, unassigned, undelivered,
  with no document profile applied or files uploaded. #32 remains Registered,
  delivered Sept 9, owner christian ifeanyi, due Sept 10; no workflow mutations.
- Same-session pre/post dashboard: containers15/undelivered13/delivered2;
  budgeted cost2000501, clearing72004501, gross70004000, net54293698;
  invoiced3001/collected2001/AR1000. Bank balances42499997/599/1 unchanged.
  These are today's observed baseline, not an assertion that September totals
  never changed. No financial writes or repeat finance acceptance performed.
- Scope limits: branch/client/reviewer denial and conflicts tested locally using
  real PGlite queries/API, not fresh separate live-role sessions. Synthetic
  scanned PDF tested locally; real server OCR tested with PNG. No broad real-world
  OCR benchmark or network-PostgreSQL simultaneous-race acceptance claimed.
  Evidence screenshot: local Temp/cap02-live-review.png. Session and guide linked
  in PROJECT_STATE.md; reproducible dummy sample script added.

- 14:42 WAT: final build/typechecks and 164/164 API tests passed, including direct
  SQL retention rejection. CAP-02 browser test rerun passed; CAP-01 and CAP-04
  existing UI/regression suites passed. Publishing next; not live acceptance.
- 14:36 WAT: full API regression 164/164 passed. Fixture browser review workflow
  and responsive dialog at 320/390/768/1440 passed; original shipment fixture
  corrected and animation awaited. Not a production test. Retention guard now
  also covers database/parent deletion; final build/regression rerun underway.
- Authorized document readiness/versioning/reviewed OCR implementation underway.
  No CAP-02 production writes or live acceptance yet.
- Eight rule/API tests passed on isolated PGlite including additive migration
  rerun, legacy preservation, forged branch/client denial, unauthorized review,
  profile/application conflicts, immutable retained versions and replacement
  readiness reset. Three synthetic OCR tests passed: printed PNG fields, scanned
  PDF rendering/recognition, invalid image failure. Not a broad OCR quality claim.
- Next: final build, broader regression and browser checks; only then publication
  and bounded live verification. Session: 2026-10-05-cap02-document-readiness.md.

### Records Review - 2026-10-05 14:00 WAT

- Rechecked current state, latest session and Git on user's status request.
  No new tests, defects, fixtures or application changes. Sept 10 mobile
  deployment/live acceptance remains the latest recorded test milestone.
- Earlier pending lines below are historical, superseded by their later closure
  entries. Do not repeat completed financial writes or reopen closed test tasks.
- CAP-02 remains proposed; await user authorization of the next capability.
  This review does not independently verify today's production health.

### Mobile Header and Operations - 2026-09-10 18:34 WAT

- 18:49 WAT closure: `7f1da71` published; Railway exact-commit deployment
  `4b2bfa9e-61ac-43a6-a5b8-dc74db87f4d5` SUCCESS. Restored existing owner login
  after session expired. #32 retains Registered, delivered Sept 9, clearing100,
  invoice300/collected0; all header actions and overview disclosure available.
  Live Operations new labelled search + Shipping filter isolates CAPU2609091;
  clear, All Stages and refresh exercised. No Advance or other write control used.
  Responsive geometry verified locally at five widths; live check confirms
  deployed controls/data, not an additional device-matrix run. Scope complete.

- User screenshots confirmed clipped container header actions and a squeezed
  Operations search/board on phones. Source: non-wrapping title/actions row,
  shared shrinking search/filter row, fixed-height horizontal board below wrapped
  controls. These are new responsive findings, not reopened financial defects.
- Scoped fix in progress: wrapped header actions below identity on small screens;
  full-width search and vertical stage groups on phones/tablets; desktop Kanban
  retained. Active-stage navigation uses actual stage positions, not fixed offsets.
- Local owner-header and populated Operations browser regression added. Build,
  tests, visual inspection and deployment verification pending. No live writes.
- 18:43 WAT local result: full Railway typechecks/build passed; CAP-01 and
  extended CAP-04 browser suites passed. Owner header control bounds and long
  B/L verified at 320/390/495/768/1440; mobile stages stack at usable width with
  no internal vertical clipping; desktop retains horizontal Kanban. Search,
  clear, stage filter, active-stage navigation and refresh passed with no
  Operations writes. Inspected phone/header and desktop board captures.
  Initial checks caught an incorrectly targeted header wrapper (corrected before
  release) and a test width assumption ignoring the tablet sidebar (corrected).
  Deployment/live verification remains pending, not a claimed live pass.

### CAP-01 Collapsible Presentation - 2026-09-10 17:55 WAT

- 18:06 WAT live closure: code4e81bb8 deployed SUCCESS as
  c21e782b-4eb6-4c2e-a6a4-a12c52208d4a. Fresh owner login, #32 closed by default;
  click expanded grouped details and B/L list; second click collapsed only that
  panel. Existing lower controls and Accounting Summary still exposed. #33 also
  default closed, retaining its own pending/unassigned/undelivered state. #32
  clearing100, #33 clearing200, shared invoice300 unchanged. No live writes.
  Requested presentation scope closed; no repeated financial/staff-write test.
  Earlier pending deployment note below is superseded by this observation.
- User authorized UI-only refinement, leaving original container detail controls
  unchanged. Overview and B/L siblings now inside a closed-by-default disclosure.
- Full production build passed. Local CAP-01 browser: Enter/Space/click toggle,
  refresh, task deep links/completion, department access hiding, retained stale
  queue and 390/768/1440 layouts passed. Closed overview does not hide task editor.
- Local CAP-04 browser: sibling navigation resets overview closed; partial
  delivery summary refresh, verification and upload checks still passed. No
  real data used in these intercepted local tests. Light/dark captures reviewed.
- Production deployment and read-only live toggle check pending. Reuse #32/#33;
  do not change delivery, tasks, invoice, payment or permission fixtures.

### CAP-01 Live Staff Acceptance Passed - 2026-09-09 17:30 WAT

- Acceptance evidence and read-only checker committed/pushed as `939e8ed`.
  This closes the requested live staff follow-up. Await next authorized task;
  completed fixtures #1/#2/#3 are retained and must not be repeated.
- Fresh login: existing active Operations QA #14, branch #2, Transire/Shipping
  only. Rotated only its dummy password; no credentials/cookies saved to files.
- Created exactly two reserved non-financial tasks on existing job #26:
  #2 assigned #14, #3 assigned #13. Owner-created, medium, due 2026-09-09.
  Personal staff queue contained #2 only (All=1/Today=1/Overdue=0); original
  overview/task editor correctly retained both original IDs for the shared job.
- Overview UI hid Financial context/invoice links; authenticated JSON finance
  was null. Legacy My Tasks financial fields were zero. Only authorized
  Transire/Shipping milestone links were available; other milestones read-only.
- Live HTTP: normal overview/tasks/queue 200. Forged X-Branch-Id all/1/3 still
  returned only staff's Lagos task #2; #24/#25 overviews 404 in every case.
  #24/#25 tasks 404; banks, invoices, invoice #8, schedules and users APIs 403.
  Test runner made 22 GET requests plus login/logout; no data mutation.
- Direct invoice #8 browser route redirected to Transire; Head Office #24 task
  link showed no job data. Browser blocks raw /api navigation, so actual API
  status/body assertions used a separate live authenticated HTTP session.
- Staff completed #2 at 17:26 WAT. Without reload, overview open 2->1 and
  editor 1 active/1 done; staff queue then 0 while #3 stayed pending. Owner
  restored and completed #3 at 17:29 WAT. Reload persisted 0 active/2 done.
- Retain completed #2/#3 plus their ordinary internal assignment events.
  Completed #1, CAP-04 fixtures, stage/physical fields and financial records
  untouched. Dashboard 15/13/2; invoiced 3,301 / collected 2,001 / AR 1,300;
  banks 47,499,997 / 599 / 1 unchanged. Staff HTTP/browser sessions logged out.
- No new confirmed defect. This closes fresh non-finance CAP-01 acceptance for
  the tested Operations profile, not every role or destructive task permission.
  Shared job task editing is existing collaborative access, not assignee-only;
  My Tasks is the personal selection layer. No role rules changed for this test.
- Evidence: docs/CAP01_LIVE_STAFF_ACCEPTANCE_2026-09-09.md.
  Next: publish records; await next user-authorized capability. Do not repeat
  the task writes or reopen completed test fixtures.

### CAP-01 Bounded Acceptance Passed - 2026-09-09 16:17 WAT

- 17:11 WAT follow-up authorized: fresh controlled user #14 acceptance now in
  progress. Reserve CAP01-ACCESS-20260909 Staff queue verification and
  CAP01-ACCESS-20260909 Other assignee control on existing job #26 only if
  equivalent open fixtures are absent. Assign #14 / #13 respectively, due today;
  complete and retain after verification. Task #1 and financial fixtures untouched.
  Inspect UI and authenticated API scope; no pass claimed before observations.

- Code `54f0ceb` committed/pushed. Railway deployment
  `61ffe1a3-322d-4fcf-b963-a4b8c1e85e24` SUCCESS, matching exact commit hash.
- Live owner session: #32 Registered/delivered 2026-09-09 with its saved action and
  owner; #33 Pending Verification with no owner/action/delivery. Independent
  department fields remain empty. Budgets 100 and 200; each links to invoice #14
  once, explicitly labelled full invoice 300 / collections 0 / outstanding 300.
- My Tasks was empty. For bounded write acceptance created ONE task #1 on existing
  Head Office visit #24 QATU20260831, title CAP01-20260909 Verify daily queue and
  overview, assigned owner user #1, medium priority, due 2026-09-09. Notes prohibit
  physical/financial/external action. Existing task form correctly offered the owner.
- Without reload after create, overview showed 1 open and original task #1. Personal
  queue showed All=1, Today=1, Overdue=0. Today displayed task; Overdue did not.
  Task link selected the original Tasks tab and task ID. Completed once; immediately
  overview 0 open and task manager 0 active / 1 done; queue returned to all zeros.
  Completed task #1 retained. No deletion, new job/invoice/payment or stage changes.
- Final Dashboard/banks unchanged: containers 15, undelivered 13, delivered 2;
  budget 72,004,501 / cost 2,000,501; invoices 3,301; collected 2,001; AR 1,300;
  bank #2 47,499,997, #3 599, #4 1. Normal internal task notification retained.
- Scope limits: no fresh live non-finance login, isolated DB run, document upload,
  external messaging or human productivity benchmark in this feature acceptance.
  Local auth/branch/client tests and department browser fixtures cover those access
  boundaries. No new confirmed defect in this bounded CAP-01 scope.

Historical implementation milestones follow; pending labels below are superseded.

- 16:02 WAT: implementation/local checks complete. 153 tests/32 files and final
  14 focused checks pass; full Railway build passes. Local production browser:
  date filters, same task identity/deep links, completion invalidation, department
  editor, finance/workspace restrictions, failure snapshot retention and responsive
  layouts pass. CAP-04 fixture regression also passes. No live feature pass yet.
- User authorized implementation. Shared job read model, existing task identities,
  personal WAT queue, scoped finance, same-B/L invoice context and UI implemented.
- Production build passed; unit/HTTP authorization tests and local browser fixture
  checks in progress. No live CAP-01 acceptance yet; no production fixtures created.
- Retain CAP-04 #32/#33 and invoice #14. Do not repeat issuance or cash postings.
- Current session: docs/SESSION_SUMMARIES/2026-09-09-cap01-job-overview.md.

### CAP-04 Feature Verification - 2026-09-09 13:37 WAT

- CAP04-UI-001 and DASH-002 CLOSED: fix `4e8095e` deployed successfully as
  `6b10f5bb-ba9a-46f7-9b59-994b25ecc862`. Fresh frontend loaded once before test;
  then #32 delivery clear/save showed 0 of 2 and restore/save showed 1 of 2,
  without reload between mutations. Original 2026-09-09 restored. Sibling status
  remains Pending Verification and #32 Registered; no job automatically closed.
- Live Dashboard: Total 15, Undelivered 13, Delivered 2. Displayed invoice 3,301,
  collected 2,001, outstanding 1,300 and banks unchanged from acceptance baseline.
  No new invoice, payment, container, branch or client. Only two auditable delivery
  updates on the existing fixture; no audit history removed.

- 2026-09-09 13:29 WAT fix milestone: CAP04-UI-001/DASH-002 implemented, pending
  deployment and live closure. Shipment queries now invalidate explicitly across
  mutations; Dashboard date-based Undelivered + Delivered is a complete partition.
  No auto-closing or delivery-date backfill. 141 automated tests / 30 files passed;
  7 focused tests passed after fixing test-only rootDir import. Full build passed.
  Browser fixtures passed verification and delivery set/clear without reload,
  sibling independence, import and responsive widths. Actual live retest pending.

- Bounded live core checks PASS: visits #32 CAPU2609091 and #33 CAPU2609092 share
  CAP04-LIVE-20260909 under Lagos/client #6. Only #32 registered, assigned and
  delivery-dated; #33 remains pending/unassigned/undelivered. Reload shows 1 of 2
  delivered and 0 closed. Costs/charges are independent.
- Invoice #14 INV-202609-007: 200 + 100 = 300, marked Sent internally, no external
  sending or payment. Finance Dashboard/P&L revenue 3,001 -> 3,301; AR 1,000 ->
  1,300; issued invoices 3 -> 4; invoiced containers 3 -> 5. Actual costs 701,
  overhead 10,710,302, collections 2,001 and all three bank balances unchanged.
- New open Medium findings: `CAP04-UI-001` sibling status/delivery summary remains
  cached after mutation until reload; `DASH-002` Dashboard category overlap when
  delivered but unclosed (15 total / 14 In Progress / 2 Completed). Source traced;
  no fixes implemented here. Core live pass is not an unconditional clean sign-off.
- Detailed evidence/baselines/limits: docs/CAP04_LIVE_ACCEPTANCE_2026-09-09.md.
  Retain these fixtures for follow-up; do not repeat issuance or prior cash tests.

- Final safeguard `fc88fb5` pushed and deployed successfully as
  `5acda3fb-fd1a-41cb-bcdf-ddc68cab879a`. Railway deployment log confirms the
  shipment identity migration verified before schema synchronization. Deployment
  and migration confirmation are complete; bounded live results are recorded above.

- Release `37adcd3` pushed; Railway deployment
  `032aa2c8-a7d7-4d28-8552-1de731ded52b` confirmed Active / Deployment successful.
- Final migration-order safeguard runs backfill before schema synchronization and
  reasserts integrity at startup. Its full build passed; real isolated PostgreSQL
  verification passed all six groups, adding the bundled pre-deploy runner to the
  five groups below. Scratch schema removal and private tunnel closure verified.
  Safeguard publication/deployment completed at 12:22 WAT; live results added 13:15.

- User authorized CAP-04 implementation. Existing defect closures below remain;
  this is new feature verification, not a repeated financial audit.
- Local suite: 137 tests / 29 files pass, including migration/backfill/rollback,
  owner/date/cost independence, client assignment transaction/audit, authorized
  shipment API reads, ambiguous AI visit lookup and multi-container invoice labels.
- Existing isolated Railway PostgreSQL: migration/rerun preserves visit and fact
  links; concurrent siblings produce one parent; duplicate retries create one
  visit; conflicting clients cannot share a parent; later equipment visits and
  partial completion/costs remain separate. All five reported check groups passed.
- No isolated public schema reset or production connection. Random scratch schema
  removed and private SSH tunnel closure verified. Existing test fixtures retained.
- Browser on local production build: sibling links and partial delivery; no page
  overflow at 390/768/1440. Upload accepts two new boxes on an existing B/L and
  skips the existing box/B/L pair. No external network or live API writes.
- Full Railway typecheck/frontend/API build passes; existing Vite sourcemap and
  large-chunk warnings remain non-blocking. One initial local smoke fixture had
  the wrong CSRF response key; corrected to `token`, then passed. Not a live defect.
- No remaining open CAP04-UI-001/DASH-002 work. Historical pending lines above
  describe earlier milestones; the 13:37 deployed/live closure supersedes them.
  Before creating any live fixtures, check for existing CAP-04 records to avoid
  duplicate tests. Do not reopen previously closed issue IDs or repay old schedules.
- Details: docs/CAP04_SHIPMENTS_AND_CONTAINER_VISITS.md and
  docs/SESSION_SUMMARIES/2026-09-09-shipment-scope.md.

### Closed by Deployed Fix and Live Re-Test

Historical 2026-09-09 10:53 WAT scope note: the user confirmed multi-container B/Ls.
CAP-04 remains proposed, not implemented or tested. Future acceptance must cover
one B/L with multiple containers, independent progress/partial delivery and no
double counting of shared charges. Existing closures and fixtures are unchanged;
no live test was performed for this clarification.

| Area | Closed records | Latest evidence |
| --- | --- | --- |
| Cancelled-invoice population and branch scope | `DASH-001`, `AR-002`, `BRN-001` | Aging print excludes cancelled invoices; selected Lagos branch creation worked from All Branches and remained isolated. |
| AI correctness | `AI-002` to `AI-007`, `AI-008` | Stage owner, eligible invoices, notification counts, exact schedule and document lookup, briefing state, and citation link were live re-tested. |
| Workflow and views | `NOTIF-001`, `NOTIF-002`, `TASK-001`, `PIPE-001`, `APR-001`, `DEL-001` | Queue rejection refreshes immediately; saved delivery date, Dashboard, and Delivery Tracking reconcile. |
| Finance and loading UI | `BANK-002`, `SCHED-002`, `CP-002`, `OH-002`, `BANK-003`, `DUTY-002` | Filters/date buckets, load states, bank-reference guard, and controlled duty reversal have recorded live evidence. |
| Finance and report re-test | `RPT-001`, `RPT-002`, `RPT-003`, `SCHED-001`, `FIN-002`, `FIN-003` | 2026-09-05 controlled N1 standalone schedule moved through payment, bank, ledger, cash flow, P&L, dashboard, and duty/disbursement reconciliation successfully. Branch Comparison and Cash Flow presentation were also re-tested after their deployed corrections. |
| Invoice payment reversal | `INV-002` | The N1 controlled post-paid overpayment was reversed without deleting its original history; invoice, AR, client wallet, analytics, bank, Financial Ledger, Cash Flow, and Client Statement reconcile to N2,000 collected and N0 credit. |
| Operations and document re-test | `OPS-001`, `OPS-002`, `VAT-001`, `VAT-002`, `CLT-001`, `CONT-RPT-001`, `INV-001`, `STMT-001` | Stage ownership is authoritative in Operations, Pull-Out Released is visible, VAT and statement figures use only active financial invoices, Client/AR figures agree, container prints are accurate, and zero-value drafts cannot be sent. |
| Access control | `SEC-02` | Direct denied finance access was re-tested at the application and API boundaries. |
| Scoped finance middleware | `API-ROUTE-001` | Release `6a327a5` active in Railway; 12 authenticated live API checks passed for existing Operations QA staff, including allowed operational reads and denied finance / cross-branch access. |
| Manual follow-up acceptance | `MANUAL-GATE-001`, `MANUAL-INV-001` | 2026-09-07 live checks passed; all six subsequent isolated DB regressions passed. Container 31 and invoice 13 retained. No pending test in this bounded scope. |
| Capability-review repairs | `REVIEW-NOTES-001`, `REVIEW-A11Y-001`, `REVIEW-LABEL-001` | 2026-09-08: release 56e26d8 active; Stage Notes read/add/reload and timeline passed on container 31, Documentation keyboard/labels passed, invoice split reconciles with Dashboard/AR. One labelled non-financial note retained. |

### Current Follow-Up

2026-09-08 14:36 WAT: all three user-authorized REVIEW fixes are deployed and
live-verified, now closed. Fix commit a7766d2 is included in active 56e26d8,
Railway deployment fb7c9010-9831-4bff-844f-144273c1b503. One controlled Stage Note
and corresponding audit event added; no financial or operational-field changes.
Session: docs/SESSION_SUMMARIES/2026-09-08-review-defect-fixes.md.

2026-09-08 11:53 WAT (UTC+01:00), read-only capability review: three NEW findings,
not reopened historical audit IDs. No application fixes or financial writes made.

| ID | Priority / evidence | Status and next action |
| --- | --- | --- |
| `REVIEW-NOTES-001` | High: container 31 Stage Notes showed 1348 and crashed on expansion. Hook and API-root router paths differed; UI assumed array. | Closed 2026-09-08 live: empty state opened normally; one labelled note saved, count 1 and text/author/gate_in/date survived reload, one timeline note event at 14:28. Abuja scope hid the job; All Branches restored. Auth/CSRF/cross-branch write rejection and malformed-response paths covered locally, not repeated under a new live staff login. |
| `REVIEW-A11Y-001` | Medium: Documentation job expansion was a click-only div; sibling labels were unlinked. | Closed 2026-09-08 live: E2EL260901 expanded with Enter, collapsed with Space, reached by Tab from E2ED260901. Seven labels target existing inputs; Stage Owner label focuses its field. No Save/Submit clicked. Local two-card ID and all-label focus tests also passed. Not a full assistive-technology audit. |
| `REVIEW-LABEL-001` | Medium: invoice Outstanding NGN1,180 versus dashboard receivables NGN1,000; invoice card included drafts. | Closed 2026-09-08 live: Issued Outstanding NGN1,000, Draft Value NGN180, collected NGN2,001. Two NGN90 drafts and one zero draft remain in list; Draft filter leaves summary unchanged as labelled. Dashboard/AR both show NGN1,000 outstanding, NGN2,001 collected and NGN3,001 invoiced. Cancelled invoices remain historical rows, excluded from summary. No financial writes. |

Local verification: 110 API tests, 18 response/summary checks and browser fixture
smoke passed. Full railway:build passed; existing sourcemap/chunk-size warnings
remain non-blocking. Initial test-fixture CSRF omission and cross-project test
placement were corrected before the successful run; not live application defects.

Session: docs/SESSION_SUMMARIES/2026-09-08-capability-review.md. Competitive
research recommendations are proposals, not defects or new live test passes.
Final review: docs/APPLICATION_CAPABILITY_REVIEW_2026-09-08.md. Six screens were
sampled read-only; current narrow-view screenshots and AX plus source/manual
review are not a new full desktop/mobile, financial-write or cross-role test.
Review and continuity records committed and pushed as ed3e21c at 11:55 WAT.

2026-09-08: historical SCHED-001 NGN500 data exception is now reconciled under
explicit user authorization. This is a labelled reconstruction, not recovery of
an original bank reference. Prior unchanged/unledgered notes below are historical.
No pending correction remains for schedule #7; preserve its before/after evidence.

Current status supersedes the earlier availability/unrun notes below: the six
isolated manual regressions passed on 2026-09-07. Connection was established via
private SSH tunnel, database identity verified, and tunnel closed after cleanup.
No new confirmed application defect. A test-fixture notification cleanup omission
was corrected and the six tests rerun successfully. No production data affected.

### Historical NGN500 Schedule Reconciliation - 2026-09-08

- Script/evidence/records committed and pushed as `aa43d7c`; syntax and git
  whitespace checks passed. No further deployment is needed for the saved data.

Scope: one existing dummy record in the live application, authorized by user.
Schedule 7 / branch 2 / E2E-20260901 Scheduled Test Vendor had Paid NGN500 but
zero immutable standalone payment rows. Original event IDs 20/21/22 retain its
creation/approval/payment history. Bank 3 identity comes from the original
SCHED-01/BANK-01 test record and current matching bank/branch. Full current bank
statement had 13 entries and no NGN500 vendor debit before correction.

| Verification | Observed result |
| --- | --- |
| Isolated rehearsal | PASS: refuse changed amount; create one NGN500 bank fact; repeated invocation is no-op; unchanged schedule; one comment; transaction rolled back |
| Rehearsal cleanup | PASS: zero branches/users/banks/schedules/events/payment facts remain |
| Pre-correction snapshot | Saved complete schedule, original 3 events, empty payment list; no credentials |
| Live correction | One row-locked transaction creates payment fact 2 and comment event 28; original schedule fields and events untouched |
| Persisted consistency | PASS: exactly one fact NGN500/bank3; paid_at equals original event22.created_at at database precision; one trace comment |
| Schedule browser | Paid NGN500, approved/requested NGN500, balance 0; old timeline plus visible reconstruction comment |
| Bank browser | Credits NGN2,003 unchanged; debits 904 -> 1,404; closing 1,099 -> 599; entries 13 -> 14; exact reconstruction reference visible once |
| Financial Ledger browser | One Payment schedule outflow NGN500 for correct vendor and Lagos bank with LEGACY-RECON-SCHED-7-20260908 |
| Cash Flow browser | Bank 3, Sept 1-8: opening 0, inflows 2,003, outflows 1,404, closing 599; Payment Schedule category 501 includes original new-path NGN1 plus reconstructed NGN500 |
| Connection cleanup | Both temporary SSH tunnels stopped; no listeners on 54339/54340; no public exposure added |

Evidence limits are explicit in payment notes AND timeline comment: original bank
reference was not retained. LEGACY-RECON-SCHED-7-20260908 is a correction identifier,
not a claimed original transaction reference. paid_at is copied from the Paid
action's stored timestamp, not independently verified bank settlement time. The
current correction created_at stays current; historical payment event is not edited.
No second payment, status reset, bank-funding adjustment, fabricated overhead or
P&L reclassification. This task verifies schedule/bank/ledger/cash flow, not a new
full financial audit or external bank settlement.

Guarded script scripts/reconcile-legacy-schedule-7.mjs requires explicit modes,
SSH loopback ports, expected database name, exact record identity/amount/bank/event,
snapshot equality before first apply and explicit live confirmation string. It
checks existing facts, locks source schedule/bank and writes fact/comment atomically.
No app source/schema change or deployment required for this data correction.
Before/after JSON: docs/evidence/2026-09-08-schedule-7-before.json and -after.json.
Session: docs/SESSION_SUMMARIES/2026-09-08-legacy-schedule-reconciliation.md.

### Isolated Six-Case Acceptance - 2026-09-07

- Tests/cleanup and evidence committed and pushed as `f9f2a4b` to origin/master.

Target: existing Postgres-2Wsy in integration-test, not production. SQL confirmed
cost_management_integration_test / 57 public tables / zero initial containers.
Used Railway CLI 5.49.3 SSH tunnel bound to 127.0.0.1:54339, no public endpoint.
No reset or schema push. Only temporary test fixtures were created.

| Case | Result |
| --- | --- |
| Missing gate readiness/prior events | PASS: 409, no dates, audit or notification side effects |
| Concurrent gate actions and valid sequence | PASS: each of four simultaneous pairs returned 200/409; original entry timestamp and prior notification preserved; four audit entries, five workflow notifications, final empty-return equality |
| Gate permissions / branch isolation | PASS: unauthorized staff 403, other-branch admin access 404 |
| Client agreed rate 90, two containers | PASS: items 90/90, subtotal 180, VAT 13.50, total 193.50 |
| Client agreed rate zero | PASS: items 0/0, subtotal/VAT/total 0 |
| No agreed client rate | PASS: container fallback items 100/200, subtotal 300, VAT 22.50, total 322.50 |

- First run: six passed, eleven unrelated cases intentionally skipped, 58.36s.
  Cleanup inspection found three invoice_created broadcast notifications left
  in the isolated DB (IDs 16-18, test branch 5, Pricing QA run 1788793979701-2647).
  These lacked a target-user/container cascade. Fixed test afterAll cleanup to
  remove notifications for its own new branch IDs, not global history.
- Removed only those three verified isolated fixtures. First date-limited cleanup
  guard aborted/rolled back without deletion because timestamp serialization
  differed; rechecked IDs, type, branch, fixture messages and missing parent branch
  before the exact three-row cleanup. No broader reset/deletion.
- Final repeat after cleanup correction: 6 passed / 11 skipped, exit 0, 66.07s.
  SQL verified zero rows in containers, clients, invoices, users, branches, banks,
  payment_schedules, overhead_expenses, workflow_notifications and audit_log.
- API TypeScript check and git diff whitespace check also passed.
- Closed both the local Railway tunnel process and its SSH child; confirmed no
  listener on port 54339. No credentials saved to repo or logs. No production
  settings, app code, financial/workflow records, schema, or PDF changed.
- Corepack launch stalled before test execution; installed Vitest ran directly.
  First run printed the local test JWT fallback warning. Final run used a random
  process-only JWT_SECRET; this was not a production configuration warning.
- Not a claim that all 17 integration tests were rerun: eleven remain on their
  earlier recorded evidence. No additional test remains for these six controls.
- Session: docs/SESSION_SUMMARIES/2026-09-07-isolated-manual-regressions.md.

### Earlier Availability Check (Superseded)

2026-09-07 availability check: Railway `integration-test` / `Postgres-2Wsy`
currently Online, private networking, no public endpoint configured. Local runner
has no TEST_DATABASE_URL. UI offers a private CLI tunnel, but connectivity and
database identity were not tested. Database browser displayed no tables; this
alone does not establish contents of the separately named integration database.
No settings/data changed and no tests rerun. Six isolated cases remain NOT RUN;
next is connect and verify the existing isolated database, not create a duplicate.

2026-09-07 market-pricing discussion: no new live test or defect closure.
Official vendor research and provisional estimates are recorded separately in
`docs/NIGERIA_MARKET_AND_PRICING_RESEARCH.md`. Existing source-review follow-ups
and historical evidence limits remain unchanged; commercial advice is not an
acceptance test or proof of multi-company tenancy.

The manual documentation task completed on 2026-09-05. The earlier remediation
round remains closed on its recorded scope. Its two source-review follow-ups
were subsequently reproduced with user-authorized live writes on 2026-09-07,
as recorded below. Corrections passed local checks and subsequent deployed live
acceptance on 2026-09-07. All six new isolated database regressions subsequently
passed as recorded above. No original audit closure is reopened.

| New record | Evidence / status | Next bounded verification |
| --- | --- | --- |
| `MANUAL-GATE-001` | Closed by live acceptance and three isolated gate regression cases, including all four concurrent event pairs. | Preserve live evidence; no pending gate acceptance test in this scope. |
| `MANUAL-INV-001` | Closed by browser acceptance and three isolated agreed-rate/zero/fallback cases including VAT. | Retain unpaid drafts; no pending invoice acceptance test in this scope. |

### Deployed Live Acceptance - 2026-09-07

- Acceptance evidence/script committed and pushed as `6c24e0f` to origin/master.
- Deployment confirmed in Railway: 696ef75 includes 960b7ff; Active / Deployment
  successful, ID `c113654a-88a6-44f1-83a9-cf19509f1764`.
- Controlled owner API test created only container 31 `E2ER260907`, BL
  `E2E-ACCEPTANCE-260907`, E2E Lagos/branch 2, client 9, charge NGN100.
  Verification and explicit Shipping stage were fixture setup; required PAAR,
  Transire, DO, TDO and Pullout releases were recorded before successful Gate-In.
- Before releases, all four gate endpoints rejected invalid requests with 409
  and timestamp/update fields remained unchanged. Existing invalid fixtures
  29/30 also rejected duplicate or missing-entry requests. Empty entry before
  loaded exit and empty exit before empty entry returned 409.
- Loaded Gate-In/Gate-Out concurrent pairs each returned [200,409]; subsequent
  retries returned 409 without changing timestamps. Browser and final read-only
  API inspection confirmed the complete four-event sequence and one audit each:

| Persisted event on container 31 | UTC timestamp |
| --- | --- |
| Gate-In | 2026-09-07T13:08:52.893Z |
| Gate-Out | 2026-09-07T13:08:55.497Z |
| Empty Gate-In | 2026-09-07T13:08:58.214Z |
| Empty Gate-Out / emptyReturnDate | 2026-09-07T13:08:59.995Z |

- The write runner finished before its final console tail could be recovered
  after context compaction. No writes were repeated. Independent read-only
  verification exited 0/PASS for all persisted timestamps, exactly one audit per
  event, empty-return equality and preserved historical dates on 29/30. Do not
  infer unobserved final runner assertions from that result.
- Browser preview selected only container 31: line/subtotal/total NGN90,
  explicitly labelled client agreed rate. 7.5% VAT preview NGN6.75, total NGN96.75.
  Reset to 0%; created invoice 13 `INV-202609-006` once, NGN90 subtotal/total,
  Draft, NGN0 paid, no payments. Existing invoice 12 remained unchanged.
- No bank posting, payment, invoice issuance, external message, schema change,
  or cleanup. New fixtures retained. Script has an existing-fixture guard:
  `scripts/live-manual-acceptance.py`; do not rerun its creation flow.
- Scope limit: owner live tests do not replace six isolated DB cases covering
  transaction side effects, concurrency, access boundaries and 90/zero/unset
  rates. Those remain NOT RUN. No test service exposure changed.
- Session: `docs/SESSION_SUMMARIES/2026-09-07-manual-live-acceptance.md`.

### Correction Verification - 2026-09-07

- User authorized implementation after live reproduction. No live writes in
  this implementation session; prior fixture evidence remains unchanged.
- Gate validation now requires complete PAAR/department releases for entry;
  all four timestamps reject repeats. Loaded exit requires loaded entry; empty
  return requires loaded entry/exit; empty exit requires all previous events.
  Inconsistent later events block filling earlier gaps automatically.
- Event validation/write/audit/notification share a row-lock transaction, with
  HTTP response after commit. Existing notification history is no longer deleted
  by Gate-In. Permissions/branch checks and emptyReturnDate behavior retained.
- Preview uses the server's agreed-rate precedence per container, including zero;
  client data errors/loading prevent creation. No server price change or repricing
  of saved invoices. Labels, zero badges, subtotal, VAT and total use effective rate.
- PASS: 101 API unit tests; three preview arithmetic tests; full production build
  and TypeScript checks. Non-fatal Vite sourcemap/large-chunk warnings remain.
- NOT RUN: six new self-seeding DB cases (gate side effects, concurrent duplicate
  protection/valid flow, branch/auth restrictions, and rate 90/0/unset invoice
  drafts). No TEST_DATABASE_URL supplied; local Docker engine pipe absent.
  Existing Railway integration DB was not re-exposed and production was not used.
- At implementation, deployment/live acceptance were pending. The subsequent
  deployed acceptance above supersedes that status; isolated suite remains unrun.

### Live Write Reproduction Evidence - 2026-09-07

Scope: user explicitly requested live write tests before fixes. Only newly
labelled dummy fixtures were mutated; no app correction or old audit re-test.
Owner authenticated browser used for invoice creation; independent authenticated
owner HTTP session with normal CSRF used for negative gate endpoint tests.

| Case | Expected control | Observed |
| --- | --- | --- |
| Invoice preview/saved consistency | Same NGN90 effective agreed rate in preview and draft | Browser preview subtotal/total NGN100; saved invoice `INV-202609-005` (12) subtotal/total NGN90, Draft, paid NGN0. FAIL. |
| Main gate readiness reference | Reject incomplete release prerequisites | `PATCH /api/containers/29/status` to gate_in: 409 listing Documentation/PAAR, Transire, Shipping/DO, Terminal/TDO, Pullout. PASS. |
| Gate-In readiness | Same missing-readiness rejection | `POST /api/containers/29/gate-in`: 200, gate_in persisted with all releases null. FAIL. Shipping was an explicit admin fixture setup, not a naturally completed workflow. |
| Repeated Gate-In | Reject or preserve original timestamp | Second POST: 200; `2026-09-07T12:27:54.163Z` changed to `2026-09-07T12:27:54.718Z`. Final GET confirms overwritten value. FAIL. |
| Empty Gate-Out prerequisite | Reject when no Empty Gate-In exists | Container 30 POST empty-gate-out: 409, `Empty Gate-In must be recorded before Empty Gate-Out`. PASS. |
| Empty Gate-In prerequisite | Reject before loaded exit/delivery | Container 30 POST empty-gate-in: 200 at `2026-09-07T12:27:55.873Z` while loaded entry/exit and delivery null, status pending_verification. FAIL. |
| Loaded Gate-Out prerequisite | Reject without loaded Gate-In | Container 30 POST gate-out: 200 at `2026-09-07T12:27:56.468Z`, gateInDate remains null. Final GET confirms. FAIL. |
| Browser UI guard comparison | Disable initial invalid loaded events | Container 28 pending verification displayed both Record Gate-In and Record Gate-Out disabled. PASS, but not a backend protection. |
| Persisted browser Gate Log | Reflect API state | Reload showed two entries: A gate_in at 13:27:54 Lagos; B pending verification, no Gate-In, Gate-Out 13:27:56, Empty Gate-In 13:27:55. Confirms invalid sequence is stored and displayed. |

Retained fixture inventory (all in existing E2E Lagos / branch 2):

- Client 9: `E2E-20260907 Manual Rate QA`, agreed rate NGN90, no contact email/phone.
- Container 28: `E2EI260907`, BL `E2E-INV-RATE-260907`, NGN100 charge,
  pending verification, linked only to new client/draft.
- Invoice 12: `INV-202609-005`, NGN90 draft, labelled do-not-issue/collect,
  no payments. Retained for inspection, not cancelled or deleted.
- Container 29: `E2EG260907A`, BL `E2E-GATE-E2EG260907A`, NGN0,
  no client; admin-set Shipping then accepted Gate-In; original/repeat event
  requests retained through normal application audit creation.
- Container 30: `E2EG260907B`, BL `E2E-GATE-E2EG260907B`, NGN0,
  no client; pending verification with intentionally invalid test movement dates.

Observed dashboard impact: count 9 -> 12; In Progress 8 -> 11; Terminal 0 -> 1;
budgeted clearing charges NGN72,004,001 -> NGN72,004,101. Financial summary
Invoiced NGN3,001 / Collected NGN2,001 / AR NGN1,000 and displayed bank balances
remained unchanged. New fixtures affect operational counts and notification/audit
history; do not describe the live system as unchanged. No actual cash movement,
invoice issue, external message, record deletion or historical NGN500 backfill.

Runner notes: missing optional requests module stopped the first local launch
before login; switched to Python standard library. Initial authenticated probe
without CSRF received 403 before creating anything; logout also 403. The
corrected run fetched normal CSRF, completed once, and logout returned 200.
Subsequent owner browser session was at login; signed in normally and checked
Gate Log. No credentials or session cookies stored in files. Do not rerun the
probe: fixed fixture-name guard intentionally refuses already-existing records.

Next exact action: present findings and await fix authorization, gate controls
then invoice preview. This is not a full regression or a new cross-role test.

### Manual Production Evidence - 2026-09-05

- Manual/source/assets and all three record updates committed and pushed as
  `38f767e`. Git whitespace checks passed with PDF binary attributes applied.
- Created `output/pdf/Cost_Management_Blueprint_and_User_Manual.pdf`, edition
  1.0, with maintained source/builder and assets under `docs/manual/`.
- 57 pages, 54 chapters, 7 screenshots, 4 diagrams. All pages rendered for
  visual QA; chapter/bookmark presence, text boundaries, missing-glyph and
  example-arithmetic checks passed. Screenshots are dated test-data views.
- Captured Dashboard, Operations, Reports, Payment Schedules, invoice 8,
  Terminal/TDO workspace and Gate Security through a separate authenticated
  read-only browser context. No new account, job, invoice, payment, schedule,
  gate event, permission or configuration was created/changed.
- Only authentication-session activity accompanied capture. No new deployment,
  full regression run, external message or financial reconciliation is claimed.
- The manual uses the latest authoritative closures rather than reopening old
  failed rows; historical unledgered N500 schedule and test limitations remain.

### Previous Follow-Up - Resolved Integration Work

Railway capacity is resolved. `integration-test` / `Postgres-2Wsy` now hosts
the isolated `cost_management_integration_test` database. Test schema and
dummy records were created there; no production financial writes occurred.

New High defect `API-ROUTE-001`: root-mounted finance-router middleware
blocks unrelated staff operations. The assigned officer received HTTP 403
before reaching the verification handler. Seven finance routers now scope
their guards to their own URL families. All 11 isolated regression tests passed.
Deployment and fresh live staff-session acceptance are now verified; this
defect is closed with the evidence below.

### Railway Integration Run - 2026-09-05

| Item | Result | Evidence |
| --- | --- | --- |
| Test infrastructure | Provisioned | Empty environment, fresh PostgreSQL service, named integration database; public TCP enabled temporarily for local runner. |
| Initial runner failures | Test-harness issues corrected | Windows schema path, legacy seeded-suite selection, and remote hook/test timeouts corrected. Reset now requires explicit opt-in and the exact disposable database name. |
| INV-002 simultaneous reversal | Passed in isolated database | One 200, one 409, one linked reversal, N250 paid, N0 credit, one audit event in the 9/10 run. |
| API-ROUTE-001 | Corrected; isolated regression passed | All 11 tests passed in 137.41 seconds, including positive staff-task access, explicit cross-branch 404s, assigned officer verification/berthing, finance URL denial, concurrent reversal reconciliation, and cleanup. |
| Local build and unit checks | Passed | Full railway:build; 23 API unit-test files / 85 tests. |
| Test network cleanup | Passed | Removed temporary public TCP proxy; Railway confirms Online / Unexposed service with private networking retained. |
| Release | Deployed; live acceptance passed | Railway confirms descendant `6a327a5` Active / Deployment successful, deployment `644c3d66-5bea-4b2c-8c6e-8c91b39a4786`, including fix `05ba101`. |

**Next exact action:** this remediation round is closed. Await the next
user-selected task; do not repeat completed financial writes or restart the audit.

### API-ROUTE-001 Live Staff Acceptance - 2026-09-05

Reused `E2E Operations QA` (user 14, E2E Lagos / branch 2): Staff authority,
Operations function, Transire and Shipping workspaces only. Reset only this
dummy account's password for fresh authentication; credentials were not saved
to project records. The checks used a separate authenticated HTTP cookie
session against the deployed application's API, not the owner's session.

| Live request (GET, under `/api`) | Expected | Observed |
| --- | --- | --- |
| `/containers/26/tasks` (same branch) | 200 | 200 |
| `/containers/25/tasks` (other branch) | 404 | 404, Container not found |
| `/users/14` (own profile) | 200 | 200 |
| `/containers` | 200 | 200 |
| `/clients` | 403 | 403 |
| `/banks` | 403 | 403 |
| `/invoices` | 403 | 403 |
| `/reports/invoice-aging` | 403 | 403 |
| `/overhead-expenses` | 403 | 403 |
| `/payment-schedules` | 403 | 403 |
| `/container-expense-categories` | 403 | 403 |
| `/users` | 403 | 403, Admin access required |

All 12 checks passed. Re-read the QA profile as owner and confirmed authority,
function, workspace access, branch and active status stayed unchanged. Logged
out the QA session after testing. No new account or business record was created;
no financial or operational workflow write was performed. Password rotation and
login/logout session changes are the only live mutations in this acceptance.
No new visual browser or assigned-officer write test is claimed; the latter
remains covered by the completed isolated integration suite.

### Railway Test-Environment Provisioning Attempt - 2026-09-05

| Item | Result | Evidence |
| --- | --- | --- |
| Empty `integration-test` environment | Blocked before creation | Railway displayed `Your subscription is unpaid` and `Trial maxed out`. The creation dialog was dismissed and the environment selector still listed only `production`. |
| Production isolation | Preserved | The attempt selected Empty Environment rather than duplicating production. No production variables, service, database, or records were read or changed. |

**Next exact action:** resolve Railway workspace capacity, then create the
empty test environment and a new PostgreSQL service before setting
`TEST_DATABASE_URL`. Do not reuse the production PostgreSQL service.

### Isolated INV-002 Regression Test Implementation - 2026-09-05

| Item | Result | Evidence |
| --- | --- | --- |
| Isolated database runner | Implemented | `pnpm test:integration` starts a localhost-only PostgreSQL 16 Compose service named `cost_management_integration_test`, applies the schema, then runs API integration tests. It rejects a non-test database name, a non-local host without an explicit override, and a value matching `DATABASE_URL`. |
| Concurrent reversal regression | Implemented | The API integration suite now creates a fully paid N250 invoice plus a historic N1 overpayment credit and sends two concurrent reversals. The expected assertions are one success, one 409 rejection, one linked negative row, N250 net paid, N0 client credit, and one invoice audit event. |
| First isolated execution | Blocked before database access | `pnpm test:integration` reached Docker Compose, then Docker Desktop Linux engine returned HTTP 500 while inspecting `postgres:16-alpine`. API typecheck passed. No schema was applied and no test record was created. |

**Next exact action:** choose the isolated database host, then run
`pnpm test:integration`: restore Docker Desktop's Linux engine for the local
service, or provision a separate Railway test environment and PostgreSQL
service. Do not use Railway production for this isolated regression test.

**Session handoff:** the related implementation, blocker, and safe Railway
test-database option are summarised in
`docs/SESSION_SUMMARIES/2026-09-05-isolated-invoice-reversal-integration.md`.
It records no credentials or raw chat content.

### INV-002 Traceable Payment Reversal Live Re-Test Passed - 2026-09-05

| Scope | Implemented correction | Live evidence |
| --- | --- | --- |
| Invoice payment history | Replaced hard deletion with a required-reference, required-reason reversal. The original row stays in history and a single linked negative entry is created; a second reversal is rejected. | Railway deployed `a13d096`. In Lagos scope, `E2E-20260901-INV-001-OVERPAY-REJECT` on `INV-202609-001` was reversed with `E2E-20260905-INV-001-OVERPAY-REVERSAL`. Payment History shows four rows and the invoice remains Paid at N2,000. |
| Financial reconciliation | The same reversal is shown as money-out in Bank Management, Financial Ledger, and Cash Flow. AR, analytics, reports, and invoice totals net the original and reversal together. Client credit is reduced only by the original payment's proven overpayment portion. | Client Wallet and AR show N0 credit and N2,000 collected. Analytics and Client Statement show N2,000 collected, with N1,000 outstanding only for `INV-202609-004`. Bank Management shows the N1 reversal debit; Financial Ledger and Cash Flow show a separate N1 money-out reversal entry. |

Local verification: API/frontend typechecks and production builds passed; all
85 API tests passed. The live controlled reversal above also passed.

### STMT-001 and VAT-002 Live Re-Test Passed - 2026-09-05

| Record | Result | Live evidence |
| --- | --- | --- |
| `STMT-001` | Passed / closed | `/reports/client-statement/print?clientId=6` keeps cancelled `INV-202609-002` and `INV-202609-003` as N1,000 history rows with N0 paid and N0 balance. Totals reconcile to AR: N3,000 invoiced, N2,001 paid, N1,000 gross outstanding, N1 credit, and N999 net owed. |
| `VAT-002` | Passed / closed | `/reports/vat-summary/print?from=2026-09-01&to=2026-09-05` lists only paid `INV-202609-001` and sent `INV-202609-004`. It reports two invoices, N3,000 taxable turnover, N0 VAT, and N3,000 grand total; both cancelled invoices are absent. |

Local verification before deployment: API typecheck and server production build
passed; all 84 API tests passed, including active versus audit-only financial
effect regression coverage.

### Remaining Follow-Up

After the deployed controlled reversal is verified, add the isolated
`TEST_DATABASE_URL` integration test for concurrent/repeated reversal safety.

### Operations and Document Live Re-Test - 2026-09-05

| Record | Result | Live evidence |
| --- | --- | --- |
| `OPS-001` | Passed / closed | Generic Operations `/operations/20` now shows `HLCU8765432` Transire owner as Unassigned, matching the Transire workspace rather than legacy generic owner `Jdjdh`. The Operations Board presents independent owners by stage for `E2EL260901`: Documentation, Transire, Shipping, Terminal, and Pull-Out are distinct. |
| `OPS-002` | Passed / closed | Pull-Out Released contains `E2EL260901`, submitted 1 September, with `E2E Pull-Out Owner`. Terminal Released independently contains the same job with `E2E Terminal Owner`. |
| `VAT-001` | Passed / closed | VAT print rendered with content for 1-5 September and rendered a zero-total no-data report for 1-5 October; the prior blank-page hook failure is gone. |
| `CLT-001` | Passed / closed | Lagos Client detail matches AR: N3,000 invoiced, N2,001 collected, N999 outstanding, and N1 credit balance. Cancelled invoices do not affect its live client/wallet totals. |
| `CONT-RPT-001` | Passed / closed | Empty-charge container 25 and charged container 26 prints show correct identity, customer, stage, date, and charge values. No Invalid Date or Branch Id currency rows appeared. |
| `INV-001` | Passed / closed | Existing zero-value draft `INV-202608-001` shows N0 total/outstanding and a disabled Mark as Sent action. |
| `STMT-001` | Failed / reopened | Lagos Client Statement still includes cancelled `INV-202609-002` and `INV-202609-003`, reporting N5,000 invoiced, N3,000 gross outstanding, and N2,999 net owed instead of the AR-aligned active population. |
| `VAT-002` | New / open | The now-rendering VAT Summary includes the same two cancelled invoices and totals N5,000 for 1-5 September. It must exclude cancelled invoices from taxable turnover and VAT totals. |

### RPT-003 and FIN-003 Live Re-Test Passed - 2026-09-05

| Record | Result | Live evidence |
| --- | --- | --- |
| `RPT-003` | Passed / closed | Deployed All-Branches Branch Comparison reports N3,001 revenue, N701 actual paid costs, N2,300 gross profit, N10,710,302 actual paid overhead, and N-10,708,002 net profit. The All-Branches Actual-Paid P&L and Financial Dashboard report the same values. The 9 operational containers remain separate from the 3 invoiced containers used for recognised cost of sales. |
| `FIN-003` | Passed / closed | Deployed Lagos Cash Flow screen and print route for 1-5 September label the table `Per-Bank Period Activity` and the column `Net Movement (N)`. Both explain that All-Banks excludes internal transfers, so N1,101 period movement is not the individual statement closing balance of N1,100. |

### Finance Re-Test Completed - 2026-09-05

Reserved controlled record: `E2E-20260905 FIN-RETEST Standalone Schedule`.
It was approved and paid as N1 from `E2E-20260901 Lagos Test Bank`, reference
`E2E-20260905-FIN-RETEST-SCHED-001`. Payment Schedules shows Paid/N1/N0
balance; the bank statement, Financial Ledger, and Cash Flow contain the same
N1 debit.

| Record | Result | Live evidence |
| --- | --- | --- |
| `RPT-001` | Passed / closed | Actual-Paid P&L reports 2 invoiced containers in Lagos and 3 under All Branches; recognised-cost averages use those same counts. |
| `RPT-002` | Passed / closed | Reports declares budgeted operational basis and labels Budgeted Expenses and Budgeted Gross Profit. |
| `SCHED-001` | Passed / closed for new payments | The new immutable schedule-payment path reconciles through schedule, bank, ledger, and Cash Flow. Historic N500 remains untouched. |
| `FIN-002` | Passed / closed | Lagos P&L and Financial Dashboard agree at N3,000 revenue, N700 actual costs, N300 overhead, N2,000 net profit; disbursement includes controlled duty spend. |
| `RPT-003` | Failed / reopened | All-Branches P&L/Dashboard: N701 actual costs and N-10,708,002 net; Branch Comparison: N2,000,702 and N-12,708,003. |
| `FIN-003` | New follow-up | Bank statement closing N1,100 differs by N1 from Cash Flow per-bank net N1,101 for 1-5 September. |

### RPT-003 and FIN-003 Implementation - 2026-09-05

| Record | Root cause | Implemented correction | Verification still required |
| --- | --- | --- | --- |
| `RPT-003` | Branch Comparison counted all container payments, while P&L recognises costs once for containers with a first active invoice in the selected period. | Branch Comparison now derives container costs from the same first-active-invoice set as P&L and assigns each cost to that container's branch. Container disbursements and duty transactions are both included. | Deploy, then confirm All-Branches actual costs and net profit equal matching P&L and Financial Dashboard totals. |
| `FIN-003` | All-Banks Cash Flow removes internal transfer pairs by design, while an individual bank statement includes its transfer debit/credit in closing balance. The UI called the period activity simply Net. | Screen and printable Cash Flow output now say Net Movement and warn that All-Banks per-bank activity excludes internal transfers and is not a statement closing balance. | Deploy, then confirm the wording in both Cash Flow screen and print view. |

Local verification: API and frontend typechecks pass; 83 API tests pass; API and frontend production builds pass. Railway deployed commit `6893ea1` before the two targeted live re-tests above.

### Test-Environment Follow-Up Only

- An isolated `TEST_DATABASE_URL` is still needed for database-backed
  integration checks.
- Previous direct-file download behaviour was browser-surface limited. Upload,
  open-route, linked-document, searchable-index, and AI retrieval checks pass.
- Do not re-run a closed controlled write solely because an older table below
  still says Open or Blocked.

## Latest Control Closure - 2026-09-05

| Control | Current result | Evidence |
| --- | --- | --- |
| APR-001 | Passed / closed for owner-Lagos workflow | Submitted and rejected existing job 26 E2EL260901 once. Pending Review immediately became empty; Recently Reviewed showed Rejected and the exact test reason without reload. |
| DEL-001 | Passed / closed for controlled Abuja workflow | Existing job 25 E2EA260901 saved 2026-09-05 and retained it after reload. Delivery Tracking: one delivery, 5 Sept 2026, four days, N1,000 budgeted revenue. After deployed fix b6638cb, Abuja Dashboard: Total 1, In Progress 0, Completed 1. |

Dashboard root cause was the literal `const completed = 0`; changed to count
branch-scoped non-null deliveredAt. Railway deployment
0d3cf23a-37d9-4349-965c-9badbf8baa6a was ACTIVE/successful before the final live
Dashboard check. Full railway:build and 22 API unit files / 83 tests passed.
New seeded-database integration assertion was added but not executed locally.
No financial data changed. Keep job 26's rejection history and job 25's saved
delivery date as evidence. Stop point: Abuja Dashboard, Completed 1. These
results supersede historical Open/Failed/Blocked rows below; do not repeat
these controlled writes. Review remaining register exceptions before selecting
another task; this closure does not certify every workflow in the application.

## Purpose

This is the execution record for the pre-delivery live acceptance test. It
records what was tested, the controlled records used, observed outcomes, and
defects. A test is not complete until its related pages, ledgers, reports, and
branch scopes have been reconciled.

## Safety Rules

- Use the `E2E-20260901-...` prefix for every newly created controlled record.
- Record the ID and branch of every test record before progressing its
  workflow.
- Do not delete a record merely to tidy up. Deletion of live data requires an
  explicit confirmation at the point it is about to happen.
- Do not approve, pay, post to a bank, send a message, or change user access
  without a specific test case and a recorded result.
- Never use a real customer, bank account, payment instruction, email, or
  WhatsApp recipient for a test without explicit confirmation.

## Test Data Matrix

| ID | Controlled data needed | Branch coverage | Status |
| --- | --- | --- | --- |
| TD-01 | Two test branches and branch-scoped users | Branch A, Branch B, consolidated | In progress | `E2E-20260901-Lagos` (ID 2) and `E2E-20260901-Abuja` (ID 3) now exist. Branch-scoped user testing remains blocked until separate authenticated sessions are available. |
| TD-02 | Two clients and six containers across active/completed stages | Both branches | In progress | Controlled clients `E2E-20260901 Lagos Client` (ID 6) and `E2E-20260901 Abuja Client` (ID 7) exist. `E2EL260901` (ID 26, Lagos) was verified and progressed through Terminal and Pullout release; `E2ED260901` (ID 27, Lagos) was verified and used for the Documentation-to-Duty-Payment test. On 2026-09-03, `E2EA260901` (ID 25, Abuja) completed a controlled live workflow: Registered → Documentation → Duty Payment, a recorded PAAR, independent Transire/Shipping/Terminal/Pullout releases, and successful Full Container Review approval. It is now Closed. Other full-stage and delivered-stage coverage remains pending. |
| TD-03 | Draft, issued, partial, paid, overdue, cancelled, and zero-value invoice cases | Both branches | In progress | Controlled Lagos invoice `INV-202609-001` (ID 8) is linked to `E2EL260901`, totals ₦2,000, and progressed Draft → Sent → Partially Paid → Paid through two labelled ₦1,000 bank transfers. On 2026-09-03, fresh controlled `INV-202609-003` (ID 10) was created for `E2ED260901`, issued from Draft to Sent, then cancelled. It remains audit-visible but Accounts Receivable correctly stays at ₦0 outstanding and counts only the paid invoice. The date field did not persist through the current browser driver, so overdue behavior remains pending a manual-browser test. |
| TD-04 | Duty, container, scheduled, direct-overhead, and bank-payment records | Both branches | In progress | Existing labelled transactions cover duty, container disbursement, direct overhead, scheduled-overhead payment, invoice collection, and bank ledger in one branch. Controlled active bank `E2E-20260901 Lagos Test Bank` was created at ₦0 opening balance. A controlled ₦1,000 invoice collection was posted to it and reconciles in the Financial Ledger. On 2026-09-03, final controlled duty payment `E2E-20260903-DUTY-001-FINAL` posted the remaining ₦200 for `E2ED260901`; the duty record is now Paid at ₦400 with ₦0 outstanding and the bank shows the exact ₦200 debit. A second zero-balance E2E bank, `E2E-20260903 Lagos Transfer Destination`, then received a controlled ₦1 internal transfer with reference `E2E-20260903-BANK-TRANSFER-001`; both bank statements and the transfer list reconcile. |
| TD-05 | At least one pending approval and one rejected/blocked action | Both branches | Passed | Zero-value invoice issuance is a verified blocked action. On 2026-09-02, the zero-charge controlled container `E2EA260901` was submitted for Full Container Review and appeared in Approval Queue with Approve and Reject controls. It was rejected with the recorded E2E reason. After refresh, the queue correctly showed no pending sections and Recently Reviewed recorded the rejection. The container Audit Trail independently preserves the Submitted and Rejected events, reason, actor, and timestamps. On 2026-09-03, one controlled Approve attempt correctly remained pending until Documentation/PAAR, Transire, Shipping/DO, Terminal/TDO, and Pullout releases were recorded. After that workflow was completed, one Approve action immediately removed the record from Pending Review, placed it in Recently Reviewed as Approved, and closed the container. `APR-001` remains the stale-display defect after rejection. |

## Execution Register

| ID | Area | End-to-end assertion | Status | Evidence / finding |
| --- | --- | --- | --- | --- |
| ENV-01 | Deployment | Signed-in application opens and core dashboard renders | Passed | 2026-09-01: Dashboard rendered with Operations and Financial tabs. |
| ENV-02 | Existing data | Identify pre-existing test data and avoid treating it as verified evidence | In progress | 6 containers, 1 invoice, and existing bank balance were visible. |
| FIN-01 | Financial Dashboard | Reconcile Financial View figures with P&L using the identical branch and period | Failed | 2026-09-01, All Branches/All Time: revenue ₦1, actual cost ₦1, overhead ₦500,002, and net loss ₦500,002 match P&L. A P&L container-count/average defect is logged as RPT-001. In Lagos controlled data, Financial View correctly excludes cancelled `INV-202609-002` and shows ₦2,000 accrual revenue, ₦200 container costs, ₦300 overhead, and ₦1,500 net profit. The matching Actual Paid P&L explicitly shows Shipping ₦200 and Customs (incl. duty) ₦0 despite the verified ₦200 duty payment, and labels 2 containers for 1 issued invoice. 2026-09-02 re-check reconfirms those Lagos Financial View figures and its one issued invoice/one invoiced-container count. Operations View correctly limits to two Lagos containers but still includes the cancelled invoice, reporting ₦3,000 invoiced and ₦999 outstanding while AR is zero. DASH-001 and FIN-002 remain open; All Branches was restored. |
| OPS-01 | Operations | Create one controlled job and follow it through Documentation, Transire, Shipping, Terminal, Pullout, and submitted lists | In progress | 2026-09-01: `E2EL260901` was verified and is active in the intended parallel Documentation, Transire, and Shipping workspaces. Its Terminal/TDO release was recorded only after explicit confirmation; it moved Terminal from Active to Released and unlocked Pull-Out. Its explicitly confirmed Pullout release returned a success notification and correctly derived the next Gate-In work item, but Pull-Out Released showed zero records; this is logged as OPS-002. 2026-09-02: after verification, the separate controlled Abuja job `E2EA260901` appears in Documentation Active and in the Operations Board's parallel Transire Processing, Shipping, and Terminal lanes. It has no owner or next action in those lanes and no action was taken. This matches the independent departmental-stage design; the exact completed-list checks remain pending. |
| OPS-02 | Stage isolation | Verify each stage retains its own owner, expected date, actual date, and notes | In progress | 2026-09-01/02: Dedicated workspaces and the Pipeline Board retain distinct owners: Documentation `E2E Documentation Owner`, Transire `E2E Transire Owner`, Shipping `E2E Shipping Owner`, Terminal `E2E Terminal Owner`, and Pull-Out `E2E Pull-Out Owner`. 2026-09-02 re-check with newly verified `E2EA260901`: Transire, Shipping, and Terminal each render their own expected-release label and an independent Unassigned owner; no value is inherited from another stage. Pull-Out correctly excludes the job before Terminal/TDO release. The date inputs could not be committed through the current browser driver despite showing a value; this needs manual-browser confirmation. Terminal actual release is verified. The Operations detail generic control failed to retain its values and is logged as OPS-001. Pipeline Board keeps the Terminal-released job in Terminal with an enabled Advance button; PIPE-001 logged. |
| OPS-03 | Department-workspace re-test | Re-check Active and submitted/released lists for Documentation, Transire, Shipping, Terminal, and Pull-Out without changing live records | Failed | 2026-09-02: Documentation Active and Submitted render after loading, and both controlled Lagos jobs `E2EL260901` and `E2ED260901` appear in each appropriate Documentation view. Transire Active shows `E2EL260901` with `E2E Transire Owner`; its Submitted tab correctly has a separate submitted record. Shipping Active shows `E2EL260901` with `E2E Shipping Owner`; its Released tab correctly contains a separate released record. Terminal Released correctly includes `E2EL260901`, submitted 01 Sept 2026, with `E2E Terminal Owner`. Pull-Out still reports Released (0) and cannot show the already-released controlled job, so existing High defect OPS-002 remains confirmed. No records were changed. |
| DOC-01 | Documentation | Upload, search, open, and link a document to the controlled job | Partial | The controlled container Documents tab, section selector, and file control render correctly. 2026-09-02 re-check: the Documentation workspace loads six active records after its brief refresh and exact search correctly narrows to `E2EL260901`. On 2026-09-03, a non-sensitive 107 B E2E CSV, `E2E-20260903-document-upload.csv`, was uploaded to `E2ED260901` in General. It appears as Searchable with the correct uploader and date, proving upload and container linking. Its row opens the document dialog, which identifies the uploaded file and offers Open document. The current browser surface did not create a new tab or download after that button, so final file retrieval remains environment-limited rather than a verified application failure. The AI Assistant exact search for the same filename in the same Lagos branch returned zero indexed documents, although the container record still shows it as Searchable; High `AI-007` logged. |
| UPL-01 | Upload Data | Verify import modes, template guidance, and no-file safety behavior without submitting a live import | Passed | 2026-09-02: the Upload Containers page loads correctly. General and Customer-Linked modes, the file picker, the CSV/XLSX 10 MB constraint, and the File format guide & template all render. The guide identifies Customer Name, Container Number, and Bill of Lading as required columns and provides a Download Template control. On 2026-09-03, the non-sensitive E2E CSV was selected in General mode. It produced the precise preview error `Row 1: Missing required fields (CON or B/Lading)`, reported 0 records ready, and disabled `Import 0 Records`. No container was created. This completes the required safe file-selection and validation check without submitting a live import. |
| CONT-01 | Containers | Validate create, edit, duplicate protection, status progression, branch scope, and dashboard counters | Failed | 2026-09-01: Created pending-verification containers `E2EA260901` (Abuja, ID 25) and `E2EL260901` (Lagos, ID 26), each linked to its branch-specific controlled client. 2026-09-02 re-check confirms Lagos scope displays exactly `E2EL260901` and `E2ED260901`; Abuja displayed exactly pending-verification `E2EA260901`; All Branches was restored. The Create Container form displayed Head Office as its initial Branch value even while the active global scope was Lagos; this is recorded in BRN-001. Later on 2026-09-02, `E2EA260901` was safely verified: it became Registered, recorded `christian ifeanyi` and the verification time, and appeared immediately in Documentation Active. The pending-verification banner then disappeared from Container Directory and Dashboard Recent Containers lists the record as Registered. Its charges, invoice, documents, payment history, and delivery date remained empty. A duplicate-protection attempt using the exact existing Abuja container number and B/L was blocked before duplicate validation: despite selecting `E2E-20260901-Abuja` in the dialog, the server returned HTTP 400 `Select a specific branch to create records.` No container was created; BRN-001 prevents this remaining check. The printable summaries for IDs 25 and 26 are materially wrong (blank identity fields, Invalid Date, and branch IDs represented as charge amounts); CONT-RPT-001 logged. 2026-09-02 dashboard counter reconciliation passes: All Branches shows 9 Total Containers, 9 In Progress, 0 Completed, and 0 Containers in Terminal, consistent with the current container list and physical-terminal definition. |
| DEL-01 | Delivery completion | Record a controlled delivery date and verify container, dashboard, and delivery reporting | Failed | 2026-09-03: on closed controlled Abuja container `E2EA260901`, the Date Delivered input visibly held `2026-09-03` and Save returned `Delivery date saved.` After two reloads the record still displayed `Not yet recorded`. The selected Abuja Dashboard shows the same record as Closed, with In Progress 0 and Completed 0. `DEL-001` logged. |
| CLI-01 | Clients | Validate controlled client branch identity, container history, wallet, and receivables presentation | Failed | 2026-09-02: controlled Lagos and Abuja client cards render with their correct branch badges. The Lagos detail correctly lists its two containers, but its financial values are wrong: it includes the cancelled ₦1,000 invoice and reports ₦3,000 revenue/invoiced, ₦999 outstanding, and a ₦3,000 overdrawn wallet despite AR reporting ₦0 outstanding and ₦1 credit. High defect CLT-001 logged. Client creation, editing, and branch selector checks remain pending. |
| INV-01 | Invoicing | Validate draft, issued, partial, paid, overdue, cancelled, zero-value, due-date, and repeated-action rules | Failed | 2026-09-01: existing ₦0 draft rejected a Mark as Sent attempt and remained Draft. Controlled `INV-202609-001` completed Draft → Sent → Partially Paid → Paid: the final ₦1,000 Bank Transfer (`E2E-20260901-INV-001-FINAL`) brought it to ₦2,000 paid and ₦0 outstanding. A post-paid ₦1 attempt (`E2E-20260901-INV-001-OVERPAY-REJECT`) was accepted as an actual extra collection/credit. 2026-09-02 re-check: the Invoice list and detail now visibly show ₦2,001 Total Paid and all three payment-history rows, improving traceability; however, Record Payment is still enabled on the already Paid invoice, so Critical INV-002 remains. The status picker correctly narrows to the sole cancelled controlled invoice. Branch isolation also passes: controlled Lagos scope shows exactly `INV-202609-001` and cancelled `INV-202609-002`, while controlled Abuja scope correctly shows no invoices; the view was restored to All Branches. Cancelled `INV-202609-002` correctly has no collection action and its detail says it is excluded from active receivables and financial reports, but this directly conflicts with the already confirmed cancelled-invoice errors in Aging and Client Statement (AR-002 and STMT-001). On 2026-09-03, new controlled `INV-202609-003` (ID 10) was created against `E2ED260901`, successfully issued as Sent, then cancelled after verification. It remains listed under Cancelled (2), but AR correctly remains ₦0 outstanding and its eligible-invoice count remains 1. The controlled browser driver did not retain the past due-date field, so overdue behavior still needs a manual-browser test. UI validation defect INV-001 remains open. |
| AR-01 | Receivables | Reconcile invoice changes with receivables, aging, collection totals, and reports | Failed | 2026-09-01: paid `INV-202608-002` reconciles to ₦0 outstanding and ₦1 collected. `INV-202609-001` correctly moved from ₦2,000 outstanding to ₦0 after its two intended ₦1,000 payments. However, the post-paid ₦1 attempt created an AR credit: AR now shows ₦2,000 invoiced, ₦2,001 collected, ₦0 outstanding, and ₦1 Credit Balance. 2026-09-02 re-check confirms the invoice now shows the same ₦2,001 payment history; Critical INV-002 remains because the unsafe extra-payment action is still enabled. AR branch isolation passes: Lagos shows only the controlled client and ₦1 credit; Abuja shows zero clients and zero balances, then All Branches was restored. The live Invoice Aging view incorrectly lists cancelled `INV-202609-002` as Current with ₦1,000 outstanding even though AR excludes it; this is High AR-002. |
| DUTY-01 | Duty payments | Validate draft, approval, payment, bank ledger impact, reversal/blocking, and reports | Partial | 2026-09-01: controlled duty entries ₦2,000,000 and ₦1 reconcile to the duty ledger, bank debits, and report ledger. Fresh `E2ED260901` was verified, given a controlled ₦400 Documentation assessment, and received a controlled ₦200 bank payment (`E2E-20260901-DUTY-001-PARTIAL`). Duty Payments, Duty Payment Ledger, Financial Ledger, and the Duty Reconciliation report agree: ₦400 assessed, ₦200 paid, ₦200 outstanding, Partial; the reconciliation explicitly reports Snapshot ₦200, Ledger ₦200, Matched. 2026-09-02 re-check: the Partial status filter correctly narrows all headline totals and the table to this one controlled record. On 2026-09-03, the remaining ₦200 was posted from the controlled Lagos bank with `E2E-20260903-DUTY-001-FINAL`; the record now shows ₦400 paid, ₦0 outstanding, Paid, and a disabled Record action. The bank statement contains the exact ₦200 Duty Payment debit and closing balance changes from ₦1,301 to ₦1,101. The post-payment Reports re-check passes: Duty Payment Ledger lists both dated ₦200 entries, Financial Ledger includes both within its 7 entries/₦900 outflow, and Duty Reconciliation reports Snapshot ₦400, Ledger ₦400, Matched. Reversal remains pending. |
| SCHED-01 | Payment schedules | Validate create, approval, payment, duplicate-payment blocking, ledger impact, and reports | Failed | 2026-09-01: controlled `E2E-20260901 Scheduled Test Vendor` schedule was created for ₦500, approved, and marked Paid from `E2E-20260901 Lagos Test Bank`; its timeline correctly records all three actions and balance is ₦0. Financial Ledger remains at one ₦1,000 invoice-collection entry and omits the ₦500 bank schedule payment. This is logged as SCHED-001. 2026-09-02 read-only re-check: the controlled schedule correctly appears in Completed as Paid, ₦500 Paid, and ₦0 Balance. `SCHED-002` is newly logged because branch-count badges are not scoped to the selected Completed/Cancelled view. On 2026-09-03, Completed Schedules still shows the controlled schedule as Paid with ₦500 paid and ₦0 balance, and exposes only Details and Comment, not Pay. This confirms the normal duplicate-payment UI path is blocked. SCHED-001 remains unresolved. |
| BANK-01 | Bank management | Validate balances, postings, ledger, filters, branch scope, and prevention of invalid or duplicate entries | In progress | 2026-09-01: `chris Bank` contains the matching ₦1 invoice-collection credit (`SYSTEM-E2E-INVOICE-N1`); the visible balance reconciles to opening + credits - debits. A controlled active Lagos account, `E2E-20260901 Lagos Test Bank`, was then created and received the controlled ₦1,000 invoice-collection credit. Financial Ledger shows exactly one matching 01/09/2026 entry for `INV-202609-001` and its test reference. 2026-09-02: its live statement shows six transactions, ₦2,001 credits, ₦700 debits, and the reconciled ₦1,301 balance. Exact-reference search for `E2E-20260901-DUTY-001-PARTIAL` returns the one matching ₦200 Duty Payment row. The statement confirms SCHED-001 remains: the approved/paid ₦500 schedule is absent from the debits. The date-range filter correctly narrowed to the one matching duty row. On 2026-09-03, the final duty reference `E2E-20260903-DUTY-001-FINAL` appears as the seventh transaction: a ₦200 debit, bringing credits ₦2,001, debits ₦900, and closing balance ₦1,101. The filter still exposes BANK-002: it displays Duty Payment rows but has no Duty Payment type option. A second zero-balance controlled bank, `E2E-20260903 Lagos Transfer Destination`, was created in the selected Lagos branch. A controlled ₦1 transfer, `E2E-20260903-BANK-TRANSFER-001`, from `E2E-20260901 Lagos Test Bank` succeeded. The transfer list has exactly one matching row; the source statement has a ₦1 Transfer Out and reconciles to ₦1,100 (₦2,001 credits, ₦901 debits), while the destination has a ₦1 Transfer In and ₦1 closing balance. The source account is not selectable as its own transfer destination, and a ₦0 transfer is rejected with `Enter a valid amount`; Transfer count remains 1. Exact-reference duplicate prevention remains pending. |
| CP-01 | Container payments | Validate payment posting, linked container cost, bank ledger impact, and reports | Passed | 2026-09-01: QATU20260831 controlled ₦1 shipping disbursement (`SYSTEM-E2E-CONTAINER-N1`) appears in Container Payments, bank ledger, financial ledger, and P&L Actual Paid cost. The +₦1 variance against a ₦0 budget is correctly treated as over budget. A fresh controlled Lagos Shipping disbursement of ₦200 (`E2E-20260901-CONTAINER-001`) for `E2EL260901` correctly updated the section and reconciliation, then appeared in Financial Ledger as a ₦200 money-out bank entry. 2026-09-02 re-check confirms the selected-container breakdown still shows Shipping Paid ₦200 and the reconciliation of ₦0 budget/₦200 disbursed/+₦200 variance. `CP-002` is logged for the inaccurate landing-page empty message before searching. |
| OH-01 | Overhead expenses | Validate direct and scheduled overheads, payment, deletion safeguards, ledger impact, dashboard, and reports | Partial | A controlled ₦2 overhead is Paid through two separately labelled ₦1 payments (direct and scheduled) and appears in bank/financial ledgers. Fresh controlled category `E2E-20260901 Test Overhead`, expense `E2E-20260901-OVERHEAD-001` (₦300), and Bank/Card payment `E2E-20260901-OVERHEAD-001-PAID` were created in Lagos. The expense correctly became Paid with ₦0 balance and Financial Ledger added the matching ₦300 money-out entry. 2026-09-02 re-check: the Paid filter correctly returns the controlled Lagos ₦300 Paid entry. On 2026-09-03, the Paid record had no Pay Now action. A separate ₦1 candidate (`E2E-20260903-OVERHEAD-DELETE-CANDIDATE`) was created solely for deletion testing. The confirmation dialog warned that payment history would also be removed and that the action cannot be undone; after confirmation the candidate disappeared and outstanding total returned from ₦1 to ₦0, while the paid ₦300 record remained intact. `OH-002` is logged for the refresh presentation. The existing paid ₦1 scheduled-overhead record is now explicitly confirmed to link correctly: Completed Schedules marks it `Source: Overhead Expense`, names the controlled overhead, and shows ₦1 requested, ₦1 paid, and ₦0 balance. The test remains Partial because `SCHED-001` still omits scheduled payments from the bank/Financial Ledger/Cash Flow path. |
| REP-01 | Reports | Reconcile P&L, duty, disbursement, branch comparison, analytics, ledger, VAT, budget-versus-actual, and date filters | In progress | 2026-09-01/02: Lagos Department Workflow report correctly shows Terminal/TDO and Pullout each as 1 Released with `E2EL260901` and its actual date, proving the stage-release data is stored. Branch Comparison correctly includes Lagos and Abuja with one controlled container each. High financial mismatch `RPT-003` is logged: Branch Comparison overhead differs from matching Financial Dashboard/P&L all-time scope. Controlled schedule payment reconciliation found High defect SCHED-001: a Paid ₦500 bank schedule entry is absent from Financial Ledger. The live Invoice Aging view correctly excludes fully paid `INV-202609-001`, but incorrectly counts cancelled `INV-202609-002` as ₦1,000 Current outstanding; AR-002 logged. Printable Invoice Aging renders successfully but repeats the same cancelled-invoice ₦1,000 error, confirming AR-002 affects both report forms. Controlled Client Statement displays the cancelled invoice in history, but incorrectly includes its ₦1,000 balance in Gross Outstanding and reports ₦999 Net Balance Owed while AR is zero; STMT-001 logged. Disbursement Reconciliation correctly shows the controlled ₦200 Shipping payment for `E2EL260901`, but shows ₦0 actual disbursed for `E2ED260901` despite its verified ₦200 duty payment and ₦400 Customs budget, providing a third report path affected by FIN-002. On 2026-09-03, after the final duty payment, Duty Payment Ledger lists both ₦200 entries, Financial Ledger includes both references, and Duty Reconciliation reports `E2ED260901` Snapshot ₦400, Ledger ₦400, Matched. Monthly Summary, Client Report, and Financial Report all repeat RPT-002: their revenue/expense/profit figures are budgeted container clearing charges and costs rather than accrual revenue or actual paid cost. Operations Report passes its read-only check: nine containers, vessel counts, and size counts reconcile to the live container list, and zero completed is consistent with no final Delivery/Closed record. On 2026-09-02, the Reports Pending Verification status filter correctly returned only controlled Abuja `E2EA260901` and its matching ₦1,000/₦0/₦1,000 operational values. The VAT Summary button and its direct print route render a blank page; source tracing identifies a conditional React hook violation, logged as VAT-001. Delivery Tracking generated successfully with no date filters and returned zero deliveries, consistent with no controlled container being physically marked Delivered; no defect found in this path. Exchange Rate History also loaded normally and correctly reported no FX entries for the current data; no defect found. |
| ANL-01 | Analytics | Verify budgeted operational metrics, AR collection figures, and branch isolation against controlled records | Failed | 2026-09-02: Analytics correctly labels operational revenue/cost/profit as budgeted figures and Lagos scope correctly limits to two controlled containers. It reports ₦2,001 collected from ₦2,000 invoiced for one issued Lagos invoice, then caps Collection Rate at 100% without describing the ₦1 as a credit/deposit. All Branches similarly reports ₦2,002 collected of ₦2,001 invoiced. This is consistent with, and supplies another display path for, Critical INV-002; no new defect is logged. All Branches was restored. |
| AI-01 | AI Assistant | Ask a read-only exact-container question and verify live facts, citations, and record navigation | Passed | 2026-09-02: asked `Show me E2EA260901.` The assistant correctly returned the controlled Abuja container's client, Registered status, no ETA, unconfirmed berthing, unassigned stage owner, no PAAR, and all expected stage dates unset. It cited exactly one matching container record, and its cited-record control opened `/containers/25`, where the same live values and rejection state were visible. The query was read-only and created no operational or financial record. |
| AI-02 | AI Assistant | Reconcile a delayed-stage answer with the authoritative department workspace | Failed | 2026-09-02: the assistant correctly identified `HLCU8765432` as a Transire delay with expected date 2026-08-29, but reported its owner as `Jdjdh`. The dedicated Transire workspace shows the same job as Owner: Unassigned. The generic Operations detail page displays `Jdjdh` in its shared Stage Owner field, confirming the assistant relied on the non-authoritative generic field. High AI-002 logged. |
| AI-03 | AI Assistant | Reconcile the terminal-count answer with the Dashboard business definition | Passed | 2026-09-02: `How many containers are currently in the terminal?` correctly answered 0 physically in Terminal, alongside 9 open containers. It explicitly excluded Pull-Out and separately reported Gate-In, Examination, Final Release, Awaiting Verification, and Awaiting Berthing as zero. This matches the live Dashboard's Containers in Terminal value of 0 and corrects the earlier ambiguous terminal definition. |
| AI-04 | AI Assistant report draft | Generate a read-only monthly finance draft and reconcile eligible invoice population | Failed | 2026-09-02: the draft was created as an immutable read-only snapshot for 2026-08-31 to 2026-09-02, but reported 4 issued invoices and ₦3,001.00. Its cited invoice list includes Draft `INV-202608-001` at ₦0 and Cancelled `INV-202609-002` at ₦1,000. The live Invoice screen confirms those statuses, so the report's issued-invoice count and value are materially wrong. High AI-003 logged. |
| AI-05 | AI Assistant financial control review | Detect known overpayment and reconcile it to the live invoice | Passed | 2026-09-02: the read-only control review flagged `INV-202609-001` as a possible overpayment: ₦2,001.00 against a ₦2,000.00 invoice. Direct live invoice verification confirms Total Paid ₦2,001.00, Outstanding ₦0.00, and the controlled ₦1 reference `E2E-20260901-INV-001-OVERPAY-REJECT` in payment history. The review also surfaced review-only signals for an unallocated deposit, an overdue approved schedule, missing documents, and a possible duplicate overhead payment. No money or workflow data was changed. |
| AI-06 | AI Assistant notification summary | Reconcile the AI notification counts with the live Notifications module without opening alerts | Failed | 2026-09-02: the previous read-only AI response reported 60 visible notifications, 48 unread, and 14 notification types. The live Notifications module instead shows 7 active System Alerts and 67 unread Workflow History events. The active-alert list and the workflow-history list are distinct views, so the AI answer neither identifies its source nor reconciles to either live count. High AI-004 logged. |
| AI-07 | AI Assistant exact payment-schedule query | Ask for the controlled named schedule and verify that the answer, status, amount, and citation identify that exact record | Failed | 2026-09-03: asked `Show the payment schedule for E2E-20260901 Scheduled Test Vendor.` The assistant instead routed to the generic approved-schedules tool, reported one unrelated ₦25,000 schedule awaiting payment, and cited `tuykguh`. The requested controlled schedule is a completed ₦500 Paid record, so the answer is materially wrong and has no exact-match evidence. High `AI-005` logged. The query was read-only. |
| AI-08 | AI Assistant bank-transfer query | Ask for recent transfers and reconcile the answer to the controlled bank transfer | Passed | 2026-09-03: `Show recent bank transfers.` returned exactly one transfer for ₦1.00, from `E2E-20260901 Lagos Test Bank` to `E2E-20260903 Lagos Transfer Destination`, dated 2026-09-03 with reference `E2E-20260903-BANK-TRANSFER-001`. It supplied one matching citation and accurately identified it as the controlled live E2E test. The query was read-only. |
| AI-09 | AI Assistant outstanding-duty query | Ask for outstanding duty and reconcile its figures with Duty Payments | Passed | 2026-09-03: `Show customs duty payments that are still outstanding.` correctly returned ₦2,000,401.00 assessed, ₦2,000,401.00 paid, ₦0.00 outstanding, and zero containers with unpaid duty. The live Duty Payments screen shows the same totals, including controlled `E2ED260901` at ₦400 paid and ₦0 outstanding. No individual citation was expected because the result set is empty. The query was read-only. |
| AI-10 | AI Assistant current-briefing refresh | Generate a current briefing in consolidated and branch-scoped contexts | Partial | 2026-09-03: with All Branches selected, the enabled `Generate current briefing` control failed with `HTTP 400: Select a specific branch before preparing an assisted action`, while leaving an old 2026-08-19 briefing visible. With `E2E-20260901-Lagos` selected, the same action succeeded, refreshed the briefing to 2026-09-03, and reported zero current exceptions. No operational or financial record changed. Medium `AI-006` logged. |
| AI-11 | AI Assistant exact document query | Ask for the controlled searchable filename and reconcile the answer with the container Documents tab | Failed | 2026-09-03: in `E2E-20260901-Lagos`, `Find E2E-20260903-document-upload.csv.` returned zero indexed documents and said the file was not found. The live `E2ED260901` Documents tab simultaneously shows that exact 107 B General file as Searchable, uploaded by christian ifeanyi on 3 Sept 2026. High `AI-007` logged. The query was read-only. |
| AI-12 | AI Assistant controlled payment-schedule draft | Prepare, review, cancel, and verify no schedule is created without confirmation | Passed | 2026-09-03: in Lagos, an AI Payment Schedule Draft for `E2E-20260903 AI Preview Only`, ₦1.00, was rendered as Preview only and required `Confirm and execute` before it could create a Pending Approval schedule. The draft was cancelled without confirmation. Payment Schedules search for that exact vendor returned 0 schedules. No schedule, approval, payment, or financial record was created. |
| SEC-01 | Roles and permissions | Verify allowed and denied actions for separate access profiles and branch restrictions | Blocked | Separate authenticated test sessions or credentials have not been supplied. On 2026-09-02, the seven non-owner test/legacy accounts were disabled under the explicit production-cleanup instruction, so cross-role denial testing now requires deliberately provisioned non-production test accounts. |
| SEC-02 | Account inventory | Verify that only authorised live accounts remain active after role restructuring and test-account cleanup | Passed | 2026-09-02: the explicit cleanup was completed. `ijehifeany@gmail.com` remains the sole Active Super Admin. `ijehifeany1@gmail.com`, `francis@donclimax.com`, `francis.donclimax77@donclimax.com`, `test1s@donclimax.com`, `test2doc@donclimax.com`, `test5@donclimax.com`, and `test7@gmail.com` now each display Disabled with an Enable recovery action. No account was deleted. A fresh owner-login verification remains advisable. |
| UI-01 | Usability | Review desktop/mobile layout, dialogs, keyboard access, loading states, errors, and repeated-click protection | Partial | 2026-09-02 focused Container Directory check: the desktop directory loads its status summary, search/filter controls, table, and paging controls. Add Container opens a labelled dialog with labelled required inputs plus both Cancel and Close controls. Submitting the empty form produces clear in-dialog messages for Customer Name, Container Number, B/L Number, Command, and Branch, and does not create a record. The dialog was closed normally. On 2026-09-03, a 390x844 phone-width re-check found the Lagos Invoice screen reflows to a single-column card layout with visible New Invoice, search, filter, and record controls; no horizontal page overflow was observed. The mobile Create User dialog keeps all labelled fields plus Cancel, Create User, and Close controls inside the viewport. Its initial `No users found` state was correct for the selected Lagos branch; All Branches correctly restored the sole active owner and seven disabled historical accounts. The Create User dialog also closes correctly with Escape. Two consecutive empty Create User submissions retained one set of clear field errors and created no user. Valid-submission double-click protection remains outstanding because testing it would create a live account. |
| APR-01 | Approval Queue | Load the pending-approval queue and verify empty/list states without changing records | Passed with `APR-001` open | 2026-09-02: Approval Queue initially rendered its No sections pending review empty state. The controlled zero-charge container `E2EA260901` then appeared as one pending Full Container Review with its submitter/time plus Approve, Reject, and View controls. Reject required a reason, accepted the recorded E2E reason, and after reload moved the item to Recently Reviewed with a Rejected label. Immediately after rejection, however, the page still showed the stale pending card until reload; `APR-001` logged. On 2026-09-03, the controlled record was resubmitted. An Approve attempt correctly remained blocked until Documentation/PAAR, Transire, Shipping/DO, Terminal/TDO, and Pullout releases existed. After those E2E prerequisites were recorded, one Approve action immediately removed the item from Pending Review, showed it as Approved under Recently Reviewed, and moved the container to Closed. |
| NOTIF-01 | Notifications | Load active alerts and verify their type, text, target, and branch-aware operational context without marking them read | Failed | 2026-09-02: Active alerts render and correctly include the controlled `E2ED260901` Unpaid Duty warning for ₦200. However, Transire due/overdue and PAAR overdue alerts are classified as Low Profit Margin despite their message text being workflow-deadline alerts; NOTIF-001 logged. Alert navigation remains untested because clicking can mark live alerts read. |
| TASK-01 | My Tasks | Load assigned/review work and verify owner, due date, status, and linked record context without changing tasks | Failed | 2026-09-02: My Tasks renders but lists all nine containers regardless of assignment. Every Review cell is blank and the screen provides no task owner, due date, task status, or explanation that no work is assigned. The AI task tool independently reports zero actual open, overdue, and high-priority tasks, confirming that the My Tasks page is presenting a generic container list rather than real task records. TASK-001 logged. |
| SET-01 | Settings | Verify tab navigation, scoped section rendering, current values, and unchanged-save behaviour | Passed | 2026-09-02: Settings loads General, Container Aging, Documentation, Email Alerts, Notifications, Workflow, AI Governance, and Other Settings as distinct tabs. Workflow correctly lists `christian ifeanyi` as Verification and Berthing Officer. Container Aging shows 7-day reminder/inactivity values and 30/60/90-day thresholds. Save buttons remain disabled until a change is made. No settings were changed. |
| BRANCH-01 | Branch Management | Load branch list and reconcile controlled branch identity, user count, active-container count, and status without changing branches | Passed | 2026-09-02: Branch list correctly shows active `E2E-20260901-Lagos` / `E2ELAG` with 2 active containers and `E2E-20260901-Abuja` / `E2EABJ` with 1 active container. Counts match the controlled container matrix. No branch was edited or deactivated. |

### Continuation Verification

- 2026-09-02: after the account cleanup, the current authenticated owner session
  still opened User Management successfully and retained access to every
  administration and operations navigation module. The table confirms
  `ijehifeany@gmail.com` is Active and each of the seven former test/legacy
  accounts is Disabled with only an Enable recovery action. This confirms that
  current owner access remains healthy and the cleanup remains in effect. It
  does not replace the separate fresh sign-out/sign-in verification.

## Defect Log

The following defect rows are the original findings. Their `Status` cells are
historical at the time of recording; the authoritative status is the current
register at the top of this file.

| ID | Priority | Module | Finding | Cause | Required correction | Cross-module impact | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RPT-001 | High | P&L and Financial Dashboard | P&L labels Actual Paid cost of sales as covering 6 containers and calculates average profit using 6, while its cost-of-sales total includes only 1 invoiced container. Financial View correctly reports 1 invoiced container. | `reports.ts` sets `containerCount` from invoiced plus uninvoiced records, while actual COGS totals include only invoiced records. The P&L UI uses the mixed `containerCount` for its label and average. | Use `invoicedContainerCount` for recognised-COS count and average, or explicitly split and label invoiced versus uninvoiced metrics. | Misleads P&L users and creates a visible mismatch with Financial Dashboard. Amount totals reconcile, but per-container reporting does not. | Open |
| RPT-002 | High | Report Centre summary, Client Report, Financial Report, Monthly Summary, and exports | Headline cards, exports, Client Report, Financial Report, and Monthly Summary label budgeted container clearing charges/costs as Total Revenue, Total Expenses, and Net Profit without declaring that they are budgeted operational estimates. The current September 2026 summary reports ₦4,000 Revenue for three containers, including records without issued invoices, the controlled Lagos client reports ₦3,000 Revenue from two container budgets, and the Financial Report labels all-branch budgeted values as Total Clearing Revenue and Net Gross Profit. The same screen also offers P&L with accrual revenue and actual-paid costs. | `reports/index.tsx` sums `clearingCharges`, `totalCost`, and `grossProfit` from container records but uses generic financial labels. | Rename these values to Budgeted Clearing Charges, Budgeted Container Cost, and Gross Profit before Overhead, and show their basis in the UI and exports. Keep P&L as the source for accrual/actual net profit. | Can lead users to compare or export unlike financial bases and make incorrect management decisions. | Open |
| RPT-003 | High | Branch Comparison versus Financial Dashboard/P&L | Under All Branches and All Time, Financial Dashboard and P&L both show Actual Paid Overhead of ₦500,002 and Net Profit of -₦500,002. Branch Comparison labels its overhead as Actual Paid but shows ₦10,710,002 and Net Profit of -₦10,710,002. | P&L totals `expensePayments` only after an inner join to `overheadExpenses`, whereas Branch Comparison sums every `expensePayments` row without joining the overhead record. The reports therefore have different inclusion rules for the same stated financial basis. | Define the canonical actual-paid overhead population. Normally, immutable payment rows should be retained and consistently included with a left join; any orphaned payment needs an explicit reconciliation treatment, not silent exclusion in P&L. Reconcile Dashboard, P&L, Branch Comparison, Financial Ledger, and exports to that rule. | Produces materially conflicting profit figures in executive and accounting reports, which can lead to incorrect management decisions. | Open |
| INV-001 | Medium | Invoice details | A zero-value draft displays an enabled Mark as Sent button. The server correctly rejects it and preserves Draft status, but the user only sees the vague message “Failed to update status.” | The UI does not use the known invoice total to disable the action or surface the server's specific validation error. | Disable issuing/sending for zero-value invoices and show the clear reason: add a positive charge or delete the draft. | Does not corrupt financial data because the backend blocks it, but creates avoidable failed actions and support questions. | Open |
| INV-002 | Critical | Invoice payments, Accounts Receivable, Financial Ledger, Cash Flow, Analytics | A fully Paid invoice displayed an enabled Record Payment button. A controlled ₦1 post-paid payment (`E2E-20260901-INV-001-OVERPAY-REJECT`) was accepted as a real Financial Ledger invoice collection and an AR ₦1 credit. The 2026-09-02 re-check shows an improvement: the Invoice list reports ₦2,001 settled and the detail now displays all three payment-history rows, including the ₦1. Cash Flow independently includes this extra amount: ₦2,001 invoice payments received across three inflows. Analytics also says ₦2,001 collected of ₦2,000 invoiced while capping Collection Rate at 100%, without explaining the credit. | The paid-invoice payment path inserted a normal collection before treating any excess as client credit, and the invoice-detail page left Record Payment enabled at zero outstanding. | Repair deployed and read-only live UI verification passed on 2026-09-03: paid `INV-202609-001` no longer displays Record Payment. The locked API transaction also rejects a fully paid invoice and any amount above the current outstanding balance before it inserts a payment, credit, ledger-visible bank movement, or notification. Regression coverage was added for above-balance and repeat paid-invoice attempts. Full TypeScript typecheck and production frontend/API builds pass. The isolated integration test remains pending `TEST_DATABASE_URL`; no direct production POST was made because the former failure mode could itself create another erroneous collection. Reconcile or safely reverse the historic controlled ₦1 entry only after the correction plan is approved. | The prior defect affected Invoice, AR, Financial Ledger, Cash Flow, Analytics, and client credit balances. The normal UI route is now guarded live; isolated API regression and historic-entry correction remain outstanding. | Mitigated live; isolated API test pending |
| BRN-001 | High | Branch-scoped record creation | A Super Admin can select a target branch in the New Client dialog, but submitting from All Branches fails with only “Failed to create client.” The Create Container and Create Invoice forms also initially display Head Office as Branch when the active global scope is Lagos. 2026-09-02: an Add Container attempt selected `E2E-20260901-Abuja` visibly in the form, but the API still returned HTTP 400 `Select a specific branch to create records.` | The client form submits `branchId` in its JSON body, but `resolveCreateBranch` reads only the global `X-Branch-Id` scope and rejects All Branches mode. The fresh container result shows the same global-scope rule overrides the dialog's selected branch, while the frontend only surfaces the generic backend response. The container and invoice dialogs also do not initialise their visible branch selectors from the effective global scope. | Make the visible branch selector reliably reflect the effective creation branch. Either make the selector set the active branch scope before submission, or allow the selected body branch for Super Admin users after access validation. Display the server's specific error. | Blocks or misdirects Super Admin creation of branch-scoped records and prevents duplicate-protection and other creation tests from reaching their intended validation. It can affect clients, containers, invoices, and other create workflows that use the same create-scope rule. | Open |
| OPS-001 | High | Operations detail | On the controlled Documentation-stage job, saving Stage Owner, Next Action, and Delay Reason in the Operations detail page displayed “Workflow updated” but all values were empty after reopening the page, including when the Lagos branch scope was selected. The dedicated Documentation workspace saved its own owner and delay reason correctly. 2026-09-02: `HLCU8765432` also proves the generic page can show a stale/shared owner (`Jdjdh`) while the authoritative Transire workspace owner is Unassigned. | The Operations-detail generic stage-control path uses a shared/legacy stage-owner data source rather than the active department-stage record. It does not reliably persist or hydrate the authoritative departmental values. | Repair or retire the generic detail form so it reads and writes the correct current-stage fields, or clearly routes staff to the authoritative department workspace. Do not leave a successful toast for lost work or expose stale shared ownership. | Staff can believe operational responsibility and follow-up have been recorded when they have not. It misleads Operations, Pipeline Board, and AI Assistant users about who owns a stage. | Open |
| OPS-002 | High | Pull-Out workspace | `E2EL260901` successfully completed Pullout and was correctly exposed as a derived Gate-In work item, but Pull-Out then displayed Active (0), Released (0), and no record. Its Released tab cannot show the completed job. | `GET /containers/pipeline` adds a Pull-Out item only when `tdoReleasedAt` exists and `pulloutReleasedAt` is empty. The workspace separates Active and Released client-side, but receives no released Pull-Out rows from the pipeline endpoint. | Include Terminal-released containers in `stages.pull_out` whether Pullout is active or released, with the release field present so the workspace can classify them. Add an integration test covering Active to Released visibility. | Hides completed Pull-Out work and prevents staff/auditors from reviewing its actual release date or submitted history in the correct workspace. | Open |
| SCHED-001 | High | Payment schedules, Bank Management, Financial Ledger, Cash Flow | A controlled ₦500 schedule was approved and marked Paid with the controlled Lagos bank selected, and its schedule timeline and balance are correct. Financial Ledger does not show the corresponding money-out transaction. The all-banks Cash Flow report confirms the omission: it shows only ₦700 paid out (₦300 overhead, ₦200 shipping, ₦200 duty), with no ₦500 schedule payment. | The scheduled-payment completion path does not create, or Financial Ledger/Cash Flow do not query, the source payment/bank transaction required by their stated actual-money-movement definition. Source tracing is required before correction. | Persist a dated, bank-linked payment transaction when a bank schedule is paid, or deliberately include the existing schedule-payment record in Financial Ledger. Reconcile Cash Flow, P&L, bank balance, and exports to the same record. Add an integration test from approved schedule to ledger entry. | Understates cash outflows and can make bank, cash-flow, P&L, and management reports disagree with the paid schedule record. | Open |
| SCHED-002 | Low | Payment Schedule view counters | In Completed Schedules, the page says 6 schedules while its branch badges total 7 (Head Office 6 plus Lagos 1). In Cancelled Schedules, the page says 0 schedules but keeps the same 6/1 badges. | The branch summary is calculated from a broader schedule population than the selected view, while it is presented beside that view's count. | Scope branch badges to the current schedule view and all active filters, or label them clearly as all-schedule totals. Add a view/filter-count UI test. | Misleads users about the branch composition of the current schedule list; it does not alter approval, payment, or ledger data. | Resolved 2026-09-05; exact date buckets re-tested. |
| CP-002 | Low | Container Payments landing page | Before a container search, Recent Payments says “No payments recorded yet” even though the same page reveals the controlled shipping payments immediately after searching/selecting a container. | The empty-state check runs before the page's payment data is searched or loaded into the visible list. | Load recent payments at page entry, or change the message to explain that searching a container will show its payment history. | Can mislead staff into believing no disbursements exist; the selected-container payment data and financial ledger remain correct. | Open |
| OH-002 | Low | Overhead Expenses loading state | On initial page entry, all financial cards show `—` and no expense row is visible for roughly two seconds, despite the controlled paid overhead existing. Data then loads correctly. No loading indicator explains that the page is refreshing. | The screen clears/withholds data during the initial fetch without rendering a visible loading state. | Show a clear loading state and preserve previously loaded data during refresh when available. | Briefly makes staff think no overhead data is available; data and paid status load correctly afterward. | Open |
| DASH-001 | High | Dashboard Operations View versus Accounts Receivable | After `INV-202609-002` was cancelled, AR correctly excluded it and showed no outstanding invoice. Dashboard Operations View still reported ₦3,000 Total Invoiced and ₦999 Outstanding Receivables for Lagos, which includes the cancelled ₦1,000 invoice alongside the ₦1 AR credit from INV-002. | Dashboard operational aggregate does not apply the same invoice-status exclusion as AR and Financial View. | Exclude cancelled invoices from all operational invoice, collection, receivable, and aging aggregates; centralise the invoice-status population used by Dashboard, AR, and reports. Add a cancelled-invoice reconciliation test. | Presents a materially false receivables position to management and conflicts with AR. | Open |
| FIN-002 | High | Financial Dashboard, P&L, and Disbursement Reconciliation actual-cost basis | Controlled `E2ED260901` has a verified ₦200 Customs Duty bank payment in Duty Payments, Duty Ledger, and Financial Ledger. Financial View, which states it uses the P&L calculation, reports only ₦200 Actual Paid Container Costs from the shipping disbursement and excludes this duty cost. Disbursement Reconciliation also shows `E2ED260901` with ₦400 Customs budget but ₦0 disbursed, while correctly reporting the separate ₦200 Shipping payment on `E2EL260901`. | The actual-paid container-cost calculation appears to read container-disbursement payments but not dated duty-payment transactions. | Include paid customs duty in Actual Paid Container Costs or separate it into a clearly labelled actual-paid duty line, then reconcile P&L, Financial View, Cash Flow, Financial Ledger, and Disbursement Reconciliation to the declared basis. | Understates actual cost and overstates net profit by the excluded duty amount across finance and reconciliation reports. | Open |
| PIPE-001 | Medium | Pipeline Board versus Terminal workspace | Controlled `E2EL260901` was recorded Released in the Terminal workspace and exposed in Gate-In, but Pipeline Board still shows it in Terminal with an enabled Advance control. The board correctly retains its distinct stage-owner labels, but its active-action display is inconsistent with the Terminal release evidence. | Pipeline Board appears to select cards from the broad active-container population without applying the Terminal release field when deciding whether the Terminal action remains available. Source tracing is required to confirm whether the backend blocks a repeated advance. | Exclude terminal-released records from Terminal action cards, or render them read-only and clearly Released. Add a regression test covering Terminal release, Board refresh, and a repeat-advance attempt. | Can confuse staff and may invite repeated Terminal advancement or a duplicate operational action. Gate-In and Terminal workspace displays can contradict the board. | Open |
| NOTIF-001 | Medium | Notifications alert taxonomy | Active alert cards label Transire release due, Transire release overdue, and PAAR overdue conditions as Low Profit Margin. Their message text correctly describes workflow deadlines, but the visible alert type is financially misleading. | The notification category/type mapping appears to reuse the Low Profit Margin label for unrelated operational deadline rules. | Give each deadline rule an accurate type such as Stage Due, Stage Overdue, or PAAR Overdue, then add alert-type regression tests for financial, duty, and workflow conditions. | Staff may triage the wrong issue or miss operational delays because the label implies a financial-margin problem. | Resolved 2026-09-05; active PAAR alert re-tested. |
| TASK-001 | Medium | My Tasks | My Tasks currently shows all nine containers with a blank Review column instead of a meaningful personal or assigned-work queue. It does not show task owner, due date, stage action, task status, or an empty state when no review task is assigned. | The page appears to reuse a broad container list without joining or presenting the workflow task/review assignment data implied by its title and description. | Define whether this is a personal task queue, a manager work queue, or a container review list. Then filter it appropriately and show assignment, actionable task, due date, and status; otherwise show a clear no tasks assigned state. | Users cannot tell what work they personally need to perform, and task ownership may be lost among a generic container list. | Open |
| SEC-002 | Critical | User Management and production access | Multiple unexpected accounts were active in production, including two additional Super Admin accounts and several test/staff accounts, while the intended live account was `ijehifeany@gmail.com`. | Previous role-restructuring work migrated profiles but did not remove or disable the pre-existing test/legacy user accounts from the production user table. | Completed 2026-09-02 under explicit instruction: disabled all seven unauthorised accounts and retained `ijehifeany@gmail.com` as sole Active Super Admin. Verify a fresh owner login and retain the disabled accounts only as recoverable audit records until permanent deletion is explicitly approved. | The immediate unauthorised-access risk is mitigated. Future testing must use deliberately provisioned non-production accounts. | Resolved pending fresh-login verification |
| AR-002 | High | Invoice Aging Analysis | Both the live Invoice Aging view and printable `/reports/invoice-aging/print` count cancelled `INV-202609-002` as one Current invoice with ₦1,000 outstanding. Accounts Receivable correctly excludes the same cancelled invoice, so the receivables views disagree. | The aging query does not apply the same cancelled-invoice exclusion as Accounts Receivable. This is related to, but distinct from, Dashboard defect DASH-001. | Centralise the eligible invoice-status rule for AR, Dashboard, Aging, and printable aging. Exclude cancelled and draft invoices, then add a regression test for a cancelled invoice with an unpaid balance. | Overstates outstanding receivables and can lead to incorrect collection follow-up or management reporting. | Resolved 2026-09-05; live and print re-tested. |
| VAT-001 | High | VAT Summary printable report | Clicking Generate VAT Summary does not produce a visible report in the live session, and directly opening `/reports/vat-summary/print` renders a completely blank page. The other previously tested P&L printable route renders, so this is route-specific. | `vat-summary/print.tsx` returns during loading/error before calling `useMemo`, then calls `useMemo` only on a later successful-data render. This violates React's hook-order rule and crashes the print route instead of showing its report or error state. | Move the memoised quarterly breakdown hook above all conditional returns, supplying an empty invoice list until data is available, then add a route-render regression test for loading, success, and API-error states. | Prevents VAT reporting and FIRS-ready export. It blocks finance staff from obtaining a VAT summary but does not alter financial data. | Open |
| STMT-001 | High | Client Statement printable report | The controlled Lagos Client Statement lists cancelled `INV-202609-002` in its history, which is acceptable for audit visibility, but treats its ₦1,000 face value as an outstanding balance. It therefore reports ₦3,000 Total Invoiced, ₦1,000 Gross Outstanding, and ₦999 Net Balance Owed after the ₦1 credit, while Accounts Receivable correctly reports no amount owed. | The statement aggregation includes cancelled invoices in balance totals instead of retaining them as non-financial history with a zero effect on receivables. | Retain cancelled invoices in the statement history with a clear Cancelled label, but exclude them from Total Invoiced, outstanding, credit allocation, and Net Balance Owed. Reuse the canonical invoice-status rule and add a statement-versus-AR regression test. | Produces an incorrect client balance and could trigger wrongful collection action or a misleading customer statement. | Open |
| CLT-001 | High | Clients list and client wallet | The controlled Lagos client card says ₦1K owed. Its detail page counts the cancelled ₦1,000 invoice as Total Revenue, Total Invoiced, wallet liability, and AR: ₦3,000 invoiced, ₦2,001 collected, ₦999 outstanding. Accounts Receivable correctly shows the same client at ₦2,000 invoiced, ₦2,001 collected, ₦0 outstanding, and ₦1 credit. | Client list/detail and wallet use a different invoice-status population from Accounts Receivable and include cancelled invoices in live financial balances. | Reuse the canonical eligible-invoice rule across Client list, Client detail, Wallet, AR, Aging, Dashboard, and Statements. Retain cancelled history only with zero effect on revenue, outstanding, deposits, credits, and liability. Add cross-module regression tests. | Gives staff a false customer debt/wallet position and can cause wrongful collection or customer-contact decisions. It is another high-impact path of the cancelled-invoice inconsistency. | Open |
| BANK-002 | Low | Bank Management statement filters | The controlled bank statement displays a Duty Payment transaction, but its Type filter offers Invoice Payments, Client Deposits, Transfers, Fund Additions, Expense Payments, and Container Expenses without a Duty Payment option. Also, after using the exact-reference search, Clear filters resets date and type controls but leaves the search text active and the table still narrowed. | Filter options and reset state do not cover all displayed transaction types/inputs. | Add Duty Payment to the Type filter (or clearly map it to a labelled category) and make Clear filters reset date, type, and search together. Add a UI regression test. | Makes financial investigation slower and can mislead users into thinking a filtered statement is complete; it does not alter amounts or postings. | Open |
| APR-001 | Medium | Approval Queue | Rejecting a pending section shows the success toast but leaves the rejected item in Pending Review with active Approve and Reject controls until the user reloads the page. After reload, the queue is correct and the item appears under Recently Reviewed as Rejected. | The post-rejection mutation does not invalidate or refetch the pending-review list before rendering the success state. | Refresh the approval query/list immediately after Approve or Reject, disable action buttons while the request is running, and add an integration/UI test that confirms the item leaves Pending Review without a browser reload. | Can lead an approver to believe a rejected item is still pending and attempt a duplicate decision. The persisted approval decision is correct after refresh. | Open |
| AI-002 | High | AI Assistant delayed-job answers | For delayed `HLCU8765432`, the AI answered that the Transire owner is `Jdjdh`, but the dedicated Transire workspace reports Owner: Unassigned. The generic Operations page exposes the stale/shared `Jdjdh` field, which the AI used. | The AI's stage tool reads the generic Operations/shared stage-owner field instead of the authoritative stage-specific owner used by the Transire workspace. This is connected to OPS-001. | Make AI tools read the same stage-specific owner/date/release fields as the department workspaces. Retire or explicitly label any legacy generic owner. Add a cross-check test comparing AI answers with each workspace. | AI can direct an overdue action to the wrong staff member and undermines confidence in operational ownership data. It also exposes the still-unfixed generic Operations model. | Open |
| AI-003 | High | AI Assistant monthly finance report draft | The read-only 2026-08-31 to 2026-09-02 draft says 4 invoices were issued for ₦3,001.00, but its source list includes Draft `INV-202608-001` and Cancelled `INV-202609-002`. The live Invoice page confirms those statuses. | The AI monthly-finance report query counts invoice records by date without applying the canonical eligible financial-invoice status rule. | Exclude Draft and Cancelled invoices from issued-invoice counts and recognised revenue in AI finance reports; either exclude them entirely or list them separately as audit-only non-financial records. Reconcile AI drafts with P&L, Accounts Receivable, Dashboard Financial View, and invoice-status tests. | AI can produce a materially false management finance report, repeating the cancelled-invoice population problem seen in Dashboard, Aging, Statements, and Clients. | Open |
| AI-004 | High | AI Assistant notification summary | A prior AI response said there were 60 visible notifications, 48 unread, and 14 notification types, but the live Notifications module shows 7 active System Alerts and 67 unread Workflow History events. The response did not name the data source or distinguish between the two views. | The AI notification tool appears to use a separate or incorrectly aggregated population and does not explain the scope of its counts. | Make the tool state whether it is summarising System Alerts, Workflow History, or both; use the same authenticated branch-scoped source and count logic as the Notifications module; cite the view and filters used. Add an integration test that compares AI totals to the UI/API totals for each view. | Users may make decisions from notification totals that cannot be verified in the application. This compounds the trust issue already identified in AI-002 and AI-003. | Open |
| AI-005 | High | AI Assistant payment-schedule answers | An exact request for `E2E-20260901 Scheduled Test Vendor` returned a generic approved-schedule summary and cited unrelated schedule `tuykguh` for ₦25,000 awaiting payment. The requested controlled schedule is completed, paid, and for ₦500. | Natural-language routing selected the generic approved-schedules tool despite an exact vendor identifier, and the answer did not enforce exact-match evidence before responding. | Add an exact payment-schedule lookup tool or routing rule for named vendor/reference identifiers. Require the answer to cite the requested record and match its key status and amount; otherwise respond that no exact schedule was found and ask a clarifying question. Add regression tests for completed, approved, and absent schedule identifiers. | The read-only assistant can give a financially misleading answer and direct staff to the wrong payment schedule. It further reduces trust in evidence-based assistant answers. | Resolved 2026-09-05; exact N500 schedule cited. |
| AI-006 | Medium | AI Assistant current briefing | With All Branches selected, the enabled `Generate current briefing` button returns `HTTP 400: Select a specific branch before preparing an assisted action`. The stale 2026-08-19 briefing remains presented as Current. With a specific Lagos branch selected, the same control succeeds and refreshes to 2026-09-03. | The briefing endpoint requires a specific branch, but the UI allows the action under consolidated scope and does not clear or label the stale briefing after failure. | Either implement a properly consolidated briefing or disable the action under All Branches with an explicit explanation. On failure, retain the previous briefing only with its timestamp and a clear stale/error label. Add coverage for All Branches and a named branch. | Can make management believe they refreshed a current consolidated control view when they did not. It does not alter financial or operational data. | Resolved 2026-09-05; historical snapshot label re-tested. |
| AI-007 | High | AI Assistant document search | In the selected Lagos branch, the assistant reports zero indexed documents for exact filename `E2E-20260903-document-upload.csv`, but the linked `E2ED260901` Documents tab shows that exact 107 B file as Searchable, with matching uploader and date. | The document-upload searchable state is not reaching the AI document index/query, or the AI tool searches a different branch/document population. | Trace document upload/index persistence and the AI document-query scope. Make exact filename queries return the linked searchable document and its record link, then add an upload-to-AI-search integration test under an explicit branch scope. | Prevents authorised users from finding documents through the assistant even when the application says the document is searchable. It undermines document-intelligence features and can delay operational review. | Open |
| NOTIF-002 | Medium | Notifications workflow history | Workflow History shows repeated identical Payment Scheduled and Payment Approved events for the same schedule/vendor/time. For example, the controlled `E2E-20260901 Scheduled Test Vendor` has three identical Payment Scheduled entries and three identical Payment Approved entries at the same timestamps; the existing `Ccc` and Bank Charges schedules also show repeated approval events. | The event-creation path likely emits duplicate notification records for a single schedule action, or the history query duplicates rows when joining schedule records. Source tracing is required to determine which. | Ensure exactly one immutable workflow event is created per schedule state transition, add a uniqueness/idempotency guard, and test schedule request, approval, partial approval, and payment history counts. Do not delete existing audit history until its integrity is reviewed. | Inflates unread counts and makes audit history unreliable; it can confuse staff and distort AI notification summaries. | Resolved 2026-09-05; one new event per transition observed. |
| CONT-RPT-001 | High | Container Print Summary | Printable reports for controlled containers `E2EA260901` (ID 25) and `E2EL260901` (ID 26) omit Container No., B/L, customer name, workflow stage, vessel, declaration, and size; show `Invalid Date`; and print the branch ID as a money row in every charge section (for example `Branch Id ₦3.00` for Abuja and `Branch Id ₦2.00` for Lagos), even when the container has no charges. | `containers/print/[id].tsx` reads camelCase API fields such as `containerNumber`, `blNumber`, `customerName`, `createdAt`, and `containerId`, but the live data uses a different field shape. Its charge-entry filter excludes `containerId` but not `branchId`, so the branch identifier is converted to currency and repeated in every section. | Define and use the typed API response shape or normalise it once before rendering. Read the actual field names for identity/date values and exclude all non-charge metadata, including branch ID, from charge tables. Add print-route tests for empty-charge and charged containers. | Produces unreliable operational and financial documents, exposes false cost lines, and prevents staff or clients from using container printouts as evidence. | Open |
| DEL-001 | High | Container delivery completion and Dashboard | The Date Delivered editor on closed controlled container `E2EA260901` visibly accepts `2026-09-03` and returns `Delivery date saved.`, but the record shows `Not yet recorded` immediately after save and after a full reload. The scoped Abuja Dashboard consequently shows the container Closed but Completed 0. | The cause is not yet traced. The save action appears to report success without persisting or returning the delivery date. | Trace the delivery-date mutation from UI through the API and database. Return a validation error if no value is stored, refresh the detail query after success, and add an integration test that checks persistence plus Dashboard Completed and Delivery Tracking. | Blocks reliable completion reporting and delivery tracking, leaving staff with a misleading success confirmation. | Open |

## Remediation Follow-up: Steps 1 and 3 (2026-09-03)

| Item | Status | Implementation and re-test requirement |
| --- | --- | --- |
| INV-002 | Implemented locally; deployment re-check required | The API now locks the invoice and rejects both zero-outstanding and over-outstanding collections before an immutable payment row is written. The paid-invoice UI hides Record Payment. The historic N1 collection on `INV-202609-001` is preserved for an authorised accounting correction and is not auto-reversed. |
| FIN-002 | Implemented locally; deployment re-check required | Actual-paid P&L, Branch Comparison, and Disbursement Reconciliation now include immutable customs-duty payment rows in Customs actual cost. Cash Flow also includes duty in both period activity and opening balance. |
| SCHED-001 | Implemented locally for new payments; historic correction pending | A paid standalone schedule now writes an immutable `payment_schedule_payments` record and appears in Financial Ledger, Cash Flow, and the selected bank statement/balance. Overhead-linked schedules retain their existing expense-payment path to avoid double counting. The earlier controlled N500 schedule is not backfilled because its original bank/date/reference evidence must be confirmed first. |

The API startup migration `payment_schedule_payments_v1` must run on the
target environment. After deployment, create or use one newly approved,
standalone controlled schedule with real recorded payment details and reconcile
it across Payment Schedules, Bank Management, Financial Ledger, Cash Flow,
P&L, Branch Comparison, and Disbursement Reconciliation.

## Remediation Follow-up: Steps 4-6 (2026-09-03)

| Item | Status | Implementation and re-test requirement |
| --- | --- | --- |
| INV-001 | Implemented locally; deployment re-check required | A zero-value draft can no longer present a usable Mark as Sent action. The API now rejects impossible calendar dates and permits due-date changes only while the invoice remains a draft. Re-test draft, sent, partial, paid, overdue, cancelled, and zero-value cases after deployment. |
| OPS-001 | Implemented locally; deployment re-check required | The generic Operations form now uses the existing stage-action API for Transire, Shipping, Terminal, and Pull-Out ownership, so it writes the same independent stage-specific owner fields as the department workspaces. Re-test independent owners, expected dates, actual release dates, and navigation persistence with a controlled job. |
| OPS-002 | Implemented locally; deployment re-check required | The pipeline retains released Pull-Out records rather than filtering them out, allowing the Pull-Out workspace to classify them in its Released tab. Re-test an already released Pull-Out job without changing historic operational data. |
| RPT-001 / RPT-003 | Implemented locally; deployment re-check required | P&L average recognised profit now divides by invoiced containers only, and its overhead source retains immutable payment rows even where a parent overhead record is unavailable. Reconcile P&L, Financial Dashboard, and Branch Comparison under the same branch, period, and actual-paid basis. |
| RPT-002 | Implemented locally; deployment re-check required | The operational Report Centre and its exports now call out budgeted cost and budgeted gross profit. Recheck that finance users use P&L for accrual or actual-paid results. |
| VAT-001 | Implemented locally; deployment re-check required | The VAT printable page now calls its memoised calculation before any loading or error return. Re-open the VAT print route for loading, populated, and no-data cases. |
| CONT-RPT-001 | Implemented locally; deployment re-check required | Container print now reads the detail response's record, calculated charges, extra charges, and approvals from their proper locations and excludes branch metadata from money tables. Re-print both an empty-charge and a charged controlled container. |

## Approved Remaining Remediation Roadmap: Steps 6-11 (2026-09-03)

| Step | Scope | Defects and required outcome |
| --- | --- | --- |
| Step 6 completion | Consistent cancelled-invoice financial population | `DASH-001`, `AR-002`, `STMT-001`, `CLT-001`: cancelled invoices remain audit history only and contribute no revenue, collections, receivables, wallet liability, credit allocation, or client balance. Reconcile Dashboard, AR, Aging, Statement, Client, and P&L against the same eligible-invoice rule. |
| Step 7 | Correct branch scope | `BRN-001`: create forms must respect the selected authorised branch, initialise to the effective branch, show actionable errors, and preserve branch isolation. |
| Step 8 | Make AI answers trustworthy | `AI-002`, `AI-003`, `AI-004`, `AI-005`, `AI-006`, `AI-007`: use authoritative stage ownership, eligible finance invoices, notification sources/counts, exact payment-schedule evidence, truthful All Branches briefing state, and the same searchable-document source as Documentation. |
| Step 9 | Fix workflow visibility and persistence | `NOTIF-001`, `NOTIF-002`, `TASK-001`, `APR-001`, `PIPE-001`, `DEL-001`: correct alert labels, prevent duplicate events, create a meaningful assigned-work queue, refresh rejected approvals, make released Terminal cards non-misleading, and persist delivery dates. |
| Step 10 | Fix smaller finance and UI problems | `BANK-002`, `SCHED-002`, `CP-002`, `OH-002`: correct statement filtering/reset, selected-tab schedule counts, container-payment loading/empty copy, and overhead refresh presentation. |
| Step 11 | Complete controlled verification | Verify native overdue-invoice date entry, a new approved reversible duty record, duplicate bank-reference protection, document retrieval with an upload-capable surface, and isolated non-production cross-role accounts. |

This is the approved order for remaining work. Every future implementation,
test result, issue, commit, and deployment outcome must update this roadmap
and `docs/PROJECT_STATE.md` in the same commit.

## Remediation Follow-up: Steps 6-8 (2026-09-03)

| Step | Status | Implementation and re-test requirement |
| --- | --- | --- |
| Step 6 completion | Implemented locally; deployment reconciliation required | The canonical eligible-invoice rule now removes draft, cancelled, and written-off invoices from Dashboard, Client, Statement, and Wallet financial totals while retaining audit history. |
| Step 7 | Implemented locally; branch creation re-test required | Selected authorised branch IDs are now honoured for Client, Container, and Invoice creation under All Branches, while forms default to the effective selected branch and reject unauthorised branch use. |
| Step 8 | Implemented locally; AI evidence re-test required | AI now reads per-stage ownership, excludes non-financial invoices, labels Workflow History notifications, performs exact payment-schedule lookup, blocks false All Branches briefing refreshes, and searches indexed filenames as well as document text. |

Local verification: API type check, web type check, API test suite (70 tests),
and whitespace validation. Live re-test is required after a successful
deployment.

## Live Test Cycle Closeout (2026-09-03)

The live end-to-end test cycle is **complete with defects and documented
blockers**. All safe controlled operational, financial, reporting, document,
responsive UI, role-inventory, and AI read/action-preview paths have been
exercised. No further production write is justified merely to turn a blocked
test into a passing result.

| Remaining case | Terminal result | Reason the live test stops here |
| --- | --- | --- |
| TD-01 / SEC-01 | Blocked | Cross-role allow/deny testing requires isolated, non-production authenticated sessions. The only intended active production user is the owner Super Admin. |
| TD-02 / DEL-01 | Failed | The controlled closed container accepts a delivery date and reports success, but does not persist it after reload (`DEL-001`). |
| TD-03 | Blocked | Draft, sent, partial, paid, cancelled, and zero-value states were tested. Native/manual due-date entry is still required to create an overdue case reliably. |
| TD-04 / BANK-01 | Blocked | Exact duplicate-reference prevention and duplicate transfer testing would risk creating an irreversible duplicate bank movement. |
| DUTY-01 | Blocked | Payment lifecycle and reconciliation passed; a reversal needs a separately approved reversible duty record and should not be run against the completed controlled duty. |
| DOC-01 | Blocked / Failed | Upload, linking, and visible document metadata pass. Direct file retrieval is limited by the browser surface; AI retrieval fails despite the visible Searchable state (`AI-007`). |
| OPS-01 / OPS-02 / OPS-03 | Failed | Pull-Out released records are absent from the released view (`OPS-002`), and generic stage controls do not reliably persist (`OPS-001`). |
| OH-01 / REP-01 | Failed | Scheduled payments do not reach the financial ledger/cash flow (`SCHED-001`) and reports have documented calculation/print defects. |
| AI-10 / UI-01 | Failed / Blocked | The AI consolidated briefing fails despite its enabled control (`AI-006`). Valid user-creation double-submit is not run because it would create a production account. |

All failed and blocked items have a priority, impact, and required correction in
the defect register below. The next work should be remediation and targeted
re-tests, not additional uncontrolled production writes.

## Remediation Follow-up: Steps 9-11 (2026-09-03)

| Step | Status | Implementation and re-test requirement |
| --- | --- | --- |
| Step 9 | Implemented locally; deployment re-test required | Operational due alerts now have their own labels, repeat schedule decisions and repeat stage releases are rejected before another workflow-history record is emitted, My Tasks is task-driven rather than a general container list, Approval Queue updates and refetches immediately after a decision, and setting an actual delivery date synchronises delivery status and Dashboard/container queries. Historic duplicate history was retained for audit review. |
| Step 10 | Implemented locally; UI re-test required | Statement reset clears date, type, and text search; schedule tab counts come from backend bucket counts for the active filtered scope; Container Payments distinguishes loading from no payments; and Overhead Expenses retains its prior verified data while refreshing. |
| Step 11 | Controls implemented; live execution blocked | `docs/CONTROLLED_VERIFICATION_RUNBOOK.md` is the mandatory procedure for the overdue-invoice, reversible-duty, duplicate-bank-reference, document-retrieval, and non-production cross-role checks. Do not run those writes in production. |

Local verification passed: workspace typecheck, frontend typecheck, API
typecheck, API suite (70 tests), and whitespace validation. After deployment,
repeat the affected workflow, UI, delivery-persistence, and controlled
non-production checks before marking these defects closed.

## Completion Criteria

The test is complete only when every execution item is marked Passed, Failed,
Blocked, or Not Applicable; every created record is identified; financial
figures are reconciled to their source records; and every defect is prioritised
with an owner and required correction.

## Authorised Live Test Continuation (2026-09-04)

The owner explicitly confirmed that all records in the live application are
test data and authorised controlled creation of additional dummy records where
needed. New test records must remain clearly labelled `E2E verification only`
and must be logged here before the next financial write.

| Test | Record | Result | Evidence |
| --- | --- | --- | --- |
| TD-03 overdue invoice | `INV-202609-004` (ID 11), client `E2E-20260901 Lagos Client`, container `E2ED260901`, total N1,000.00, due 2026-08-01 | Passed | Native date input accepted the past date. After Mark as Sent, the invoice became Overdue and remained Overdue after a full reload. AR showed N1,000.00 gross overdue, the existing N1.00 credit, and N999.00 net receivable. Dashboard showed N3,000.00 invoiced, N2,001.00 collected, and N999.00 outstanding for the same branch. Invoice Aging Report placed it in 31-60 days with 34 days overdue and N1,000.00 outstanding. |
| DUTY-01 reversal | `E2EL260901`, assessment N100.00, payment reference `E2E-20260904-DUTY-REVERSAL-001` | Blocked - new defect `DUTY-002` | Assessment and payment persisted: Duty Payments shows N500.00 assessed, N500.00 paid, and N0.00 outstanding. A source and route search found no reversal endpoint or UI action for duty payments, so an immutable reversal entry cannot be tested or created. |
| BANK-003 duplicate reference | Bank transfer and fund-addition routes | Failed - source verified | `POST /banks/transfers` and `POST /banks/:id/fund-additions` accept and insert an optional reference without checking for an existing one. Runtime duplication is not attempted yet, because it would create a second bank movement. |
| DOC-01 / AI-007 retrieval | `E2E-DOCUMENT-RETRIEVAL-20260904.txt`, document ID 8 | Passed with new defect `AI-008` | The document uploaded to `E2EL260901`, is marked Searchable, opens at `/api/documents/8`, and AI exact search found one indexed match containing its filename and contents. The AI cited-record button opens the correct Documents tab, but the citation label wrongly says `Page unavailable`. |
| SEC-01 cross-role setup | User Management | Failed - new defect `USER-001` | The active Super Admin session opens User Management, which reports `1 / 1 active profiles migrated` but renders `No users found.` The current owner account is missing from the table, blocking trustworthy account inventory before cross-role testing. |
| SEC-01 Documentation role | `e2e.documentation.20260904@donclimax.test` | Passed - partial | The account was created with Staff / Documentation / E2E Lagos access. Login lands at Documentation. Direct navigation to `/users` and `/banks` returns the user to `/documentation`, confirming both User Management and finance access are denied. Further role creation is blocked until the owner Super Admin session is restored. |

Next controlled checks: repair `USER-001`, then create and test separately
scoped role accounts. `BANK-003` needs duplicate-reference validation before
runtime re-testing; `DUTY-002` must be implemented before the duty reversal
test can resume.

## Cross-Role Continuation (2026-09-04)

The owner restored an authorised Super Admin session. The following clearly
named E2E accounts were created in the Lagos test branch. Passwords are
intentionally not recorded in repository files.

| Account | Access profile | Result |
| --- | --- | --- |
| `E2E Accounts QA` | Staff / Accounts | Created; sign-in opens Accounts Workspace. Direct `/users` and `/banks` redirect to Accounts Workspace. |
| `E2E Terminal QA` | Staff / Terminal Manager | Created; sign-in opens Terminal Workspace. Direct `/users` redirects to Terminal Workspace. |
| `E2E Delivery QA` | Staff / Delivery / Transport | Created; sign-in opens Delivery Workspace. Direct `/users` redirects to Delivery Workspace. |
| `E2E Branch Admin QA` | Branch Admin / General Staff | Created; sign-in shows only the Lagos branch, its scoped data, and its branch members. Direct global `/settings` redirects to the scoped Dashboard. |
| `E2E Operations QA` | Staff / Operations / Transire + Shipping | Created; sign-in exposes exactly the selected Transire and Shipping workspaces. |

| Test | Result | Evidence |
| --- | --- | --- |
| `USER-001` User Management inventory | Passed on re-test | A fresh owner session reports 9 modern profiles, 0 legacy access paths, and lists the owner plus the active E2E users. The earlier empty table was not reproduced. |
| Operations-profile creation | Passed with required selection | Operations profiles must select at least one workspace. A first intentionally unassigned attempt returned `Invalid access profile`; selecting Transire and Shipping created the profile successfully. This is expected validation, not a defect. |
| `SEC-02` direct financial route bypass | **Failed - High** | Delivery, Terminal, and Operations Staff accounts have finance modules hidden in the sidebar, yet direct navigation to `/invoices` renders invoice totals, client names, amounts, collections, and overdue balances for their scoped branch. |

### New Defect: SEC-02 - Department roles can bypass hidden financial navigation

- **Priority:** High
- **Module:** Frontend route authorisation / Invoices
- **Observed behaviour:** Department accounts that do not have `finance.access`
  can open `/invoices` directly even though the navigation and quick-start text
  say financial data is unavailable.
- **Affected profiles confirmed:** Delivery / Transport, Terminal Manager, and
  Operations. The branch restriction still applies, but the sensitive finance
  surface is exposed within that branch.
- **Root cause identified:** [App.tsx](../artifacts/cost-analysis/src/App.tsx)
  renders `/invoices` and other ordinary module routes without a capability or
  department-workspace guard. Sidebar filtering is only a navigation control,
  not route authorisation.
- **Required correction:** Add a reusable route guard based on the existing
  modern access profile and apply it consistently to finance, client, report,
  operations, and workspace routes. Verify both direct URLs and APIs return a
  safe redirect or 403 for every denied capability.

**Next priority:** Fix `SEC-02` before performing further financial write
tests with departmental accounts. Continue the controlled verification only
after the deployment is retested with the same E2E accounts.

### SEC-02 Remediation (2026-09-04)

`SEC-02` is implemented locally and awaiting deployment re-test. The existing
modern-profile `finance.access` rule now includes Branch Admin authority and
the Accounts job function, matching the finance access already intended by
the application. A reusable backend capability middleware now protects the
Invoices, Payment Schedules, Reports, Banks, Overhead Expenses, and Container
Payments APIs. The web router also protects finance screens, printable finance
documents, user management, approvals, the generic Operations page, Pipeline,
and every department workspace with the same modern profile data.

Verification before commit: workspace type check passed, API test suite passed
(71 tests), web production build passed, server build passed, and `git diff
--check` passed. After deployment, sign in again as the existing Delivery,
Terminal, Operations, Accounts, and Branch Admin E2E users. Confirm denied
financial URLs redirect to the assigned workspace and their API calls return
403, while Accounts and Branch Admin finance access continues to work.

### Deployment Build Correction (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| Railway deployment for `b772158` | Failed before release | Railway typecheck reported that `bucketCounts` in Payment Schedules fell back to untyped `{}`, so a `PaymentScheduleBucket` key could not index it. The active production release therefore remains unchanged and still exhibits `SEC-02`. |
| Local correction | Passed | The fallback is explicitly `Partial<Record<PaymentScheduleBucket, number>>`; the cost-analysis typecheck and Vite production build pass locally. |

**Next controlled check:** deploy the narrow TypeScript correction. Only once
Railway makes that build active may the Operations, Accounts, and Branch Admin
direct-route/API `SEC-02` verification be recorded as passed or failed.

### SEC-02 Scope Completion: Client Data (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| Delivery direct `/invoices` after `47a7677` | Passed | The Operations, Terminal, and Delivery non-finance route guard redirected each tested profile to its own workspace instead of rendering invoice figures. Accounts continued to open Invoices. |
| Delivery direct `/clients` | **Failed - High, same root cause** | The Delivery quick-start says client records are unavailable, yet `/clients` rendered the E2E Lagos client, a N1,000.00 owed balance, and an `Add Client` control. |
| Client access correction | Pending deployment | The existing `finance.access` capability now guards the Client API and both client web routes. Cost-analysis typecheck and all 71 API tests pass locally. |

The browser test environment blocks direct `/api/*` navigation, so the API 403
cannot be observed there. The deployed middleware is covered by the shared
capability test and local API suite; repeat an authenticated API check when an
environment without that browser limitation is available.

### SEC-02 Final Live Verification (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| Railway deployment `b9942b9` | Passed | Railway marked **Protect client data with finance access** active and the production service online. |
| Operations direct `/invoices` | Passed | Redirected to Transire Workspace; no invoice values were rendered. |
| Terminal direct `/invoices` | Passed | Redirected to Terminal Workspace; no invoice values were rendered. |
| Delivery direct `/invoices` | Passed | Redirected to Delivery Workspace; no invoice values were rendered. |
| Delivery direct `/clients` | Passed | Redirected to Delivery Workspace; no client balance, client list, or Add Client control was rendered. |
| Accounts direct `/invoices` | Passed | The Accounts user opened the invoice list and its scoped figures as intended. |

`SEC-02` is closed for the confirmed web-route exposure. The API guard is
deployed and locally verified, but the direct live API-403 observation remains
a browser-environment limitation rather than a failed access-control test.

### DUTY-002 Implementation Awaiting Controlled Live Re-Test (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| DUTY-002 immutable reversal implementation | Implemented locally | A reversal now creates one linked negative duty transaction with mandatory reference and reason, restores the `customs_charges` running balance atomically, and writes `duty_payment_reversed` to audit history. Database constraints allow only a non-zero payment or a linked reversal and a partial unique index prevents a second reversal of the same original payment. |
| Duty, bank, ledger, cash flow, and P&L propagation | Implemented locally | The same signed duty ledger drives duty totals, reconciliation, actual-paid P&L/analytics sums, bank balance totals, Financial Ledger, Cash Flow, and bank statement presentation. Reversals are displayed as credits/inflows rather than negative debits. |
| Local verification | Passed with integration environment gap | API and web type checks passed; web production build and server production build passed. The standard API unit suite passed (17 files, 71 tests). The new database integration test covers reversal linkage, balance restoration, audit logging, history visibility, and duplicate blocking, but could not run because no isolated `TEST_DATABASE_URL` is configured. |

**Next controlled check:** deploy the feature, create one fresh labelled duty
payment, reverse it once through the new Duty Payments History action, and
reconcile the resulting duty balance and all listed financial views. Do not
reverse the pre-existing `E2E-20260904-DUTY-REVERSAL-001` entry unless it is
explicitly selected for the controlled test.

| Railway deployment `53a74e5` | Passed | Railway completed the build for `Add immutable duty payment reversals` and returned the production service to Online. |
| DUTY-002 live reversal re-test | Blocked by correct role scope | The available browser session is the controlled Terminal user for `E2E-20260901-Lagos`; it correctly exposes only Terminal Workspace, not the finance-only Duty Payments screen. No existing payment was changed. An owner Super Admin or Accounts session is required for the controlled reversal. |

### Pre-Duty Verification Fixes (2026-09-04)

Implementation commit `199d96d` (`Protect bank references and AI document
evidence`) is pushed to `origin/master`.

| Test / issue | Result | Evidence |
| --- | --- | --- |
| `BANK-003` duplicate bank reference | Implemented locally; live re-test pending deployment | Bank transfers and fund additions now normalize a non-empty reference, lock its branch-level movement key within a transaction, and check both tables before insertion. Duplicate values, including casing/whitespace variations and cross-type reuse, return `409` without a second bank movement. The database-backed integration case is present but cannot run without the required isolated `TEST_DATABASE_URL`. |
| `AI-008` document citation label | Implemented locally; live re-test pending deployment | A filename-only match now says `Filename match`; text-only and unpaged legacy matches say `Text match` or `Indexed match`; a known extracted page says `Page N`. The cited button continues to open the existing container Documents tab. Focused unit tests passed. |
| Residual finance API access check | Passed at middleware level; direct browser capture remains environment-blocked | The new authenticated HTTP regression test produced `403` for Delivery and `200` for Accounts through `requireFinanceAccess`. A direct production request to `/api/banks` from the controlled Terminal session was stopped by `net::ERR_BLOCKED_BY_CLIENT` before it reached the app, so no production status code is claimed. |

Local verification before deployment: focused tests passed (12), API unit suite
passed (19 files, 75 tests), workspace typecheck passed, and the local Railway
build command passed. The integration suite correctly refused to run without
`TEST_DATABASE_URL`; no production database was used for it.

Next controlled checks after deployment: repeat the exact AI document query;
post one fresh labelled bank fund addition and retry the same reference to
confirm `409` with no second movement; and capture an authenticated finance API
denial from a browser or client that allows the request to reach the server.

| Railway deployment after `199d96d` and `8b9da6c` | Observed Online | Railway displayed the `Cost-Management-System` production service as Online. The available Terminal-only E2E session was not used for financial writes or an API request. |

### Live-Test Resumption Checkpoint (2026-09-04)

| Check | Result | Evidence |
| --- | --- | --- |
| Handover and working tree | Passed | `PROJECT_STATE.md` and this register were reviewed completely before resuming. `master` is clean; no existing test record was repeated or changed. |
| Available browser role | Blocked for finance verification | The active application session is `E2E-20260901-Lagos` Documentation. It correctly exposes Documentation only and does not provide AI Assistant, Bank Management, or Duty Payments access. No live write was made. |

**Next exact action:** an Owner Super Admin or E2E Accounts session is required
to run the pending live checks once, in this order: AI-008 exact document query,
BANK-003 duplicate-reference `409` with no second movement, an authenticated
finance API `403` through a client that reaches `/api/*`, then DUTY-002 using
one fresh labelled payment and one reversal.

### Owner Authentication Attempt (2026-09-04)

| Check | Result | Evidence |
| --- | --- | --- |
| Supplied Owner Super Admin sign-in | Blocked | One attempt returned HTTP `401 Invalid credentials`. No test data, financial record, or user access was changed. Credentials are not recorded here. |

**Next exact action:** wait for a confirmed Owner Super Admin sign-in or an
authenticated E2E Accounts session before resuming the pending checks. Do not
repeat speculative login attempts.

### AI-008 Live Re-Test (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| AI-008 exact document citation | Passed | Under `E2E-20260901-Lagos`, one exact query for `E2E-DOCUMENT-RETRIEVAL-20260904.txt` returned one indexed document for `E2EL260901`. The cited record label is `Filename match`, not `Page unavailable`, and directs the user to the container Documents tab. No record was changed. |

`AI-008` is closed. **Next controlled check:** post one fresh labelled
BANK-003 fund addition, retry the exact reference, and verify HTTP `409` with
no second movement before progressing to the finance API and DUTY-002 checks.

### BANK-003 Controlled Record Reservation (2026-09-04)

| Record / check | Status | Evidence |
| --- | --- | --- |
| `E2E-20260904-BANK-003-001` | Not used | The first proposed N1.00 fund addition was rejected with HTTP `409` because that reference already exists elsewhere in E2E Lagos. Neither active E2E bank statement contains it, and no new movement was created. |
| `E2E-20260904-BANK-003-LIVE-001-7A9C` | Reserved before write | One N1.00 fund addition to `E2E-20260901 Lagos Test Bank` (ID 3, E2E Lagos), narration `E2E verification only BANK-003 initial fund addition`. It will be posted once and retried once with the identical reference. |

### BANK-003 Guard Correction (2026-09-04)

| Test / issue | Result | Evidence |
| --- | --- | --- |
| Reserved first-write attempt | Failed safely | `E2E-20260904-BANK-003-LIVE-001-7A9C` was rejected with HTTP `409` before any movement was created, despite being newly reserved. |
| Root cause | Confirmed | The duplicate queries return arrays. The deployed guard used `existingTransfer || existingAddition`, so even two empty arrays evaluated as a duplicate. |
| Local correction | Passed; deployment required | Both bank-write paths now check whether either result array has a positive length through a shared helper. The API suite passed 20 files / 78 tests, API typecheck passed, and whitespace validation passed. |

No BANK-003 fund addition has been created in this resumed test. **Next exact
action:** deploy the correction, then post the reserved N1.00 fund addition once
and retry it once with the same reference. The expected result is one movement
and one HTTP `409` rejection.

### BANK-003 Live Re-Test (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| Railway deployment `d34706d` | Passed | Railway showed `Correct bank reference duplicate guard` as Active and the production service Online before the write test. |
| Reserved initial fund addition | Passed | `E2E-20260904-BANK-003-LIVE-001-7A9C` created exactly one N1.00 Fund Addition in `E2E-20260901 Lagos Test Bank`. The statement showed nine transactions, N2,002.00 total credits, and N1,101.00 closing balance. |
| Identical-reference retry | Passed | A second submission with the same reference returned HTTP `409 A bank movement with reference ... already exists in this branch.` The statement contains only the single matching credit. |

`BANK-003` is closed. **Next exact action:** capture the remaining authenticated
non-finance API `403` only from a client that can reach `/api/*`; the current
browser environment blocks direct API navigation before the app. Then begin
the fresh labelled DUTY-002 reversal test.

### SEC-02 Authenticated API Re-Test (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| Controlled profile setup | Passed | The existing `E2E Delivery QA` profile (ID 12) was reused; its test-only password was rotated and is intentionally not recorded. No duplicate user was created. |
| Delivery `GET /api/banks` | Passed | An authenticated live HTTP client received HTTP `403`. The request reached production and finance access was denied for the Delivery profile. |
| Owner session restoration | Passed | The Owner Super Admin browser session was restored after the isolated API check. |

The residual API-verification item is closed. **Next exact action:** register
the fresh labelled DUTY-002 payment before the write, then reverse it once and
reconcile all affected financial views.

### DUTY-002 Controlled Record Reservation (2026-09-04)

| Record / check | Status | Evidence |
| --- | --- | --- |
| Assessment adjustment | Reserved | Controlled `E2EL260901` assessment will change from N100.00 to N101.00 only long enough to create N1.00 outstanding, then return to N100.00 after the reversal verification. |
| Payment | Reserved before financial write | N1.00 from `E2E-20260901 Lagos Test Bank`, reference `E2E-20260904-DUTY-REVERSAL-LIVE-002-PAY`, narration `E2E verification only DUTY-002 payment`. |
| Reversal | Reserved before financial write | Reverse only the new payment once, reference `E2E-20260904-DUTY-REVERSAL-LIVE-002-REV`, reason `E2E verification only DUTY-002 reversal test`. |
| Historic payment | Excluded | `E2E-20260904-DUTY-REVERSAL-001` is not part of this test and must not be changed. |

**Next exact action:** create the reserved N1.00 outstanding balance, post the
single payment, reverse that same transaction once, reconcile the stated views,
and restore the original N100.00 assessment.

### DUTY-002 Live Re-Test Passed (2026-09-04)

| Test | Result | Evidence |
| --- | --- | --- |
| Temporary assessment | Passed and restored | `E2EL260901` was temporarily changed from N100.00 to N101.00 to create exactly N1.00 outstanding. After the test it was saved back to N100.00; Duty Payments then showed N100.00 assessed, N100.00 paid, N0.00 outstanding, and Paid. |
| One controlled payment | Passed | One N1.00 payment was recorded from `E2E-20260901 Lagos Test Bank` with `E2E-20260904-DUTY-REVERSAL-LIVE-002-PAY`. |
| One immutable reversal | Passed | Duty Payment History reversed only that new payment once using `E2E-20260904-DUTY-REVERSAL-LIVE-002-REV` and the reserved E2E reason. History labels the payment Already reversed and shows one linked reversal; no second reversal was available. |
| Duty and bank reconciliation | Passed | Duty Ledger shows the N1.00 payment and -N1.00 reversal as a net-zero pair. The bank statement shows the N1.00 duty-payment debit and N1.00 duty-reversal credit, returning the E2E Lagos test bank to N1,101.00. |
| Financial Ledger and Cash Flow | Passed | Financial Ledger records the payment as a N1.00 Customs duty outflow and the reversal as a N1.00 inflow. Cash Flow includes the matching duty outflow and reversal inflow. |
| Actual-paid P&L | Passed | The all-branch actual-paid P&L shows N500.00 Customs and N701.00 total cost of sales; the N1.00 payment-and-reversal pair has no net effect. September cost of sales remains N700.00. |

`DUTY-002` is closed. The historic `E2E-20260904-DUTY-REVERSAL-001` was not
modified. No source code changed during this final live verification.

### Historical Remaining Work Order (2026-09-04; Superseded)

The completed BANK-003, AI-008, SEC-02, and DUTY-002 evidence supersedes the
older Step 11 entries that described duplicate bank-reference and reversible
duty checks as pending. Do not repeat them.

| Order | Work | Current scope |
| --- | --- | --- |
| 1 | Step 6 re-test | Reconcile the deployed cancelled-invoice eligibility rule in Dashboard, Accounts Receivable, Aging, Client Statement, and Client/Wallet (`DASH-001`, `AR-002`, `STMT-001`, `CLT-001`). |
| 2 | Step 7 re-test | Verify selected-branch creation defaults, actionable errors, and branch isolation (`BRN-001`). |
| 3 | Step 8 AI re-test | Re-test authoritative stage owner, finance invoice eligibility, notification counts, exact schedule lookup, All Branches briefing state, and indexed document lookup (`AI-002` to `AI-007`). `AI-008` is closed. |
| 4 | Step 9 re-test | Verify notification labels/idempotency, My Tasks, approval refresh, Pipeline Terminal display, and delivery-date persistence (`NOTIF-001`, `NOTIF-002`, `TASK-001`, `APR-001`, `PIPE-001`, `DEL-001`). |
| 5 | Step 10 re-test | Verify bank filter/reset, schedule tab counts, Container Payments loading state, and Overhead refresh state (`BANK-002`, `SCHED-002`, `CP-002`, `OH-002`). |
| 6 | Remaining Step 11 controls | Use an appropriate non-production/manual surface only for overdue native date entry, actual uploaded-file retrieval, and isolated cross-role sessions. |

**Next exact action:** start Order 1, the cancelled-invoice financial-population
re-test. It is the highest remaining cross-module finance risk.

### Step 6 Live Re-Test - Partial Failure (2026-09-04)

| Surface | Result | Evidence |
| --- | --- | --- |
| Invoices, Dashboard, AR, Client | Passed for cancelled-invoice exclusion | The two cancelled invoices remain separate in Invoices. Dashboard and AR show N3,001 invoiced, N2,002 collected, and N999 outstanding; the Lagos client shows N3,000 issued for its two eligible invoices, N2,001 collected, and N999 outstanding after the existing N1 credit. |
| Printable Invoice Aging | Failed - `AR-002` remains open | `/reports/invoice-aging/print` lists cancelled `INV-202609-002` and `INV-202609-003` as two Current unpaid N1,000 invoices, then adds actual overdue `INV-202609-004` for a false N3,000 total outstanding. |
| Native overdue observation | Present | `INV-202609-004` has persisted due date 2026-08-01 and is shown as 34 days overdue in Invoices, AR, and Aging. A newly entered native-date test remains a separate controlled verification case. |

**Next exact action:** run the Step 7 branch-scope re-test. Step 6 cannot close
until the printable aging query uses the canonical eligible-invoice rule.

### Step 7 and Step 8 Live Re-Test - Partial Pass (2026-09-04)

| Check | Result | Evidence |
| --- | --- | --- |
| `BRN-001` branch default | Passed - UI scope | In All Branches, Add Client required a branch selection. In E2E Lagos, it defaulted to `E2E-20260901-Lagos` and stated it follows the active branch. No unnecessary client was created, so backend submission enforcement remains a controlled-write check. |
| `AI-002` true stage owner | Passed | The all-branches delayed-stage answer cited `HLCU8765432 - Transire` with `Owner: Unassigned`, while `MSCU1234567 - Transire` independently showed `Owner: john`. |
| `AI-003` invoice eligibility | Passed | A new 2026-08-31 to 2026-09-04 Monthly Finance draft reported 3 eligible invoices totaling N3,001.00 and cited `INV-202608-002`, `INV-202609-001`, and `INV-202609-004`; both cancelled invoices were excluded. |
| `AI-004` notification scope/counts | Passed | AI returned 88 visible Workflow History events and 72 unread. Notifications independently showed 88 of 88 workflow events and 72 unread; System Alerts remain separate. |
| `AI-005` exact schedule vendor lookup | Failed - remains open | The exact vendor-name query requested a schedule ID, invoice number, or client ID and ran no data tool. |
| `AI-006` all-branches briefing | Partial | Generation is correctly disabled and explains that a branch must be selected. The existing dated snapshot remains titled `Current Finance & Control Briefing`, which can misrepresent a historical result as current. |
| `AI-007` indexed document lookup | Passed | Exact query for `E2E-20260903-document-upload.csv` found one indexed document and cited `E2ED260901` with `Filename match`. |

### Step 9 Live Re-Test - Partial Result (2026-09-04)

| Check | Result | Evidence |
| --- | --- | --- |
| `TASK-001` assigned work queue | Passed | My Tasks shows `Your assigned follow-ups` and no broad container list; with no owner tasks, it reports zero open tasks and directs submitted reviews to Approval Queue. |
| `NOTIF-001` taxonomy | Failed - remains open | System Alerts still names a PAAR deadline alert `Low Profit Margin` despite its message being `PAAR overdue`. |
| `NOTIF-002` duplicate events | Failed - remains open | Workflow History visibly contains repeated same-time Payment Scheduled and Payment Approved events, including three identical E2E vendor events. |

**Next exact action:** finish the remaining Step 9 visibility/persistence checks:
Approval Queue immediate refresh, Pipeline Terminal visibility, and delivery-date
persistence. Do not repeat the passed My Tasks test.

### Step 9 and Step 10 Continued Live Re-Test (2026-09-04)

| Check | Result | Evidence |
| --- | --- | --- |
| `PIPE-001` released Terminal visibility | Passed | Terminal Workspace Submitted lists closed `E2EA260901`; Pipeline independently lists the same E2E Abuja job in Closed. |
| `APR-001` immediate approval refresh | Blocked | Approval Queue rendered no pending sections and one recently approved E2E item. A controlled submit-and-reject cycle is required; no unrelated record was changed. |
| `DEL-001` delivery date persistence | Unverified | The closed E2E job was inspected, but its Details view did not expose the delivery actual-date field. Verify through Delivery & Empty Return with a controlled record. |
| `BANK-002` duty filter and clear | Passed | Bank statement type choices include Duty Payments. Selecting it returned exactly four duty rows, and Clear filters appeared. |
| `SCHED-002` tab count/date scope | Failed - remains open | Today's Schedule (1) contains a record dated 2026-08-27 and labelled 8 days overdue. It is not a today record. |
| `CP-002`, `OH-002` loading states | Unverified | A cold-load and refresh visual check is still required to rule out the transient empty/zero state. |

**Next exact action:** cold-load and refresh Container Payments and Overhead
Expenses, then determine whether the visual loading-state defects remain.

### Step 10 Loading-State Live Re-Test Passed (2026-09-04)

| Check | Result | Evidence |
| --- | --- | --- |
| `CP-002` Container Payments loading state | Passed - observed visual check | Cold load and browser refresh retained populated Recent Payments; no false `no payments` state was displayed. |
| `OH-002` Overhead Expenses loading state | Passed - observed visual check | Cold load and browser refresh retained non-zero balances and populated expense cards; no empty or zero state was displayed. |

No financial or operational record was created or changed for these visual
checks. **Next exact action:** prioritize fixes for `AR-002`, `AI-005`,
`AI-006`, `NOTIF-001`, `NOTIF-002`, and `SCHED-002`; reserve `BRN-001`,
`APR-001`, and `DEL-001` for controlled workflow verification.

### Remaining Confirmed Defects - Source Fixes Implemented (2026-09-04)

These changes have passed local verification but still require deployment and
the live evidence below before their register status can move to Passed.

**Implementation commit:** `c7db5bc` was pushed to `origin/master` on
2026-09-04.

| Defect | Implemented correction | Required live evidence |
| --- | --- | --- |
| `AR-002` | Aging uses the canonical financially-active invoice rule, excluding draft, cancelled, and written-off invoices. | Aging page and print route exclude both cancelled E2E invoices. |
| `NOTIF-002` | Payment-schedule group events are written once, not once per recipient; historical targeted copies are shown only to their intended recipient. | One new controlled schedule produces one Payment Scheduled and one Payment Approved event per recipient. |
| `AI-005` | Named vendor lookups are deterministic and punctuation-safe before model selection. | Exact controlled vendor query cites the N500 paid schedule, with no unrelated schedule. |
| `AI-006` | All Branches displays saved briefing data as a Historical snapshot. | Saved all-branches briefing is not labelled Current. |
| `NOTIF-001` | `paar_overdue` has a dedicated PAAR Overdue label. | Existing PAAR deadline alert displays that label. |
| `SCHED-002` | Past-due open schedules have a dedicated Overdue tab; Today is date-exact. | 2026-08-27 record is Overdue and not in Today's Schedule. |

**Local validation:** API unit suite passed (22 files / 83 tests); root and
web typechecks passed; API and web production builds passed. No live data was
created or changed while implementing these corrections.

**Next exact action:** deploy, then execute the six live re-tests above in
the listed order. Existing completed control checks remain closed.

### Six Confirmed Defects Live Re-Test (2026-09-05)

**Source commits already pushed:** `c7db5bc` (implementation) and `dc84f36`
(documentation). Local validation remains: API unit suite (22 files / 83
tests), root and web typechecks, API build, and web production build passed.

| Check | Result | Live evidence |
| --- | --- | --- |
| `AR-002` | Passed | Both Invoice Aging Analysis and `/reports/invoice-aging/print` list only `INV-202609-004` as the one unpaid ₦1,000 invoice. Cancelled `INV-202609-002` and `INV-202609-003` do not appear. |
| `NOTIF-002` | Passed | Created then approved one controlled ₦1 Lagos schedule for `E2E-20260905 Notification Idempotency Vendor`. Owner Workflow History shows exactly one Payment Scheduled event and one Payment Approved event for that record. |
| `AI-005` | Passed | Exact query for `E2E-20260901 Scheduled Test Vendor` returned one cited record with paid/requested/approved amounts all ₦500.00. |
| `AI-006` | Passed | In All Branches, new briefing generation is disabled and the saved item is headed `Historical finance & control briefing` with a `Historical snapshot` label. |
| `NOTIF-001` | Passed | Active alert for `MSCU1234567` is labelled `PAAR Overdue`, not Low Profit Margin. |
| `SCHED-002` | Passed | The 27 Aug 2026 `tuykguh` schedule appears only in Overdue (9 days overdue); Today's Schedule contains only the new 5 Sep 2026 schedule. |

The controlled ₦1 schedule remains in the E2E Lagos branch as an auditable
test record. The next controlled verification is `BRN-001`: submit a new
branch-scoped record while All Branches is selected but a target branch is
specified, then verify backend creation and branch isolation.

### BRN-001 Backend Branch-Creation Re-Test Passed (2026-09-05)

- With **All Branches** active, a controlled client named
  `E2E-20260905 BRN-001 Lagos Scope Client` was created while its form
  explicitly selected `E2E-20260901-Lagos`.
- The creation succeeded and returned client ID 8. The client appears in the
  All Branches list and the Lagos-scoped list, but does not appear in the
  Abuja-scoped list.
- This exercises the deployed `resolveCreateBranch` path used by client,
  container, and invoice create routes. It confirms that an authorised form
  branch is accepted under All Branches and that the backend persists the
  selected branch rather than the global consolidated scope.
- The controlled client remains as an auditable E2E data record. No container,
  invoice, payment, or financial balance was created from it.

**Next exact action:** complete the remaining controlled workflow checks:
`APR-001` (submit and reject one controlled item, then verify immediate queue
refresh) and `DEL-001` (persist a real delivery date and reconcile Dashboard
Completed plus Delivery Tracking).

### APR-001 Controlled Live Re-Test (2026-09-05)

DEL-001 live evidence: job 25 E2EA260901 saved 2026-09-05 and retained the
date after full reload. Abuja Delivery Tracking returned exactly one delivery
on 5 Sept 2026, four days, N1,000 revenue. Dashboard Completed remained 0.
Root cause confirmed in dashboard API: hard-coded zero, not failed persistence.
Corrected to count branch-scoped non-null deliveredAt, with an integration
reconciliation assertion added (not locally executed; seeded database required).
Full railway:build passed. Await deployment and final Dashboard re-test before
closing DEL-001. No financial transactions were changed.

Passed: existing Lagos E2EL260901 (ID 26) was submitted for full container
review and rejected once in Approval Queue with reason
`E2E-20260905 APR-001 controlled rejection: verify immediate queue refresh.`
Without navigating or reloading after the rejection, Pending Review became
empty and Recently Reviewed showed Rejected with the exact reason. This closes
APR-001 for the exercised owner/branch workflow. Existing deployed correction
was sufficient; no code fix or financial change was required.

Next: DEL-001 on existing closed Abuja E2EA260901 (ID 25), whose delivery date
is still Not yet recorded. Verify native date save, reload persistence,
Dashboard Completed and Delivery Tracking against the same date and job.

## 2026-12-29 15:35 WAT - Operations page redesign live check (e82283e)
- PASS on the live site: board cards 91 px, empty stages hidden, stage filter (Transire 12), List view 27 rows and remembered, phone stacked with no side scroll, 0 page errors. Nothing saved. Evidence: `docs/evidence/2026-12-29-operations-page-live-check.json`.

## 2026-12-29 15:42 WAT - Operations top space live check (a12ab3d)
- PASS: gap above title 52 to 16 px on a 1366x768 laptop; phone unchanged; 0 page errors. Evidence: `docs/evidence/2026-12-29-operations-top-space-live-check.json`.

## 2026-12-29 15:53 WAT - Page spacing live check (65967e9)
- PASS: 15 main pages at laptop, tablet and phone sizes; laptop top gap 32 to 16 px on all; no side scroll; 0 page errors; phone tab bar clear. Evidence: `docs/evidence/2026-12-29-page-spacing-live-check.json`.

## 2026-12-29 16:12 WAT - Containers page live check (9d96db4)
- PASS: rows 111 to 53 px on laptop and tablet; phone shows 15 cards, no side scroll, tap opens the job; 0 page errors. Evidence: `docs/evidence/2026-12-29-containers-page-live-check.json`.

## 2026-12-29 16:30 WAT - Containers 7-column live check (d6736ca)
- PASS: table equals screen width at 1366, 1280 and 1920; full money amounts visible; no side scroll on tablet or phone; 0 page errors. Evidence: `docs/evidence/2026-12-29-containers-7-columns-live-check.json`.

## 2026-12-29 16:55 WAT - Pipeline Board live check (b6467ec)
- PASS: cards 138 to 76 px; 10 columns, none empty; Advance on hover; phone no side scroll; 0 page errors. Evidence: `docs/evidence/2026-12-29-pipeline-board-live-check.json`.

## 2026-12-29 17:21 WAT - Documentation desk live check (ef8fa49)
- PASS: 41 px one-line rows, 9 of 10 jobs on a laptop screen, form opens, Submitted tab 27 rows, phone no side scroll, 0 page errors. Evidence: `docs/evidence/2026-12-29-documentation-desk-live-check.json`.

## 2026-12-29 17:39 WAT - Desks one-line rows live check (3f2804e)
- PASS: rows 98 to 43 px on Transire/Shipping/Terminal Ops/Pull-Out, Terminal 73 to 50, Delivery 73 to 54; Accounts empty (not measured); phone no side scroll; 0 page errors. Evidence: `docs/evidence/2026-12-29-desks-one-line-live-check.json`.

## 2026-12-29 17:47 WAT - Approval Queue live check (38d514a)
- PASS: reviewed rows 36-37 px, 9 of 9 on a laptop screen (was 5), one-line empty message, phone no side scroll, 0 page errors. Pending rows preview-only (no live pending items). Evidence: `docs/evidence/2026-12-29-approval-queue-live-check.json`.

## 2026-12-29 19:54 WAT - Page tidy Part 1 live check (854b7f9)
- PASS: rows Gate 53, Duty 53, AR 53, Notifications 60 px (were 89/79/128/98); phone no side scroll; 0 page errors. Evidence: `docs/evidence/2026-12-29-page-tidy-part1-live-check.json`.

## 2026-12-29 20:06 WAT - Page tidy Part 2 live check (6fef264)
- PASS: Branches/Users/Reports tables fit 1044 px laptop box; rows 60/57/49 px (were 134/71/92); 0 page errors. Evidence: `docs/evidence/2026-12-29-page-tidy-part2-live-check.json`.

## 2026-12-29 20:15 WAT - Page tidy Part 3 live check (ad3d4d2)
- PASS: schedule cards 149 px (was 247), invoice rows 55 (was 63), Banks full width with 6 on screen (was 4), Overhead full width; 0 page errors. Evidence: `docs/evidence/2026-12-29-page-tidy-part3-live-check.json`.

## 2026-12-30 08:20 WAT - Clients page cards and list (PR 51, live `e40e9b5`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Cards 235 to 111 px, 12 on laptop screen; list rows 41 px, fits; switch remembered; phones show cards; search and opening a client work; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-clients-page-live-check.json`.

## 2026-12-30 09:27 WAT - Invoices page smaller rows (PR 52, live `f5ba661`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Laptop rows 55 to 40 px, 10 on screen (was 7); phone rows 201 to 72 px; no cut amounts or status labels; search and opening an invoice work; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-invoices-page-live-check.json`.

## 2026-12-30 10:05 WAT - Accounts Receivable page smaller (PR 53, live `cdc7dd1`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Laptop: table fits (1042 of 1044 px, was 1569), rows 37 px, 6 clients on screen (was 1); no cut amounts; client expand, search and Statement work; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-accounts-receivable-live-check.json`.

## 2026-12-30 11:33 WAT - Duty Payments page smaller (PR 54, live `c508e1e`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Laptop: table fits (1044 of 1044 px, was 1480), rows 37 px, 11 on screen (was 7), buttons always visible; nothing cut off; search by BL and History window work; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-duty-payments-live-check.json`.

## 2026-12-30 12:42 WAT - Payment Schedule page smaller (PR 55, live `8d2fd98`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Laptop: rows 40 px, 9 on screen (was 1); boxes 59 px, filters 113 px; More filters opens, stays open while used, closes on Clear; Details opens; nothing cut off; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-payment-schedule-live-check.json`.

## 2026-12-30 14:43 WAT - Tidy Part 4A money pages (PR 56, live `0466446`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Overhead rows 40 px, 8 on screen; bank cards two lines; recent payments 46 px; expand works; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-tidy4a-live-check.json`.

## 2026-12-30 14:56 WAT - Tidy Part 4B accounting pages (PR 57, live `6dbb960`)
- Result: PASS (read-only UI check as Owner, nothing prepared or posted).
- All 4 reports open by themselves with 'Books add up'; rows 29 px; notes fold; other book pages choose the book and remembered branch; phone no sideways scroll; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-tidy4b-live-check.json`.

## 2026-12-30 15:02 WAT - Tidy Part 4C reports and admin (PR 58, live `0795cc2`)
- Result: PASS (read-only UI check as Owner).
- Analytics boxes 76 px, Branch Comparison boxes 63 px, admin rows 48-53 px; laptop and phone, no sideways scroll; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-tidy4c-live-check.json`.

## 2026-12-30 15:29 WAT - Reports page smaller (PR 59, live `e3149f7`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Container rows 29 px, 10 on screen (was 5); boxes 55 px; all 5 tabs and phone checked; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-reports-page-live-check.json`.

## 2026-12-30 15:48 WAT - Settings page smaller (PR 60, live `f637c1a`)
- Result: PASS (read-only UI check as Owner, nothing saved).
- Email Alerts 2282 to 1243 px (one line per alert); Company Profile 1010 to 737 px; all 6 tabs and phone checked; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-settings-page-live-check.json`.

## 2026-12-30 16:43 WAT - Analytics page smaller (PR 61, live `6d1bb7e`)
- Result: PASS (read-only UI check as Owner, no data changed).
- Page 2751 to 2125 px; all number boxes 76 px; loss rows 32 px; staff table fits; phone no sideways scroll; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-analytics-page-live-check.json`.

## 2026-12-30 17:19 WAT - Branch Comparison page smaller (PR 62, live `67e2281`)
- Result: PASS (read-only UI check as Owner, no data changed).
- All 11 table columns fit a laptop; rows 30 px; no cut figures; page 1317 to 925 px; phone no sideways scroll; 0 page errors.
- Observed (not changed): Lagos test branch average turnaround -0.8 days.
- Evidence: `docs/evidence/2026-12-30-branch-comparison-live-check.json`.

## 2026-12-30 18:13 WAT - Branch Comparison turnaround fix (PR 63, live `c42f4af`)
- Result: PASS (read-only check as Owner, no data changed).
- Lagos average turnaround -0.8d now 0.0d; Head Office and Abuja 0.0d; 0 page errors.
- Evidence: `docs/evidence/2026-12-30-branch-turnaround-fix-live-check.json`.

## 2026-12-30 21:55 WAT - Feature Batch 1 (PR 64, live `c8c207b`)
- Result: PASS (read-only check as Owner; confirm box cancelled; 0 approve calls sent).
- Attention lines: 2 payments waiting (N80,000), 3 approved due/late (N105,001); filtered link, tick boxes, total, phone OK; 0 page errors.
- Not tested live: a real bulk approval, Approvals bar (0 waiting), Branch Admin view.
- Evidence: `docs/evidence/2026-12-30-feature-batch1-live-check.json`.

## 2026-12-31 03:52 WAT - Feature Batch 2 (PR 65, live `e8bdad0`)
- Result: PASS (read-only check as Owner; 0 saving calls; 0 page errors).
- Time-per-desk strip matched hand counts on 3 containers; Analytics Stage Turnaround matched a hand count on 39 containers.
- Phone 390 px: Gate/Delivery/Documentation no sideways scroll, 0 controls under 36 px; Gate log shows 15 cards.
- Not built: red on-hold colour; Terminal buttons still 32 px (outside plan).
- Evidence: `docs/evidence/2026-12-31-feature-batch2-live-check.json`.

## 2026-12-31 17:14 WAT - Feature Batch 3 free-days countdown (PR 66, live `8e52f61`)
- Result: PASS (read-only check as Owner; 0 saving calls; 0 page errors). Migration ran; server healthy.
- Live: free-days watch 200 with 0 items; 0 containers have free days; container box shows 'Not set'; New container and Edit boxes present; phone OK.
- Countdown, labels and dashboard line seen only in preview with made-up numbers inside the test browser.
- Not tested live: a real countdown, non-Admin refusal, free-days notifications.
- Evidence: `docs/evidence/2026-12-31-feature-batch3-live-check.json`.

## 2026-12-31 23:38 WAT - Feature Batch 4 planned vs paid + client summary (PR 67, live `8f5875d`)
- Result: PASS (read-only check as Owner; 0 saving calls; 0 page errors).
- Client view sums to container view (39 jobs, planned N9,778,608.50, paid N9,714,026.50); months sum to paid total; RT1225 Steady Importers planned N2,638,000 matches; over-plan flags match report; statement opens for the right client.
- Not tested live: client page for a user without price access (unit-tested).
- Evidence: `docs/evidence/2026-12-31-feature-batch4-live-check.json`.

## 2027-01-01 15:02 WAT - Feature Batch 5 monthly owner pack (PR 68 + 69, live `4abf7e9`)
- Result: PASS (read-only check as Owner; 0 saving calls; 0 page errors).
- December 2026 pack: all money figures equal P&L, Cash Flow and Invoice Aging; jobs 17 entered / 10 delivered / 25 open match a hand count; 1 A4 page.
- Found and fixed: raw stage codes in Slowest jobs (PR 69).
- Not tested live: Admin refused; free-day overruns with real free days (unit-tested).
- Evidence: `docs/evidence/2027-01-01-feature-batch5-live-check.json`.
