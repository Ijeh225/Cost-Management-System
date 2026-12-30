# Page tidy survey (2026-12-29)

Status: APPROVED (owner: "Yes tidy all 11"). Part 1 LIVE (854b7f9, PR 48). Part 2 LIVE (6fef264, PR 49). Part 3 LIVE (ad3d4d2, PR 50). All 11 pages DONE.

The owner asked: "look at the pages that we have and tidy them; tidy the ones that are not."
This was checked read-only on the live app as Owner (All branches) on a laptop
(1366x768) and a phone (390 wide). All 31 pages that had not been tidied yet were measured.
Result: 0 page errors and no page scrolls sideways. Pictures: `docs/evidence/PAGE_SURVEY_sheet1-3.png`.

Already tidied this session (not in this list): Operations, Containers, Pipeline Board,
Approval Queue, Documentation, and the 7 desks.

## Needs tidying (11 pages)

| # | Page | What is untidy today | Plan |
|---|---|---|---|
| 1 | Gate Security (`/gate`) | Gate Log rows 89 px; dates wrap to 3 lines ("25 Dec 2026, / 09:49:53 / pm") | Short dates (25 Dec 09:49) on one line; tighter rows (target ~48 px) |
| 2 | Duty Payments (`/duty-payments`) | Rows 79 px; customer and B/L wrap to 3 lines | Customer and B/L on one line, cut with full text on hover; tighter rows (~48 px) |
| 3 | Accounts Receivable (`/accounts-receivable`) | Rows 128 px; client name wraps to 4 lines; top money boxes break numbers ("N4,135,2 / 50.00") | Wider client column on one line; money boxes never break a number; rows ~48 px |
| 4 | Branches (`/settings/branches`) | Rows 134 px; branch name wraps to 4 lines; last column cut off | Name on one line; columns that fit the screen; rows ~56 px |
| 5 | User Management (`/users`) | Rows 71 px; right columns cut off (Created) | Columns that fit the screen; rows ~52 px |
| 6 | Reports (`/reports`) | 199 rows at 92 px; columns cut off, table scrolls inside | Fold columns like the Containers page; rows ~56 px |
| 7 | Notifications (`/notifications`) | 74 alert cards at 98 px each | One line per alert (title, message cut, time); ~52 px |
| 8 | Payment Schedule (`/payment-schedules`) | Each schedule card about 237 px (434 on phone) | Smaller cards: name, chips and figures on fewer lines (~120 px) |
| 9 | Invoices (`/invoices`) | Money boxes stacked 2 wide and tall; list rows 86 px | Money boxes in one row; rows ~56 px |
| 10 | Bank Management (`/banks`) | Page sits in a narrow middle strip; bank cards 80 px | Use the free width; tighter bank rows (~56 px) |
| 11 | Overhead Expenses (`/overhead-expenses`) | Page sits in a narrow middle strip; expense cards tall | Use the free width; tighter expense rows |

All buttons, forms, filters, downloads and what each page does stay the same. Only size and layout change.

## Looks fine, leave as is (20 pages)

Dashboard, My Tasks, Clients, Container Payments, Upload Data, Analytics, Branch Comparison,
System Settings, Branch Settings, the 10 Accounting books pages (forms and reports), and
the AI Assistant (owner: leave the AI page).

## How it would be built

In 3 parts, each tested, put live and checked on its own:
- Part 1: Gate, Duty Payments, Accounts Receivable, Notifications.
- Part 2: Branches, User Management, Reports.
- Part 3: Payment Schedule, Invoices, Banks, Overhead Expenses.
