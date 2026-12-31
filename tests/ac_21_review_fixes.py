"""
AC-21 (from the 2026-12-31 review, BUG-04, 05, 07, 08, 09): a replies key is saved only when the
site check gave a clear no; Enter in a field never sends; a busy GitHub never costs her the photos;
a silent GitHub never hides Write back; an odd reply still opens; two phones can't both reply.
"""
import base64
import json
import sys
import tempfile
from pathlib import Path
from _site import served_site, browser, watch_errors, unlock, png_data_url
from _reply import LID, ANSWER, REPLY, REPLIES, REPLY_KEY, SHARE_STUB, FakeGitHub, sealed_letter, seal_reply, until

photo = Path(tempfile.mkdtemp(prefix="sombot-fix-")) / "p.png"
photo.write_bytes(base64.b64decode(png_data_url(400, 300).split(",", 1)[1]))
store = {"token": REPLY_KEY, "repo": REPLIES}
SITE_REPO = "vi-thavath/sombot"

with served_site({LID: sealed_letter(reply=store)}) as base, browser() as b:
    github = FakeGitHub()

    def phone(handler=github):
        ctx = b.new_context(viewport={"width": 375, "height": 740})
        ctx.add_init_script(SHARE_STUB)
        page = ctx.new_page()
        page.route("https://api.github.com/**", handler)
        return page, watch_errors(page)

    def read(page, address, want):
        page.goto("about:blank")
        page.goto(base + address)
        page.wait_for_selector("#unlock:not([hidden])")
        unlock(page, ANSWER)
        page.wait_for_selector(want, state="visible", timeout=20000)

    # BUG-04: this key can also change the site, and the site check can't tell for some reason.
    github.keys[REPLY_KEY] = [REPLIES, SITE_REPO]
    broken = {"answer": None}

    def flaky_site(route):
        if f"/repos/{SITE_REPO}/git/blobs" in route.request.url:
            return route.fulfill(headers={"access-control-allow-origin": "*"}, **broken["answer"])
        return github(route)

    desk, _ = phone(flaky_site)
    limited = json.dumps({"message": "You have exceeded a secondary rate limit."})
    for name, site, answer in (
        ("the site's repository is unknown", None, None),
        ("GitHub has a bad moment", SITE_REPO, {"status": 502, "body": "{}"}),
        ("GitHub is limiting requests (403)", SITE_REPO, {"status": 403, "body": limited}),
        ("GitHub is limiting requests (429)", SITE_REPO, {"status": 429, "body": "{}"}),
    ):
        broken["answer"] = answer
        desk.goto(base + "write.html")
        desk.evaluate("r => r ? localStorage.setItem('sombot-gh', JSON.stringify({ token: 'x', repo: r })) : localStorage.clear()", site)
        desk.reload()
        desk.wait_for_selector(".occasion")
        desk.click("#replies summary")
        desk.fill("#rk-token", REPLY_KEY)
        desk.fill("#rk-repo", REPLIES)
        desk.click("#rk-save")
        until(desk, "!['', 'Checking the key with GitHub…'].includes(document.querySelector('#rk-note').textContent)", 5)
        note = desk.text_content("#rk-note")
        assert desk.evaluate("localStorage.getItem('sombot-gh-replies')") is None, f"key saved although {name}: {note!r}"
    github.keys[REPLY_KEY] = [REPLIES]

    # BUG-05: Enter in the one-line fields must not send her only reply.
    uploads = github.repos[REPLIES]["files"]
    busy = {"on": False}

    def busy_github(route):
        if busy["on"] and route.request.method == "PUT":
            return route.fulfill(status=403, body=limited, headers={"access-control-allow-origin": "*"})
        return github(route)

    her, errors = phone(busy_github)
    second, second_errors = phone()
    read(second, f"?l={LID}", "#write-back")  # both phones hold the letter open, unanswered
    read(her, f"?l={LID}", "#write-back")
    her.click("#write-back")
    her.fill("#reply-text", "Half a sent")
    for field in ("#reply-from", "#reply-song"):
        her.press(field, "Enter")
    her.wait_for_timeout(2500)
    assert not uploads and her.is_hidden("#thread"), "Enter in a field sent the unfinished reply"

    # BUG-07: "slow down" is not "this key is dead": the photo stays and the next try sends it.
    her.set_input_files("#reply-photo-input", str(photo))
    until(her, "document.querySelectorAll('#reply-thumbs img').length === 1 && !document.querySelector('#reply-send').disabled")
    busy["on"] = True
    her.click("#reply-send")
    her.locator("#reply-error", has_text="try again").wait_for(timeout=20000)
    assert her.is_visible("#reply-photos") and her.locator("#reply-thumbs img").count() == 1, "a busy GitHub cost her the photo"
    busy["on"] = False
    her.click("#reply-send")
    her.wait_for_selector("#thread", state="visible", timeout=20000)
    assert her.locator("#thread-photos img").count() == 1
    first = uploads[f"{LID}.txt"]

    # The other phone answers too: it is shown the reply that got there first.
    second.click("#write-back")
    second.fill("#reply-text", "Too late.")
    second.click("#reply-send")
    second.wait_for_selector("#thread", state="visible", timeout=20000)
    assert second.text_content("#thread-body") == "Half a sent", second.text_content("#thread-body")
    assert "already has a reply" in second.text_content("#sent-note") and uploads[f"{LID}.txt"] == first

    # BUG-08: GitHub never answers, and she can still write back.
    waiting, waiting_errors = phone(lambda route: None)
    read(waiting, f"?l={LID}", "#write-back")

    # BUG-09: photos that aren't a list are left out, not a stuck envelope.
    read(waiting, f"?l={LID}#r=" + seal_reply({**REPLY, "photos": 5}), "#thread")
    assert waiting.text_content("#body") == REPLY["text"]
    noise = ("status of 403", "status of 404", "status of 422")
    unexpected = [e for e in errors + second_errors + waiting_errors if not any(n in e for n in noise)]
    assert not unexpected, f"console errors: {unexpected}"
sys.exit(0)
