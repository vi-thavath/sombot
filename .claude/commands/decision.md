---
description: Append a dated decision row to this folder's DECISIONS.md
argument-hint: [decision]
---

Record a decision in THIS folder's DECISIONS.md. Decision: $ARGUMENTS

1. Read DECISIONS.md. It is append-only: never rewrite or delete a row.
2. If the decision changes an earlier row, the new row says "Supersedes <date> row: ...".
3. Append one table row: `| YYYY-MM-DD | <decision> | <reason> |`.
   Reason = the user's own words or "user choice". Never invent a justification.
4. Print the last 3 rows of the file to show it landed.
