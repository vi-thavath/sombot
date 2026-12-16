# Bugs

| ID | Severity | Status | Bug |
|---|---|---|---|
| BUG-01 | MEDIUM | FIXED 2026-12-16 | Sealing while photos are still being added drops the unfinished ones without a word |
| BUG-02 | LOW | FIXED 2026-12-16 | "Write another" discards a sealed letter that was never downloaded or published, without asking |
| BUG-03 | LOW | FIXED 2026-12-16 | "Write another" while publishing hides a GitHub failure, so the letter is lost unnoticed |

All three fixed in `site/js/write.js` and checked by `tests/ac_13_no_lost_letters.py`.

Reproduced 2026-12-16 in Edge on a temp copy of the site.

**BUG-01** `site/js/write.js` (`addPhotos`, `onSeal`): add 4 photos and tap **Seal the letter** while
the bar says "Adding photo i of 4": 2 of 4 were in the sealed letter. Control, waiting for the bar:
4 of 4. With one-tap sending that letter is published straight away. MEDIUM, not HIGH: the
window is a few seconds, the progress bar is showing, the question and answer fields come after the photos,
and sealing again recovers it. Fix: keep the seal button disabled until the photos are in, plus a check
for it.

**BUG-02 / BUG-03** `writeAnother` clears the form and the sealed letter at once. Fix: ask first when
the letter is neither downloaded nor published.
