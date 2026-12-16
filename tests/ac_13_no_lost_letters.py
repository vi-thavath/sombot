"""
AC-13 (added after the 2026-12-16 review, not a GOAL.md line): the writing page never loses
photos or a letter silently. Covers BUG-01, BUG-02 and BUG-03 in BUGS.md.

  1. Sealing can't start while photos are still being added; every photo is in the letter.
  2. "Write another" asks first when the sealed letter was neither downloaded nor published.
  3. "Write another" waits while the letter is being published, so a GitHub failure is seen.
"""
import base64
import json
import sys
import tempfile
from pathlib import Path
from _site import served_site, browser, watch_errors, open_sealed, png_data_url

tmp = Path(tempfile.mkdtemp(prefix="sombot-lost-"))
files = []
for i in range(4):  # phone-sized, so shrinking takes long enough to press Seal meanwhile
    f = tmp / f"photo{i}.png"
    f.write_bytes(base64.b64decode(png_data_url(4000, 3000, (40 * i + 60, 120, 140)).split(",", 1)[1]))
    files.append(str(f))


def write_letter(page, base):
    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    page.fill("#text", "Four photos of us.")
    page.fill("#question", "Our cat?")
    page.fill("#answer", "mochi")
    page.fill("#answer2", "mochi")


def downloaded_letter(page):
    with page.expect_download() as dl:
        page.click("#download")
    return open_sealed(json.loads(Path(dl.value.path()).read_text(encoding="utf-8")), "mochi")


with served_site() as base, browser() as b:
    ctx = b.new_context(viewport={"width": 375, "height": 740}, accept_downloads=True)
    page = ctx.new_page()
    errors = watch_errors(page)
    asked = []
    answer = {"accept": False}

    def on_dialog(d):
        asked.append(d.type)
        d.accept() if answer["accept"] or d.type == "beforeunload" else d.dismiss()

    page.on("dialog", on_dialog)

    # 1. Press Seal, and Enter in a field, while photos are being added.
    write_letter(page, base)
    page.set_input_files("#photo-input", files)
    page.wait_for_selector("#photo-progress:not([hidden])", timeout=10000)
    page.locator("#seal-btn").dispatch_event("click")
    page.press("#answer2", "Enter")
    assert page.is_visible("#photo-progress"), "photos finished too fast: the check above proved nothing"
    assert page.is_disabled("#seal-btn"), "Seal is enabled while photos are still being added"
    page.wait_for_selector("#photo-progress", state="hidden", timeout=60000)
    assert page.is_hidden("#done"), "the letter was sealed before its photos were in"
    assert page.is_enabled("#seal-btn"), "Seal stayed disabled after the photos were added"
    label = page.text_content("#seal-btn")
    assert label == "Seal the letter", f"seal button says {label!r} after the photos were added"
    page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)

    # 2. Not downloaded yet: "Write another" asks, and No keeps the letter.
    page.click("#again")
    assert asked == ["confirm"], f"dialogs before discarding an unsent letter: {asked}"
    assert page.is_visible("#done"), "answering No still threw the letter away"
    got = downloaded_letter(page)
    assert len(got["photos"]) == 4, f"{len(got['photos'])} of 4 photos are in the letter"
    # Downloaded: no need to ask.
    asked.clear()
    page.click("#again")
    assert asked == [], f"asked although the letter was downloaded: {asked}"
    assert page.is_visible("#compose") and page.input_value("#text") == "", "form not cleared for the next letter"
    # Not downloaded, answering Yes: starts a new letter.
    write_letter(page, base)
    page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)
    asked.clear()
    answer["accept"] = True
    page.click("#again")
    assert asked == ["confirm"] and page.is_visible("#compose"), f"Yes did not start a new letter: {asked}"

    # 3. Publishing, and GitHub answers late with an error.
    held = []
    page.route("https://api.github.com/**", lambda r: held.append(r))
    page.evaluate("localStorage.setItem('sombot-gh', JSON.stringify({ token: 'not_a_real_key', repo: 'a/b' }))")
    write_letter(page, base)
    with page.expect_request("https://api.github.com/**"):
        page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)
    assert page.is_disabled("#again"), "'Write another' is enabled while the letter is being published"
    for _ in range(50):
        if held:
            break
        page.wait_for_timeout(100)
    held[0].fulfill(status=500, body="{}")
    page.locator("#publish-status", has_text="error 500").wait_for(timeout=10000)
    assert page.is_enabled("#again"), "'Write another' stayed disabled after publishing failed"
    assert page.is_visible("#manual-steps"), "manual steps not shown after publishing failed"
    asked.clear()
    answer["accept"] = False
    page.click("#again")
    assert asked == ["confirm"] and page.is_visible("#done"), f"a letter GitHub refused was discarded: {asked}"
    unexpected = [e for e in errors if "status of 500" not in e]  # the refusal above, on purpose
    assert not unexpected, f"console errors: {unexpected}"
sys.exit(0)
