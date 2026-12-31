# Bugs

| ID | Severity | Status | Bug |
|---|---|---|---|
| BUG-01 | MEDIUM | FIXED 2026-12-16 | Sealing while photos are still being added drops the unfinished ones without a word |
| BUG-02 | LOW | FIXED 2026-12-16 | "Write another" discards a sealed letter that was never downloaded or published, without asking |
| BUG-03 | LOW | FIXED 2026-12-16 | "Write another" while publishing hides a GitHub failure, so the letter is lost unnoticed |
| BUG-04 | MEDIUM | FIXED (ac_21) | The replies-key check passes when it could not check the site, so a key that can change the site is sealed into letters (FR-08) |
| BUG-05 | MEDIUM | FIXED (ac_21) | Enter in her name or song field uploads the unfinished reply at once, and there is only one reply |
| BUG-06 | MEDIUM | FIXED (.betterleaksignore) | The pre-push hook will refuse this diff: betterleaks reads a test fingerprint in `tests/approved.json` as a key |
| BUG-07 | LOW | FIXED (ac_21) | A temporary 403 from GitHub throws her photos away as if the key were dead |
| BUG-08 | LOW | FIXED (ac_21) | "Write back" never appears while GitHub does not answer |
| BUG-09 | LOW | FIXED (ac_21) | A reply sealed with the right answer but malformed photos hangs the envelope half open |
| BUG-10 | HIGH | FIXED (ac_19) | A replies repo under the site's own GitHub account shares its github.io address: whoever guesses an answer could publish a page there (gh-pages branch) that reads the site key saved by the writing page, if the owner opens it. Not tried on GitHub. Proposed: refuse a replies repo with the same owner as the site |
| BUG-11 | MEDIUM | FIXED (ac_22) | The fix for BUG-08 uses `AbortSignal.timeout`; where the browser lacks it (iPhones before iOS 16), "Write back" never appears on a letter that carries a replies key |
| BUG-12 | LOW | FIXED (ac_22) | While GitHub does not answer, opening an uploaded reply stays at "Checking..." and sending one at "Sending...": those requests have no time limit |
| BUG-13 | LOW | FIXED (ac_22) | The same-owner check trusts the saved site repository and ignores the address the page is on, so with a different owner saved it accepts a replies repo under the site's own owner |

BUG-01 to 03 fixed in `site/js/write.js` and checked by `tests/ac_13_no_lost_letters.py`.

Reproduced 2026-12-16 in Edge on a temp copy of the site.

**BUG-01** `site/js/write.js` (`addPhotos`, `onSeal`): add 4 photos and tap **Seal the letter** while
the bar says "Adding photo i of 4": 2 of 4 were in the sealed letter. Control, waiting for the bar:
4 of 4. With one-tap sending that letter is published straight away. MEDIUM, not HIGH: the
window is a few seconds, the progress bar is showing, the question and answer fields come after the photos,
and sealing again recovers it. Fix: keep the seal button disabled until the photos are in, plus a check
for it.

**BUG-02 / BUG-03** `writeAnother` clears the form and the sealed letter at once. Fix: ask first when
the letter is neither downloaded nor published.

## Phase 2, found 2026-12-31
Reproduced in Edge on a temp copy of the site, with the tests' stand-in for GitHub. No real key, no real GitHub writes.

**BUG-04** `site/js/replystore.js`, last check in `checkReplyKey`. With a key that can write to both repos:

| Situation | Page says |
|---|---|
| Site repo known (control) | "This key can also change vi-thavath/sombot" (refused) |
| Site repo unknown: localhost, no one-tap key saved | "Saved." |
| GitHub answers the site check with 502 | "Saved." |
| GitHub answers the site check with 403, rate limit | "Saved." |

Whoever then guesses one letter's answer can change the site. MEDIUM, not HIGH: he must also have made the
key too broad. Fix: refuse when the site repo is unknown, and accept only GitHub's definite "no"
(403 or 404 that is not a rate limit); on anything else say "couldn't check, try again".

**BUG-05** `site/js/reply.js`, `submit` handler. Type a few words, press Enter in the name field: with a replies
key the reply is uploaded and the form is gone, with and without a share menu. Nothing was tapped. Undoing it means
deleting the file in the replies repo. Fix: send only from the buttons, not from Enter.

**BUG-06** `betterleaks git` on a scratch commit holding `tests/approved.json`: rc=1, rule `generic-api-key`, the
`ac_19_replies_key.py` line. It is a SHA-256 of the test file, not a secret. Fix: a `.betterleaksignore` entry
(owner's call), never `--no-verify`.

**BUG-07** `putReply` returns "refused" for every 403. With a rate-limit 403 on the upload, the photos were dropped and
the photo box hidden; with GitHub fine again, the next tap sent words only. The page does tell her. Fix: treat a 403 with
`retry-after` or "rate limit" as "try again".

**BUG-08** `offerReply` waits for `fetchReply` with no time limit. GitHub request left unanswered: no "Write back"
after 15 s; the letter itself reads fine. Fix: a time limit of a few seconds on that request.

**BUG-09** `renderPhotos` in `site/js/read.js`. Reply with `photos: "abc"`: `(letter.photos || []).filter is not a function`,
the reply link stays at "opening", and her letter shows no thread and no "Write back". Needs someone who knows the answer.
Fix: `Array.isArray`.

## Found in the second review, 2026-12-31
Reproduced in Edge on a temp copy, with the tests' stand-in for GitHub. No real key, no real GitHub writes.

**BUG-11** `site/js/reply.js`, last part of `offerReply`. With `AbortSignal.timeout` removed from the browser:
`AbortSignal.timeout is not a function`, no "Write back" 9 s after opening; the letter itself reads fine. Same browser with
the time limit taken out of the code: "Write back" appears, so the BUG-08 fix caused it. Not tried on a real old iPhone.
Fix: an `AbortController` with `setTimeout`, and a check in ac_21 that removes `AbortSignal.timeout`.

**BUG-12** `fetchReply` in `onUnlock` (`site/js/read.js`), `putReply` in `site/js/reply.js`. GitHub left unanswered: the reply
link still says "Checking..." with the seal disabled after 30 s; sending still says "Sending..." after 12 s. Her words stay in the
form. The messages for a failed connection exist but show only when the browser itself gives up. Fix: a time limit
there too (a longer one for the upload with photos).

**BUG-13** `siteRepo()` in `site/js/write.js`, `checkReplyKey`. Page served as `vi-thavath.github.io/sombot`, saved site repository
`someone/sombot`, replies repo `vi-thavath/sombot-replies`: "Saved." With nothing saved, the same repo is refused.
LOW: he must have a site repository of another owner saved. Fix: also compare with the owner in the page's address.
