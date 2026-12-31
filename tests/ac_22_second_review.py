"""
AC-22 (from the second 2026-12-31 review, BUG-11, 12, 13): Write back shows on iPhones without
AbortSignal.timeout; a GitHub that never answers ends in a message, not in waiting forever; the
page's own address counts as the site's owner even when another repository is saved.
"""
import sys
import urllib.error
import urllib.request
from _site import served_site, browser, watch_errors, unlock
from _reply import LID, ANSWER, REPLIES, REPLY_KEY, SHARE_STUB, FakeGitHub, sealed_letter, until

OLD_PHONE = "AbortSignal.timeout = undefined"  # after loading: the fake clock brings its own
store = {"token": REPLY_KEY, "repo": REPLIES}

with served_site({LID: sealed_letter(reply=store)}) as base, browser() as b:
    github = FakeGitHub()
    silent = {"on": False}

    def answer(route):
        if not silent["on"]:
            github(route)  # while silent: no answer at all

    ctx = b.new_context(viewport={"width": 375, "height": 740})
    ctx.add_init_script(SHARE_STUB)
    page = ctx.new_page()
    errors = watch_errors(page)
    page.clock.install()  # lets the test jump past the time limits
    page.route("https://api.github.com/**", answer)

    def visit(address):
        page.goto("about:blank")
        page.goto(base + address)
        page.wait_for_selector("#unlock:not([hidden])")
        page.evaluate(OLD_PHONE)
        assert page.evaluate("typeof AbortSignal.timeout") == "undefined", "the old iPhone is not simulated"
        unlock(page, ANSWER)

    # BUG-11
    visit(f"?l={LID}")
    page.wait_for_selector("#write-back", state="visible", timeout=20000)

    # BUG-12, sending: her words stay, and the next try works.
    page.click("#write-back")
    page.fill("#reply-text", "Patience.")
    silent["on"] = True
    with page.expect_request(lambda r: r.method == "PUT"):
        page.click("#reply-send")
    page.clock.fast_forward("10:00")
    page.locator("#reply-error", has_text="try again").wait_for(timeout=10000)
    assert page.input_value("#reply-text") == "Patience." and page.is_enabled("#reply-send")
    silent["on"] = False
    page.click("#reply-send")
    page.wait_for_selector("#thread", state="visible", timeout=20000)

    # BUG-12, reading: he can tap the seal again.
    silent["on"] = True
    with page.expect_request("https://api.github.com/**"):
        visit(f"?l={LID}&reply=1")
    page.clock.fast_forward("10:00")
    page.locator("#unlock-error", has_text="couldn't be fetched").wait_for(timeout=10000)
    silent["on"] = False
    unlock(page, ANSWER)
    page.wait_for_selector("#thread", state="visible", timeout=20000)
    assert page.text_content("#body") == "Patience."
    unexpected = [e for e in errors if "status of 404" not in e]  # no reply yet, the first time
    assert not unexpected, f"console errors: {unexpected}"

    # BUG-13: the live address is vi-thavath's, whatever repository is saved.
    live = b.new_context(viewport={"width": 375, "height": 740}).new_page()

    def from_disk(route):
        path = route.request.url.split("/sombot/")[1].split("?")[0]
        try:
            with urllib.request.urlopen(base + path) as res:
                route.fulfill(status=200, body=res.read(), content_type=res.headers["Content-Type"])
        except urllib.error.HTTPError as e:
            route.fulfill(status=e.code, body="")

    own = "vi-thavath/sombot-replies"
    github.repos[own] = {"private": False, "empty": False, "files": {}}
    github.keys[REPLY_KEY].append(own)
    live.route("https://vi-thavath.github.io/**", from_disk)
    live.route("https://api.github.com/**", github)
    live.goto("https://vi-thavath.github.io/sombot/write.html")
    live.evaluate("localStorage.setItem('sombot-gh', JSON.stringify({ token: 'x', repo: 'someone/sombot' }))")
    live.reload()
    live.wait_for_selector(".occasion")
    live.click("#replies summary")
    live.fill("#rk-token", REPLY_KEY)
    live.fill("#rk-repo", own)
    live.click("#rk-save")
    until(live, "!['', 'Checking the key with GitHub…'].includes(document.querySelector('#rk-note').textContent)", 5)
    note = live.text_content("#rk-note")
    assert "organization" in note and live.evaluate("localStorage.getItem('sombot-gh-replies')") is None, f"page says {note!r}"
sys.exit(0)
