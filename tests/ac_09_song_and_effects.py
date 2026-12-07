"""
AC-09 (added with the redesign, not a GOAL.md line): a letter's YouTube song autoplays as
the letter opens and the music bar plays/pauses it; the occasion's effect moves in front
of the letter when it opens.

YouTube is replaced by a stand-in player (no network): it reports "playing" when the
page subscribes, and "paused" when told to pause — the same messages the real embed sends.
"""
import sys
from _site import seal, served_site, browser, watch_errors, unlock

FAKE_PLAYER = """<!doctype html><script>
const say = (state) => parent.postMessage(JSON.stringify({ event: "infoDelivery", info: { playerState: state } }), "*");
addEventListener("message", (e) => {
  const d = JSON.parse(e.data);
  if (d.event === "listening") say(1);
  if (d.func === "pauseVideo") say(2);
  if (d.func === "playVideo") say(1);
});
</script>"""

letter = {"v": 1, "to": "Srey", "from": "Bong", "text": "Our song is on.", "photos": [],
          "song": "dQw4w9WgXcQ", "openAt": None, "writtenAt": "2026-12-07T08:00:00Z"}
plain = dict(letter, song=None, text="Music box only.")
letters = {"songtest1": seal(letter, "Q?", "tune", "valentine"), "boxtest12": seal(plain, "Q?", "tune", "christmas")}

with served_site(letters) as base, browser() as b:
    page = b.new_page(viewport={"width": 375, "height": 740})
    errors = watch_errors(page)
    page.route("https://www.youtube-nocookie.com/**", lambda r: r.fulfill(status=200, content_type="text/html", body=FAKE_PLAYER))

    page.goto(base + "?l=songtest1")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "tune")
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)

    src = page.get_attribute("#song-frame", "src") or ""
    for part in ("youtube-nocookie.com/embed/dQw4w9WgXcQ", "autoplay=1", "enablejsapi=1"):
        assert part in src, f"song iframe src lacks {part!r}: {src!r}"
    label = page.text_content("#music-name")
    assert label == "Our song", f"music bar says {label!r} for a letter with a song"
    # Layout size, not on-screen size: the letter zooms in as it opens, which scales the box briefly.
    size = page.evaluate("[document.getElementById('song-frame').offsetWidth, document.getElementById('song-frame').offsetHeight]")
    assert size == [200, 200], f"player is {size[0]}x{size[1]}, expected YouTube's 200x200 minimum"
    page.locator('#music[aria-pressed="true"]').wait_for(timeout=10000)  # player reported "playing"
    page.click("#music")
    page.locator('#music[aria-pressed="false"]').wait_for(timeout=10000)  # paused through the player
    page.click("#music")
    page.locator('#music[aria-pressed="true"]').wait_for(timeout=10000)

    front = page.evaluate("document.getElementById('sky').classList.contains('front')")
    z_sky = page.evaluate("+getComputedStyle(document.getElementById('sky')).zIndex")
    z_main = page.evaluate("+getComputedStyle(document.querySelector('main')).zIndex")
    assert front and z_sky > z_main, f"effect not in front of the letter: front={front}, z sky={z_sky} main={z_main}"

    # Without a song, the bar names the theme's music box and it is playing.
    page.goto(base + "?l=boxtest12")
    page.wait_for_selector("#unlock:not([hidden])")
    unlock(page, "tune")
    # The opening plays in order: seal swells, cracks, flap opens, envelope drops away, then the letter.
    for step in ("is-breaking", "is-broken", "is-open", "is-leaving"):
        page.wait_for_selector(f"#envelope.{step}", state="attached", timeout=20000)
        assert page.is_hidden("#letter"), f"letter shown before the opening reached {step}"
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    label = page.text_content("#music-name")
    assert label == "Jingle Bells, music box", f"music bar says {label!r} for a Christmas letter"
    pressed = page.get_attribute("#music", "aria-pressed")
    assert pressed == "true", f"music box not playing after opening: aria-pressed={pressed!r}"
    assert page.is_hidden("#song"), "song block shown for a letter without a song"
    assert not errors, f"console errors: {errors}"

    # The song comes last: the message, photos and signature come first.
    last = page.evaluate("document.getElementById('letter').lastElementChild.id")
    assert last == "song", f"last block of the letter is #{last}, expected #song"

PAINTED = """() => { const c = document.getElementById('sky'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  let k = 0, sum = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { k++; sum += i; } return [k, sum]; }"""

# "Reduce motion" on: the occasion's effect is still there and still drifts (gently).
with served_site(letters) as base, browser() as b:
    ctx = b.new_context(viewport={"width": 375, "height": 740}, reduced_motion="reduce")
    page = ctx.new_page()
    errors = watch_errors(page)
    page.goto(base + "?l=boxtest12")
    page.wait_for_selector("#unlock:not([hidden])")
    # The opening still plays: the flap keeps its real transition, and the card grows into the letter.
    flap = page.evaluate("getComputedStyle(document.querySelector('.env-flap')).transitionDuration")
    assert flap.startswith("0.75s"), f"reduced motion: flap transition is {flap!r}, the opening would jump"
    unlock(page, "tune")
    page.wait_for_selector(".ghost", state="attached", timeout=20000)
    assert page.is_hidden("#letter"), "reduced motion: letter shown before the card grew into it"
    page.wait_for_selector("#letter:not([hidden])", timeout=20000)
    page.wait_for_timeout(800)
    k1, s1 = page.evaluate(PAINTED)
    page.wait_for_timeout(700)
    k2, s2 = page.evaluate(PAINTED)
    assert k1 > 300, f"reduced motion: only {k1} painted pixels, the effect is practically gone"
    assert s1 != s2, "reduced motion: the effect is frozen, expected a slow drift"
    assert not errors, f"console errors: {errors}"
sys.exit(0)
