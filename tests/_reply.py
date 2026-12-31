"""Shared helpers for the reply acceptance scripts (ac_14 to ac_17)."""
import base64
import json
import subprocess
from _site import ROOT, seal

LID = "replytest234"
ANSWER = "Phnom Penh"
LETTER = {"v": 1, "to": "Dara", "from": "Vi", "text": "Original words from the first letter.",
          "photos": [], "song": None, "openAt": None, "writtenAt": "2026-12-20T08:00:00.000Z"}
REPLY = {"v": 1, "to": "Vi", "from": "Dara", "text": "Reply words, sunflower and strawberry.",
         "writtenAt": "2026-12-31T08:00:00.000Z"}

# Stands in for the phone's share menu. window.shareMode: "ok", "AbortError" or "NotAllowedError".
SHARE_STUB = """window.shared = []; window.shareMode = 'ok';
navigator.share = async (d) => {
  if (window.shareMode !== 'ok') throw new DOMException('stub', window.shareMode);
  window.shared.push(d);
};"""
NO_SHARE = "Object.defineProperty(Navigator.prototype, 'share', { value: undefined, configurable: true });"


def sealed_letter(**changes):
    return seal({**LETTER, **changes}, "Our city?", ANSWER, "birthday")


def reply_cli(jobs):
    r = subprocess.run(["node", str(ROOT / "tests" / "reply_cli.mjs")], input=json.dumps(jobs),
                       capture_output=True, text=True, encoding="utf-8", cwd=ROOT)
    assert r.returncode == 0, f"reply_cli.mjs exited {r.returncode}: {r.stderr}"
    return json.loads(r.stdout)


def seal_reply(reply=REPLY, lid=LID, answer=ANSWER):
    return reply_cli([{"seal": reply, "id": lid, "answer": answer}])[0]


def open_reply(code, lid=LID, answer=ANSWER):
    return reply_cli([{"open": code, "id": lid, "answer": answer}])[0]


def no_side_scroll(page):
    wide = page.evaluate("document.documentElement.scrollWidth")
    assert wide <= page.viewport_size["width"], f"page is {wide}px wide on a {page.viewport_size['width']}px screen"


REPLIES = "vi-letters/sombot-replies"
REPLY_KEY = "github_pat_REPLIES_not_real"


class FakeGitHub:
    """Stands in for api.github.com. repos: name -> {"private", "empty", "files"}; keys: key -> repos it may write."""

    def __init__(self):
        self.repos = {REPLIES: {"private": False, "empty": False, "files": {}},
                      "vi-thavath/sombot": {"private": False, "empty": False, "files": {}}}
        self.keys = {REPLY_KEY: [REPLIES]}
        self.offline = False
        self.log = []

    def __call__(self, route):
        req = route.request
        if self.offline:
            return route.abort()
        path = req.url.split("api.github.com/repos/")[1].split("?")[0]
        name = "/".join(path.split("/")[:2])
        rest = path[len(name) + 1:]
        key = (req.headers.get("authorization") or "").removeprefix("Bearer ")
        self.log.append((req.method, name, rest, key, req.post_data))
        done = lambda status, body="{}": route.fulfill(status=status, body=body, content_type="application/json",
                                                       headers={"access-control-allow-origin": "*"})
        if key and key not in self.keys:
            return done(401)
        repo = self.repos.get(name)
        if repo is None:
            return done(404)
        if req.method == "GET" and not rest:
            return done(200, json.dumps({"private": repo["private"]}))
        if req.method == "GET":
            text = repo["files"].get(rest.removeprefix("contents/"))
            return done(200, text) if text is not None else done(404)
        if name not in self.keys.get(key, []):
            return done(403)
        if repo["empty"]:
            return done(409)
        if req.method == "POST" and rest == "git/blobs":
            return done(201)
        assert req.method == "PUT" and rest.startswith("contents/"), f"unexpected {req.method} {rest}"
        file, body = rest.removeprefix("contents/"), json.loads(req.post_data)
        if file in repo["files"] and "sha" not in body:
            return done(422)  # GitHub never replaces a file unless told which version
        repo["files"][file] = base64.b64decode(body["content"]).decode()
        return done(201)


def until(page, js, seconds=20):
    """Polls from here: the page's CSP forbids the eval that wait_for_function relies on."""
    for _ in range(int(seconds * 10)):
        if page.evaluate(js):
            return
        page.wait_for_timeout(100)
    raise AssertionError(f"never became true: {js}")
