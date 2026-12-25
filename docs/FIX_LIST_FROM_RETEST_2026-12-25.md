# Fix list from the real-life retest (2026-12-25)

Faults (FAIL) and notes (NOTE) found during the retest. Nothing is fixed during the test; each fix waits for the owner's yes.

| Ref | Step | Part | What happened | Type | Status |
| --- | --- | --- | --- | --- | --- |
| RT-1 | 4 | A | Write down accounting book totals: expected trial balance opens, debit = credit; got {} | NOTE | OPEN |
| RT-2 | 6 | B | Try a second branch with the same short code RT1225A: expected refused (codes should be unique); got {"http": 201, "id": 7} | FAIL | OPEN |
| RT-3 | 11 | B | Empty settings tabs have no Save button (fix 12 rule): expected no Save on empty tabs; got General 0 (fixed); Notifications 1 and Other Settings 1 still show a Save button but have nothing to save | NOTE | OPEN |
| RT-4 | 12 | B | Accounting book check for a new branch: expected a way to add the branch to an accounting book; got Only the TEST book exists, linked to Lagos and Abuja by a set-up script. No screen or API to create a book or add a branch (createDraftBook is not exposed). New branches (and Head Office) cannot get books from the app. | FAIL | OPEN |
| RT-5 | 14 | C | Try to create a user with an email already in use (same and capital letters): expected refused both; got {"same": [500, "Server error"], "capitals": [500, "Server error"]} | FAIL | OPEN |
| RT-6 | 28 | D | Bank cards on the Banks list show the balance: expected balance visible on each card; got Cards show name, account number and code only; balance only on the statement page and the dashboard strip | NOTE | OPEN |
| RT-7 | 30 | E | Try opening balances for the new branch RT1225 Apapa: expected branch can be set up in a book; got 400 'Branch is outside this book' (no way to add it, see step 12) | FAIL | OPEN |
| RT-8 | 35 | E | Chart of accounts has a place for each new bank: expected each bank can map to a bank account in the book; got Chart has 1010 'Bank accounts (one subaccount per bank)' and 1011 for an older test bank only; no sub-accounts for banks 9/10/11 yet. Checked again in Part M when posting. | NOTE | OPEN |
| RT-9 | 38 | F | Create a second customer with exactly the same name 'RT1225 Steady Importers Ltd': expected refused or warned (two customers with one name cause mix-ups); got {"http": 201, "id": 18} | FAIL | OPEN |
| RT-10 | 44 | F | Bulk upload customers from Excel (2 new rows, 1 repeated row, 1 row with no name): expected 2 created, repeated row skipped, no-name row refused; got {"upload": "{\"created\":3,\"duplicates\":[],\"errors\":[]}", "created": [[21, "RT1225 Bulk Client One Ltd"], [20, "RT1225 Bulk Client Two Ltd"], [19, "RT1225 Bulk Client One Ltd"]]} | FAIL | OPEN |
| RT-11 | 45 | F | Bulk upload template has a column for the agreed clearing rate: expected rate column; got Template columns: CLIENT NAME, CONTACT PERSON, EMAIL, PHONE, ADDRESS, NOTES (no rate) | NOTE | OPEN |
