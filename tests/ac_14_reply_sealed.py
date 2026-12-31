"""
AC-14: a reply link carries the whole reply, only as ciphertext, and opens only with the
same answer beside the same letter.
"""
import base64
import re
import sys
from _reply import LID, ANSWER, REPLY, reply_cli

khmer = {**REPLY, "text": "អូនសម្លាញ់ ❤️🌻\n\nLine two <b>not bold</b>"}
odd = {"v": 1, "to": "", "from": "", "text": "x", "writtenAt": "2026-12-31T08:00:00.000Z"}
s = [{"seal": r, "id": LID, "answer": ANSWER} for r in (REPLY, REPLY, khmer, odd)]
first, second, km, tiny = reply_cli(s)

for code in (first, second, km, tiny):
    # Safe in chat apps: nothing they turn into spaces or bold, and a letter at the very end.
    assert re.fullmatch(r"[A-Za-z0-9/-]*[A-Za-z]", code), f"unsafe characters in a reply link: {code[-40:]!r}"
assert first != second, "sealing twice gave the same link: the salt or iv is reused"
raw = base64.b64decode(first[:-1].replace("-", "+") + "==")
for word in ("sunflower", "strawberry", "Dara", "Reply"):
    assert word not in first and word.encode() not in raw, f"{word!r} is readable in the reply link"

middle = len(first) // 2
flipped = first[:middle] + ("A" if first[middle] != "A" else "B") + first[middle + 1:]
o = lambda code, answer=ANSWER, lid=LID: {"open": code, "id": lid, "answer": answer}
got = reply_cli([
    o(first), o(first, " phnompenh "), o(km), o(tiny), o(first + "."),
    o(first, "siem reap"), o(first, lid="otherletter2"), o(flipped), o(first[:-20]), o(""), o("%"), o("z"),
])
names = ["right answer", "forgiving answer", "Khmer and emoji", "one-letter reply", "full stop stuck to the link",
         "wrong answer", "another letter's id", "one character changed", "link cut short", "empty", "lone %", "only the end mark"]
want = [REPLY, REPLY, khmer, odd, REPLY] + [None] * 7
for name, g, w in zip(names, got, want, strict=True):
    assert g == w, f"{name}: expected {w}, got {g}"
print(f"{len(want)} openings checked")
sys.exit(0)
