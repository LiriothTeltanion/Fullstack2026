"""Export only the public viewer and browser exercises from a fresh demos:build."""
from collections import Counter
from html import unescape
import json
from pathlib import Path
import posixpath
import re
import shutil
import subprocess
from urllib.parse import urlsplit

from build_lessons import inspect_source
from verify_demos import verify

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
SHELL = {"assets/course/reel/exercises.webm", "assets/course/reel/exercises.mp4",
         "assets/course/demo-reel.gif", "index.html", "404.html", "code.html", "lab.html", "live-labs.html",
         "vanilla.html", "assets/readme/folder-pulse.svg", "assets/readme/hero/root-banner.svg"}
BROWSER = {".js", ".mjs", ".css", ".svg", ".json", ".jpg", ".png", ".html", ".wav", ".webp"}
RUNTIMES = {
    "assets/course/lab/runtime": {".data", ".js", ".wasm", ".txt"},
    "python-demo/runtime": {".mjs", ".js", ".json", ".wasm", ".txt", ".zip", ".md"},
    "react": BROWSER | {".txt"},
}


def original_pages() -> set[str]:
    """Files behind "Open original" in the web lab, including pages not called index.html."""
    manifest = json.loads((ROOT / "assets/course/vanilla/manifest.json").read_text("utf8"))
    return {
        file[1:] if file.startswith("/") else f"{folder}/{file}"
        for folder, item in manifest["items"].items()
        if item["mode"] == "page"
        for file in item["files"]
    }


def export(pages_host: bool):
    if OUT.exists():
        raise FileExistsError("Build in a clean checkout: _site already exists.")
    count = verify(ROOT, built=True)
    routes = json.loads((ROOT / "assets/course/demos.json").read_text("utf8"))
    html = (ROOT / "index.html").read_text("utf8")
    originals = {unescape(x) for x in re.findall(r'class="btn original" href="([^"]+)/index.html"', html)}
    if not originals or not originals.issubset(routes):
        raise ValueError("Check original exercise links.")
    pages = original_pages()
    tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode().split("\0")
    files = set(SHELL) | {"lessons.json"}
    for name in tracked:
        path = Path(name)
        if name.startswith(("assets/course/", "python-demo/")):
            if path.suffix in BROWSER | {".sql"} or name == "python-demo/session.py":
                files.add(name)
        elif name in pages or any(name.startswith(d + "/") for d in originals) and path.suffix in BROWSER:
            if path.name not in {"config.example.js", "package.json", "package-lock.json"}:
                files.add(name)
    for folder, extensions in RUNTIMES.items():
        for src in (ROOT / folder).rglob("*"):
            if src.is_file() and src.suffix in extensions:
                files.add(src.relative_to(ROOT).as_posix())
    for name in sorted(files):
        src = ROOT / name
        dest = OUT / name
        if (".." in Path(name).parts or src.resolve() != src or src.is_symlink() or not src.is_relative_to(ROOT)
                or any(p.startswith(".") or p in {"node_modules", "config.js"} for p in Path(name).parts)):
            raise ValueError(f"Unsafe path: {name}")
        dest.parent.mkdir(parents=True, exist_ok=True)
        if name == "404.html":
            base = "/Fullstack2026/" if pages_host else "/"
            dest.write_text(src.read_text("utf8").replace('="/', '="' + base), encoding="utf8")
        elif name.startswith("Week") and src.suffix == ".html":
            page = src.read_text("utf8")
            page = re.sub(r'<script src="(?:js/|\./)?config\.js"></script>', "", page)
            def readme(match):
                ref = posixpath.normpath(posixpath.join(posixpath.dirname(name), match[1]))
                if ref not in tracked:
                    raise ValueError(ref)
                return 'href="https://github.com/LiriothTeltanion/Fullstack2026/blob/main/' + ref + '"'
            page = re.sub(r'href="((?:\.\./)+[^"]+README\.md)"', readme, page)
            dest.write_text(page, encoding="utf8")
        else:
            if name.startswith("Week") and src.suffix in {".js", ".json", ".mjs"}:
                inspect_source(name, src.read_text("utf8"))
            shutil.copyfile(src, dest)
    entries = [urlsplit(d["href"]).path for d in routes.values()]
    expected = set(entries) | {d + "/index.html" for d in originals} | pages
    if not expected.issubset(files):
        raise ValueError(sorted(expected - files))
    print(f"{len(files)} files, {count} demos, {len(originals)} originals:", Counter(x.split("/")[0] for x in entries))


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pages", action="store_true", help="Scope 404 links to /Fullstack2026/.")
    export(parser.parse_args().pages)
