# Test results

## 2026-12-31, phase 2 review (uncommitted diff on `main` at 362ee15)
Run from the repo root, at most 5 at once, on Windows with installed Edge.

| Check | Exit |
|---|---|
| `node --test "tests/*.test.mjs"` (4 tests, 4 pass) | 0 |
| ac_01 to ac_07 | 0 each |
| ac_08 (live site, read only; the live site does not have phase 2 yet) | 0 |
| ac_09 to ac_13 | 0 each |
| ac_14, ac_15, ac_16, ac_17, ac_18, ac_19 | 0 each |
| ac_20, 4 runs | 0, 1, 1, 0 |
| ac_20 in a temp copy, waiting for the scroll to settle before the click, 3 runs | 0, 0, 0 |

The ac_20 failures were a 5-second timeout waiting for the prompt to go after the simulated click on the player.
The runs with a settled scroll support the known explanation: the test is flaky, not the page.

## Breaking the code on purpose (one temp copy per change)

| Check | Change | Result |
|---|---|---|
| ac_14 | opening uses the wrong letter id | caught |
| ac_14 | reply not tied to its letter | caught |
| ac_15 | sent reply not remembered | caught |
| ac_16 | damaged reply link falls through to the letter | caught |
| ac_17 | no warning on leaving | caught |
| ac_18 | "already answered" check removed | caught |
| ac_18 | no anonymous read when the key has expired | caught |
| ac_18 | "a reply already exists" treated as sent | **MISSED** (exit 0) |
| ac_19 | site-write check removed | caught |
| ac_19 | key not sealed into letters | caught |

9 of 10 caught. The miss is a gap in ac_18, not a bug: with two phones holding the form open, the real code shows the
second phone the first reply ("This letter already has a reply"); the broken code tells it "on its way" and loses its words.

## Security scan
`betterleaks dir .` rc=1 and `betterleaks git` on a scratch commit of `tests/approved.json` rc=1: one false
positive (BUG-06). `betterleaks git` on origin/main..HEAD rc=0, but it scanned 0 bytes: nothing is committed yet.

## 2026-12-31, second review (after the fixes, same uncommitted diff)
At most 4 at once by this review, while a full run was going on separately.

| Check | Exit |
|---|---|
| `node --test "tests/*.test.mjs"` (4 tests, 4 pass) | 0 |
| ac_01 to ac_21, one run each | 0 each |
| `betterleaks dir .` | 0 |
| `betterleaks git` on origin/main..HEAD (0 bytes: nothing committed) | 0 |
| `betterleaks git` on a scratch repo holding all of the files | 0 |

Breaking the code on purpose (one temp copy per change):

| Check | Change | Exit |
|---|---|---|
| ac_21 | rate-limit check removed from the site check (BUG-04) | 1, caught |
| ac_19 | same-owner check removed (BUG-10) | 1, caught |
| ac_21 | "a reply already exists" treated as sent | 1, caught |
| ac_21 | time limit removed (BUG-08) | 1, caught |

New inputs (reviewer's script in a temp copy):

| Input | Result |
|---|---|
| Browser without `AbortSignal.timeout` | no "Write back", page error (BUG-11) |
| The same, with the time limit taken out of the code | "Write back" appears |
| GitHub silent while opening an uploaded reply, 30 s | still "Checking..." (BUG-12) |
| GitHub silent while sending, 12 s | still "Sending...", words kept (BUG-12) |
| Page on vi-thavath.github.io, no site key saved, replies repo of the same owner | refused |
| The same, with `someone/sombot` saved as the site | accepted (BUG-13) |
| Three replies with malformed fields | all open, no page error |
