# GOAL

> **Status: v1 is finished and live** (owner, 2026-12-16). Do not rebuild it. Every check below
> is met (`ac_08`, live letter, passed 2026-12-16). New work starts from a new request.

## What I want

A website, hosted free on GitHub Pages, where I write a short letter (a sorry, a love
note, a celebration) to my wife and send her a link she can open on any device. The
letter is encrypted: it only opens when she types the answer to a question only she
knows. The letter arrives in an envelope themed for the occasion — wedding anniversary,
Christmas, Valentine's, Women's Day, birthday, or a general celebration — with its own
look, animation and music. A letter can carry photos, a song, and a "don't open until"
date.

## How I will know it worked

- [x] Encrypting a letter then decrypting it with the right answer returns the identical letter (text, photos, music link, open-date).
- [x] The answer is forgiving of case and spaces: "Phnom Penh" opens a letter whose answer was "phnompenh"; Khmer answers round-trip too.
- [x] A wrong answer fails to decrypt and the page shows no part of the letter.
- [x] No letter file in `site/letters/` contains any plaintext of its letter (checked by searching the file for words from the letter).
- [x] Each of the 7 occasions has a theme folder with an envelope style and a music track, and the letter page renders it with no console errors.
- [x] The letter page works at 375px wide with no horizontal scroll.
- [x] Before the "don't open until" date the page shows a countdown instead of the letter.
- [x] The site is live at a public github.io URL and a sample letter opens there.

### Phase 2: write back (requested 2026-12-31, details in `REQUIREMENTS.md`)

- [x] A reply link holds the whole reply as ciphertext only, and opens only with the same answer beside the same letter (`ac_14`).
- [x] She can write back from the opened letter and send it through the share menu, once per letter; without a replies key nothing is uploaded (`ac_15`).
- [x] The reply link opens her letter from the envelope with the original under it, and offers no further reply (`ac_16`).
- [x] Empty, too long, unsent, no share menu, preview, and a link pasted over an open letter are all handled (`ac_17`).
- [x] She can add photos: sealed on her phone, uploaded once to the replies repo, short link; a lost connection or dead key loses nothing (`ac_18`).
- [x] She can add a YouTube song, which starts when her letter opens; a link that isn't YouTube is refused (`ac_15`, `ac_16`, `ac_17`).
- [x] Where the browser holds the YouTube song back (iPhones), "Tap to play our song" appears and leads to the player (`ac_20`).
- [x] The replies key is saved once, travels only sealed inside letters, and is refused if it can change the site (`ac_19`).

## External dependencies

| What | Where | Verified? |
|---|---|---|
| GitHub account + Pages | github.com (user has an account) | not yet |
| Web Crypto PBKDF2 + AES-GCM | browser / Node 22 `globalThis.crypto` | yes — skeleton test 2026-12-07 |
| YouTube embed for custom songs | youtube-nocookie.com/embed | not yet (needs network) |
| Theme music | synthesised in-browser, public-domain melodies | yes — no external dependency |
| Fonts: Young Serif, Literata, Figtree, Noto Serif Khmer | Google Fonts | not yet on the live site |

## Out of scope

- Accounts, logins, a server or a database.
- Hosting copyrighted audio files.
- Handwriting-style fonts.
- Making the open-date lock cryptographically unbreakable.

## Human judgement required

- Does each envelope feel right for its occasion?
- Which royalty-free track goes with each theme.
- Whether a given security question is hard enough for others to guess.

## Do not touch

- `F:/Thavath/ai` (global library) from this project.
