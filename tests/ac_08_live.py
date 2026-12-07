"""
AC-08: The site is live at a public github.io URL and a sample letter opens there.

Reads tests/live.json: {"url": "https://<user>.github.io/<repo>/?l=<id>", "answer": "...", "expect": "<text in the letter>"}
Exits 1 until that file exists (the site has not been deployed yet).
"""
import json
import sys
from pathlib import Path
from _site import browser, watch_errors, unlock

cfg = Path(__file__).with_name("live.json")
if not cfg.exists():
    print("not deployed yet: tests/live.json is missing")
    sys.exit(1)
live = json.loads(cfg.read_text(encoding="utf-8"))
assert ".github.io/" in live["url"], f"url is not on github.io: {live['url']!r}"

with browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    page.goto(live["url"])
    page.wait_for_selector("#unlock:not([hidden])", timeout=30000)
    unlock(page, live["answer"])
    page.wait_for_selector("#letter:not([hidden])", timeout=30000)
    body = page.text_content("#body")
    assert live["expect"] in body, f"live letter body: {body[:120]!r}"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
