"""
AC-02: The answer is forgiving of case and spaces: "Phnom Penh" opens a letter whose
answer was "phnompenh"; Khmer answers round-trip too.
"""
import sys
from _site import seal, open_sealed

letter = {"text": "hi"}
s = seal(letter, "Where?", "phnompenh")
for tried in ["Phnom Penh", "  PHNOM   PENH ", "phnompenh"]:
    got = open_sealed(s, tried)
    assert got == letter, f"{tried!r} did not open a letter sealed with 'phnompenh': got {got!r}"
# Forgiving, not loose: a different word must still fail.
assert open_sealed(s, "phnom pen") is None, "'phnom pen' opened a letter sealed with 'phnompenh'"

k = seal(letter, "ទីក្រុងយើង?", "ភ្នំពេញ")
for tried in ["ភ្នំពេញ", " ភ្នំ ពេញ "]:
    got = open_sealed(k, tried)
    assert got == letter, f"Khmer answer {tried!r} failed: got {got!r}"
assert open_sealed(k, "សៀមរាប") is None, "a different Khmer word opened the letter"
sys.exit(0)
