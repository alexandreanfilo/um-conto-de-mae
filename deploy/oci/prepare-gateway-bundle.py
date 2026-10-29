#!/usr/bin/env python3
"""Adapt the original legacy gateway bundle; current source builds use Vite --base."""

from pathlib import Path
import re
import sys


def replace_once(data: str, old: str, new: str) -> str:
    count = data.count(old)
    if count != 1:
        raise ValueError(f"Expected one occurrence of {old!r}, found {count}")
    return data.replace(old, new)


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("Usage: prepare-gateway-bundle.py COPIED_FRONTEND_DIRECTORY")
    root = Path(sys.argv[1])
    index = root / "index.html"
    html = index.read_text(encoding="utf-8")
    match = re.search(r'src="/assets/(index-[^"/]+\.js)"', html)
    if not match:
        raise ValueError("Cannot identify the gateway main bundle")
    bundle = root / "assets" / match.group(1)
    javascript = bundle.read_text(encoding="utf-8")
    javascript = replace_once(
        javascript,
        "VITE_API_BASE_URL:`http://localhost:3000`",
        "VITE_API_BASE_URL:`https://octoble.com/apigateway/api`",
    )
    for path in ("/assets/", "/foundation/", "/favicon.svg"):
        if path not in html:
            raise ValueError(f"Expected HTML resource path {path}")
        html = html.replace(path, "/apigateway" + path)
    javascript = replace_once(
        javascript,
        "Or=function(e){return`/`+e}",
        "Or=function(e){return`/apigateway/`+e}",
    )
    bundle.write_text(javascript, encoding="utf-8")
    index.write_text(html, encoding="utf-8")


if __name__ == "__main__":
    main()
