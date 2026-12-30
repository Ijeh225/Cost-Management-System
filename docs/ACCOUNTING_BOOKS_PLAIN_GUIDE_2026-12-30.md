# The Accounting Books in Plain Words (for the Owner)

Written 2026-12-30 after a read-only check of the live TEST book. Nothing was changed.

## The big idea

The rest of the app is like your **notebook**: every day staff write down what
happened (a duty paid, an invoice sent, a client paid). The accounting books are
the **clean copy** your accountant keeps, written in the special way the tax office,
banks and auditors expect.

Nothing goes into the clean copy by itself. Two people must agree first:

1. **One accountant prepares** it (says which "box" the money goes in).
2. **A second accountant checks and posts** it. Nobody can post their own work.

This is like a cheque that needs two signatures.

## The "boxes" (ledger lines, or accounts)

Every naira sits in a box with a number, for example:

| Number | Box | Plain meaning |
| --- | --- | --- |
| 1000-1014 | Cash and banks | Money we hold |
| 1100 | Trade receivables | What clients still owe us |
| 1120 | Recoverable client disbursements | Duty we paid for clients and will get back |
| 2000 | Trade payables | What we still owe suppliers |
| 2100 | Unapplied client deposits | Client money we hold but have not used yet |
| 2210 | Output VAT | VAT we collected and must pay to the tax office |
| 3000 | Owner capital | Money the owner put in |
| 4000 | Clearing/service revenue | What we earned |
| 5000s, 6000s | Expenses | What we spent (shipping, terminal, office costs) |

**Debit (Dr) and Credit (Cr)** are just the two sides of every entry. Each entry
takes money out of one box and puts it into another, so both sides are always equal.
Example: a client pays ₦100,000 into the bank. The bank box goes up (Dr) and the
"client owes us" box goes down (Cr).

## The 10 pages, one line each

| Page | What it is for | Who uses it |
| --- | --- | --- |
| Post to the Books | The "in-tray": everything in the app not yet copied into the books. Prepare, then a second person posts. | Accountants, weekly |
| General Ledger | Every entry, box by box, with dates. Like a bank statement for each box. | Accountant, auditor |
| Trial Balance | One line per box with its total. Both sides must be equal. It is the quick "do the books add up?" check. | Accountant, monthly |
| Balance Sheet | What the business owns, owes and is worth on a date. | Owner, bank, auditor |
| Management Accounts | The monthly pack: Balance Sheet + profit and loss + who owes us + what we owe. | Owner, monthly |
| Statement of Affairs | A separate "what is it really worth today" list (e.g. a truck at today's price). Not from the books. | Owner, for a loan or sale |
| Manual Journals | Correction entries (e.g. fix a wrong box), with proof, checked by a second person. | Accountant, rarely |
| Opening Balances | The starting amounts in every box on day one of the real books. | Once, at launch |
| VAT / Direct Expenses | Sets the VAT rate and which boxes duty, shipping and terminal costs go into. | Accountant, at set-up |
| Accounting Access | Who may prepare, post or read the books, and which bank uses which box. | Owner |

## Does it match our business? (checked 2026-12-30, TEST book, Lagos)

- **The books add up.** Trial Balance: ₦44,580,603.84 on each side. Balance Sheet:
  what we own = what we owe + what we are worth. PASS.
- **The books are behind the app, by design.** 17 Lagos items are waiting in
  "Post to the Books" (plus 25 older items from before the book started). Until they are
  posted, the books show less than the bank pages. This is the two-signature rule,
  not a fault.
- **Duty we pay for clients** goes into box 1120 (we get it back) and not into our
  expenses, as you decided (Q6). That fits clearing work.
- **This is a TEST book** ("STEP12 TEST ONLY"). At launch your accountant makes the
  real book, types the real opening balances, and you give book rights.
- **Head Office (branch 1) is in no book yet.** Add it when the real book is made.
- **Manual corrections are blocked** until the accountant records the account review
  (a safety lock, kept on purpose).

## What makes these pages hard to read today

- You must choose the book every time, even though there is only one.
- Long warning lists and computer codes (for example "Snapshot: 2026-12-30T13:16:43Z",
  "Policy step12-dummy", "source:bank_transfer:8:v1 Branch #2") push the real table
  about 900 px down the page.
- Column names are accountant words (Opening Dr, Period Cr) with no help.

The tidy plan in `docs/TIDY_PART4_PLAN_2026-12-30.md` fixes these without changing any figure.
