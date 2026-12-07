"""
AC-01: Encrypting a letter then decrypting it with the right answer returns the identical
letter (text, photos, music link, open-date).
"""
import sys
from _site import seal, open_sealed, TINY_IMAGE

letter = {
    "v": 1, "to": "Srey", "from": "Bong",
    "text": "Line one.\n\nLine two — with Khmer: សួស្តី និង ស្រឡាញ់ 💌",
    "photos": [TINY_IMAGE, TINY_IMAGE],
    "song": "dQw4w9WgXcQ",
    "openAt": "2027-02-14T01:00:00.000Z",
    "writtenAt": "2026-12-07T08:00:00.000Z",
}
sealed = seal(letter, "Where did we first meet?", "phnompenh", "valentine")
assert set(sealed) == {"v", "theme", "question", "salt", "iv", "data"}, f"sealed keys: {sorted(sealed)}"
assert sealed["theme"] == "valentine", f"theme stored as {sealed['theme']!r}"
got = open_sealed(sealed, "phnompenh")
assert got == letter, f"round trip changed the letter: {got!r}"
# Two seals of the same letter must differ (fresh salt + iv each time).
again = seal(letter, "Where did we first meet?", "phnompenh", "valentine")
assert again["data"] != sealed["data"], "same ciphertext twice: salt/iv are not random"
sys.exit(0)
