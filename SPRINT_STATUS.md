# Sprint Status
# This is the AI's working memory — updated every sprint
# On reconnect or new session: load THIS file + AGENTS.md + GOAL.md + DECISIONS.md

Last updated: 2026-12-16
Current sprint: 1 (complete, reviewed 2026-12-16)
Project: Sombot — encrypted letters in occasion envelopes
Overall status: v1 FINISHED and LIVE (owner, 2026-12-16). Do not rebuild. All GOAL.md checks met (ac_08 passed 2026-12-16).

Live: https://vi-thavath.github.io/sombot/ · writer: /write.html · repo: github.com/vi-thavath/sombot (SHA-256 objects)

---

## Sprint 1 — COMPLETE
Goal: write a letter, lock it with her question, send a link; she opens an occasion envelope.
Shipped (commits afb21ae → ddec5b7):
- AES-256-GCM in the browser, key = PBKDF2-SHA256(600k) over the normalised answer.
- 7 occasions (anniversary, Christmas, Valentine's, Women's Day, birthday, New Year,
  celebration): flat colour field, tone-on-tone envelope, accent seal with line icon,
  gift-wrap motif wallpaper (page + letter watermark), own particle effect, own
  public-domain music-box melody.
- Question written on the envelope; the seal is the button. Opening: seal swells + ring,
  cracks + sparks, flap flips, card rises and grows into the letter, lines fade in.
- Photos (uncropped, up to 6, progress bar), YouTube song (200x200 player at the end,
  autoplays, music bar controls it), soft "don't open until" countdown.
- One-tap sending: fine-grained GitHub key saved per device publishes the letter via the
  API; manual download/upload remains the fallback.
- Deploy: GitHub Actions → Pages, plain-git checkout (SHA-256), ?v=<commit> stamping.
- Late changes (2026-12-07): opening plays even with "reduce motion" on (the user's device has it);
  wedding anniversary is pink (white petals + gold, strawberries in wallpaper); birthday is dark red
  #8e1222 with big sunflowers + strawberries (her favourites) and a sunflower seal.
- Her favourites to remember for new themes: red, sunflowers, strawberries.
- Evening: all effects ~1.5-2x bigger; New Year = falling gold/silver stars + confetti + bigger
  fireworks; Celebration = festive teal #08615e, gold seal, multicolour confetti + gold stars.

Tests: node unit (4) + tests/ac_01..ac_13 (Playwright on installed Edge). All exit 0
(ac_08 reads tests/live.json, gitignored: a live test letter's link, answer, expected line).

---

## Open items
| Item | Waiting on | Status |
|------|------------|--------|
| Claude Design canvas still shows the first New Year icon | only if user wants it synced | optional |
| Possible: Khmer New Year occasion (offered, not chosen) | user | idea |
| Stale GitHub Actions run #1 shown "In progress" | user can cancel it in Actions | harmless |

---

## Open Bugs (details: BUGS.md)
| Bug | Severity | Sprint found | Status |
|-----|----------|-------------|--------|
| _(none; BUG-01 to 03 fixed 2026-12-16, tests/ac_13)_ | | | |

---

## Key Decisions Made
Full log with reasons: DECISIONS.md. Security notes per push: REVIEW.md.

---

## /team run: phase 2, one-off reply (started 2026-12-31)
Brief: she can answer a letter once, like a real letter; he reads it, done. Keep it easy.
- Proposed: reply travels as ciphertext in the link itself (`#...`), locked with the same answer; no key or account for her.
- Step 1 done 2026-12-31: REQUIREMENTS.md, GOAL.md phase 2, tests ac_14 to ac_19 written (all exit 1 on current code, exit 0 on a throwaway reference, 14/14 breakages caught); photo replies added on the owner's request.
- Steps 2 and 3 done 2026-12-31: tests approved and locked, phase 2 built into site/ (uncommitted), ac_20 corrected with the owner's OK.
- Steps 4 and 5 done: two reviews, last verdict COMPLETE; BUG-04 to BUG-13 fixed (ac_19, ac_21, ac_22). BUG-11 to 13 were fixed after the last review and are covered by ac_22 only.
- Step 6: owner approved the push to main 2026-12-31. Pushed (81219a4), live and checked. Gate rc=0, 22/22.
- Open: the owner saves the replies key on write.html, then tries one real reply with a photo and a song between two phones (chat app, iPhone song). ac_18 failed once in a gate run with its output lost; likely a dropped Google Fonts connection, since fixed in tests/_site.py.
- Owner to do: create the public sombot-replies repo and its key; after the push, save the key on write.html and try one real reply between two phones.
