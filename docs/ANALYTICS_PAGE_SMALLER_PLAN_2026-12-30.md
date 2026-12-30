# Analytics Page Smaller: Plan (APPROVED and LIVE, PR 61)

Owner asked 2026-12-30: "Make the Analytics page cards smaller too". Read-only check of the
live page as Owner (laptop 1366x768, 0 page errors). The top 5 number boxes were already
made smaller in Tidy Part 4C (PR 58). Looks only: no figure or chart data changes.

## Today
- Whole page about 2750 px tall (about 3.5 laptop screens).
- Second row of 4 number boxes is 93 px (the first row is 76 px): they do not match.
- Chart boxes 358-418 px tall, with wide empty padding.
- Loss-Making Containers list 710 px: each container takes 2 lines.
- Staff Productivity 710 px: staff names wrap onto 2-4 lines and the last column ("Rejected")
  is cut off on a laptop.

## Plan
1. Second row of number boxes the same size as the first (76 px), with the small note in
   one line (full text on hover).
2. Chart boxes: less padding, charts about 220 px tall (was 260-320 px).
3. Loss-Making Containers: one line per container (container, customer, revenue, loss),
   about 32 px per line.
4. Staff Productivity: one line per staff member, names shortened with the full name on
   hover, and all columns fit on a laptop.

Expected: page about 2750 to about 1900 px.
