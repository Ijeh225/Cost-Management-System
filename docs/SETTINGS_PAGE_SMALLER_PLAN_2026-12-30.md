# Settings Page Smaller: Plan (APPROVED and LIVE, PR 60)

Owner asked 2026-12-30: "Make the Settings page smaller too". Read-only check of the live
page as Owner (laptop 1366x768, 0 page errors). Looks only: no setting, saved value, email
rule or permission changes.

## Today (height of each tab's content)
| Tab | Today | Why |
| --- | --- | --- |
| Company Profile | 1010 px | 2 fields per row, tall boxes, helper lines under fields |
| Container Aging | about 700 px (fits) | fine, small padding only |
| Documentation | about 700 px (fits) | fine, small padding only |
| Email Alerts | 2282 px | 12 alert types, each a big card (title, note, recipients box, frequency box), 2 per row |
| Workflow | about 700 px (fits) | fine, small padding only |
| AI Governance | 3074 px | left alone: AI is on hold (owner decision) |

## Plan
1. **Email Alerts:** one line per alert type under column titles: on/off switch, alert name
   (its note on hover), recipients box, frequency. 12 lines of about 44 px. The "Enable email
   alerts" switch, send time and "Send Test Alerts Now" stay; the top boxes slimmer.
   Expected: about 2282 to about 800 px.
2. **Company Profile:** 3 fields per row on a laptop, smaller boxes, the helper notes shown
   as small grey text beside the label (kept), logo and Save button on one line.
   Expected: about 1010 to about 550 px.
3. **Container Aging, Documentation, Workflow:** slightly less padding so they match.
4. **AI Governance:** no change.
