"""
AC-16: he taps her link, gives the answer he locked his letter with, and her letter opens from
the envelope with his own underneath. The exchange ends there: no Write back on a reply.
"""
import sys
from _site import served_site, browser, watch_errors, unlock, TINY_IMAGE
from _reply import LID, ANSWER, LETTER, REPLY, sealed_letter, seal_reply, no_side_scroll

HTML = "<img src=x onerror=alert(1)> & <b>bold</b>"
code = seal_reply()
risky = seal_reply({**REPLY, "text": HTML, "from": HTML, "photos": ["https://example.com/x.png"]})
letters = {LID: sealed_letter(photos=[TINY_IMAGE], song="dQw4w9WgXcQ"), "waiting23456": sealed_letter(openAt="2099-01-01T00:00:00.000Z")}

with served_site(letters) as base, browser() as b:
    page = b.new_context(viewport={"width": 375, "height": 740}).new_page()
    errors = watch_errors(page)

    def visit(lid, reply):
        page.goto("about:blank")
        page.goto(base + f"?l={lid}#r={reply}")
        page.wait_for_selector("#unlock:not([hidden])")

    visit(LID, code)
    assert page.text_content("#question") == "Our city?", "the question should be his letter's own"
    assert "reply" in page.text_content("#eyebrow").lower(), "nothing says this is a reply"
    unlock(page, "siem reap")
    page.locator("#unlock-error", has_text="Try again").wait_for(timeout=20000)
    seen = page.content()
    assert REPLY["text"] not in seen and LETTER["text"] not in seen, "a wrong answer shows letter text"

    unlock(page, "phnompenh")
    page.wait_for_selector("#thread", state="visible", timeout=20000)
    assert page.text_content("#body") == REPLY["text"] and page.text_content("#dear") == "Dear Vi,"
    assert page.text_content("#sign") == "Dara"
    assert page.text_content("#thread-body") == LETTER["text"], "his own letter is not in the thread"
    assert page.locator("#thread-photos img").count() == 1, "his photo is missing from the thread"
    y = lambda sel: page.locator(sel).bounding_box()["y"]
    assert y("#letter") < y("#thread"), "her reply should come first"
    assert page.is_hidden("#write-back") and page.is_hidden("#reply-form"), "a reply offers another reply"
    no_side_scroll(page)

    # Typed HTML stays text, and only photos carried inside a letter are shown.
    visit(LID, risky)
    unlock(page, ANSWER)
    page.wait_for_selector("#thread", state="visible", timeout=20000)
    assert page.text_content("#body") == HTML and page.text_content("#sign") == HTML
    assert page.locator("#body *, #sign *, #photos img").count() == 0, "letter text was treated as HTML"

    # Her song starts as her letter opens, in place of the music box.
    page.route("https://www.youtube-nocookie.com/**", lambda r: r.fulfill(status=200, content_type="text/html", body="<p>player</p>"))
    visit(LID, seal_reply({**REPLY, "song": "aqz-KE-bpKQ"}))
    unlock(page, ANSWER)
    page.wait_for_selector("#thread", state="visible", timeout=20000)
    src = page.get_attribute("#song-frame", "src") or ""
    assert page.is_visible("#song") and "/embed/aqz-KE-bpKQ?" in src and "autoplay=1" in src, f"her song is not playing: {src!r}"
    assert page.text_content("#music-name") == "Our song"

    # A link cut short by a chat app: say so, instead of "wrong answer".
    visit(LID, code[:-20])
    unlock(page, ANSWER)
    page.locator("#unlock-error", has_text="damaged").wait_for(timeout=20000)
    assert page.is_hidden("#letter"), "a damaged reply link opened something"

    # A damaged link must not be a way round "don't open until".
    visit("waiting23456", code)
    unlock(page, ANSWER)
    page.locator("#unlock-error", has_text="damaged").wait_for(timeout=20000)
    assert LETTER["text"] not in page.content(), "a bad reply link shows a letter before its date"
    assert not errors, f"console errors: {errors}"

    # His letter was removed from the site since: her reply still opens, alone.
    page.goto("about:blank")
    page.goto(base + f"?l=removed23456#r={seal_reply(lid='removed23456')}")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, ANSWER)
    page.locator("#body", has_text="Reply words").wait_for(state="visible", timeout=20000)
    page.wait_for_timeout(500)
    assert page.is_hidden("#thread") and page.is_hidden("#write-back")
    unexpected = [e for e in errors if "404" not in e]  # the removed letter, on purpose
    assert not unexpected, f"console errors: {unexpected}"
sys.exit(0)
