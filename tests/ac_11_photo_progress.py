"""
AC-11 (added on request, not a GOAL.md line): adding photos on the writing page shows a
progress bar ("Adding photo i of n") while they are shrunk, then every photo appears and
the bar goes away.
"""
import base64
import sys
import tempfile
from pathlib import Path
from _site import served_site, browser, watch_errors, png_data_url

tmp = Path(tempfile.mkdtemp(prefix="sombot-photos-"))
files = []
for i in range(3):  # big enough that shrinking each one takes a moment
    f = tmp / f"photo{i}.png"
    f.write_bytes(base64.b64decode(png_data_url(2400, 1800, (40 * i + 60, 120, 140)).split(",", 1)[1]))
    files.append(str(f))

with served_site() as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    assert page.is_hidden("#photo-progress"), "progress bar visible before adding photos"

    page.set_input_files("#photo-input", files)
    page.wait_for_selector("#photo-progress:not([hidden])", timeout=10000)
    text = page.text_content("#photo-progress-text")
    assert text.startswith("Adding photo ") and text.endswith(" of 3…"), f"progress text {text!r}"

    page.wait_for_selector("#photo-progress", state="hidden", timeout=60000)
    n = page.locator("#thumbs img").count()
    assert n == 3, f"{n} thumbnails after adding 3 photos"
    busy = page.evaluate("document.querySelector('.file-btn').classList.contains('busy')")
    assert not busy, "Add photos button still disabled after the photos were added"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
