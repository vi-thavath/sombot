"""
AC-04: No letter file in site/letters/ contains any plaintext of its letter (checked by
searching the file for words from the letter).

Checked two ways:
  1. A letter written THROUGH THE WRITING PAGE: the downloaded file has none of its words,
     and the same file, served, opens in the reading page (and in Preview) with the right answer.
  2. Every file already in site/letters/ has only the sealed fields, with base64 payloads.
"""
import json
import re
import sys
from pathlib import Path
from _site import SITE, served_site, browser, watch_errors, unlock

TEXT = "Sorry for burning the pancakes. Breakfast in bed on Sunday, promise."
WORDS = ["Sorry", "pancakes", "Breakfast", "Sunday", "promise", "Dara", "Vanna"]
B64 = re.compile(r"^[A-Za-z0-9+/]+=*$")

# --- 2. files already in the repo ---
for f in sorted((SITE / "letters").glob("*.json")):
    d = json.loads(f.read_text(encoding="utf-8"))
    assert set(d) == {"v", "theme", "question", "salt", "iv", "data"}, f"{f.name} has keys {sorted(d)}"
    for k in ("salt", "iv", "data"):
        assert B64.match(d[k]), f"{f.name}: {k} is not base64: {d[k][:40]!r}"

# --- 1. through the writing page ---
with served_site() as base, browser() as b:
    ctx = b.new_context(viewport={"width": 375, "height": 740}, accept_downloads=True)
    page = ctx.new_page()
    errors = watch_errors(page)
    page.goto(base + "write.html")
    page.click('.occasion[data-id="christmas"]')
    theme = page.get_attribute("html", "data-theme")
    assert theme == "christmas", f"picking Christmas set data-theme={theme!r}"
    page.fill("#to", "Dara")
    page.fill("#text", TEXT)
    page.fill("#from", "Vanna")
    page.fill("#question", "Our cat's name?")
    page.fill("#answer", "Mochi")
    page.fill("#answer2", "mochi ")
    page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)

    link = page.input_value("#link")
    m = re.search(r"\?l=([a-z0-9]+)$", link)
    assert m, f"link has no letter id: {link!r}"
    lid = m.group(1)
    with page.expect_download() as dl:
        page.click("#download")
    raw = Path(dl.value.path()).read_text(encoding="utf-8")
    assert dl.value.suggested_filename == f"{lid}.json", f"file {dl.value.suggested_filename!r} vs link id {lid!r}"
    found = [w for w in WORDS if w.lower() in raw.lower()]
    assert not found, f"plaintext words in the letter file: {found}"
    sealed = json.loads(raw)
    assert sealed["theme"] == "christmas" and sealed["question"] == "Our cat's name?", \
        f"clear fields: {sealed['theme']!r}, {sealed['question']!r}"

    # Preview opens the same letter in a new tab.
    with ctx.expect_page() as pv:
        page.click("#preview")
    prev = pv.value
    errors += watch_errors(prev)
    prev.wait_for_selector("#unlock:not([hidden])", timeout=20000)
    unlock(prev, "MOCHI")
    prev.wait_for_selector("#letter:not([hidden])", timeout=20000)
    assert prev.text_content("#body") == TEXT, f"preview body: {prev.text_content('#body')!r}"
    assert not errors, f"console errors: {errors}"

# The downloaded file, served as a real letter, opens with the right answer.
with served_site({lid: sealed}) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    page.goto(base + f"?l={lid}")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "mochi")
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    dear = page.text_content("#dear")
    assert dear == "Dear Dara,", f"greeting was {dear!r}"
    assert page.text_content("#body") == TEXT, f"body was {page.text_content('#body')!r}"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
