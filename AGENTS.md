# Owner Rules for the Project Developer (set by the owner, 2026-12-21)

These rules come first. They apply to every developer and AI assistant working on
this project, in every session.

1. **Never edit or remove a working module without permission.** Before changing,
   replacing or deleting any part of the app that works today, tell the owner what
   you want to change and why, and wait for a clear "yes".
2. **Ask before editing any code or script.** This covers application code, database
   schema, build/deploy settings and scripts. First check the code carefully (read it,
   understand what uses it, know how you will test it), then explain the plan and
   wait for the owner's permission. No permission means no edit.
3. **Check the app before adding anything new.** Before adding a module or feature,
   look at the existing app and code first, so nothing is duplicated or broken, then
   ask permission as in rule 2.
4. **Explain like you are talking to a child.** Use short, plain words and everyday
   examples. Avoid jargon, or explain it simply when it cannot be avoided.
5. **Update the project records after everything.** After any discussion, decision,
   check, implementation, fix, test or deployment, update the records without being
   asked: first `docs/PROJECT_STATE.md`, then the session summary in
   `docs/SESSION_SUMMARIES/` and its `README.md` index, then any other register the
   work touches (for example `docs/LIVE_E2E_TEST_REGISTER.md` for live tests, or
   `docs/evidence/` for proof). This is stricter than the "every third request" rule
   below: do it after every piece of work.
   Also keep the "START HERE" box at the top of `docs/PROJECT_STATE.md` true and
   current whenever the status it describes changes.

These record updates are a standing duty and do not need fresh permission each
time. Never write passwords or other secrets into any file.

# Project Continuity Rules

## Timestamped Conversation Summaries

- Read the current session summary before continuing project work.
- Keep a timestamped discussion log in `docs/SESSION_SUMMARIES/`, using Africa/Lagos
  time (UTC+01:00). Summarize at least after every third substantive user request
  in a continuing discussion, and sooner after an important decision, finding,
  completed test/fix, or handoff. Do not wait for another reminder.
- Record what was discussed, confirmed versus proposed work, decisions, evidence
  limits, and the exact next action. Never store credentials or raw transcripts.
- Update the session index and authoritative registers at meaningful milestones.
  A proposal is not an implemented feature, and a review is not a passed live test.

This repository uses [docs/PROJECT_STATE.md](docs/PROJECT_STATE.md) as the
single source of truth for project continuity. Updating it is mandatory for
every project change; do not wait for the user to ask or remind you.

Before making a change:

1. Read `docs/PROJECT_STATE.md` and `git status --short`.
2. Confirm the requested work matches the active objective or a listed next
   step. If it does not, record the new objective before implementation.
3. Preserve existing checkpoints, user changes, branch boundaries, and audit
   data. Do not replace them with a shortcut.

Before committing or ending a work session:

1. Update `docs/PROJECT_STATE.md` with every feature, fix, issue, test result,
   deployment result, decision, blocker, and next action introduced or
   discovered in the session. Record the commit hash once it exists.
2. Do not claim a live test, deployment, or financial reconciliation passed
   unless it was actually observed in the live system.
3. Include the state-file update in the same commit as the work it describes.

Do not ask whether this record should be updated: it is a standing project
command. Keep the current-state sections concise, and append important completed
milestones so earlier work remains traceable. Historical specifications and
roadmaps remain in `docs/`, but `PROJECT_STATE.md` is the authoritative handoff
record.
