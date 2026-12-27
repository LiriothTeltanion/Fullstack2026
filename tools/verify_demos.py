"""Guard the one-to-one link from completed exercises to executable pages."""
from __future__ import annotations

import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from build_showcase import collect, demo_routes


class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = (attrs.get("class") or "").split()
        if tag == "article" and "card" in classes and "todo-card" not in classes:
            self.current = {"buttons": [], "sources": []}
        if tag == "a" and self.current is not None:
            if "btn-primary" in classes:
                self.current["buttons"].append(attrs["href"])
            if "local-link" in classes:
                self.current["sources"].append(attrs["href"])

    def handle_endtag(self, tag):
        if tag == "article" and self.current is not None:
            self.cards.append(self.current)
            self.current = None


def verify(repo: Path, built: bool = False) -> int:
    parser = Cards()
    parser.feed((repo / "index.html").read_text("utf-8"))
    routes = demo_routes(repo)
    stored = json.loads((repo / "assets/course/demos.json").read_text("utf-8"))
    if routes != stored:
        raise ValueError("Rebuild the source reader's demo registry.")
    seen = set()
    for card in parser.cards:
        if len(card["sources"]) != 1 or len(card["buttons"]) != 1:
            raise ValueError("Every card needs one demo and one source link.")
        folder, = parse_qs(urlsplit(card["sources"][0]).query)["folder"]
        target, = card["buttons"]
        if folder in seen or target != routes[folder]["href"]:
            raise ValueError(f"Incorrect registration: {folder}")
        seen.add(folder)
        url = urlsplit(target)
        params = parse_qs(url.query)
        if url.scheme or url.netloc or url.path.startswith("/") or ".." in url.path.split("/"):
            raise ValueError(f"Non-local demo: {folder}")
        if not url.path.startswith("react/"):
            key = "exercise" if url.path.startswith("python-demo/") else "folder"
            if params.get(key) != [folder]:
                raise ValueError(f"Incorrect exercise selector: {folder}")
        if built or not url.path.startswith("react/"):
            if not (repo / url.path).is_file():
                raise FileNotFoundError(url.path)
    if seen != set(routes) or len(seen) != len({r["href"] for r in routes.values()}):
        raise ValueError("Missing or reused demo address.")
    if built:
        lessons = dict(json.loads((repo / "lessons.json").read_text("utf-8")))
        for folder in seen:
            if folder + "/README.md" not in lessons:
                raise ValueError(f"Reader missing for {folder}")
        for path in (
            "assets/course/lab/runtime/pg/pglite.wasm",
            "assets/course/lab/runtime/sql-wasm-browser.wasm",
            "python-demo/runtime/pyodide.asm.wasm",
            "react/common/editor.js",
        ):
            if not (repo / path).stat().st_size:
                raise ValueError(f"Empty runtime: {path}")
        if collect(repo)["total"] != len(seen):
            raise ValueError("The catalogue changed. Rebuild the demos.")
    return len(seen)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--built", action="store_true")
    args = parser.parse_args()
    print(f"Verified {verify(Path.cwd(), args.built)} distinct exercise demos.")
