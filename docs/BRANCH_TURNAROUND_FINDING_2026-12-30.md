# Branch Comparison: "-0.8 days" Turnaround (Finding and Fix: LIVE, PR 63)

Owner asked 2026-12-30: "Yes, look into it". Read-only check of code and live data as
Owner. Nothing changed.

## What turnaround means
Days from a container's gate-in date to its delivery date, averaged per branch
(`artifacts/api-server/src/routes/reports.ts`, Branch Comparison, about line 2537).

## What was found
- 11 Lagos test containers have both dates (RTCU1225001-009, FTCU1222001, S12Q2610141).
  All were gated in and delivered on the same day.
- The gate-in date is saved with the exact time it was typed (for example 25 Dec, 22:48
  Lagos time). The delivery date is saved as the day only, which the computer reads as the
  very start of that day (midnight).
- So "delivered at midnight, gated in at 22:48 the same day" looks like delivery happened
  about 0.9 days **before** gate-in. The average of these is -0.8 days.
- The data is not wrong. The sum is wrong: it mixes a date-with-time and a date-only.
- The Analytics page does not have this problem: it counts whole calendar days and never
  goes below 0, so the same containers show 0 days there.

## Fix (owner approved "Proceed"; LIVE in PR 63, Lagos now 0.0d)
Make Branch Comparison count turnaround the same way as Analytics: whole calendar days
between the gate-in day and the delivery day, never below 0. Same-day jobs then show
0 days, a next-day delivery shows 1 day, and so on. No saved data changes. Test: build,
check the Lagos branch shows 0.0d on the preview against live data, then go live and check.
