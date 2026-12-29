# Draft: Giving a job to a named person (Tasks) (2026-12-29)

**Status: DONE and LIVE** (`55d1082`, PR 37, 2026-12-29 14:21 WAT). Owner said yes with the recommended answers.

## What the owner asked

Everybody should see their tasks. The Owner, Admin and Branch Admin should be able to
pick a person by name on a container, so the job shows only in that person's My Tasks
("verify this job", "work on this job").

## What the app does today (checked in the code, read only)

- **Giving a task already exists.** Container page, **Tasks** tab, **New Task**: a title,
  **Assigned To** (a list of names), a due date, a priority (how urgent) and a note.
- The Owner, Admins and Branch Admins see every active person in that container's branch
  in the list. Ordinary staff see only their own name.
- The chosen person gets an app alert ("Task assigned: ...") and the task shows in
  **their** My Tasks only. Other people do not see it there.
- My Tasks shows only tasks given to you. Each one has the container, the stage, what is
  blocking it, and a link that opens the job on its Tasks tab.

## Problems found

1. **Ordinary staff have no "My Tasks" in their menu.** Their menu ("My desk") shows only
   their desk pages. They can reach a task only through the alert bell.
2. **The server does not check who gives tasks.** The screen hides the name list from
   staff, but the server lets any staff member who can open the job create a task,
   give it to anyone in the branch, change any task, or **delete** any task.
3. **Tasks are only on the container page**, not on the job page (/operations), and
   there are no quick choices: you type the title by hand every time.

## Proposal

1. **Everyone sees My Tasks:** add "My Tasks" to every staff menu, with a small number
   showing how many open tasks they have.
2. **Only the Owner, Admin and Branch Admin can give, move or delete tasks.**
   The server will refuse anyone else.
   The person a task is given to can only change its status (Started, Done) and add a note.
3. **Easier to give a task:** a "Give to a person" button on the container page and the
   job page.
   - Quick titles: "Verify this job", "Check the documents", "Follow up with Customs",
     "Call the customer", or your own words.
   - Pick a name from the branch list, add a due date and a note.
4. **The giver gets an alert when the task is marked Done.**
5. **History:** who gave it, to whom, when, and when it was done (kept on the job's history).

## What does NOT change

Desks, stages, money, accounting and the Hold button stay as they are. Old tasks stay.

## Questions for the owner

1. Should staff be allowed to give a task **to themselves** (a personal reminder)?
   **Recommended: yes, only to themselves.**
2. Can the person who gets a task mark it Done themselves, or must the giver confirm it?
   **Recommended: they mark it Done; the giver gets an alert.**
3. Are the quick titles right? Add any you use.
