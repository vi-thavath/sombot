# Project: Sombot, phase 2: write back
# Created: 2026-12-31
# Status: APPROVED 2026-12-31

## Overview
She can answer a letter once, from the letter itself, with no account, key or setup. Her reply
is a real letter, with photos: sealed, sent as a link, opened from the envelope, and shown as a thread with
the letter it answers. Then the exchange is done.

## Users
Writer of the reply: the wife, on her phone. Reader: the husband, on any device.

## Functional Requirements
FR-01: When the letter carries a replies key, the sealed reply (up to 6 photos) is uploaded to a
       separate public repo as `<letter id>.txt`; the link is `?l=<letter id>&reply=1`.
       Without a working key it is words only, inside the link (`?l=<letter id>#r=<ciphertext>`), nothing uploaded.
FR-02: It is locked with the answer that opened the original letter (same key derivation as a
       letter, new salt) and tied to that letter's id.
FR-03: "Write back" shows under an opened letter, including letters already sent. To and From are filled in.
       A YouTube song is optional; without one the occasion's music box plays.
FR-04: "Seal & send" opens the phone's share menu; "Copy link" where there is none.
FR-05: The reply link opens the same occasion's envelope; reply first, original letter under it.
FR-06: One reply per letter: on every phone when uploaded, per browser when words only. A reply has no "Write back".
FR-07: Unsent words are never saved; leaving the page asks first. After sending, only the sealed link is kept.
FR-08: The writer saves the replies key once per writing device; a copy is sealed into each new
       letter. The page refuses a key that can also write to the site's repo, or a replies repo with the site's own owner.
FR-09: If a YouTube song hasn't started about 4 seconds after a letter opens, "Tap to play our song"
       shows and leads to the player (letters and replies).

## Acceptance Criteria
AC-14 (FR-01, 02): `tests/ac_14_reply_sealed.py`
AC-15 (FR-03, 04, 06): `tests/ac_15_write_back.py`
AC-16 (FR-05, 06): `tests/ac_16_open_reply.py`
AC-17 (FR-04, 07 and odd inputs): `tests/ac_17_reply_edges.py`
AC-18 (FR-01, 06): `tests/ac_18_reply_photos.py`
AC-19 (FR-08): `tests/ac_19_replies_key.py`
AC-20 (FR-09): `tests/ac_20_song_nudge.py`
AC-21 (review fixes): `tests/ac_21_review_fixes.py`
AC-22 (second review): `tests/ac_22_second_review.py`
AC-01 to AC-13 keep exiting 0.

## Constraints
A words-only link is at most 4000 characters (a Telegram message holds 4096).

## Out of Scope
Choosing the occasion, an open date or a new question for a reply; photo replies to letters sealed before the key was saved; a second round; a notification when the reply is read;
enforcing "once" across devices; recovering a reply whose chat message was deleted.
