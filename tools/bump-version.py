#!/usr/bin/env python3
"""Setzt eine neue Site-Version in alle Seiten und in assets/js/version.json.

Die Seiten vergleichen die eingebaute Version beim Laden mit version.json und
laden sich bei Abweichung selbst mit Cache-Buster neu. Dadurch sehen alle
Besucher Aenderungen sofort, ohne Browser-Cache oder Cookies zu loeschen.
"""

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VERSION_FILE = ROOT / "assets" / "js" / "version.json"
PAGES = sorted(ROOT.glob("*.html")) + sorted(ROOT.glob("*/index.html"))

META_RE = re.compile(r'<meta name="site-version" content="[^"]*">')
ASSET_RE = re.compile(r"\?v=[0-9A-Za-z._-]+")

CHECK_SCRIPT = """    <script>
        (function () {
            var meta = document.querySelector('meta[name="site-version"]');
            if (!meta || !window.fetch) return;
            var url = new URL(location.href);
            if (url.searchParams.has('v')) return;
            fetch('/assets/js/version.json?t=' + Date.now(), { cache: 'no-store' })
                .then(function (response) { return response.ok ? response.json() : null; })
                .then(function (data) {
                    if (!data || !data.version || data.version === meta.content) return;
                    url.searchParams.set('v', data.version);
                    location.replace(url.toString());
                })
                .catch(function () {});
        })();
    </script>
"""


def read_version() -> str:
    return json.loads(VERSION_FILE.read_text(encoding="utf-8"))["version"]


def render_page(html: str, version: str) -> str:
    meta = '<meta name="site-version" content="%s">' % version
    if META_RE.search(html):
        html = META_RE.sub(meta, html, count=1)
    elif "</head>" in html:
        html = html.replace("</head>", "    " + meta + "\n" + CHECK_SCRIPT + "</head>", 1)
    return ASSET_RE.sub("?v=" + version, html)


def main() -> int:
    version = sys.argv[1] if len(sys.argv) > 1 else datetime.now(timezone.utc).strftime("%Y%m%d%H%M")
    if not re.fullmatch(r"[0-9A-Za-z._-]+", version):
        print("Ungueltige Version: %s" % version, file=sys.stderr)
        return 1

    changed = []
    payload = json.dumps({"version": version}, indent=2) + "\n"
    if VERSION_FILE.read_text(encoding="utf-8") != payload:
        VERSION_FILE.write_text(payload, encoding="utf-8")
        changed.append(VERSION_FILE.relative_to(ROOT).as_posix())

    for page in PAGES:
        html = page.read_text(encoding="utf-8")
        updated = render_page(html, version)
        if updated != html:
            page.write_text(updated, encoding="utf-8")
            changed.append(page.relative_to(ROOT).as_posix())

    print("Version %s gesetzt, %d Datei(en) aktualisiert" % (version, len(changed)))
    for path in changed:
        print("  " + path)
    return 0


if __name__ == "__main__":
    sys.exit(main())
