"""
AC-12 (added on request, not a GOAL.md line): with a GitHub key saved, sealing publishes the
letter straight into the repo (no download/upload), and the page reports when her link is live.
Without a key, or when GitHub refuses, the manual steps show and nothing is lost.

GitHub is replaced by a stand-in (no network, no real key). It records each request so the
check is made on what was actually sent: the method, the path, the key, and that the file
carries no plaintext.
"""
import base64
import json
import sys
from _site import served_site, browser, watch_errors

TEXT = "Pancakes on Sunday, I promise."
KEY = "github_pat_TESTKEY_not_real"
sent = []


def fake_github(route):
    req = route.request
    if req.headers.get("authorization") != f"Bearer {KEY}":
        return route.fulfill(status=401, body="{}")
    sent.append((req.method, req.url, req.post_data))
    if req.method == "GET":  # the key check on Save
        return route.fulfill(status=200, content_type="application/json", body="[]")
    return route.fulfill(status=201, content_type="application/json", body="{}")


def write_letter(page, base):
    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    page.click('.occasion[data-id="birthday"]')
    page.fill("#text", TEXT)
    page.fill("#question", "Our cat?")
    page.fill("#answer", "mochi")
    page.fill("#answer2", "mochi")


with served_site() as base, browser() as b:
    ctx = b.new_context(viewport={"width": 375, "height": 740})
    page = ctx.new_page()
    errors = watch_errors(page)
    page.route("https://api.github.com/**", fake_github)
    page.on("dialog", lambda d: d.accept())  # step 2 discards an unsent letter on purpose

    # 1. No key yet: sealing shows the manual steps and no status.
    write_letter(page, base)
    page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)
    assert page.is_visible("#manual-steps") and page.is_hidden("#publish-status"), "without a key the manual steps must show"
    assert not sent, f"something was sent to GitHub without a key: {sent}"

    # 2. A wrong key is rejected on Save and not stored.
    page.click("#again")
    page.click("#sending summary")
    page.fill("#gh-token", "github_pat_WRONG")
    page.fill("#gh-repo", "vi-thavath/sombot")
    page.click("#gh-save")
    page.locator("#gh-note", has_text="didn't accept").wait_for(timeout=10000)
    assert page.text_content("#sending-state") == "", "a rejected key was saved"

    # 3. The right key is checked, saved, and sealing publishes.
    page.fill("#gh-token", KEY)
    page.click("#gh-save")
    page.locator("#gh-note", has_text="Saved.").wait_for(timeout=10000)
    assert page.text_content("#sending-state") == "· on", "saved key not shown as on"
    assert page.input_value("#gh-token") == "", "the key stays visible in the field after saving"

    write_letter(page, base)
    # The site "deploys" the letter once it has been published.
    page.route(base + "letters/*.json*", lambda r: r.fulfill(status=200, body="{}") if sent and sent[-1][0] == "PUT" else r.fulfill(status=404, body=""))
    page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)
    try:
        page.locator("#publish-status", has_text="Live now").wait_for(timeout=30000)
    except Exception:
        raise AssertionError(f"status stuck at {page.text_content('#publish-status')!r}; sent={[(m, u) for m, u, _ in sent]}")
    method, url, body = sent[-1]
    lid = page.input_value("#link").rsplit("=", 1)[1]
    assert method == "PUT" and url.endswith(f"/repos/vi-thavath/sombot/contents/site/letters/{lid}.json"), f"published with {method} {url}"
    payload = json.loads(body)
    assert payload["branch"] == "main", f"published to branch {payload['branch']!r}"
    file_text = base64.b64decode(payload["content"]).decode("utf-8")
    sealed = json.loads(file_text)
    assert set(sealed) == {"v", "theme", "question", "salt", "iv", "data"}, f"published file has keys {sorted(sealed)}"
    assert "Pancakes" not in file_text and "promise" not in file_text, "plaintext in the published file"
    assert page.text_content("#done-title") == "Sealed and sent.", f"title {page.text_content('#done-title')!r}"
    assert page.is_hidden("#manual-steps"), "manual steps shown although the letter was published"

    # 4. The key is kept on this device only: a new page load still has it, Forget removes it.
    page.reload()
    page.wait_for_selector(".occasion")
    assert page.text_content("#sending-state") == "· on", "key not remembered on this device"
    page.click("#sending summary")
    page.click("#gh-forget")
    assert page.text_content("#sending-state") == "", "Forget key did not forget"
    # Step 2 tries a wrong key on purpose; the browser logs that 401. Nothing else may fail.
    unexpected = [e for e in errors if "status of 401" not in e]
    assert not unexpected, f"console errors: {unexpected}"
sys.exit(0)
