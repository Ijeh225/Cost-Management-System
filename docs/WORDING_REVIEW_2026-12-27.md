# Wording Review: every page (2026-12-27)

Recorded 2026-12-27 20:08 WAT. Owner asked for this after the My Tasks page: "They are saying...
nonsense that doesn't rhyme with what we are doing." My earlier review checked
whether pages **work**; it did not read the **words** as staff will read them.
This review does.

How it was done: signed in as Owner on the live app, opened all 50 pages and every
tab on them, and collected every sentence of 5 words or more (694 lines; full list:
`docs/evidence/WORDING_all_pages_text_2026-12-27.txt`). Test-data lines (test
clients, test notes) were set aside: they go away with the test-data clean-up.

**Status: DONE and LIVE** (`c3d3dec`, PR 33, 2026-12-27 20:27 WAT). Owner said yes. AI Assistant page and AI Governance tab left as they are: owner decided 2026-12-27 20:45 WAT to leave the AI page for now.

## The rule we will use
1. Say what the page is for, in the words of a clearing and forwarding office.
2. One short line at the top. No warnings about what the page is *not*.
3. No computer words: snapshot, native, ledger head, scope, accrual, migrated,
   permission-scoped, OCR, tokens, server clock, stage action codes.
4. Long accounting notes: fold under a "More detail" link, never on top.
5. Show names, not "user # 1".

## Worst pages (fix first)

### My Tasks (/my-tasks)
| Now says | Plain words |
|---|---|
| Your assigned task records, ordered by overdue work, today, undated work and upcoming work, then priority. | Your to-do list. Late jobs first, then today's, then the rest. |
| Dates use Africa/Lagos (WAT)... Department owner names do not automatically assign tasks. | (remove) |
| My department workspace (for Owner) | Operations Board (Owner) / My desk (staff) |
| No recorded blockers only (verify readiness in the workspace) | (remove the tick box) |
| No open tasks assigned to you in this branch scope. This does not mean all jobs are complete. | No tasks for you. To give someone a task, open a container and use its Tasks tab. |
| Snapshot 27/12/2026, 20:04:38 WAT. Updates automatically every minute; task changes keep the same task ID. | Updated 8:04 pm |
Plus: hide search and filter buttons when there are no tasks; for Owner/Admin add
"Waiting for you" (same list as Home "Needs your attention").

### Container page (/containers/:id)
| Now says | Plain words |
|---|---|
| A shared snapshot. Manage changes in the existing workspace controls. | (remove) |
| Visit # 52 \| B/L | Job 52 · B/L |
| A workflow stage is not a physical location. | (remove) |
| Not counted as physically in terminal | Not yet inside the terminal |
| No next action recorded. Open the existing Stage Control to set it. | No next step set yet. |
| 4 unfinished department milestone(s) have no recorded owner. Owner names are not task assignments. | 4 desks have nobody named in charge yet. |
| These govern final progression, not permission to perform every parallel department task. Existing workspace controls remain authoritative. | (remove) |
| Assigned follow-ups / No open task records. This does not mean the job is complete. | Tasks / No tasks on this job. |
| Linked invoices show their full value, which may cover multiple containers. Do not add these values across visits. | One invoice can cover more than one container; its full amount is shown. |
| Budgets and actual paid costs belong to this visit only. Each linked invoice is shown once at its FULL invoice value... | (remove; same as the line above) |
| Not configured: an upload is not a reviewed checklist. | (remove) |
| Applies to this container visit only. Reviews do not release jobs or approve payments. Expiry uses Lagos dates. | (remove) |
| ...Versions are retained, never silently replaced. Local English OCR: up to 6 scanned PDF pages or 12MP images. | PDF, pictures, Excel or Word, up to 20 MB. |
| Stage action: update_stage_owner for Transire | Transire: person in charge changed |

### Home / Dashboard (/)
| Now says | Plain words |
|---|---|
| Native accounting dashboard and management reports (posted ledger; separate approved setup) | Accounting books (separate set-up) |
| Accrual revenue from issued invoices, less actual paid container costs and actual paid overhead... | Money invoiced, minus container costs and office costs paid. |
| Credit notes reduce proportional net sales... / Standalone cash payments remain in Bank... / Revenue is Accrual, net of dated credit notes... | Move under "More detail" |
| Accrual Revenue, Actual Costs and Net Profit | Invoiced, Paid Costs and Profit |

### Users (/users)
| Now says | Plain words |
|---|---|
| Access profiles are now the only source of permission checks. Historical role fields are retained only as recovery data and cannot grant access. | (remove: this was a note for the developer) |
| 10 / 10 active profiles migrated · All accounts have valid modern access profiles. | (remove) |
| staff \| operations \| Shipping | Staff · Shipping desk |

### Settings (/settings)
| Now says | Plain words |
|---|---|
| General tab: "There are no general settings to configure yet..." | (hide the empty tab) |
| Notifications tab: "Notification preferences will appear here when they become configurable..." | (hide the empty tab) |
| The server will automatically send the digest... Runs every 60 seconds on the server clock. | The summary email is sent at the time you choose. |
| AI Governance tab (token prices, OpenAI kill switch, test library) | Owner to decide: hide while AI is on hold (see below) |

### AI Assistant page (/ai-assistant)
Whole page is about an AI helper that is **on hold**, with words like
"permission-scoped read tools", "natural-language routing", "immutable snapshot".
**Owner to decide:** hide the AI Assistant page and the AI Governance settings tab
until AI is switched on (nothing deleted; they come back when AI starts).

## Accounting and report pages (plain the top line, fold the rest)
| Page | Now says | Plain words |
|---|---|---|
| General Ledger | Read-only posted native accounting. Existing Financial Ledger and operational dashboards remain separate. | Every entry in the accounting book, account by account. |
| General Ledger, Trial Balance, Balance Sheet, Management Accounts | Displayed figures use the applied snapshot shown in the report header, not unapplied field edits... | Press "Apply" to update the figures. |
| Statement of Affairs | Dated asset and liability valuations, supporting evidence and independent review. Separate from the posted Balance Sheet. | What the business owns and owes on a date, with proof. |
| Statement of Affairs, Opening Balances, VAT, Journals | Select one authorised book and branch. Different company books and locations are not silently consolidated. | Choose a book and a branch. |
| Manual Journals | Evidence-backed draft, review, posting and reversal through the existing accounting engine. | Write a correction entry; someone else checks it before it goes in the book. |
| Opening Balances | Enter and independently verify the complete starting ledger schedule before accounting transactions. | Type the starting balances; someone else checks them. |
| VAT and Direct Expenses | Reviewed tax treatment and separate Duty, Shipping and Terminal ledger heads. | Set VAT and the accounts for duty, shipping and terminal costs. |
| Reports | Operational reports use budgeted container charges and costs. Use the P&L for actual-paid or accrual financial results. | These use the planned charges. For real profit, open Profit and Loss. |
| Reports | Source-linked actual payment, stage-progress, and reconciliation evidence. | Money actually paid, and job progress. |
| Reports | Only dated duty-payment ledger entries are included. Older snapshot balances... | (fold under More detail) |
| Reports | This cash-movement ledger includes original deposits once... | (fold under More detail) |
| Reports | Data-quality checks. These are prompts for review, not accusations or automatic corrections. / ...They are not assumed fraud, debt, or a duplicated payment. | Things to check. / Bank payments with no bank chosen. |
| Reports | Snapshot ₦1.00 · Ledger ₦1.00 (12 rows) + "Historical/unledgered means..." | Old balance ₦1.00 · Payments ₦1.00 (note under More detail) |
| Cash Flow | Internal transfers are excluded in All Banks mode, so this net movement is not a bank-statement closing balance. | Moving money between your own banks is not counted here. |
| Disbursement Reconciliation | Budgeted charge amounts versus actual dated payments. A variance is not an unpaid bill by itself. | Planned cost compared with what was really paid. |
| Branch Comparison | Issued revenue net of dated credit notes, plus separately reported debt recovery income, less actual paid costs recognised by first active invoice... | Invoiced minus costs paid, for each branch. (rest under More detail) |
| Invoices | Summary covers all invoices in your current branch scope. Issued Outstanding excludes drafts, cancelled and written-off invoices and is before client deposits. Draft Value is not a receivable... | Totals for your branch. Drafts are not money owed yet. |

## Smaller pages
| Page | Now says | Plain words |
|---|---|---|
| Container Payments | Log disbursements per section · charges sync live with Breakdown of Charges | Record money paid out for each container. |
| Overhead Expenses | Track costs with partial payment support and bank sync | Record office and running costs, and pay them in parts. |
| Overhead Expenses | Audit evidence only; not payable. | Kept as a record; nothing to pay. |
| Payment Schedule | Submit payment requests for MD approval, payment tracking, and rollover visibility. | Ask the MD to approve a payment, then track it. |
| Payment Schedule | Reviewed by user # 1 | Reviewed by (person's name) |
| Duty Payments | Centralised duty assessment, payments, and balances. | Customs duty for every container: assessed, paid and still owed. |
| Pipeline Board | auto-refreshes every 60s | updates by itself |
| Analytics | Financial performance, cost breakdown, and staff productivity. | How the business is doing: money, costs and staff. |
| Shipping desk | Manage Delivery Order work without moving the whole job away from other departments. | Your Delivery Order (DO) jobs. |
| Transire / Terminal / Pull-out desks | Manage Transire work independently for verified jobs. (and similar) | Your Transire jobs. (and similar) |
| Branches | Manage every bonded terminal branch. Each branch keeps its data fully isolated. | Your branches. Each branch sees only its own work. |

## Fine as they are (no change)
Delivery desk Quick Start, Accounts desk, Gate, Clients, Accounts Receivable,
Banks, Upload, Notifications, Company Profile, Aging settings, Accounting Access
(already rewritten in plain words earlier).

## Proposed build (one batch, words and small layout only)
No money, data or permission change. Same flow as before: draft shown, owner yes,
build, test, go live, check on phone, records.
