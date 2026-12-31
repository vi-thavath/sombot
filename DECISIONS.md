# Decisions

Append-only. One row per choice. To change a decision, add a new row that says which
earlier row it supersedes; never edit or delete an old row.

| Date | Decision | Reason |
|---|---|---|
| 2026-12-07 | Agent: Claude Code only | user choice |
| 2026-12-07 | Delegation: nbc-flash does nothing | user: "just Claude" |
| 2026-12-07 | Stack: static HTML/CSS/vanilla JS, no build step, hosted on GitHub Pages | user: "yes if possible Github (Alr have account)" |
| 2026-12-07 | Unlock by per-letter security question; answer is the key | user: "B sound cooler" |
| 2026-12-07 | Letter is always encrypted (AES-GCM, key from PBKDF2 over the normalised answer) | user hard rule: "letter must be encrypted" |
| 2026-12-07 | Phone-first; English first, Khmer supported | user: "phone first", "Khmer is fine, but prioritize English" |
| 2026-12-07 | Themed envelope per occasion: anniversary, Christmas, Valentine's, Women's Day, birthday, celebration | user: "no themes for specific occasion like I told you?" |
| 2026-12-07 | v1 includes photos, music, "don't open until"; no handwriting font | user choice |
| 2026-12-07 | Letters stored as encrypted files in the repo, not in the URL (photos too big for a link) | consequence of user wanting photos; proposed by Claude, open to change |
| 2026-12-07 | Music: royalty-free track per theme + optional YouTube embed link; no copyrighted files in repo | user asked about copyrighted music; proposed by Claude, open to change |
| 2026-12-07 | Test framework: Node 22 built-in `node:test` | Claude default, not discussed with user — correct me |
| 2026-12-07 | Theme music: Web Audio music box playing public-domain melodies (Canon in D, Jingle Bells, Für Elise, Vivaldi Spring, Happy Birthday, Ode to Joy); supersedes the royalty-free-track row | Claude choice: no audio files and no licence to check; open to change |
| 2026-12-07 | Occasion and question stored in clear (envelope must render before unlocking); open-date stays encrypted, so the countdown shows after the right answer | Claude choice, follows the user's "letter must be encrypted" rule |
| 2026-12-07 | Publishing a letter = upload `{id}.json` to `site/letters/` on github.com, no token in the browser | Claude choice: keeps GitHub credentials out of the site |
| 2026-12-07 | Browser checks use Playwright with the installed Edge (`channel="msedge"`) | Claude choice: no browser download needed |
| 2026-12-07 | Local repo rebuilt with SHA-256 object format to match the GitHub repo (old SHA-1 .git kept as a scratchpad backup) | user choice: "Convert local to SHA-256" |
| 2026-12-07 | Fixed library pre-push hook (`ai-skills/tools/hooks/git/pre-push`): an all-zero ref id of any length means "new branch"; added a SHA-256 case to `tools/tests/ac_pre_push.py` | user choice: "Fix library hook first" |
| 2026-12-07 | Redesign: minimal-modern. Flat deep field per occasion, tone-on-tone envelope, one bright accent seal with a line icon, white letter card, Schibsted Grotesk; dropped cream paper, textures, serif fonts (designed in the Claude Design canvas "Sombot stationery redesign") | user: "don't like that cream background, it screams AI", "in the mid of minimal but modern"; approved: "now that is better" |
| 2026-12-07 | Seventh occasion: New Year (ink-blue field, silver seal, fireworks, Auld Lang Syne) | user: "any thing for New year celebration?" then "build it" |
| 2026-12-07 | Photos shown whole at their own shape, full width, one after another (no cropping) | user choice: "Uncropped, full width" |
| 2026-12-07 | YouTube song autoplays as the letter opens and the music bar plays/pauses it (player stays visible, per YouTube's terms; iPhone may still need a tap) | user choice: "YouTube autoplays" |
| 2026-12-07 | Occasion effect runs in front of the letter: a flurry for ~4.5 s on opening, then a light drift; faint shadow so white snow shows on the white card | user: "if it's christmas, no artifact like snow when opening the letter?" |
| 2026-12-07 | YouTube player sits at the very end of the letter (after photos and signature), min 200 px tall; supersedes "under the greeting" | user: "position should just be on the bottom, the main point is the message and photo"; chose "Small player at bottom" over a hidden player (against YouTube's terms) |
| 2026-12-07 | With "reduce motion" on, the occasion effect still drifts slowly (60% density, 45% speed); only the flurry, bursts and fireworks are skipped. Snowflakes made bigger and brighter | user: "where is the artifact (snow ...)" — on a reduce-motion device it had shrunk to two still dots |
| 2026-12-07 | YouTube player is a 200x200 square (YouTube's minimum) at the end of the letter, "Our song" label beside it | user: "I want it as small as possible at the bottom" |
| 2026-12-07 | Deploy stamps every css/js reference with ?v=<commit> (`scripts/stamp_version.py`) so browsers don't run stale files from GitHub Pages' 10-minute cache; ac_10 checks the stamped build | user saw old behaviour after deploys ("snow static", "still see it on top") |
| 2026-12-07 | Answer form is written on the envelope's pocket and the wax seal is the submit button (tall card envelope); wrong answer shakes the envelope, right answer breaks the seal in place | user: "overlay it on top of the envelope and once they input the code, it will look like the envelope is being broken and open" |
| 2026-12-07 | Each occasion's background is a faint tone-on-tone "gift wrap" scatter of its objects (e.g. Christmas: tree, gift, star, ornament, snowflake), line-drawn in `js/motifs.js` | user: "background of each occasion to reflect with sort of artifact for each event... anniversary cake or heart, christmas tree" |
| 2026-12-07 | The letter card carries a faint watermark of the occasion's objects, in the occasion colour at 9% | user: "the letter itself can't have watermark (as per occasion)?" |
| 2026-12-07 | About twice the particles (ambient ~36 on a phone, opening flurry >=120, reading drift 85%); flurry surplus fades out over 1.5 s | user: "more snow or other artifact please" |
| 2026-12-07 | Every occasion has a distinct effect: wedding anniversary = rose petals + gold hearts + sparkles; Christmas = real six-armed snowflakes, ~3x as many; New Year = fireworks every ~0.35-0.8 s. The effect layer is in front of the envelope from the start | user: "artifact should be for all, depending on the occasion... wedding should also be sth, new year mostly firework... make it snowflake and more" |
| 2026-12-07 | Opening animation in four steps (~2.3 s): seal swells + ring ripples, seal cracks + sparks, flap flips with overshoot + letter slides up, envelope drops away + letter comes into focus | user: "create a cool animation when we open the envelope, it looks bland" |
| 2026-12-07 | Opening is one continuous motion: the card rising out of the envelope grows into the letter (a white card travels from the card's box to the letter's box) while the envelope falls away; then the letter's lines fade in top to bottom | user: "animation looks stiff, like just 2 frames of unrelated picture" |
| 2026-12-07 | Writing page shows a progress bar ("Adding photo i of n") while photos are shrunk; each photo appears as soon as it's ready | user: "when uploading photo: show progress bar" |
| 2026-12-07 | No letter expiry: letters stay as keepsakes; remove one by hand on GitHub. (Capacity: ~1-3 MB per photo letter vs GitHub Pages' 1 GB) | user choice: "Keep them all" |
| 2026-12-07 | One-tap sending: with a fine-grained GitHub key (this repo, Contents read/write) saved on the writer's device, sealing publishes the letter through GitHub's API and the page reports "Live now"; manual download/upload stays as the fallback | user choice: "Seal & send, one tap" |
| 2026-12-07 | The opening animation plays even with "reduce motion" on (it is the act of opening, ~2 s, nothing loops); other motion stays calmed under that setting | user: "I don't see the opening animation" — their device has reduce motion on, which skipped it |
| 2026-12-07 | Wedding anniversary becomes pink (#9c3864 field, blush seal, white petals + gold); strawberries join its wallpaper | user: "wedding can we use pink theme?", "her favorite fruit is strawberry" |
| 2026-12-07 | Birthday becomes red (#b71c2b) with a sunflower-yellow sunflower seal; effect = sunflower petals, little sunflowers, strawberries; wallpaper = sunflowers, strawberries, cakes, balloons | user: "birthday, she likes red and sunflower", "her favorite fruit is strawberry" |
| 2026-12-07 | Birthday: darker red (#8e1222, white text 9.3:1); mostly sunflowers and strawberries, bigger (sunflowers 12-20 px, strawberries 10-16 px), slightly fewer; strawberries brighter with a light outline so they show on red | user: "more sun flower, strawberry and maybe make it darker red, and make those artifacts bigger" |
| 2026-12-07 | All occasion effects about 1.5-2x bigger (slightly fewer of each); New Year gets falling gold/silver stars and confetti plus bigger fireworks; Celebration becomes festive teal (#08615e) with gold seal and multicolour confetti + gold stars | user: "why new year no artifact like others?", "make each occasion's artifacts big too", "celebration, why black? make it festive" |
| 2026-12-14 | /team model: sonnet | user: "1.a" (No, Sonnet) |
| 2026-12-14 | Delegation: nbc-flash does code + reading; supersedes "nbc-flash does nothing" (2026-12-07) | user: "2.a" |
| 2026-12-14 | Project data is not confidential; the rule that letter text never enters the repo or logs stays | user: "3. not confidential" |
| 2026-12-16 | Sombot v1 is finished; only ac_08 (live letter check) is left open | user: "sombot v1 is already finished anyway" |
| 2026-12-16 | Adopt the `gate.py` check in `/done`; current `tests/ac_*.py` locked as approved in `tests/approved.json` | user: "yeah do it all bro" |
| 2026-12-16 | "Write another" asks before discarding a letter that was neither downloaded nor published; locked test `ac_12` gained one line to answer it, and the tests were re-approved | user: "Yes, change ac_12 (Recommended)" |
| 2026-12-31 | /team model: opus for phase 2; supersedes "sonnet" (2026-12-14) | user: "run Opus bruh" |
| 2026-12-31 | A reply is an actual letter, shown as a thread with the letter it answers | user: "it would be an actual letter bro , bsically like a thread of some sort" |
| 2026-12-31 | Unsent replies are not saved on the device | user: "saved : no , she can only write and replay" |
| 2026-12-31 | Replies can carry photos: uploaded sealed to a separate public replies repo, with a key limited to that repo sealed inside each new letter; words-only link as the fallback. Accepted risk: whoever guesses a letter's answer can add or delete files in the replies repo, not the site | user: "alright then let's go", after the trade-off was explained |
| 2026-12-31 | A reply can carry a YouTube song, like a letter | user: "and music ?" |
| 2026-12-31 | "Tap to play our song" prompt when the browser holds a YouTube song back; phase 2 tests ac_14 to ac_20 approved and locked; build into site/ | user: "ok yeah let's do that ." |
| 2026-12-31 | Phase 2 code applied from the tested reference instead of retyping it through nbc-flash | Claude choice: the finished, tested code already existed, and a spec would have been as long as the code |
| 2026-12-31 | Locked test ac_20 changed: half-second pause between scrolling to the player and clicking it (same checks); re-approved | user: "ok sure." |
| 2026-12-31 | The replies repo lives in a free GitHub organization, and the page refuses one under the site's own owner (all github.io pages of one owner share browser storage); supersedes "separate repo under the same account". Locked ac_19 updated and re-approved | user: "ok done in an org", then "yes pls" |
| 2026-12-31 | One `.betterleaksignore` entry for a SHA-256 test fingerprint in tests/approved.json (false positive); push phase 2 to main when tests and review are clean | user: "yes pls" |
| 2026-12-31 | Added ac_21 and ac_22 (checks for the two reviews' bugs) and locked them; no approved check was loosened | Claude choice: adding tests needs no approval; tell me if you disagree |
