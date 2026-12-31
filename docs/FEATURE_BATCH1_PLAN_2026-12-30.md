# Feature Batch 1: Approve Several at Once + Owner Today (APPROVED and LIVE, PR 64)

Owner said "Start Batch 1" (2026-12-30). Live pages and code checked read-only as Owner
(0 page errors). Part of `docs/FEATURE_PLAN_A_TO_Z_2026-12-30.md`.

## What the check found
- The dashboard (and My Tasks) already has a "Needs your attention" list
  (`components/dashboard/today-panel.tsx`). It already shows: containers waiting for
  verification, cost sections waiting for approval, money past its due date
  (N2,618,000.00, 4 invoices on 30 Dec), and smart alerts such as late next actions and high
  costs. So a separate "Owner today" strip would repeat it.
- What it does NOT show: **payments waiting for MD approval** (2 on the live site now) and
  **approved payments due today or late** (3 approved, not yet paid).
- Approvals page: only cost sections, approved one by one (0 waiting now).
- Payment Schedule: MD approves each payment one by one (2 waiting now).

## Changed plan (no repeats)
1. **"Needs your attention" gets 2 new lines** (dashboard and My Tasks):
   - "N payments waiting for your approval (N total)" -> Payment Schedule, filtered to
     waiting. Shown only to people who may approve payments (MD approval access).
   - "N approved payments due today or late (N total)" -> Payment Schedule. Shown to people
     who may approve or pay.
   This replaces the separate strip (C3).
2. **Approve several at once (C2)**:
   - Approvals page: a tick box on each waiting section, "Select all", and "Approve selected
     (n)". Reject stays one by one (it needs a reason).
   - Payment Schedule: for MD approvers, a tick box on each payment waiting for approval and
     "Approve selected (n)". A confirm box lists each payment and the total money before
     anything happens. Partial approval and reject stay one by one.
   - Each tick runs the same approve action used today, one after another, so every current
     check (who may approve, branch, status) still applies. At the end a short list says
     which were approved and which were refused, with the reason.
3. No server or database change. No change to who may approve.

## Tests
- Typecheck, build, all server tests.
- Preview against live data, read-only: tick boxes, "Select all", the confirm box with the
  right total, then Cancel (nothing is approved on the live site by me).
- The new attention lines show the right counts (2 waiting, 3 approved not paid on 30 Dec)
  and link to the right place; Branch Admin sees only their branch.
- Approving itself uses the existing, already tested approve actions. The owner may try a
  real bulk approval on test payments after it goes live.
