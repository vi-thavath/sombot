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
