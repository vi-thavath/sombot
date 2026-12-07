"""
AC-10 (added with cache-busting, not a GOAL.md line): the site as deployed, with every
css/js reference stamped ?v=<version>, still works, and the browser fetches every script
and stylesheet with that version (so a deploy is never served from a stale cache).
"""
import sys
from _site import seal, served_site, browser, watch_errors, unlock

V = "test1234"
letter = {"v": 1, "to": "Srey", "from": "Bong", "text": "Stamped build.", "photos": [], "song": None,
          "openAt": None, "writtenAt": "2026-12-07T08:00:00Z"}

with served_site({"stamped12": seal(letter, "Q?", "fresh", "new-year")}, stamp=V) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    fetched = []
    page.on("request", lambda r: fetched.append(r.url) if r.url.startswith(base) else None)
    page.goto(base + "?l=stamped12")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "fresh")
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    assert page.text_content("#body") == "Stamped build.", f"stamped build body: {page.text_content('#body')!r}"

    assets = [u for u in fetched if u.split("?")[0].endswith((".js", ".css"))]
    unstamped = [u for u in assets if f"?v={V}" not in u]
    assert len(assets) >= 9, f"only {len(assets)} js/css requests seen: {assets}"
    assert not unstamped, f"fetched without ?v={V}: {unstamped}"
    for must in ("js/read.js", "js/crypto.js", "themes/new-year/theme.js", "themes/new-year/theme.css"):
        assert any(must + f"?v={V}" in u for u in assets), f"{must} not fetched stamped: {assets}"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
