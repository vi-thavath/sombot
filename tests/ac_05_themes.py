"""
AC-05: Each of the 6 occasions has a theme folder with an envelope style and a music track,
and the letter page renders it with no console errors.
"""
import sys
import time
from _site import SITE, THEMES, seal, served_site, browser, watch_errors, unlock

FALLBACK_WAX = "#1f7a6d"  # base.css default, also celebration's own colour

for t in THEMES:
    for f in ("theme.css", "theme.js"):
        assert (SITE / "themes" / t / f).is_file(), f"missing themes/{t}/{f}"
    css = (SITE / "themes" / t / "theme.css").read_text(encoding="utf-8")
    for var in ("--envelope:", "--wax:", "--liner:", "--paper:"):
        assert var in css, f"themes/{t}/theme.css lacks {var}"

letter = {"v": 1, "to": "Srey", "from": "Bong", "text": "Theme check.", "photos": [], "song": None,
          "openAt": None, "writtenAt": "2026-12-07T08:00:00Z"}
letters = {f"theme{i}x": seal(letter, "Q?", "answer", t) for i, t in enumerate(THEMES)}

PAINTED = """() => {
  const c = document.getElementById('sky');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < d.length; i += 4) if (d[i] !== 0) return true;
  return false;
}"""

with served_site(letters) as base, browser() as b:
    for i, t in enumerate(THEMES):
        page = b.new_page(viewport={"width": 375, "height": 740})
        errors = watch_errors(page)
        page.goto(base + f"?l=theme{i}x")
        page.wait_for_selector("#unlock:not([hidden])")
        got = page.get_attribute("html", "data-theme")
        assert got == t, f"{t}: page applied data-theme={got!r}"
        notes = page.evaluate(f"import('./themes/{t}/theme.js').then(m => m.default.melody.notes.length)")
        assert notes >= 8, f"{t}: melody has {notes} notes"
        wax = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--wax').trim()")
        assert t == "celebration" or wax != FALLBACK_WAX, f"{t}: --wax is the fallback {wax!r}, theme.css not applied"
        glyph = page.text_content(".seal .glyph")
        assert glyph, f"{t}: seal glyph is empty"
        time.sleep(0.3)
        assert page.evaluate(PAINTED), f"{t}: particle canvas is blank"
        unlock(page, "Answer")
        page.wait_for_selector("#letter:not([hidden])", timeout=20000)
        pressed = page.get_attribute("#music", "aria-pressed")
        assert pressed == "true", f"{t}: music toggle aria-pressed={pressed!r} after opening"
        page.click("#music")
        pressed = page.get_attribute("#music", "aria-pressed")
        assert pressed == "false", f"{t}: music toggle stayed {pressed!r} after a click"
        assert not errors, f"{t}: console errors: {errors}"
        page.close()
sys.exit(0)
