# New Look (UI Upgrade) Build Plan

Status: owner said yes 2026-12-27. **Batch UI-A LIVE** (`3ee8758`, PR 28). **Batch UI-B LIVE** (`7bcf972`, PR 29, checked 2026-12-27 14:07 WAT). **Batch UI-C LIVE** (`8894a36`, PR 30, checked 2026-12-27 14:32 WAT). All 3 batches done. **Batch UI-D LIVE** (`9b84102`, PR 31, 2026-12-27 16:22 WAT): phone fixes for overlapping words and numbers. **Batch UI-E LIVE** (`43391ec`, PR 32, 2026-12-27 19:49 WAT): back arrow goes back to where you came from. **Batch UI-F LIVE** (`c3d3dec`, PR 33, 2026-12-27 20:27 WAT): plain words on every page. **Money tab LIVE** (`b44b360`, PR 34, 2026-12-27 20:57 WAT): phone Money button opens Banks.
Written 2026-12-27 (WAT). Drafts: private canvas https://claude.ai/artifact/MnoTqjdsvfxCM5LVfvmjoG

## What the owner decided

- Look 1 **Glass** is the default theme for everyone.
- Clean light, Modern dark and Warm professional are extra themes anyone can pick.
- The long menu (38 lines for the Owner) becomes **7 folders**: Home, Jobs, Desks,
  Customers & money, Accounting books, Reports, Admin.
- A small search box (Ctrl K) and a bell at the top.
- The change covers **every page**, not only the dashboard.

## Safety rules for this work

1. **Looks only.** No change to the server, the database, money rules or who-can-see-what.
   Every permission check in the menu stays exactly as it is today.
2. **Every page stays.** Nothing is removed. Every page keeps its address (link).
3. **Printed pages stay white** (invoices, reports, statements, container sheets).
4. **Test markers (`data-testid`) stay**, so the existing checks keep working.
5. **Easy to undo.** Each batch goes live as one pull request. If something looks wrong,
   that one pull request can be reversed.
6. Each person's theme choice is saved on their own device (like today's light/dark switch).
   Old choices carry over: today's "dark" becomes Glass, and "light" becomes Clean light.

## What I checked in the code (read only)

| Part | Where it is today | Size |
|---|---|---|
| Colours for the whole app | `artifacts/cost-analysis/src/index.css` (dark + light sets) | 308 lines |
| Theme switch (dark/light) | `src/components/layout/theme-provider.tsx`, button in `app-sidebar.tsx` | 41 lines |
| Menu | `src/components/layout/app-sidebar.tsx` | 327 lines, 38 Owner lines |
| Page frame and top bar | `src/components/layout/app-layout.tsx` | 105 lines |
| Search (already has Ctrl K) | `src/components/layout/global-search.tsx` | 330 lines |
| Shared parts (buttons, tables, cards, forms) | `src/components/ui/` | 56 files |
| Pages | `src/pages/` | 67 page files |
| Pages with hard-set grey/white colours | outside print pages | 23 files |
| Status colours (amber, green, red, blue text and boxes) | across pages | about 900 uses |
| Fonts | `index.html` loads Inter | Space Grotesk to be added for headings and numbers |

**Main risk found:** the status colours (for example `text-amber-400`) were picked for a
dark background. On the light themes (Clean light, Warm) some will be too pale to read.
Batch UI-C fixes this with shared status colours that change with the theme.

## The batches

### Batch UI-A: Theme base, menu and top bar (every page changes at once)
1. **Themes:** add the 4 colour sets to `index.css`. Glass gets the soft coloured glow
   behind the page, see-through cards, and a **darker, more solid panel for tables and
   forms** so numbers stay easy to read.
2. **Theme picker:** replace the dark/light button with "Choose your theme"
   (4 choices, Glass marked Default). Open it from the profile circle at the top.
3. **Menu:** regroup `app-sidebar.tsx` into the 7 folders. The folder for the page you are
   on opens by itself; others show one line with a count. Staff menus keep today's
   job-based rules (for example Delivery sees Home, My desk, Jobs). Notifications move to
   the bell.
4. **Top bar:** page title, small search box (Ctrl K), bell with the unread count,
   profile circle (theme, sign out).
5. **Login page** in Glass.

### Batch UI-B: Dashboard and phone
1. **Dashboard:** greeting, 4 number boxes, "Needs your attention" list, "Where the jobs
   are" bars, "Money in the banks". It uses only information the app already gives
   (dashboard numbers, approvals, posting queue, overdue invoices, pipeline, banks).
   Bank and money parts show only to people who may see money today.
2. **Phone:** a bottom bar (Home, Jobs, Money, Books, More) shown only to the menus each
   person may use; bigger touch targets.

### Batch UI-C: Page-by-page tidy-up (all 67 page files)
1. Add shared status colours (good, warning, danger, info) that read well in all 4 themes,
   and swap the hard-set ones over.
2. Fix the 23 files with hard-set grey/white colours.
3. Go group by group, checking each page in all 4 themes:
   - Jobs: operations, documentation, containers (list, details, upload), pipeline,
     approvals, my tasks, notifications;
   - Desks: transire, shipping, terminal ops, terminal manager, pull-out, delivery,
     accounts workspace, gate security;
   - Customers & money: clients, invoices, credit notes, accounts receivable, duty payments,
     payment schedule, container payments, overhead expenses, banks;
   - Accounting books: posting, ledger, trial balance, balance sheet, management accounts,
     statement of affairs, manual journals, opening balances, VAT, access;
   - Reports, analytics, branch comparison;
   - Admin: users, branches, settings, branch settings, AI assistant (still on hold), setup,
     not-found page.
4. Print pages: check only that they still print white.

## How each batch is checked

1. Type check, build, 519 unit tests and 208 database tests must all still pass.
2. Automatic screenshots of the main pages in **all 4 themes**, on a computer and on a
   phone, checked for unreadable text (contrast) and broken layout.
3. Go live (pull request, merge, wait for Railway, health check).
4. Live check as the Owner and as 3 staff users (switched on only for the test, then off):
   menu folders, search, bell, theme picker, and each page group.
5. Screenshots saved in `docs/evidence/`, records updated (`PROJECT_STATE.md`, session
   summary, registers).

## Order and stopping points

UI-A, then UI-B, then UI-C. After each batch goes live I show you screenshots. You can say
"stop" or "change this" before the next batch starts.

## Not in this plan (kept for later, only if you ask)

The smart features (late-job warning, return countdown, payment reminder drafts, bank
statement matching, profit check before invoicing, morning summary) are a separate plan.
Email, WhatsApp and AI stay on hold.
