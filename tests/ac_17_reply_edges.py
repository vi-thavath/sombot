"""
AC-17: writing back handles the awkward cases: an empty reply, one too long for a chat message,
leaving before sending (nothing is saved, but the browser asks), a browser without a share
menu, a preview, and a reply link pasted over the open letter.
"""
import random
import sys
from _site import served_site, browser, watch_errors, unlock
from _reply import LID, ANSWER, NO_SHARE, REPLY, sealed_letter, seal_reply, open_reply

rnd = random.Random(7)
LONG = " ".join("".join(rnd.choices("abcdefghijklmnopqrstuvwxyz", k=7)) for _ in range(900))

with served_site({LID: sealed_letter()}) as base, browser() as b:
    ctx = b.new_context(viewport={"width": 375, "height": 740})
    ctx.grant_permissions(["clipboard-read", "clipboard-write"], origin=base.rstrip("/"))
    ctx.add_init_script(NO_SHARE)
    page = ctx.new_page()
    errors = watch_errors(page)
    dialogs = []
    page.on("dialog", lambda d: (dialogs.append(d.type), d.accept()))

    def open_form():
        page.goto(base + f"?l={LID}")
        page.wait_for_selector("#unlock:not([hidden])")
        unlock(page, ANSWER)
        page.wait_for_selector("#write-back", state="visible", timeout=20000)
        page.click("#write-back")

    stored = lambda: page.evaluate("JSON.stringify([{...localStorage}, {...sessionStorage}, document.cookie])")

    open_form()
    assert page.is_hidden("#reply-send"), "a share button shows where the browser has no share menu"
    page.fill("#reply-text", "  \n ")
    page.click("#reply-copy")
    page.locator("#reply-error", has_text="Write something").wait_for(timeout=5000)

    page.fill("#reply-text", "Words.")
    page.fill("#reply-song", "https://example.com/song")
    page.click("#reply-copy")
    page.locator("#reply-error", has_text="YouTube").wait_for(timeout=5000)
    assert page.is_hidden("#thread"), "sent with a song link that will not play"
    page.fill("#reply-song", "")

    page.fill("#reply-text", LONG)
    page.locator("#reply-room", has_text="Too long").wait_for(timeout=5000)
    page.click("#reply-copy")
    page.locator("#reply-error", has_text="too long").wait_for(timeout=20000)
    assert page.input_value("#reply-text") == LONG and page.is_hidden("#thread"), "an over-long reply was sent or lost"

    # Unsent words are not kept anywhere, so leaving asks first.
    page.fill("#reply-text", "Unsent strawberry words.")
    assert "strawberry" not in stored(), "an unsent reply was saved on the device"
    dialogs.clear()
    page.reload()
    assert dialogs == ["beforeunload"], f"leaving an unsent reply did not ask: {dialogs}"
    open_form()
    assert page.input_value("#reply-text") == "", "an unsent reply came back"

    page.fill("#reply-text", "Copied strawberry words.")
    page.click("#reply-copy")
    page.wait_for_selector("#thread", state="visible", timeout=20000)
    link = page.evaluate("navigator.clipboard.readText()").strip()
    assert open_reply(link.split("#r=")[1])["text"] == "Copied strawberry words.", "the copied link does not hold the reply"
    assert "strawberry" not in stored(), "the sent reply is stored readable on the device"
    dialogs.clear()

    # Pasting a reply link over the open letter shows the reply.
    page.evaluate("h => { location.hash = h }", "r=" + seal_reply())
    page.locator("#eyebrow", has_text="reply").wait_for(timeout=10000)
    assert dialogs == [], f"asked about leaving after the reply was sent: {dialogs}"
    unlock(page, ANSWER)
    page.locator("#body", has_text=REPLY["text"]).wait_for(state="visible", timeout=20000)

    # The writer's preview has no address yet, so there is nothing to answer.
    page.goto(base + "write.html")
    page.wait_for_selector(".occasion")
    page.fill("#text", "Preview me.")
    page.fill("#question", "Our city?")
    page.fill("#answer", ANSWER)
    page.fill("#answer2", ANSWER)
    page.click("#seal-btn")
    page.wait_for_selector("#done:not([hidden])", timeout=20000)
    with ctx.expect_page() as opened:
        page.click("#preview")
    shown = opened.value
    shown.wait_for_selector("#unlock:not([hidden])")
    unlock(shown, ANSWER)
    shown.locator("#body", has_text="Preview me.").wait_for(state="visible", timeout=20000)
    shown.wait_for_timeout(800)
    assert shown.is_hidden("#write-back"), "the preview offers Write back"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
