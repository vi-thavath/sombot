# Review

## Security (pre-push)

2026-12-07, first push (initial commit):
betterleaks: `dir` scan of the working tree before the first commit, rc=0, no leaks (~123 KB); the pre-push hook scans the commit again.
vibe-security: references read: secrets-and-env, deployment. Skipped (not used): database, auth, payments, mobile, AI, rate-limiting servers, data-access.
Findings: none Critical/High/Medium.
- Low, accepted by design: the locked letter files are public, so anyone can guess answers offline. Mitigated by PBKDF2-SHA256 at 600k iterations and the writer-page hint asking for an answer a stranger couldn't guess or look up (`site/write.html`).
- Low, accepted by design: "don't open until" is enforced in the page, not by encryption. The writer page says so.
- Low: GitHub Pages cannot set response headers, so the CSP is a `<meta>` tag (no `frame-ancestors`). Impact is limited: a page that frames the letter still needs the answer to read it.
security-audit: NOT RUN (guidance mode only on request; the candidates above were judged with its boundary-and-result rule: none crosses a boundary to a result).

2026-12-07, one-tap sending (GitHub key in the writing page):
betterleaks: dir scan of site/ and tests/ before commit, rc=0 (the test's fake key "github_pat_TESTKEY_not_real" is not secret-shaped enough to trip it; it is not a real key).
vibe-security: references read: secrets-and-env, deployment. Findings: none Critical/High.
- Medium, accepted by the user's choice of one-tap sending: the key is kept in the writer's browser storage (localStorage). Anyone with the unlocked device, or script running on the page, could use it to add files to the repo. Mitigations: fine-grained key limited to this one repo and to Contents only; the page's CSP allows scripts only from the site itself and network requests only to the site and api.github.com, so the key cannot be sent elsewhere; letter content is rendered with textContent only (no HTML sinks: grep for innerHTML/eval/new Function finds none); "Forget key" removes it; the key is never shown back in the field.
- Low: the key is checked against GitHub before it is saved, so a typo or wrong-scope key is not stored.

2026-12-16, v1 review (docs and test lock on `restructure-gate`, plus a re-read of all of `site/js`, both pages and the deploy workflow):
betterleaks: working tree rc=0, full history up to origin/main rc=0, no leaks. `tests/live.json` (holds an answer) is gitignored.
vibe-security: references read: secrets-and-env, deployment. Findings: none Critical/High/Medium.
- Low, new: the saved GitHub key sits in the storage of `vi-thavath.github.io`, which every Pages project of that account shares. The CSP noted above protects only Sombot's own pages, so a script on another project's page there could read the key, and the key can change this site's code, not just letters. No such script is known. Keep untrusted scripts off that account's other Pages sites, and give the key an expiry date.
- Low, new: GitHub Actions are pinned by tag, not commit, in `.github/workflows/pages.yml`. They are all GitHub's own.
- Still true: no innerHTML, eval or similar anywhere in `site/`.
security-audit: guidance mode, SKILL.md and companion files NOT READ this time; candidates were judged only by the boundary-and-result rule. Confirmed: 0.

# Sprint 1 Review
Date: 2026-12-16
Verdict: COMPLETE

Reviewed by Claude. The code was also written by Claude, in earlier sessions, so this is not an independent review.

## What Passed
`GOAL.md` is the list of criteria (this project has no REQUIREMENTS.md). Exit codes are from 2026-12-16.
The third column is the same check on a temp copy with the code broken on purpose: it must fail.

| Criterion | Check | Exit | Exit when broken |
|---|---|---|---|
| Encrypt then decrypt returns the identical letter | ac_01 | 0 | 1 |
| Answer forgives case and spaces; Khmer works | ac_02 | 0 | 1 |
| Wrong answer shows no part of the letter | ac_03 | 0 | 1 |
| No plaintext in letter files | ac_04 | 0 | 1 |
| 7 occasions, each with style and music, no console errors | ac_05 | 0 | 1 |
| 375px wide, no sideways scroll | ac_06 | 0 | 1 |
| Countdown before the open date | ac_07 | 0 | 1 |
| Live on github.io and a sample letter opens | ac_08 | 0 | not tried (live site) |

Extra checks ac_09 to ac_12 exit 0 (not broken on purpose). Unit tests: 4 of 4, exit 0.
ac_08 caveat: its expected text was taken from the decrypted letter itself, so it proves the live page
opens and shows that letter, not that the words are what the writer typed.

## What Failed / Missing
No criterion. Open bugs: 1 MEDIUM, 2 LOW, none HIGH or CRITICAL (`BUGS.md`).

## Observations
- BUG-01 (photos dropped when sealing early) is the one worth fixing: it can send an incomplete letter.
- README still lists six occasions; New Year is missing.
- The code is small and direct; nothing unrequested found.

## After the review (2026-12-16)
BUG-01, BUG-02 and BUG-03 are fixed in `site/js/write.js`. New check `tests/ac_13_no_lost_letters.py`: exit 1
before the fix, 0 after. `ac_12` gained one line, approved by the owner. No CRITICAL, HIGH, MEDIUM or LOW bug is open.
Security: the change adds no network call, no HTML sink and no new stored data.

# Phase 2 Review: write back
Date: 2026-12-31. Scope: the uncommitted diff on `main` at 362ee15. Commands and exit codes: `TEST_RESULTS.md`.

## What Passed
- AC-01 to AC-13: exit 0. AC-14 to AC-19: exit 0.
- 9 of 10 deliberate breakages caught.
- Hostile uploaded file (script tags, or 20 MB of "A"): the letter still opens and can be answered; the reply link says
  "damaged". HTML, a `javascript:` photo and a crafted song id in a correctly sealed reply caused no script or page error.

## What Failed / Missing
- FR-08 is not met in every case: BUG-04 (MEDIUM). AC-19 does not cover it.
- AC-20: exits 0, 1, 1, 0 in four runs. Known flaky test, page fine; the corrected version needs the owner's approval.
- The push will be refused as it stands: BUG-06.
- Also open: BUG-05 (MEDIUM), BUG-07 to 09 (LOW).

## Security (pre-push)
betterleaks: working tree rc=1, 1 finding, false positive (BUG-06); origin/main..HEAD rc=0 with nothing in range.
vibe-security: SKILL.md and secrets-and-env read, other references NOT READ; finding: BUG-04 (Medium).
security-audit: guidance mode, SKILL.md read (first part), companion files NOT READ; candidates judged: 4; confirmed: 1 (BUG-04).
- Needs validation, possibly HIGH: the accepted risk says a guessed answer reaches the replies repo, "not the site". That
  may not hold. The replies key could push a `gh-pages` branch, and GitHub's docs say such a push can publish a site
  automatically (said there of repos whose site was deleted; not tried here). That page would be on `vi-thavath.github.io`, the same browser
  storage as the writing page. Tried locally: a page at `/sombot-replies/` read the saved site key left by `/sombot/`.
  The attacker must also get him to open that page. Safest: keep `sombot-replies` under a different GitHub account.
- Attacker-made links: a made-up letter id with `#r=` shows a generic question, but the typed answer is sent nowhere (code read).

## Observations
- ac_18 misses the case where two phones have the form open (the code handles it; tried).
- `#reply-photos` gets a `busy` class while sending, but no CSS rule uses it, so the photo x buttons still work then.
- `SPRINT_STATUS.md` still says "Nothing in site/ changed yet". Not edited by this review.
- The code is small and follows the brief; nothing unrequested found.

## Next Sprint Scope
1. Fix BUG-04 and BUG-05; add checks for both. 2. Settle BUG-06. 3. Approve the corrected ac_20.
4. Decide where the replies repo lives before a real replies key is saved. 5. BUG-07 to 09 and the ac_18 gap if wanted.

Verdict: INCOMPLETE

# Phase 2 Review, second round
Date: 2026-12-31. Scope: the uncommitted diff on `main` at 362ee15 after the fixes. Commands and exit codes: `TEST_RESULTS.md`.

## What Passed
- AC-01 to AC-21: exit 0 each. Unit tests: 4 of 4. AC-08 checks the live site, which does not have phase 2 yet.
- BUG-04, 05, 07, 09, 10: fixes hold in ordinary use. BUG-08: holds where the browser has `AbortSignal.timeout` (see BUG-11).
- 4 of 4 deliberate breakages caught, including the "two phones" one that ac_18 missed last time (now in ac_21).
- New odd replies (mixed photo list, a number as text, an object as name, a list as song) open without a page error.
- All 21 locked test fingerprints match the files (line endings normalised, as `gate.py` does).

## What Failed / Missing
No requirement fails in a current browser. New: BUG-11 (MEDIUM), BUG-12 and BUG-13 (LOW). None HIGH or CRITICAL is open.
BUG-11 is worth fixing before the push: it is a small change, and it hides the main feature completely on an older iPhone.

## Security (pre-push)
betterleaks: working tree rc=0; all files committed to a scratch repo rc=0, so BUG-06 is settled. origin/main..HEAD rc=0 but
0 bytes scanned: nothing is committed yet, so the hook's scan at push time is the real one.
vibe-security: SKILL.md and secrets-and-env read, the others not (deployment: NOT READ); finding: BUG-13 (Low).
security-audit: guidance mode, SKILL.md (first part) and CLIENT-SIDE.md read; candidates judged: 3; confirmed: 1 (BUG-13).
- Not a finding: a rate-limited, failing or unknown site check now refuses the key (ac_21).
- Not a finding: no HTML sink in `site/` (grep for innerHTML, insertAdjacent, document.write, eval, new Function: none).
- Accepted by the owner: whoever guesses an answer gets the replies key. With the repo in an organization, a page published from it has another
  address than the site, so it cannot read the site key. Reasoned from browser rules, not tried on GitHub.

## Observations
- `DECISIONS.md` records the owner's approval of ac_14 to ac_20, but no row for ac_21, which is locked in `approved.json`.
- `SPRINT_STATUS.md` still lists BUG-06 and BUG-10 as waiting; the phase 2 boxes in `GOAL.md` are unticked. Not edited here.
- The memory hook in REVIEWER.md (global files) was not run: outside this review's brief.

Verdict: COMPLETE
