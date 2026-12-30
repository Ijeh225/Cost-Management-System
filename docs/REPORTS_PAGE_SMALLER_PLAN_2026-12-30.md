# Reports Page Smaller: Plan (APPROVED and LIVE, PR 59)

Owner asked 2026-12-30: "Make the Reports page cards smaller too". Read-only check of the
live page (laptop 1366x768, Owner, 0 page errors). Looks only: no figure, filter, export
or permission change.

## Today
- Filter box 154 px (a "Filters" title line, then the inputs).
- Four number boxes 91 px each.
- The container table starts about 498 px down; rows 49 px (container + BL on two lines,
  some status labels on two lines); 5 containers on screen.
- Client Report rows 55 px, Monthly Summary 45 px, Operations/Financial tables 41 px,
  their inner number boxes 91 px.

## Plan
1. Filters on one line (Status, From, To, Branch, Apply, reset), no title line: about 56 px.
2. Number boxes about 58 px: title, then the figure and its short note.
3. Tabs and the All / Profitable / Loss-making / Outstanding duty / Closed chips smaller.
4. Container table one line per container (about 34 px): BL on hover over the container
   number, status label kept to one line, short date (e.g. 7 Sep 26), short column titles
   ("Cost", "Gross profit", "Unpaid duty") with the full title on hover.
5. Client Report, Monthly Summary, Operations and Financial: rows about 34 px and their
   number boxes about 58 px, with less padding around each section.

Expected: the container table starts about 330 px down and about 12 containers fit on a
laptop screen (was 5). Exports (CSV, Excel, PDF) and print stay the same.
