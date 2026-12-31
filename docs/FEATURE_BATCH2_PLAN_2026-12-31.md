# Feature Batch 2: Time per Desk + Phone-Friendly Desks (APPROVED and LIVE, PR 65)

Owner said "Plan Batch 2" (2026-12-31). Live pages and code checked read-only as Owner
(0 page errors). Part of `docs/FEATURE_PLAN_A_TO_Z_2026-12-30.md` (C4 + C5).

## What the check found
- **Analytics already has a "Stage Turnaround (avg days)" chart**
  (`api-server/src/routes/analytics.ts`). But it measures the desks as if they run one after
  another (Documentation, then Customs, then Shipping...). In this app, Transire, Shipping,
  Terminal and Pull-Out run **side by side** (the dashboard says so), so those averages can
  mislead. It also starts Documentation from the day the job was typed in.
- **The container page has no "time per desk" view.** Each desk's release date is saved
  (PAAR, Transire, DO, TDO, Pull-Out, Release, Delivery, Empty return) but not shown as days.
- **Phone (390 px wide), desks:**
  - **Gate:** the log is a wide table, so columns are cut off on the right; 32 controls are
    smaller than a finger (date boxes 28 px tall, small icon buttons 20x20).
  - **Delivery:** a "Quick Start" help box fills the top of the screen; Expenses buttons 26 px.
  - **Documentation:** tab buttons 31 px.
  - Transire, Shipping, Terminal, Pull-Out: already fine on a phone.

## Plan
**Part A - "Time per desk" on the container page (new)**
- A small strip: each desk with its release date and how many days it took, counted from
  the day the container was verified (when the desks start). A desk not finished shows
  "waiting N days". Amber when past the expected date staff entered; red when the job is on
  hold. Whole calendar days in Lagos time (the PR 63 rule), from one shared helper.
- Uses dates the app already saves. Nothing new is saved.

**Part B - Fix the Analytics "Stage Turnaround" chart (change to a working module)**
- Measure each desk the same way as Part A (from verification to that desk's release),
  instead of one-after-another. Same chart, same place; the numbers become correct for desks
  that run side by side. A one-line note under the chart says how it is counted.

**Part C - Phone-friendly desks**
- Gate: on a phone, each container becomes a card (container, customer, size, status) with
  big "Gate-In" / "Gate-Out" buttons; the date filter stacks; nothing cut off. Laptop table
  unchanged.
- Delivery: the Quick Start box folds to one line on a phone (tap to open); Expenses buttons
  at least 36 px.
- Documentation: tab buttons at least 36 px.
- Desk date boxes (Gate and the shared desk form): a "Today" button beside each date.
- Laptop layouts stay as they are.

## Owner questions
1. Count desk days from **verification** (recommended) or from the day the job was typed in?
2. OK to change the existing Analytics chart in Part B? (Recommended: yes; wrong numbers mislead.)

## Tests
- Unit tests for the day-count helper (same day = 0, across midnight, Lagos vs UTC, missing
  dates) and for the new Analytics desk averages.
- Typecheck, build, all server tests.
- Preview against live data, read-only: container strip on 3 containers matches their saved
  dates by hand; Analytics chart numbers checked by hand; desks at 390 px: no sideways
  scroll, no control smaller than 36 px on Gate/Delivery/Documentation. Nothing is saved on
  the live site (Gate-In/Gate-Out are not pressed).

## Built (2026-12-31)
- Owner chose: count from verification; fix the Analytics chart.
- Live in PR 65 (`e8bdad0`). Differences from plan: no red 'on hold' colour; Today buttons went on actual release dates (Documentation PAAR release, Terminal release) and the Gate filter, because the shared desk form only has an expected date.
