# Sombot — agent brief

Read this file at the start of every session, before anything else.

## Goal
A static website on GitHub Pages where I write an encrypted letter to my wife, pick an
occasion envelope (wedding anniversary, Christmas, Valentine's, Women's Day, birthday,
New Year, celebration), and send her a link; she answers a question only she knows to open it.
For: me (writer) and my wife (reader, on her phone). Acceptance criteria: `GOAL.md`.

## Stack
Plain HTML + CSS + vanilla JS (ES modules), no build step, no framework. Web Crypto
(PBKDF2-SHA256 → AES-256-GCM). Tests: Node 22 built-in runner (`node:test`). Hosting:
GitHub Pages serving `site/`. Letters: encrypted JSON in `site/letters/{id}.json`.

## Commands (exact, run from the repo root)
- Run:    `python -m http.server 8080 --directory site`  then open http://localhost:8080
- Test:   `node --test "tests/*.test.mjs"`
- Lint:   none yet
- Accept: `foreach ($f in Get-ChildItem tests/ac_*.py) { python $f.FullName; "$($f.Name) exit=$LASTEXITCODE" }`
- Deploy: `git pull --rebase origin main; git push origin main` → `.github/workflows/pages.yml` publishes `site/` to Pages.
  Pull first, always: the writing page commits letters to GitHub directly (one-tap sending).

## Conventions
- The letter text, photos, music link and open-date leave the writer's browser ONLY as
  AES-GCM ciphertext. No plaintext in the repo, URL, logs or analytics — ever.
- Key = the answer to a per-letter question, normalised (Unicode NFKC, lowercase, all
  whitespace removed) so "Phnom Penh" == "phnompenh". The question itself is stored in clear.
- Seven occasion themes are first-class: each has its own colours (field, accent), seal icon,
  particles and a public-domain melody played by the Web Audio music box, in `site/themes/{occasion}/`
  (`theme.css` + `theme.js`). Adding a theme = one folder + one id in `site/js/themes.js`.
- Phone-first (design at 375px wide, then scale up). English first; Khmer must render
  correctly (Noto Sans Khmer) but UI copy is English.
- No copyrighted audio files in the repo. Custom songs = a YouTube link inside the
  encrypted letter, played via the official embed.
- Render letter content with `textContent` only; the page CSP forbids inline script and eval.
- "Don't open until" is a soft lock enforced in the page, not by cryptography — say so in the UI.

## Definition of done
Done only when: the test command exits 0 in a run performed now; every `GOAL.md`
criterion has a `tests/ac_*.py` that exits 0; and the diff has been re-read against
this file before reporting. Report exit codes and counts, never "PASS".

## Library skills that apply
- `F:/Thavath/ai/anthropics-skills/skills/frontend-design/SKILL.md` — envelope themes, layout
- `F:/Thavath/ai/ai-skills/domain/WEB_APP_ACCEPTANCE.md` — judge the real page in a browser
- `F:/Thavath/ai/anthropics-skills/skills/webapp-testing/SKILL.md` — Playwright checks
- `F:/Thavath/ai/ai-skills/domain/PRE_PUSH_SECURITY.md` — before every push (public repo)
- `F:/Thavath/ai/vibe-security-skill/vibe-security/SKILL.md` — crypto/client-side review
- Always: `F:/Thavath/ai/ai-skills/domain/KARPATHY_GUIDELINES.md`. Method skills (TDD,
  debugging, review) only when a step needs one, by path from `F:/Thavath/ai/superpowers/skills/`.

## Delegation (who does what)
Local model (nbc-flash) does: code + reading.
- Claude: plans, writes specs and acceptance scripts, reviews, hard debugging.
- nbc-flash: types the code from a skeleton spec, reads large inputs, extracts. Its output
  is a claim; a script checks it.
- Sonnet (`coder-sonnet` subagent): code nbc-flash returned empty or failed twice. Haiku
  (`explore-cheap`): searching the codebase. Full table: `RULES.md` "Models and context".
- Confidential data: no (letter text and answers still never go in the repo or logs).
- Judge every result with `python F:/Thavath/ai/ai-skills/tools/judge.py tests/ac_*.py`.
- Live view: `python F:/Thavath/ai/ai-skills/tools/watch.py` in a split terminal.

## Needs my approval first
Merge or push to main · deploy · database migrations · deleting data or files ·
anything customer-facing · anything that costs money · creating or making the GitHub repo
public · committing any letter file · changing the crypto parameters or key normalisation
(breaks every letter already sent).

## Same mistake twice
Propose a one-line rule for this file (never edit it silently) and log the mistake in
`F:/Thavath/ai/ai-skills/memory/MISTAKES.md` + `MISTAKES_INDEX.md`.

## Global library
This project links to the global skill and agent library at F:/Thavath/ai.
Read these too, from disk if the imports did not load:
@F:/Thavath/ai/ai-skills/RULES.md
@F:/Thavath/ai/ai-skills/ORCHESTRATOR.md
@F:/Thavath/ai/ai-skills/memory/MISTAKES_INDEX.md
@F:/Thavath/ai/ai-skills/memory/SKILL_REGISTRY.md
