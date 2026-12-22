# Full Live Test Report (started 2026-12-21, finished 2026-12-22)

Site: https://donclimaxmanagementapp.com (live, test data only). Release under test: `5f6caa1`.
Plan and every step's result: `docs/FULL_E2E_TEST_PLAN_2026-12-21.md`.
Faults to fix: `docs/FIX_LIST_FROM_TESTS_2026-12-21.md` (32 items). No code was changed during the test.
Email, WhatsApp and AI were left out on purpose (owner decision) and are tested later.

## Result in one line

91 steps: **84 PASS, 4 FAIL, 2 BLOCKED, 1 not done.**

## The 4 FAILs (kept for fixing)

| Step | What went wrong | Fix |
| --- | --- | --- |
| 8 | Branch Settings page shows "No branch assigned" for the Owner | 3 |
| 42 | A fully released job cannot reach Gate-In without an Admin moving it | 17 (+19) |
| 52 | Duty paid on the Duty page is not counted as paid out on the container money summary; staff view shows customs twice | 26, 27 |
| 81 | Disbursement reconciliation budget is wrong (620,010 instead of 370,000) | 29 |

## BLOCKED and not done

- **Steps 68-69 BLOCKED:** posting to the accounting book needs two different accounting users, and there is no screen to give a user accounting rights (fix 28). **Retest steps 68-73 when fix 28 is built** (also written in the START HERE box).
- **Step 67 not done:** Lagos opening balances were already set and verified on 14 Oct 2026 (one per branch).

## Most important faults to fix first (High)

1. Fix 26: duty paid not counted as paid out (wrong profit/cash figures on the container page).
2. Fix 29: reconciliation budget wrong.
3. Fix 17: jobs stuck before Gate-In.
4. Fix 28: no screen to give accounting rights.
5. Fix 1: prints show made-up company names (needs Don Climax company details).

## Owner decisions still open

- Fix 14: may operations staff see container prices?
- Fix 18: should a bank payment be refused when the bank would go below zero?
- Company details (name, address, logo, bank details) for printed papers (fix 1).
- Extra test deposit id 7 (50,000, same reference as id 8): keep or delete?
- Old test user "CLAUDE TEST Operations Staff" (id 18): keep or turn off?

## What was proven to work (summary)

Branches and users (create, edit, desks, turn off/on, branch-admin limits); banks (add funds, transfer, duplicate reference refused); settings and client; containers (form, CSV upload, edit, print); the whole desk journey from registration to empty return with a full history; duty payment, reversal and re-payment; container payments; section approve/reject; invoices with VAT, part and full payment, client deposit applied; credit note; write-off; overhead expense; receivables and aging; P&L (matches paper exactly), cash flow (matches the bank), VAT summary, client statement, branch comparison; page and data access for every desk; phone-size screens; counts after the test equal counts before plus what was added.

## Every test record left in the app (all marked FULLTEST / FT1221)

| Kind | Records | State now |
| --- | --- | --- |
| Branches | 4 FULLTEST-20261221 Branch One (code FT1221A), 5 Branch Two (FT1221B) | Turned off |
| Users | 19 ft.badmin, 20 ft.docs, 21 ft.accounts, 22 ft.ops, 23 ft.tmanager, 24 ft.delivery, 25 ft.security (all @example.com) | Turned off |
| Banks (Lagos) | 7 FULLTEST-20261221 Bank One (478,749.50), 8 Bank Two (5,000.50) | Active |
| Bank moves | Fund additions FT1221-DEP-001 (50,000), FT1221-DEP-002 (600,000); transfer FT1221-TRF-001 (12,500.50) | Kept |
| Client | 13 FULLTEST-20261221 Client (Lagos) | Active |
| Containers | 41 FTCU1221001 (closed), 42 FTCU1221002, plus CSV FTCU1221003 and FTCU1221004 | Kept |
| Duty | Payments FT1221-DUTY-001 (reversed by FT1221-DUTYREV-001) and FT1221-DUTY-002 on container 41 | Kept |
| Container payments | 5 shipping 80,000 (FT1221-SHIP-001), 6 terminal 40,000 (FT1221-TERM-001) | Kept |
| Approvals | Container 41: shipping approved, terminal rejected | Kept |
| Invoices | 24 INV-202612-001 (161,250, paid), 25 INV-202612-002 (150,000, written off) | Kept |
| Receipts | FT1221-RCPT-001 (61,250), FT1221-RCPT-002 (50,000) | Kept |
| Client deposits | 8 FT1221-DEPO-001 (applied to invoice 24), 7 FT1221-DEPO-001 duplicate (unused) | Kept; 7 awaits owner |
| Credit note | 7 CN-202612-001 (20,000) | Kept |
| Overhead | 17 OHE-17 office expense 7,500 paid from Bank Two; 16 bad-debt record 130,000 (from the write-off) | Kept |
| Settings | Container aging thresholds changed and restored to 7, 7, 30, 60, 90 | Restored |

Nothing was posted to the TEST ONLY accounting book (blocked, see above). It is unchanged: Dr = Cr 13,347.34, closing 10,905.
