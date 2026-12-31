"""Shared helpers for the acceptance scripts: seal letters with the real crypto module,
serve a throw-away copy of site/ on a free port, and launch a browser.

Nothing here writes into the repo: letters go into a temp copy of site/.
"""

import base64
import functools
import struct
import zlib
import json
import shutil
import subprocess
import sys
import tempfile
import threading
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
THEMES = ["anniversary", "christmas", "valentine", "womens-day", "birthday", "new-year", "celebration"]

# A valid 1x1 PNG, small enough to inline.
TINY_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="



def png_data_url(w, h, rgb=(200, 80, 60)):
    """A real w x h PNG as a data URL, so tests can check a photo keeps its shape."""
    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    rows = b"".join(b"\x00" + bytes(rgb) * w for _ in range(h))
    png = (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))
    return "data:image/png;base64," + base64.b64encode(png).decode()


def node(payload):
    r = subprocess.run(["node", str(ROOT / "tests" / "seal_cli.mjs")], input=json.dumps(payload),
                       capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    assert r.returncode == 0, f"seal_cli.mjs exited {r.returncode}: {r.stderr}"
    return json.loads(r.stdout)


def seal(letter, question, answer, theme="celebration"):
    return node({"letter": letter, "question": question, "answer": answer, "theme": theme})


def open_sealed(sealed, answer):
    return node({"open": sealed, "answer": answer})


class _Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


class _Server(ThreadingHTTPServer):
    request_queue_size = 128  # the default 5 refuses script files when several tests run at once


@contextmanager
def served_site(letters=None, stamp=None):
    """Copy site/ to a temp dir, add {id: sealed} letters, serve it. Yields the base URL."""
    tmp = Path(tempfile.mkdtemp(prefix="sombot-"))
    try:
        www = tmp / "site"
        shutil.copytree(SITE, www)
        (www / "letters").mkdir(exist_ok=True)
        if stamp:
            sys.path.insert(0, str(ROOT / "scripts"))
            import stamp_version
            assert stamp_version.stamp(www, stamp) > 0, "stamp_version matched nothing"
        for lid, sealed in (letters or {}).items():
            (www / "letters" / f"{lid}.json").write_text(json.dumps(sealed), encoding="utf-8")
        server = _Server(("127.0.0.1", 0), functools.partial(_Quiet, directory=str(www)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            yield f"http://127.0.0.1:{server.server_address[1]}/"
        finally:
            server.shutdown()
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


@contextmanager
def browser():
    """Yields a Playwright Browser using an installed Edge/Chrome. Exits 2 if Playwright is absent."""
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print("Playwright is not installed: pip install playwright")
        sys.exit(2)
    with sync_playwright() as p:
        b = None
        for channel in ("msedge", "chrome", None):
            try:
                b = p.chromium.launch(channel=channel) if channel else p.chromium.launch()
                break
            except Exception:
                continue
        assert b, "no Chromium-family browser could be launched"
        try:
            yield b
        finally:
            b.close()


def watch_errors(page):
    """Collect console errors and uncaught exceptions. Font requests are allowed to fail offline."""
    errors = []
    page.on("pageerror", lambda e: errors.append(f"PAGEERROR: {e}"))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "fonts.g" not in m.text + m.location.get("url", "") else None)
    return errors


def unlock(page, answer):
    page.fill("#answer", answer)
    page.click("#unlock-btn")
