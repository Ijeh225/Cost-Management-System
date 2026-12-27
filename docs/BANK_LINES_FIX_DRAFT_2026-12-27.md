# Draft: One Ledger Line per Bank (2026-12-27)

**Status: DONE and LIVE** (`f5a7708`, PR 35, 2026-12-27 21:51 WAT). Owner said yes with the 3 recommended answers.

## The problem, in simple words

The books have a separate line for each bank (for example, 1012 for the Zenith bank).
But the money from the Zenith bank went into the general line 1010 "Bank accounts".
So the books cannot show how much is in each bank, and nobody can match the books
against one bank statement.

## Why it happens (checked in the code)

- The app never remembers which ledger line belongs to which bank.
- Each time an accountant prepares a payment for the books, they pick the bank line by
  hand from a long list of every "asset" line. The box only says "Bank #9 ledger head",
  a number, not the bank's name.
- So it is easy to pick the wrong line, and the second accountant has nothing to check
  it against. In the test book, the general line 1010 was picked for bank 9 (journal 121).
- Places: `pages/accounting/source-review.tsx` (the "Bank #… ledger head" box),
  `pages/accounting/tax.tsx` (the settlement box), and on the server
  `lib/accounting-source-mapping.ts`, `lib/accounting-operational-mapping.ts`,
  `lib/native-accounting.ts` (they use whatever line was picked).

## The fix (4 parts)

1. **Link each bank to its own line, once.** A new small table, "Banks and their
   ledger lines", on the Owner's Accounting Access page. It lists every bank in the book's
   branches, by name. The Owner picks one ledger line for each bank and gives a reason.
   It is recorded in the accounting history. Rules:
   - one line per bank;
   - two banks cannot share one line;
   - the line must be an asset line, and not the cash, customers-owe or VAT line;
   - a link cannot be changed once that bank has posted entries. A wrong link is fixed
     with a correction entry, never by rewriting history.
2. **The bank line fills itself.** When an accountant prepares a payment, the bank line
   is filled from the link and cannot be changed. The box shows the name, for example
   "RT1225 Operating Bank (Zenith): 1012 Operating bank". The server checks it too: if
   someone sends a different line, it is refused.
3. **No link, no posting.** If a bank has no line yet, the item cannot be prepared. The
   message says: "This bank has no ledger line yet. Ask the Owner to link it on
   Accounting Access."
4. **Books against banks check.** On the same page, a small table: each bank, its money
   in the app, its money in the books, and any gap. If there is a gap, it shows how many
   items for that bank are still waiting to be posted.

## What does NOT change

- Entries already posted stay as they are (the books never rewrite history).
- The two-accountant rule, months, reversals and every report stay the same.
- Cash (not a bank) keeps using the cash line.

## Data change

One new table for the links (book, bank, ledger line, who set it, when, reason).
It is added safely on start-up, like earlier changes. No old data is changed.

## Tests

- Database tests: the link is used automatically; a different line is refused; no link
  means refused; two banks cannot share a line; a link cannot change after posting;
  the books-against-banks figures are right.
- Then: type check, build, all unit and database tests, a check on the preview, going live,
  and a live check on the TEST book. The live check links banks 9, 10 and 11 to lines
  1012, 1013 and 1014, then posts one small waiting payment and sees it land on its own
  bank line.

## The test book today

Old test money already sits in line 1010. It is left as it is, because this is test data.
The real company book will start clean, with every bank linked before the first posting.

## Questions for the owner

1. Who may link a bank to a line? **Recommended: Owner only**, with a reason, like
   "Add a branch to this book".
2. Should the books-against-banks table be included now? **Recommended: yes.** It is
   the easy way to see the books are right.
3. In the test book, should the old 1010 money be moved to each bank's line with a
   correction entry? **Recommended: no.** It is test data, and the real book starts clean.
