# Feature Batch 3: Free-Days Countdown (APPROVED and LIVE, PR 66)

Owner said "Plan Batch 3" (2026-12-31). Code and live data checked read-only as Owner.
Part of `docs/FEATURE_PLAN_A_TO_Z_2026-12-30.md` (N1).

## What already exists (keep it)
- **Custody days** from gate-in to empty return (`lifespanDays` in `api-server/src/routes/containers.ts`),
  shown as "Custody: Nd" on the Delivery desk and in Reports, with fixed warnings at 14 and 21 days.
- **Empty return due date**, typed by hand on the job page (Delivery Execution), with an
  "Empty container return overdue" alert in Notifications once the date has passed.
- **Demurrage** only as a cost line typed after it happens (terminal charges).
- **Missing:** no free-days numbers anywhere, no "days left" countdown, no warning *before* charges
  start, no shipping line field on a job.

## Live data (39 containers, 2026-12-31)
- ETA: 20 have it; vessel berthing confirmed: 4; gate-in: 14; gate-out: 13; empty return due: 10;
  empty returned: 13. So the countdown must work from whichever start date a job has.

## Plan
**Two clocks per container**
1. **Shipping line free days (demurrage):** starts when the vessel berths (berthing date; ETA if not
   confirmed yet), stops when the empty is returned. Last free day = start + free days - 1.
2. **Terminal free days (storage):** starts at gate-in, stops at gate-out.
- "Days left" in whole Lagos days (same rule as Batch 2). Green above 7 days, amber 4-7, **red 3 or
  fewer**, and "N days over" after the last free day.

**Where you set the numbers**
- Settings: two defaults, "Shipping line free days" and "Terminal free days".
- Each container: can change its own numbers (Admin, in Edit container details), for a client with
  a special deal.
- Database: 2 new optional number columns on containers (added safely, like earlier migrations; empty
  means "use the default"). No other table changes.

**Where you see it**
- Container page: a "Free days" box next to Time per desk, showing both clocks, last free day and
  days left.
- Containers list and Delivery/Gate desks: a small "5d left" / "2d over" chip.
- Dashboard "Needs your attention": "N containers running out of free days (3 days or fewer or
  already over)" with a link to the list.
- Notifications: an alert when a container reaches 3 days left, and when it goes over.
- If "Empty return due" is blank, the app shows the shipping-line last free day there as a
  suggestion; staff can still type their own date.

## Owner questions
1. **The real free-day numbers.** How many free days do your shipping lines usually give (from vessel
   arrival), and how many does the bonded terminal give (from gate-in)? Until you say, I will set both
   defaults to 0 = "not set", so no false warnings appear, and you fill them in Settings.
2. **One default for all, or per shipping line?** Recommended now: one default plus a change per
   container. A shipping-line list (Maersk, MSC, CMA CGM ...) means adding a shipping line to every
   job, so it is better as a later step.
3. **Money estimate?** Showing "about NX demurrage so far" needs each line's daily rate. Recommended:
   leave for later; days are enough to act on.

## Tests
- Unit tests for the clock (start from berthing or ETA, stop on return, last free day, days over,
  Lagos days, numbers not set).
- Typecheck, build, all server tests; migration tested so existing containers keep working.
- Preview against live data, read-only, with test numbers only in the browser; live check after
  going live without saving anything.

## Owner idea and revised plan (2026-12-31 16:55 WAT)
Owner: each shipping line and terminal has its own free days, so type them **when the container is
entered**. Agreed; this replaces the Settings defaults.
- New container form (`components/containers/new-container-dialog.tsx`): 2 optional boxes,
  "Shipping line free days" and "Terminal free days".
- Edit container details: same 2 boxes, to fill or correct later.
- Upload Data (spreadsheet): 2 optional columns.
- Empty box = no countdown for that container (no false warnings).
- No Settings defaults and no shipping-line list.
- Proposed: only Admin (or the person who entered the job) can change the numbers afterwards; each
  change is kept in the audit trail.
- Everything else as above (two clocks, colours, container box, chips, dashboard line, notifications).
- Owner questions 1 and 2 are answered by this; question 3 (money estimate) stays "later" unless the
  owner says otherwise.

## Built (2026-12-31)
- Live in PR 66 (`8e52f61`), as revised with the owner's idea.
- Difference: containers have no 'created by' field, so changing a set number is Admin-only (the creator cannot be checked).
- No money estimate (left for later, as recommended).
