# Sombot

Locked letters in themed envelopes. Write a letter, lock it with a question only she can
answer, and send her a link. The letter is encrypted in your browser (AES-256-GCM, key
derived from the answer); the site only ever holds the locked file.

Occasions: wedding anniversary · Christmas · Valentine's Day · Women's Day · birthday · celebration.

## Send a letter

1. Open `write.html` on the live site (`https://<you>.github.io/<repo>/write.html`).
2. Pick an occasion, write the letter, add photos / a YouTube song / an open date if you like.
3. Set the question and answer, then **Seal the letter**.
4. **Download letter file**, then on GitHub open `site/letters/`, choose **Add file → Upload files**,
   and upload it. The site updates in about a minute.
5. Send her the link shown on the page.

## One-tap sending (no download/upload)

Set up once: create a fine-grained GitHub token at
https://github.com/settings/personal-access-tokens/new with **Only select repositories → this repo**
and **Contents: Read and write**, then paste it under **One-tap sending** on the writing page and
tap **Save key on this device**. From then on, **Seal the letter** also publishes it; the page says
**Live now** when her link works (about a minute). The key stays on that device; **Forget key**
removes it, and you can revoke it on GitHub any time.

## Letters back

An opened letter has a **Write back** button: one reply per letter, locked with the same answer.
The reply link opens her letter from the envelope with yours under it.

- **Words and a song** work with no setup; the whole reply travels inside the link.
- **Photos** need a replies key, saved once on the device you write from, under **Replies with
  photos** on the writing page (the steps are there). It needs its own public repository,
  `sombot-replies`, in a free GitHub organization (not under the site's own account: pages of one
  account can read each other's saved data), and a fine-grained token with **Contents: Read and write** on that repository only.
  A copy goes, locked, inside each letter sealed from then on, so she needs no key.
- Whoever guesses a letter's answer also gets that key: they could add or delete files in
  `sombot-replies`, but not change this site. Revoke the token on GitHub to stop it.

## Remove a letter

On GitHub, open `site/letters/<id>.json` → **Delete file** → commit. Her link stops working
about a minute later. Git keeps the old file in the repo's history, still encrypted.

## Run locally

```powershell
python -m http.server 8080 --directory site    # then open http://localhost:8080/write.html
node --test "tests/*.test.mjs"                  # unit tests
python tests/ac_04_no_plaintext.py              # one acceptance check (needs Playwright)
```

## Good to know

- The locked file is public. Choose an answer a stranger couldn't guess or look up; longer is safer.
- "Don't open until" is a gentle lock in the page, not in the encryption.
- Theme music is synthesised in the browser from public-domain melodies; there are no audio files.
