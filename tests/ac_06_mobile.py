"""
AC-06: The letter page works at 375px wide with no horizontal scroll.
(Also checked: the writing page, and the letter after opening with photos and a long word.)
"""
import sys
from _site import seal, served_site, browser, watch_errors, unlock, png_data_url

letter = {"v": 1, "to": "Srey", "from": "Bong",
          "text": "A long unbroken word: " + "love" * 40 + "\n\nAnd Khmer: ខ្ញុំស្រឡាញ់អូនណាស់",
          "photos": [png_data_url(40, 20)] * 4 + [png_data_url(20, 40)], "song": None, "openAt": None, "writtenAt": "2026-12-07T08:00:00Z"}
sealed = seal(letter, "A rather long question to make sure the label wraps properly on a small phone?", "x1y2z3", "birthday")
WIDTH = "Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)"

with served_site({"mobile123": sealed}) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 667})
    errors = watch_errors(page)
    page.goto(base + "?l=mobile123")
    page.wait_for_selector("#unlock:not([hidden])")
    w = page.evaluate(WIDTH)
    assert w <= 375, f"sealed page is {w}px wide at 375"
    unlock(page, "X1Y2Z3")
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    w = page.evaluate(WIDTH)
    assert w <= 375, f"open letter is {w}px wide at 375"
    n = page.locator("#photos img").count()
    assert n == 5, f"{n} photos rendered, expected 5"
    # Photos are never cropped: each shows at its own shape (wide stays 2:1, tall stays 1:2).
    shapes = page.evaluate("[...document.querySelectorAll('#photos img')].map(i => Math.round(i.getBoundingClientRect().width / i.getBoundingClientRect().height * 100) / 100)")
    assert shapes == [2.0, 2.0, 2.0, 2.0, 0.5], f"rendered photo shapes {shapes}, expected [2,2,2,2,0.5]"

    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    w = page.evaluate(WIDTH)
    assert w <= 375, f"writing page is {w}px wide at 375"
    n = page.locator(".occasion").count()
    assert n == 7, f"{n} occasions in the picker, expected 7"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
