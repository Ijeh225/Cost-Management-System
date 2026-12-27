# Smart Upgrade Ideas (saved for later)

Status: **ON HOLD** - saved by owner request on 2026-12-27 19:33 WAT. Owner said: "Hold on first...
save this. Maybe this is our upgrade... Let's finish some certain things."
Nothing here is built. Before building any item: show the owner a draft, then wait
for a clear "yes" (AGENTS.md rules 1-3).

## What the app already does (checked 2026-12-27 19:33 WAT)
- Intelligence alerts: loss, low margin, high terminal cost, high delivery cost,
  unpaid duty, job stuck over 30 days, next action overdue, task overdue, section
  approval waiting over 3 days.
- Containers store an empty-return due date.
- Container upload refuses duplicates.

## The ideas (each one makes an existing part smarter)
None of these needs AI, email or WhatsApp (those stay on hold).

### Stop money leaking (recommended first)
1. **Empty-return countdown** - "5 days left to return the empty" on each delivered
   job; orange 3 days before the due date.
2. **Profit check before an invoice is saved** - show the job's costs beside the
   invoice amount; warn on a loss or much lower profit than usual for that client.
3. **Mistake catcher when entering money** - "Are you sure?" when a payment or
   expense looks like a repeat (same amount, same job, same day) or is far above the
   usual amount for that charge.

### Less noise, earlier warnings
4. **Tidier alerts** - one line per job, biggest money risk first, an "I'm handling
   it" button that hides it for a few days.
5. **Late-job warning by desk** - learn each desk's normal time and warn early
   (e.g. "Terminal usually takes 4 days; this job has been there 9") instead of a
   flat 30 days.

### Know your customers better
6. **Client payment habits** - "usually pays in 18 days" on the client page, warn
   when a client gets slower; a reminder message to copy and send yourself.
7. **"Since yesterday" box on the dashboard** - new jobs, money in, money out, jobs
   that got stuck.

### Bigger, for later
8. **Bank statement matching** - upload the statement; the app pairs each line with
   recorded payments and shows what is missing.

Recommended order when the owner is ready: 1, 2, 3, then 4, 5, then 6, 7, then 8.
