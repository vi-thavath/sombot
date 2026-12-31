"""
AC-18: a letter that carries a replies key can be answered with photos. They are sealed on her
phone, uploaded once, and the link stays short. A lost connection or a dead key loses nothing.
GitHub is a stand-in; what is checked is what was actually sent to it.
"""
import base64
import sys
import tempfile
from pathlib import Path
from _site import served_site, browser, watch_errors, unlock, png_data_url
from _reply import LID, ANSWER, LETTER, REPLIES, REPLY_KEY, SHARE_STUB, FakeGitHub, sealed_letter, open_reply, no_side_scroll, until

tmp = Path(tempfile.mkdtemp(prefix="sombot-reply-"))
files = []
for i in range(7):
    f = tmp / f"p{i}.png"
    f.write_bytes(base64.b64decode(png_data_url(400, 300, (30 * i + 20, 90, 140)).split(",", 1)[1]))
    files.append(str(f))

store = {"token": REPLY_KEY, "repo": REPLIES}
DEAD = "deadkey23456"
letters = {LID: sealed_letter(reply=store), DEAD: sealed_letter(reply={**store, "token": "github_pat_EXPIRED"})}

with served_site(letters) as base, browser() as b:
    github = FakeGitHub()
    uploads = github.repos[REPLIES]["files"]

    def phone():
        ctx = b.new_context(viewport={"width": 375, "height": 740})
        ctx.add_init_script(SHARE_STUB)
        page = ctx.new_page()
        page.route("https://api.github.com/**", github)
        return page, watch_errors(page)

    def read(page, link, want):
        page.goto("about:blank")
        page.goto(link)
        page.wait_for_selector("#unlock:not([hidden])")
        unlock(page, ANSWER)
        page.wait_for_selector(want, state="visible", timeout=20000)

    her, errors = phone()
    letter_url = base + f"?l={LID}"
    read(her, letter_url, "#write-back")
    her.click("#write-back")
    her.set_input_files("#reply-photo-input", files)
    until(her, "document.querySelectorAll('#reply-thumbs img').length === 6 && !document.querySelector('#reply-send').disabled")
    assert "6 photos" in her.text_content("#reply-error"), "a seventh photo was dropped without a word"
    her.click("#reply-thumbs button >> nth=0")
    assert her.locator("#reply-thumbs img").count() == 5, "removing a photo did not work"
    her.fill("#reply-text", "Sunflower photos for you.")
    no_side_scroll(her)

    github.offline = True
    her.click("#reply-send")
    her.locator("#reply-error", has_text="still here").wait_for(timeout=20000)
    assert her.locator("#reply-thumbs img").count() == 5 and her.input_value("#reply-text"), "a lost connection lost the reply"
    assert her.is_hidden("#thread") and her.evaluate("window.shared.length") == 0, "a failed upload counts as sent"

    github.offline = False
    her.evaluate("window.shareMode = 'NotAllowedError'")  # uploading took longer than the tap lasts
    her.click("#reply-send")
    her.wait_for_selector("#thread", state="visible", timeout=20000)
    her.locator("#sent-note", has_text="Now send the link").wait_for(timeout=5000)
    her.evaluate("window.shareMode = 'ok'")
    her.click("#sent-share")
    until(her, "window.shared.length === 1")
    link = her.evaluate("window.shared[0].url")
    assert len(link) < 200 and link.startswith(letter_url), f"link of {len(link)} characters: {link[:120]}"
    assert REPLY_KEY not in link and REPLY_KEY not in her.content(), "the key shows on the page or in the link"

    assert list(uploads) == [f"{LID}.txt"], f"uploaded {list(uploads)}"
    code = uploads[f"{LID}.txt"]
    sent = " ".join(str(entry) for entry in github.log)
    assert "Sunflower" not in sent and "data:image" not in sent and "data:image" not in code, "readable content was uploaded"
    got = open_reply(code)
    assert got["text"] == "Sunflower photos for you." and len(got["photos"]) == 5, (got["text"], len(got["photos"]))
    assert REPLY_KEY not in str(got), "the key was copied into the reply"

    # He opens the short link: her letter with its photos, then his own.
    him, his_errors = phone()
    read(him, link, "#thread")
    assert him.text_content("#body") == got["text"] and him.locator("#photos img").count() == 5
    assert him.evaluate("[...document.querySelectorAll('#photos img')].every(i => i.naturalWidth === 400)"), "photos do not render"
    assert him.text_content("#thread-body") == LETTER["text"] and him.is_hidden("#write-back")
    no_side_scroll(him)

    # Another phone opens the letter: it is already answered, so there is no second reply.
    other, other_errors = phone()
    read(other, letter_url, "#thread")
    assert other.text_content("#thread-body") == got["text"]
    assert other.is_hidden("#write-back") and other.is_hidden("#reply-form"), "a second reply is offered on another phone"
    assert uploads[f"{LID}.txt"] == code

    # The key expired: she is told about the photos, and her words still go, inside the link.
    her.evaluate("window.shared = []")
    read(her, base + f"?l={DEAD}", "#write-back")
    her.click("#write-back")
    her.set_input_files("#reply-photo-input", files[:1])
    until(her, "document.querySelectorAll('#reply-thumbs img').length === 1 && !document.querySelector('#reply-send').disabled")
    her.fill("#reply-text", "Words survive.")
    her.click("#reply-send")
    her.locator("#reply-error", has_text="Photos can't be sent").wait_for(timeout=20000)
    assert her.input_value("#reply-text") == "Words survive." and her.is_hidden("#thread")
    her.click("#reply-send")
    her.wait_for_selector("#thread", state="visible", timeout=20000)
    words_link = her.evaluate("window.shared[0].url")
    assert open_reply(words_link.split("#r=")[1], DEAD)["text"] == "Words survive."

    # A short link whose reply is not there says so, and shows nothing.
    him.goto(base + f"?l={DEAD}&reply=1")
    him.wait_for_selector("#unlock:not([hidden])")
    unlock(him, ANSWER)
    him.locator("#unlock-error", has_text="isn't there").wait_for(timeout=20000)
    assert him.is_hidden("#letter")
    noise = ("status of 401", "status of 404", "ERR_FAILED")  # no reply yet, the dead key, the lost connection
    unexpected = [e for e in errors + his_errors + other_errors if not any(n in e for n in noise)]
    assert not unexpected, f"console errors: {unexpected}"
sys.exit(0)
