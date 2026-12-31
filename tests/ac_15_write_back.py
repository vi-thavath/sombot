"""
AC-15: she reads the letter on her phone, taps Write back, writes, taps Seal & send, and the
share menu gets one link holding her sealed reply. Nothing is uploaded. Then she sees the
thread, and that letter can't be answered again on this phone.
"""
import sys
from _site import served_site, browser, watch_errors, unlock
from _reply import LID, ANSWER, LETTER, SHARE_STUB, sealed_letter, open_reply, no_side_scroll, until

WORDS = "My reply with sunflower.\nAnd a second line <i>as typed</i>."

with served_site({LID: sealed_letter()}) as base, browser() as b:
    ctx = b.new_context(viewport={"width": 375, "height": 740}, has_touch=True, is_mobile=True)
    ctx.add_init_script(SHARE_STUB)
    page = ctx.new_page()
    errors = watch_errors(page)
    requests = []
    page.on("request", lambda r: requests.append((r.method, r.url)))
    page.goto(base + f"?l={LID}")
    page.wait_for_selector("#unlock:not([hidden])")
    assert page.is_hidden("#write-back"), "Write back shows before the letter is open"
    unlock(page, ANSWER)
    page.wait_for_selector("#write-back", state="visible", timeout=20000)
    page.click("#write-back")
    assert page.text_content("#reply-dear") == "Dear Vi,", page.text_content("#reply-dear")
    assert page.input_value("#reply-from") == "Dara", "her name isn't filled in"
    assert page.input_value("#reply-text") == "", "the reply should start empty, not as a copy of the letter"
    no_side_scroll(page)
    page.fill("#reply-text", WORDS)
    page.fill("#reply-song", "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5")
    before = len(requests)

    # Closing the share menu is not sending: her words stay and she can try again.
    page.evaluate("window.shareMode = 'AbortError'")
    page.click("#reply-send")
    page.locator("#reply-status", has_text="Not sent").wait_for(timeout=20000)
    assert page.input_value("#reply-text") == WORDS and page.is_enabled("#reply-send"), "a cancelled share lost the reply"
    assert page.is_hidden("#thread"), "a cancelled share counts as sent"

    # iPhones may refuse the menu if sealing took too long: a second tap must work.
    page.fill("#reply-text", WORDS + " ")
    page.evaluate("window.shareMode = 'NotAllowedError'")
    page.click("#reply-send")
    page.locator("#reply-status", has_text="once more").wait_for(timeout=20000)
    page.evaluate("window.shareMode = 'ok'")
    page.click("#reply-send")
    page.wait_for_selector("#thread", state="visible", timeout=20000)

    shared = page.evaluate("window.shared")
    assert len(shared) == 1, f"shared {len(shared)} times: {shared}"
    link = shared[0]["url"]
    assert link.startswith(base + f"?l={LID}#r="), link[:80]
    assert "sunflower" not in str(shared), "the share menu was given readable words"
    got = open_reply(link.split("#r=")[1])
    assert (got["text"], got["from"], got["to"]) == (WORDS, "Dara", "Vi"), got
    assert got["song"] == "dQw4w9WgXcQ", f"her song is not in the reply: {got.get('song')}"
    assert requests[before:] == [], f"writing back talked to the network: {requests[before:]}"

    # The thread: his letter, then hers.
    assert page.text_content("#body") == LETTER["text"]
    assert page.text_content("#thread-body") == WORDS
    y = lambda sel: page.locator(sel).bounding_box()["y"]
    assert y("#letter") < y("#thread"), "her reply should come after the letter it answers"
    assert page.is_hidden("#reply-form") and page.is_hidden("#write-back"), "she can still write a second reply"
    no_side_scroll(page)

    # Back another day: the thread is there, the form is not, and the same link can go again.
    page.goto("about:blank")
    page.goto(base + f"?l={LID}")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, ANSWER)
    page.wait_for_selector("#thread", state="visible", timeout=20000)
    assert page.text_content("#thread-body") == WORDS
    assert page.is_hidden("#reply-form") and page.is_hidden("#write-back"), "a second reply is offered after a reload"
    page.click("#sent-share")
    until(page, "window.shared.length === 1")
    assert page.evaluate("window.shared[0].url") == link, "sending again gave a different link"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
