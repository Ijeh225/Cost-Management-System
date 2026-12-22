# Proposed Accounting Procedure for a Real Company (draft for owner approval)

Written 2026-12-22. A proposal only. It should be confirmed with the company's own
accountant or tax adviser before launch, especially the tax dates.

## The main rule: "two keys"

Every entry in the real accounting book needs **two different people**:

- **Preparer:** writes the entry and attaches the proof (receipt, invoice, bank teller).
- **Reviewer:** checks the entry against the proof and posts it into the book.

Nobody can post their own entry (the app already enforces this). This protects the
company from honest mistakes and from fraud, the same way a bank asks for two signatures.

## Who does what (suggested for a small clearing company)

| Person | App rights | Their job |
| --- | --- | --- |
| Accounts officer | Normal Accounts desk (no book rights) | Records day-to-day money in the app: duty payments, container payments, invoices, client payments, deposits, expenses. Always enters the real reference (teller number, transfer reference). |
| Accountant | Book right: **prepare** | Goes through the Transaction Review list, picks the right accounts, saves and sends each entry for review. Also prepares opening balances, manual journals and monthly reports. |
| Finance manager or MD (Owner can do this at first) | Book right: **post** | Checks each entry and its proof, then posts it, or returns it with a reason. |
| Owner (super admin) | Gives and removes book rights | Approves the opening balances at launch, approves the tax setup, signs off the monthly reports. |

With only two people: the accountant prepares and the Owner or MD posts.
The accounts officer and the accountant can be the same person.

## Daily

1. Record every payment and receipt in the app **on the same day**, with its real reference.
2. Keep the proof (paper or scan) with the reference written on it.

## Weekly

1. The accountant prepares entries for all new items in Transaction Review and sends them.
2. The reviewer checks and posts them (or returns them with a reason).
3. **Bank check:** compare each bank's balance in the app with the real bank statement.
   Any difference is found and corrected (by a correcting entry, never by deleting).

## Monthly (in the first week of the next month)

1. Make sure everything for the month is posted.
2. Check the Trial Balance: both sides must be equal.
3. Print Management Accounts, the Balance Sheet and the VAT summary.
4. VAT return: Nigerian VAT returns are normally due by the 21st of the next month.
   The accountant files them; confirm the date with the tax adviser.
5. The Owner reads and signs off the month.

## Corrections

Never delete. A wrong posted entry is fixed by a **reversal** (an equal opposite entry)
and then a correct new entry, both with a reason. The app keeps the full history.

## Before launch (one time)

1. Pick the start date (the "cutover date"), for example the first day of a month.
2. The accountant lists the opening balances on that date: every bank balance (from bank
   statements), what each client owes, what the company owes suppliers, and the owner's capital.
3. The Owner creates the real company book (not the TEST ONLY one) and approves the opening balances.
4. The Owner gives book rights: the accountant gets "prepare", and the reviewer gets "post".
   This needs fix 28 (the missing rights screen).
5. Train the accounts officer, the accountant and the reviewer on a test day before going live.
