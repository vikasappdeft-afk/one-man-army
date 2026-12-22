---
name: lesson
description: Record a correction as a permanent project rule in LESSONS.md so no AI session repeats the mistake. Use when the developer corrects the AI ("I told you before", "don't do this again", "make this a hard rule", "add this to memory"), or when a bug's root cause teaches something reusable.
---

# lesson

Corrections belong in the repo, not in one laptop's memory — so every teammate's AI learns them.

1. Write the rule in one or two lines, as an instruction, plus why:
   ```
   - **<rule as an instruction>** — <why: what went wrong, date>. 
   ```
   Example: `- **Never show explanatory text on screens.** — client rejected helper copy 5 times (2026-09-24).`
2. Append it to `LESSONS.md` at the repo root under the right heading (Product, UI, Data, Testing,
   Deploy, Communication). Create the file if missing. Don't duplicate — update an existing rule.
3. If it is about a fact (server, credential location, client decision), put it in CLAUDE.md
   "Settled decisions" instead.
4. Confirm to the developer in one line what was recorded.

`LESSONS.md` is loaded into every session automatically by One Man Army.

## Promote to everyone
If the lesson applies to every project (not just this one), tell the developer:
"This looks company-wide — send it to the One Man Army owner to add to the base rules."
