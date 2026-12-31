"""
AC-20: where the browser holds a YouTube song back (iPhones do), "Tap to play our song" appears
and leads to the player. It stays away when the song plays by itself or there is no song.
YouTube is a stand-in player that reports the state its video id asks for.
"""
import sys
from _site import served_site, browser, watch_errors, unlock
from _reply import LID, ANSWER, LETTER, REPLY, sealed_letter, seal_reply, until

BLOCKED, PLAYS = "blocked-111", "playing-111"
PLAYER = """<body style="margin:0"><button id="play" style="width:200px;height:200px">play</button><script>
const say = (n) => parent.postMessage(JSON.stringify({ event: 'infoDelivery', info: { playerState: n } }), '*');
addEventListener('message', (e) => { if (e.data.includes('listening')) say(location.pathname.includes('playing') ? 1 : -1); });
document.querySelector('#play').onclick = () => say(1);
</script>"""
long = LETTER["text"] + "\n\nMore." * 40
letters = {LID: sealed_letter(song=BLOCKED, text=long), "songplays234": sealed_letter(song=PLAYS), "nosong234567": sealed_letter()}

with served_site(letters) as base, browser() as b:
    page = b.new_context(viewport={"width": 375, "height": 740}).new_page()
    errors = watch_errors(page)
    page.route("https://www.youtube-nocookie.com/**", lambda r: r.fulfill(status=200, content_type="text/html", body=PLAYER))

    def read(address):
        page.goto("about:blank")
        page.goto(base + address)
        page.wait_for_selector("#unlock:not([hidden])")
        unlock(page, ANSWER)
        page.wait_for_selector("#music-bar", state="visible", timeout=20000)

    def tap_player():
        page.locator("#song-frame").scroll_into_view_if_needed()
        page.wait_for_timeout(500)  # right after a scroll, the browser may still send a click to the page, not the frame
        page.frame_locator("#song-frame").locator("#play").click()

    in_view = "(() => { const r = document.querySelector('#song-frame').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()"

    read(f"?l={LID}")
    page.wait_for_selector("#song-nudge", state="visible", timeout=10000)
    box = page.locator("#song-nudge").bounding_box()
    assert box["x"] >= 0 and box["x"] + box["width"] <= 375, f"prompt off the screen: {box}"
    assert box["y"] + box["height"] <= page.locator("#music-bar").bounding_box()["y"], "prompt covers the music bar"
    assert not page.evaluate(in_view), "the player was in view already: the next check would prove nothing"
    page.click("#song-nudge")
    until(page, in_view, 5)
    assert page.is_hidden("#song-nudge"), "prompt still there after it was tapped"
    tap_player()
    until(page, "document.querySelector('#music').getAttribute('aria-pressed') === 'true'", 5)

    # Finding the player without the prompt makes the prompt go away; so does writing back.
    read(f"?l={LID}")
    page.wait_for_selector("#song-nudge", state="visible", timeout=10000)
    tap_player()
    page.wait_for_selector("#song-nudge", state="hidden", timeout=5000)
    read(f"?l={LID}")
    page.wait_for_selector("#song-nudge", state="visible", timeout=10000)
    page.click("#write-back")
    assert page.is_hidden("#song-nudge"), "prompt stays over the reply she is writing"

    # Her reply gets the same prompt.
    read(f"?l={LID}#r=" + seal_reply({**REPLY, "song": BLOCKED}))
    page.wait_for_selector("#song-nudge", state="visible", timeout=10000)

    for lid, why in (("songplays234", "the song is playing"), ("nosong234567", "there is no song")):
        read(f"?l={lid}")
        page.wait_for_timeout(5500)  # past the moment the prompt would appear
        assert page.is_hidden("#song-nudge"), f"prompt shown although {why}"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
