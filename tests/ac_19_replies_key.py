"""
AC-19: he saves the replies key once. A copy goes, sealed, into every new letter, so the page
only accepts a key that can write to the replies repo and can NOT write to the site.
"""
import json
import sys
from pathlib import Path
from _site import served_site, browser, watch_errors, open_sealed
from _reply import REPLIES, REPLY_KEY, FakeGitHub

SITE_KEY = "github_pat_SITE_not_real"
SITE_REPO = "vi-thavath/sombot"

with served_site() as base, browser() as b:
    github = FakeGitHub()
    github.keys.update({SITE_KEY: [SITE_REPO], "github_pat_BOTH": [REPLIES, SITE_REPO], "github_pat_READONLY": []})
    github.repos["vi-letters/hidden"] = {"private": True, "empty": False, "files": {}}
    github.repos["vi-letters/empty"] = {"private": False, "empty": True, "files": {}}
    github.keys[REPLY_KEY] = [REPLIES, "vi-letters/hidden", "vi-letters/empty"]
    ctx = b.new_context(viewport={"width": 375, "height": 740}, accept_downloads=True)
    page = ctx.new_page()
    errors = watch_errors(page)
    page.route("https://api.github.com/**", github)
    page.on("dialog", lambda d: d.accept())

    def letter_sealed_now():
        page.goto(base + "write.html")
        page.wait_for_selector(".occasion")
        page.fill("#text", "Answer me with a photo.")
        page.fill("#question", "Our cat?")
        page.fill("#answer", "mochi")
        page.fill("#answer2", "mochi")
        page.click("#seal-btn")
        page.wait_for_selector("#done:not([hidden])", timeout=20000)
        with page.expect_download() as dl:
            page.click("#download")
        text = Path(dl.value.path()).read_text(encoding="utf-8")
        return text, open_sealed(json.loads(text), "mochi")

    _, plain = letter_sealed_now()
    assert not plain.get("reply"), "a letter carries a replies key although none was saved"

    page.evaluate("s => localStorage.setItem('sombot-gh', s)", json.dumps({"token": SITE_KEY, "repo": SITE_REPO}))
    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    page.click("#replies summary")
    assert page.input_value("#rk-repo") == "", f"suggested repository {page.input_value('#rk-repo')!r}"

    refused = [
        ("", REPLIES, "Paste the replies key"),
        (SITE_KEY, REPLIES, "own key"),
        ("github_pat_BOTH", REPLIES, "can also change"),
        ("github_pat_READONLY", REPLIES, "can't add files"),
        ("github_pat_WRONG", REPLIES, "didn't accept"),
        (REPLY_KEY, SITE_REPO, "separate repository"),
        (REPLY_KEY, "Vi-Thavath/sombot-replies", "organization"),  # shares the site's github.io address
        (REPLY_KEY, "vi-letters/hidden", "private"),
        (REPLY_KEY, "vi-letters/empty", "README"),
        (REPLY_KEY, "nonsense", "should look like"),
    ]
    for key, repo, says in refused:
        page.fill("#rk-token", key)
        page.fill("#rk-repo", repo)
        page.click("#rk-save")
        try:
            page.locator("#rk-note", has_text=says).wait_for(timeout=5000)
        except Exception:
            raise AssertionError(f"key {key!r} on {repo!r}: wanted {says!r}, page says {page.text_content('#rk-note')!r}")
        assert page.evaluate("localStorage.getItem('sombot-gh-replies')") is None, f"saved a bad key: {key!r} on {repo!r}"

    page.fill("#rk-token", REPLY_KEY)
    page.fill("#rk-repo", REPLIES)
    page.click("#rk-save")
    page.locator("#rk-note", has_text="Saved.").wait_for(timeout=5000)
    assert page.text_content("#replies-state") == "· on" and page.input_value("#rk-token") == ""
    assert all(not r["files"] for r in github.repos.values()), "checking a key left files behind"

    page.evaluate("localStorage.removeItem('sombot-gh')")  # so sealing doesn't publish here
    text, sealed_with = letter_sealed_now()
    assert sealed_with["reply"] == {"token": REPLY_KEY, "repo": REPLIES}, sealed_with.get("reply")
    assert REPLY_KEY not in text and "sombot-replies" not in text, "the replies key is readable in the letter file"
    assert SITE_KEY not in json.dumps(sealed_with), "the site's own key went into a letter"

    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    page.click("#replies summary")
    page.click("#rk-forget")
    assert page.text_content("#replies-state") == "", "Forget key did not forget"
    unexpected = [e for e in errors if not any(f"status of {n}" in e for n in (401, 403, 409))]
    assert not unexpected, f"console errors: {unexpected}"
sys.exit(0)
