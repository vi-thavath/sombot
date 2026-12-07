"""
AC-03: A wrong answer fails to decrypt and the page shows no part of the letter.
"""
import sys
from _site import seal, served_site, browser, watch_errors, unlock

SECRET = "Meet me under the mango tree at six"
sealed = seal({"v": 1, "to": "Srey", "from": "Bong", "text": SECRET, "photos": [], "song": None,
               "openAt": None, "writtenAt": "2026-12-07T08:00:00Z"}, "Our first date?", "noodles", "birthday")

with served_site({"wrongtest1": sealed}) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    page.goto(base + "?l=wrongtest1")
    page.wait_for_selector("#unlock:not([hidden])")
    q = page.text_content("#question")
    assert q == "Our first date?", f"question shown as {q!r}"

    unlock(page, "rice")
    # A locator, not wait_for_function: the page's CSP forbids the eval that one needs.
    page.locator("#unlock-error", has_text="not it").wait_for(timeout=20000)
    html = page.content()
    assert SECRET not in html and "mango" not in html, "letter text is in the page after a wrong answer"
    assert page.is_hidden("#letter"), "#letter is visible after a wrong answer"
    err = page.text_content("#unlock-error")
    assert "not it" in err, f"error message was {err!r}"

    # Control: the same page opens with the right answer, so the check above is not vacuous.
    unlock(page, "Noodles")
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    body = page.text_content("#body")
    assert body == SECRET, f"right answer showed body {body!r}"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
