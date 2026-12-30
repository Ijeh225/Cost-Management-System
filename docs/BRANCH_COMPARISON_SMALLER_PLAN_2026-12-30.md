# Branch Comparison Page Smaller: Plan (APPROVED and LIVE, PR 62)

Owner asked 2026-12-30: "Make the Branch Comparison page cards smaller too". Read-only check
of the live page as Owner (laptop 1366x768, 0 page errors). The 5 number boxes were already
made smaller in Tidy Part 4C (PR 58, 63 px). Looks only: no figure, sort, export or print
change.

## Today
- Period filter box 154 px (a "Period filter" title line, then the inputs).
- Chart box 382 px.
- Branch table: 11 columns do not fit on a laptop, so Margin %, Avg Turnaround and
  Outstanding AR are hidden off to the right. Branch names wrap onto 2-3 lines and negative
  Net Profit breaks onto 2 lines, so rows are 77-97 px. Column titles take 2 lines.

## Plan
1. Period filter on one line, no title line (From, To, Apply, Reset): about 56 px.
2. Chart box about 280 px (chart a little shorter, less padding).
3. Branch table fits on a laptop with all 11 columns showing: branch names shortened (full
   name on hover), short column titles on one line (full title on hover, sorting kept),
   figures in one line, rows about 34 px.

Expected: the whole table, including Margin %, Turnaround and Outstanding AR, visible
without scrolling sideways; page about 1317 to about 1000 px.
