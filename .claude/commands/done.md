---
description: Finalize the project — confirm DONE criteria and close out REVIEW.md
---

Finalize this project. Before declaring it done, verify every DONE criterion
from F:/Thavath/ai/ai-skills/ORCHESTRATOR.md is actually met:
- Every acceptance criterion in REQUIREMENTS.md has a matching TEST_CASES.md entry
- Every test case in TEST_RESULTS.md shows PASS
- BUGS.md has no open CRITICAL or HIGH severity items
- REVIEW.md explicitly states "SPRINT COMPLETE"
- Memory Hook has run (new skills/mistakes saved to ai-skills/)

Then, in a project with `tests/ac_*.py`, run `python F:/Thavath/ai/ai-skills/tools/gate.py`
from the project root. Exit != 0 means not done: report its REFUSED lines. Never run
`gate.py approve --again` unless the owner approved that test change.

If any criterion is unmet, stop and report what's missing instead of
declaring done. If all are met, finalize REVIEW.md and summarize the project
output for the user.
