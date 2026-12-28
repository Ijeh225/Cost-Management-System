# Draft: The Hold Button at Examination (RT-22, 2026-12-28)

**Status: DONE and LIVE** (`96eac9c`, PR 36, 2026-12-28 22:07 WAT). Owner said yes with the recommended answers.

## The problem, in simple words

Sometimes Customs stops a container at Examination. For example, they query the value
or the HS code, they want a physical exam, or they issue a demand notice for more duty.
Today the app has no way to say "this container is on hold". The Terminal Manager can
only leave the job sitting at Examination and type a delay reason. So:

- nobody can see at a glance which containers are held;
- nobody knows how many days a container has been held, or why;
- the job can still be pushed to Final Release while Customs is holding it.

(Checked in the code: the Terminal Manager desk shows only "Submit to Final Release"
at Examination; holds are not stored anywhere.)

## What the Hold button will do

1. **Put on Hold.** A red "Put on Hold" button next to "Submit to Final Release" on
   the Terminal Manager desk and on the container page. It asks for:
   - **why:** one choice from a short list:
     - Customs query (value / HS code)
     - Physical examination ordered
     - Demand notice / extra duty to pay
     - Other agency (SON, NAFDAC, Quarantine…)
     - Documents missing or wrong
     - Waiting for the customer
     - Other
   - **a short note** (required), for example "DN raised ₦450,000, client informed";
   - **expected release date** (optional).
2. **While on hold:**
   - a red **ON HOLD · 3 days** label shows on the desk card, the container page, the
     container list and the Pipeline;
   - **Submit to Final Release is blocked** until the hold is lifted
     ("This container is on hold: Customs query. Lift the hold first.");
   - other work on the job (notes, documents, payments, tasks) carries on as normal.
3. **Lift Hold.** A "Lift Hold" button asks what fixed it (required note), for example
   "DN paid, Customs released". The label goes away and Final Release is allowed again.
4. **History is kept.** Every hold is saved: why, note, who put it on, when, who lifted
   it, when, and how many days it lasted. It shows on the container's history.
   A container can be held more than once; only one hold can be open at a time.
5. **Warnings.**
   - The Owner and Admins get an app alert when a hold is put on and when it is lifted.
     Email and WhatsApp stay off, as decided.
   - A container held **more than 3 days** shows in "Needs your attention" on Home.
     If an expected release date passes, it shows there too.

## Who can use it

- Put on Hold and Lift Hold: the **Terminal Manager** desk, **Admins** and the **Owner**.
- Everyone who can see the container sees the ON HOLD label and the history.

## What does NOT change

- Gate-in, Examination, Final Release and all other desks work as today.
- Money, invoices, accounting and reports are not touched.
- A container that is not on hold behaves exactly as now.

## Data change

One new table for holds: container, branch, reason, note, expected date, who and when
put on, who and when lifted, lift note. It is added safely on start-up, like earlier
changes. No old data is changed.

## Tests

- Server tests: put on and lift a hold; a reason and note are required; one open hold
  per container; Final Release is refused while held and allowed after lifting; only
  the Terminal Manager, Admin or Owner can do it; other branches cannot see or touch it;
  history and days are right.
- Then: type check, build, all unit and database tests, a check on the preview at phone
  size, going live, and a live check on a TEST container. The live check puts a hold on,
  sees the label, sees Final Release blocked, lifts the hold and sees the history.
  It is done as the Owner and as a test Terminal Manager (switched on, then off).

## Questions for the owner

1. Only at **Examination**, or also at **Gate In** and **Final Release**?
   **Recommended: Examination only for now.** That is where Customs holds happen.
2. Block "Submit to Final Release" while on hold? **Recommended: yes.**
3. After how many days on hold should it warn on Home? **Recommended: 3 days.**
4. Is the reason list right? Add or remove any reason you use in real life.
