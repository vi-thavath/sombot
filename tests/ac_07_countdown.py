"""
AC-07: Before the "don't open until" date the page shows a countdown instead of the letter.
(And when the countdown reaches zero, the letter opens by itself.)
"""
import sys
from datetime import datetime, timedelta, timezone
from _site import seal, served_site, browser, watch_errors, unlock

SECRET = "Happy birthday, see you at dinner"


def letter(open_at):
    return {"v": 1, "to": "Srey", "from": "Bong", "text": SECRET, "photos": [], "song": None,
            "openAt": open_at.isoformat().replace("+00:00", "Z"), "writtenAt": "2026-12-07T08:00:00Z"}


now = datetime.now(timezone.utc)
letters = {
    "later12345": seal(letter(now + timedelta(days=3)), "Q?", "cake", "birthday"),
    "past123456": seal(letter(now - timedelta(days=1)), "Q?", "cake", "birthday"),
}

with served_site(letters) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)

    page.goto(base + "?l=later12345")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "cake")
    page.wait_for_selector("#countdown:not([hidden])", timeout=20000)
    clock = page.text_content("#cd-clock")
    assert clock.startswith(("2d", "3d")), f"3-day countdown shows {clock!r}"
    assert page.is_hidden("#letter"), "#letter visible during countdown"
    assert SECRET not in page.locator("#letter").inner_text(), "letter text rendered during countdown"

    page.goto(base + "?l=past123456")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "cake")
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    body = page.text_content("#body")
    assert body == SECRET, f"past-date letter body {body!r}"
    assert not errors, f"console errors: {errors}"

# The countdown reaching zero opens the letter by itself. Sealed here so the clock is fresh.
soon = seal(letter(datetime.now(timezone.utc) + timedelta(seconds=15)), "Q?", "cake", "birthday")
with served_site({"soon123456": soon}) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    page.goto(base + "?l=soon123456")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "cake")
    page.wait_for_selector("#countdown:not([hidden])", timeout=20000)
    page.wait_for_selector("#letter:not([hidden])", timeout=40000)
    body = page.text_content("#body")
    assert body == SECRET, f"letter after countdown: {body!r}"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
