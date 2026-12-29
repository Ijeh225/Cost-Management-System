# Draft: More room for containers on the Operations page (2026-12-29)

**Status: BUILT (owner said "Yes, build both with the switch", 2026-12-29). Stage filter kept and now shows counts.**

## The problem (measured live on a 1366 x 768 laptop screen)

- The container area is only about 320 pixels tall. About 1½ cards fit in each column.
- Each card is 173 pixels tall. "Assigned", "Owner" and "No next action set" each
  use a whole line.
- Three bars of buttons sit above the containers (title, search with stage buttons,
  the "Active" chips), plus a note bar below. Together they take most of the height.
- There are 12 columns of 224 pixels, empty stages included, so you scroll sideways a lot.

## Option A: tidy board (picture: docs/evidence/OPS_design_option_A.png)

- One row of stage buttons that also shows each count and warns on stuck stages.
  This replaces the separate "Active" bar.
- Smaller cards: container number and days, the customer, then one small line
  "person · next action". About 5 to 6 cards fit in each column.
- Empty stages are hidden. The colour note becomes one small line under the buttons.
- The board uses the whole height of the screen.

## Option B: list (picture: docs/evidence/OPS_design_option_B.png)

- One row per container: Container, B/L, Customer, Stage, Days here, Assigned,
  Next action, Advance.
- The longest-stuck jobs come first. About 15 to 18 jobs fit on a laptop screen.
  Tap a row to open the job.

## Recommended: both, with a Board / List switch

The page remembers your choice on that computer. Phones keep today's stacked cards.
Nothing about money, desks or stages changes. Only the look of this page changes.

The names in the pictures ("Ada", "Bayo", "Chidi" and so on) are sample text only.
