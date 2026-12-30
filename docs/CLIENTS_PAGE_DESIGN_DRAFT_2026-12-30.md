# Clients page design draft (2026-12-30)

Status: BUILT and LIVE as "Option A + B with a switch" (owner choice), PR 51, live `e40e9b5`.

The owner asked for another style after the first plan (smaller cards). Both drafts were
drawn on the live `/clients` page in a test browser only, with the real client list
(18 test clients). Nothing was saved and the app was not changed.

Today: cards about 235 px tall, 3 per row, 6 clients on a laptop screen, 17 of 18 names cut short.

## Option A: smaller cards (`docs/evidence/CLIENTS_draft_option_A_cards.png`)
- Icon beside the name; branch label and money owed on the next line.
- Contact person and phone on one line; email and place on one line.
- About 115 px per card, 3 per row (4 on wide screens), 12 clients on a laptop screen.
- Good for: reading each client at a glance; works the same on phones.

## Option B: list, one line per client (`docs/evidence/CLIENTS_draft_option_B_list.png`)
- Columns: Client, Branch, Contact, Phone, Email, Place, Owed.
- About 35 px per row, 14 clients on a laptop screen; most names show in full.
- Good for: scanning and comparing many clients, like a spreadsheet.
- On phones the list is too wide, so phones would show Option A cards instead.

## Option A + B with a switch
- Like the Operations page: a Cards/List switch that remembers your choice.

In every option: search, Add Client (and bulk upload), admin delete, and tapping a client
to open it stay the same. The client list does not include container counts today, so
neither option shows them.
