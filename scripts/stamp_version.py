"""Stamp every css/js reference in a built copy of site/ with ?v=<version>.

GitHub Pages lets browsers reuse files for 10 minutes, so right after a deploy a browser
can run old scripts (or a mix of old and new). A new ?v on every reference makes each
deploy's files distinct. Run on the copy being published, never on the source tree:

    python scripts/stamp_version.py <site-dir> <version>
"""
import re
import sys
from pathlib import Path

RULES = [
    # <link href="css/base.css">, <script src="js/read.js">
    ("*.html", re.compile(r'((?:src|href)="(?:css|js)/[\w-]+\.(?:css|js))"'), r'\1?v={v}"'),
    # import ... from "./crypto.js"
    ("js/*.js", re.compile(r'(from "\./[\w-]+\.js)"'), r'\1?v={v}"'),
    # themes.js: `${id}/theme.css` and `${id}/theme.js`
    ("js/themes.js", re.compile(r'(/theme\.(?:css|js))`'), r'\1?v={v}`'),
]


def stamp(site: Path, version: str) -> int:
    if not re.fullmatch(r"[\w.-]{1,40}", version):
        raise SystemExit(f"bad version {version!r}")
    changed = 0
    for pattern, rx, repl in RULES:
        for f in site.glob(pattern):
            text = f.read_text(encoding="utf-8")
            new, n = rx.subn(repl.format(v=version), text)
            if n:
                f.write_text(new, encoding="utf-8")
                changed += n
    return changed


if __name__ == "__main__":
    n = stamp(Path(sys.argv[1]), sys.argv[2])
    print(f"stamped {n} references with v={sys.argv[2]}")
    sys.exit(0 if n else 1)  # nothing stamped means the patterns no longer match the code
