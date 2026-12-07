---
description: Log an AI mistake globally: full entry in MISTAKES.md + one line in MISTAKES_INDEX.md
argument-hint: [what went wrong]
---

Log a mistake to the GLOBAL memory, from any project. Mistake: $ARGUMENTS

1. Read the tail of F:/Thavath/ai/ai-skills/memory/MISTAKES.md and take the next ID
   from the highest `MISTAKE-NNN` on disk (never from memory - MISTAKE-014).
2. Grep MISTAKES_INDEX.md for the same failure. If one already covers it, this is a
   repeat: extend that entry instead of adding a new ID, and propose a one-line rule
   for this project's AGENTS.md (show it, do not edit AGENTS.md silently).
3. Append the full entry to MISTAKES.md: date, project, what happened, the evidence
   (command + output), root cause, prevention rule.
4. Append ONE compact line `- NNN <rule>` to MISTAKES_INDEX.md in the group that fits.
   If the rule needs more than one line to act on, also append the long row to
   MISTAKES_DETAIL.md.
5. Verify from disk (MISTAKE-053): print the new lines from both files, and recount
   the index with `Select-String '^- \d{3}' MISTAKES_INDEX.md | Measure-Object`.
   Update the count in the index header only from that number.
