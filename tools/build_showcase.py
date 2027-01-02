#!/usr/bin/env python3
"""Build the exercise showcase page (index.html) for the Netlify site.

Reads every exercise README (the ones with a "How to run" section) plus
.learning/display-map.json and writes a static, self-contained index.html at
the repository root. An exact folder registry links every completed exercise
to its runnable lab. Original pages and source links remain available.

Usage:
    python tools/build_showcase.py --repo . --write   # regenerate index.html
    python tools/build_showcase.py --repo . --check   # fail if index.html is stale
"""
from __future__ import annotations

import argparse
import html
import json
import re
import subprocess
import sys
from pathlib import Path, PurePosixPath
from urllib.parse import quote

REPO_URL = "https://github.com/LiriothTeltanion/Fullstack2026"
OUTPUT = "index.html"
KIND_ORDER = ["🥉", "➕", "🥇", "🥷", "⏱️", "🧩", "🧪", "💪", "🌟", "🎮"]
TITLE_RE = re.compile(r"^# (?P<emoji>🥉|➕|🥇|🥷|⏱️|🧩|🧪|💪|🌟|🎮) (?P<rest>.+)$")
DAY_RE = re.compile(r"^(Day\d+|RemoteLearning)")
NUMBER_RE = re.compile(r"(\d+)")
ANY_TITLE_RE = re.compile(r"^# (?P<emoji>\S+) (?P<rest>.+)$")


def tracked_files(repo: Path) -> list[str]:
    result = subprocess.run(
        ["git", "-C", str(repo), "ls-files", "-z"], capture_output=True, check=True
    )
    return [item for item in result.stdout.decode("utf-8").split("\0") if item]


def first_paragraph(text: str) -> str:
    """Return the first prose paragraph after the centered image block."""
    body = text.split("</div>", 1)[1] if "</div>" in text else text
    lines: list[str] = []
    for line in body.splitlines():
        stripped = line.strip()
        if not stripped:
            if lines:
                break
            continue
        if stripped.startswith(("#", "<", "|", "```", "-", "!")):
            if lines:
                break
            continue
        lines.append(stripped)
    paragraph = " ".join(lines)
    paragraph = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", paragraph)
    paragraph = paragraph.replace("**", "").replace("`", "")
    if len(paragraph) > 190:
        paragraph = paragraph[:187].rsplit(" ", 1)[0] + "…"
    return paragraph


def technologies(repo: Path, folder: str, files: list[str], has_demo: bool) -> list[str]:
    inside = [PurePosixPath(f[len(folder) + 1:]) for f in files if f.startswith(folder + "/")]
    suffixes = {path.suffix.lower() for path in inside}
    dependencies: set[str] = set()
    runs_node = False
    for path in inside:
        if path.name != "package.json" or {"tests", "test", "__tests__", "fixtures"} & set(path.parts[:-1]):
            continue
        manifest = json.loads((repo / folder / path).read_text(encoding="utf-8-sig"))
        dependencies.update(manifest.get("dependencies", {}))
        scripts = manifest.get("scripts", {})
        # A production server may use only Node built-ins. A test runner or bundler
        # alone does not make a React exercise a Node application.
        runs_node |= any(scripts.get(name, "").startswith("node ") for name in ("start", "server", "api"))
    has_react = "react" in dependencies
    tags: list[str] = []
    if ".py" in suffixes:
        tags.append("Python")
    if {".ts", ".tsx"} & suffixes:
        tags.append("TypeScript")
    if ".sql" in suffixes:
        tags.append("SQL")
    if has_react:
        tags.append("React")
        if ".jsx" in suffixes or any(path.suffix == ".js" and "src" in path.parts for path in inside):
            tags.append("JavaScript")
        if runs_node or {"express", "fastify", "koa"} & dependencies:
            tags.append("Node.js")
    elif {".js", ".mjs", ".cjs"} & suffixes:
        tags.append("JavaScript" if has_demo else "Node.js")
    if {"redux", "@reduxjs/toolkit", "react-redux"} & dependencies:
        tags.append("Redux")
    if ".html" in suffixes:
        tags.append("HTML/CSS")
    return tags or ["Notes"]


def sort_key(item: dict) -> tuple:
    emoji_rank = KIND_ORDER.index(item["emoji"]) if item["emoji"] in KIND_ORDER else 99
    numbers = [int(n) for n in NUMBER_RE.findall(item["path"].split("/", 2)[-1])]
    return (emoji_rank, numbers, item["path"].lower())


def is_bundled_app(index: Path) -> bool:
    """True for Vite apps whose index.html loads src/main.jsx or .tsx (they need a build first)."""
    text = index.read_text(encoding="utf-8", errors="ignore")
    return bool(re.search(r"src=\"/?src/main\.(jsx|tsx|ts|js)\"", text))



def demo_routes(repo: Path) -> dict[str, dict]:
    """Join the four builders on the canonical coursework folder, without fuzzy matches."""
    routes: dict[str, dict] = {}
    for family, source in [
        ("python", "python-demo/manifest.json"),
        ("web", "assets/course/vanilla/manifest.json"),
        ("client", "tools/fs-react/manifest.json"),
        ("lab", "assets/course/lab/manifest.json"),
    ]:
        records = json.loads((repo / source).read_text(encoding="utf-8"))
        if family == "web":
            records = records["items"]
        for folder, meta in records.items():
            if folder in routes or not folder.startswith("Week") or ".." in folder.split("/"):
                raise ValueError(f"Invalid or duplicate exercise: {folder}")
            encoded = quote(folder, safe="")
            if family == "client":
                href = meta["demo"]
                if not re.fullmatch(r"react/lab-[0-9]+/index\.html", href):
                    raise ValueError(f"Unexpected client page: {href}")
                label = "TypeScript" if meta["kind"] == "typescript" else "React"
                if meta["mode"] != "local":
                    label += " · local data"
            elif family == "python":
                href, label = "python-demo/index.html?exercise=" + encoded, "Python"
            elif family == "web":
                href, label = "vanilla.html?folder=" + encoded, "Web"
            else:
                href, label = "lab.html?folder=" + encoded, meta["mode"]
            routes[folder] = {"href": href, "label": label}
    return routes


def card_art(repo: Path, folders: set[str]) -> dict[str, dict]:
    """Every exercise has its own icon and its own picture, taken while it runs."""
    art = json.loads((repo / "assets/course/art.json").read_text(encoding="utf-8"))
    if set(art) != folders:
        raise ValueError(f"Exercises without art, or art without exercise: {sorted(set(art) ^ folders)}")
    if len({entry["id"] for entry in art.values()}) != len(art):
        raise ValueError("Two exercises share an icon and a preview.")
    for folder, entry in art.items():
        name = entry["id"]
        if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
            raise ValueError(f"Invalid art id: {name}")
        if not entry["subject"].strip() or not entry["alt"].strip():
            raise ValueError(f"Describe the picture of {folder}")
        for file in (f"icons/{name}.svg", f"previews/{name}.webp"):
            if not (repo / "assets/course" / file).is_file():
                raise FileNotFoundError(f"{folder}: assets/course/{file}")
        if entry["clip"] != (repo / f"assets/course/previews/{name}.clip.webp").is_file():
            raise ValueError(f"Clip entry and file disagree: {folder}")
        for part in ("code1", "code2"):
            if entry.get("source", False) != (repo / f"assets/course/previews/{name}.{part}.webp").is_file():
                raise ValueError(f"Source entry and file disagree: {folder}")
        if entry.get("firstCut", False) != (repo / f"assets/course/first-cuts/{name}.clip.webp").is_file():
            raise ValueError(f"First take and file disagree: {folder}")
        if not entry["clip"] and not entry.get("source"):
            raise ValueError(f"Missing motion and source tour: {folder}")
    return art


def chapter_buttons(repo: Path, art: dict, routes: dict) -> str:
    """Associate every filmed scene with its existing, verified demo destination."""
    chapters = json.loads((repo / "assets/course/reel/chapters.json").read_text(encoding="utf-8"))
    by_id = {item["id"]: folder for folder, item in art.items()}
    buttons = []
    last = -1
    for number, entry in enumerate(chapters, 1):
        start = float(entry["start"])
        if not last < start < 70.56 or (number == 1 and start != 0):
            raise ValueError("Invalid chapter start")
        last = start
        icon = entry["id"]
        target = html.escape(routes[by_id[icon]]["href"])
        title = html.escape(entry["title"])
        current = ' aria-current="true"' if number == 1 else ""
        buttons.append(
            f'<button type="button" data-start="{start}" data-href="{target}"{current}>'
            f'<img src="assets/course/icons/{icon}.svg" width="30" height="30" alt="">'
            f'<span>{title}</span></button>'
        )
    return "".join(buttons)


def collect(repo: Path) -> dict:
    files = tracked_files(repo)
    display = json.loads((repo / ".learning/display-map.json").read_text(encoding="utf-8"))
    weeks: list[dict] = []
    for week in display["weeks"]:
        number = int(re.match(r"Week(\d+)", week["path"]).group(1))
        days = [{"path": day["path"], "title": day["title"], "items": []} for day in week.get("days", [])]
        weeks.append({"number": number, "path": week["path"], "title": week["display_title"], "days": days})
    by_day = {day["path"]: day for week in weeks for day in week["days"]}
    total = demos = todo = 0
    routes = demo_routes(repo)
    art = card_art(repo, set(routes))
    chapters = chapter_buttons(repo, art, routes)
    for readme in sorted(f for f in files if f.startswith("Week") and f.endswith("/README.md")):
        text = (repo / readme).read_text(encoding="utf-8")
        is_todo = "**Status:** to do" in text
        if not is_todo and "## ▶️ How to run" not in text:
            continue
        first = text.splitlines()[0]
        match = TITLE_RE.match(first) or ANY_TITLE_RE.match(first)
        if not match:
            continue
        folder = str(PurePosixPath(readme).parent)
        day_path = "/".join(folder.split("/")[:2])
        if day_path not in by_day:
            continue
        kind, _, name = match.group("rest").partition(" - ")
        item = {
            "path": folder,
            "emoji": match.group("emoji"),
            "kind": kind.strip(),
            "name": (name or "").strip(),
            "todo": is_todo,
        }
        if is_todo:
            status = re.search(r"\*\*Status:\*\* to do · ([^\n]+)", text)
            item.update(
                {
                    "intro": "Not done yet. The folder is ready for the code.",
                    "tags": [],
                    "demo": False,
                    "needs_key": False,
                    "status": status.group(1).strip() if status else "To do",
                    "required": bool(status and "Required" in status.group(1)),
                }
            )
            todo += 1
        else:
            has_demo = f"{folder}/index.html" in files and not is_bundled_app(repo / folder / "index.html")
            item.update(
                {
                    "intro": first_paragraph(text),
                    "tags": technologies(repo, folder, files, has_demo),
                    "demo": True,
                    "original": has_demo,
                    "lab": routes.pop(folder),
                    "art": art[folder],
                    "needs_key": any(f.startswith(folder + "/") and f.endswith("config.example.js") for f in files),
                }
            )
            total += 1
            demos += 1
        by_day[day_path]["items"].append(item)
    if routes:
        raise ValueError(f"Unmatched demo registrations: {sorted(routes)}")
    for day in by_day.values():
        day["items"].sort(key=lambda entry: (entry["todo"],) + sort_key(entry))
    for week in weeks:
        week["done"] = sum(1 for day in week["days"] for item in day["items"] if not item["todo"])
        week["todo"] = sum(1 for day in week["days"] for item in day["items"] if item["todo"])
    return {"weeks": weeks, "total": total, "demos": demos, "todo": todo, "chapters": chapters}


def render_card(item: dict) -> str:
    art = item.get("art")
    title = item["name"] or item["kind"]
    # "Exercises XP" repeats on most days, so those cards say what the exercise is about.
    subtitle = item["kind"] if item["name"] else art["subject"] if art else ""
    tags = "".join(f'<li class="tag">{html.escape(tag)}</li>' for tag in item["tags"])
    subject = art["subject"] if art else ""
    search = " ".join(
        [item["kind"], item["name"], subject, item["intro"], " ".join(item["tags"]), item["path"]]
    ).lower()
    filters = " ".join(tag.lower().replace("/", "-").replace(".", "") for tag in item["tags"])
    filters += " todo" if item["todo"] else " done"
    if item["demo"]:
        filters += " demo"
    links = []
    if item["demo"]:
        lab = item["lab"]
        links.append(f'<a class="btn btn-primary" href="{html.escape(lab["href"])}">▶ Open demo</a>')
        if item["original"]:
            links.append(f'<a class="btn original" href="{html.escape(item["path"])}/index.html">Original page</a>')
    if item["todo"]:
        links.append(f'<a class="btn" href="{REPO_URL}/tree/main/{html.escape(item["path"])}">Folder</a>')
        level = "required" if item["required"] else "optional"
        badge = f'<p class="status {level}">📝 To do · {html.escape(item["status"])}</p>'
        body = f'{badge}<p class="intro">{html.escape(item["intro"])}</p>'
    else:
        links.append(f'<a class="btn" href="{REPO_URL}/tree/main/{html.escape(item["path"])}">Code</a>')
        links.append(f'<a class="btn" href="{REPO_URL}/blob/main/{html.escape(item["path"])}/README.md">README</a>')
        note = '<p class="note">The original page needs your API key. The demo includes local sample data.</p>' if item["needs_key"] else ""
        body = f'<p class="intro">{html.escape(item["intro"])}</p>{note}<ul class="tags" aria-label="Technologies">{tags}</ul>'
    folder = quote(item["path"], safe="/")
    links.insert(1, f'<a class="btn local-link" href="code.html?folder={folder}">Browse files</a>')
    css = "card todo-card" if item["todo"] else "card"
    picture = ""
    icon = f'<span class="kind-emoji" aria-hidden="true">{item["emoji"]}</span>'
    if art:
        clip = f' data-clip="assets/course/previews/{art["id"]}.clip.webp"' if art["clip"] else ""
        clip += " data-source" if art.get("source") else ""
        if art.get("firstCut"):
            clip += f' data-first-cut="assets/course/first-cuts/{art["id"]}.clip.webp"'
        picture = (
            f'<a class="preview" href="{html.escape(item["lab"]["href"])}" tabindex="-1"{clip}>'
            f'<img src="assets/course/previews/{art["id"]}.webp" alt="{html.escape(art["alt"])}"'
            ' width="720" height="450" loading="lazy" decoding="async"></a>'
        )
        icon = (
            f'<img class="card-icon" src="assets/course/icons/{art["id"]}.svg" alt=""'
            ' width="56" height="56" loading="lazy" decoding="async">'
        )
    return (
        f'<article class="{css}" data-search="{html.escape(search)}" data-filters="{html.escape(filters)}" data-folder="{html.escape(item["path"])}">'
        f'{picture}<header class="card-head">{icon}'
        f'<div><h4>{html.escape(title)}</h4>'
        + (f'<p class="kind">{html.escape(subtitle)}</p>' if subtitle else "")
        + f'</div></header>{body}<div class="actions">{"".join(links)}</div></article>'
    )


def render(data: dict) -> str:
    nav = []
    sections = []
    for week in data["weeks"]:
        anchor = f"week-{week['number']}"
        nav.append(f'<li><a href="#{anchor}">{html.escape(week["title"].split(" — ")[0])}</a></li>')
        days = []
        for day in week["days"]:
            if not day["items"]:
                continue
            cards = "".join(render_card(item) for item in day["items"])
            done = sum(1 for item in day["items"] if not item["todo"])
            left = len(day["items"]) - done
            meta = f'<span class="day-meta">{done} done' + (f" · {left} to do" if left else "") + "</span>"
            days.append(
                f'<div class="day"><h3>{html.escape(day["title"])} {meta}</h3><div class="grid">{cards}</div></div>'
            )
        badges = f' <span class="count">{week["done"]}</span>' if week["done"] else ""
        badges += f' <span class="todo">{week["todo"]} to do</span>' if week["todo"] else ""
        sections.append(
            f'<section class="week" id="{anchor}" aria-labelledby="{anchor}-title">'
            f'<h2 id="{anchor}-title">{html.escape(week["title"])}{badges}</h2>' + "".join(days) + "</section>"
        )
    page = TEMPLATE
    if data["todo"] == 0:
        page = page.replace("    <li><strong>{{TODO}}</strong> still to do</li>\n", "")
        page = page.replace(
            '      <button class="chip" type="button" data-filter="todo" aria-pressed="false">📝 To do</button>\n', ""
        )
        page = page.replace(" Dashed cards are the ones I still have to do.", "")
    return (
        page.replace("{{TOTAL}}", str(data["total"]))
        .replace("{{DEMOS}}", str(data["demos"]))
        .replace("{{TODO}}", str(data["todo"]))
        .replace("{{WEEKS}}", str(len(data["weeks"])))
        .replace("{{NAV}}", "".join(nav))
        .replace("{{CHAPTERS}}", data["chapters"])
        .replace("{{SECTIONS}}", "".join(sections))
        .replace("{{REPO}}", REPO_URL)
    )


TEMPLATE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fullstack2026 · Exercise Showcase</title>
<meta name="description" content="Explore Kevin Cusnir's Developers Institute coursework: fourteen weeks of exercises, source code and interactive browser demos.">
<meta name="color-scheme" content="dark">
<link rel="stylesheet" href="assets/course/project-links.css">
<link rel="stylesheet" href="assets/course/previews.css">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1029'/%3E%3Ctext x='32' y='42' font-size='28' text-anchor='middle' fill='%2367e8f9' font-family='Segoe UI,Arial' font-weight='800'%3EKC%3C/text%3E%3C/svg%3E">
<style>
:root {
  --bg: #070b1f; --panel: #0e1430; --panel-2: #131b3d; --line: #24305e;
  --text: #e8ecff; --muted: #a7b0d6; --cyan: #67e8f9; --cyan-2: #06b6d4;
  --violet: #a78bfa; --green: #86efac; --amber: #fcd34d; --radius: 18px;
}
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0; background: var(--bg); color: var(--text);
  font: 16px/1.55 "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
  background-image:
    radial-gradient(1200px 600px at 10% -10%, rgba(6,182,212,.18), transparent 60%),
    radial-gradient(900px 500px at 110% 10%, rgba(167,139,250,.16), transparent 60%);
  background-attachment: fixed;
}
a { color: var(--cyan); }
.skip { position: absolute; left: -999px; top: 8px; background: var(--cyan); color: #04121a; padding: 8px 12px; border-radius: 10px; z-index: 10; }
.skip:focus { left: 12px; }
.wrap { width: min(1180px, 100% - 32px); margin: 0 auto; }
.hero { padding: 28px 0 8px; text-align: center; }
.hero img { width: 100%; height: auto; border-radius: var(--radius); display: block; }
.hero h1 { margin: 22px 0 6px; font-size: clamp(1.7rem, 4vw, 2.6rem); letter-spacing: .01em; }
.hero h1 span { background: linear-gradient(90deg, var(--cyan), var(--violet)); -webkit-background-clip: text; background-clip: text; color: transparent; }
.hero p { margin: 0 auto; max-width: 720px; color: var(--muted); }
.library { display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:10px; margin:18px auto 10px; }
.library a, .source-search { display:inline-flex; align-items:center; justify-content:center; gap:10px; padding:11px 17px; min-height:44px; font-weight:650; border:1px solid #67e8f977; border-radius:14px; text-decoration:none; background:#17325799; backdrop-filter:blur(12px); }
.library a:first-child { background:var(--cyan); color:#061531; }
.library a:hover, .source-search:hover, .local-link:hover { border-color:var(--cyan); box-shadow:0 0 20px #0daec62a; }
.source-search { padding:9px 14px; font-size:.94rem; }
.library a:focus-visible, .source-search:focus-visible { outline:3px solid var(--amber); outline-offset:3px; }
@media(max-width:600px) {
  .toolbar .search { min-width:0; flex:1 1 100px; }
  .toolbar .search input { min-width:0; }
  .source-search { padding-inline:10px; }
  .week h2 { flex-wrap:wrap; }
}
.stats { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin: 20px 0 4px; padding: 0; list-style: none; }
.stats li { background: var(--panel); border: 1px solid var(--line); border-radius: 999px; padding: 6px 16px; color: var(--muted); }
.stats strong { color: var(--text); font-size: 1.1rem; margin-right: 4px; }
.pulse { width: 100%; height: auto; display: block; margin: 18px 0 0; opacity: .9; }
.toolbar { position: sticky; top: 0; z-index: 5; padding: 12px 0; background: rgba(7,11,31,.86); backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
.toolbar .wrap { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.search { flex: 1 1 240px; display: flex; }
.search input { width: 100%; padding: 10px 14px; border-radius: 12px; border: 1px solid var(--line); background: var(--panel); color: var(--text); font: inherit; }
.search input::placeholder { color: #7d87b4; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; }
.chip { border: 1px solid var(--line); background: var(--panel); color: var(--muted); padding: 7px 12px; border-radius: 999px; font: inherit; font-size: .9rem; cursor: pointer; }
.chip[aria-pressed="true"] { background: linear-gradient(90deg, var(--cyan-2), #4f46e5); color: #fff; border-color: transparent; }
.weeknav { margin: 14px 0 0; padding: 0; list-style: none; display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
.weeknav a { display: inline-block; padding: 5px 12px; border-radius: 999px; border: 1px solid var(--line); color: var(--muted); text-decoration: none; font-size: .9rem; }
.weeknav a:hover { color: var(--text); border-color: var(--cyan-2); }
#result-count { color: var(--muted); font-size: .9rem; margin-left: auto; }
main { padding: 8px 0 40px; }
.week { margin: 34px 0; scroll-margin-top: 150px; }
.week h2 { font-size: 1.5rem; margin: 0 0 6px; display: flex; align-items: center; gap: 10px; }
.todo { font-size: .8rem; font-weight: 600; color: var(--amber); border: 1px solid rgba(252,211,77,.4); border-radius: 999px; padding: 1px 10px; }
.count { font-size: .85rem; font-weight: 600; color: #04121a; background: var(--cyan); border-radius: 999px; padding: 1px 10px; }
.day h3 { color: var(--violet); font-size: 1.02rem; margin: 22px 0 10px; font-weight: 650; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 14px; }
.card { background: linear-gradient(180deg, var(--panel-2), var(--panel)); border: 1px solid var(--line); border-radius: var(--radius); padding: 16px; display: flex; flex-direction: column; gap: 10px; transition: transform .2s ease, border-color .2s ease, box-shadow .2s ease; }
.card:hover, .card:focus-within { transform: translateY(-3px); border-color: var(--cyan-2); box-shadow: 0 10px 30px rgba(6,182,212,.15); }
.card-head { display: flex; gap: 10px; align-items: flex-start; }
.kind-emoji { font-size: 1.6rem; line-height: 1; }
.card h4 { margin: 0; font-size: 1.05rem; }
.kind { margin: 2px 0 0; color: var(--muted); font-size: .85rem; }
.intro { margin: 0; color: #cdd3f2; font-size: .93rem; flex: 1; }
.note { margin: 0; color: var(--amber); font-size: .82rem; }
.tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.tag { font-size: .76rem; padding: 2px 9px; border-radius: 999px; background: rgba(103,232,249,.1); color: var(--cyan); border: 1px solid rgba(103,232,249,.25); }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
.btn { display: inline-block; padding: 7px 12px; border-radius: 10px; border: 1px solid var(--line); color: var(--text); text-decoration: none; font-size: .88rem; }
.btn:hover { border-color: var(--cyan-2); }
.btn { min-height: 44px; display:inline-flex; align-items:center; }
.btn-primary { background: linear-gradient(110deg,#75e8ff,#91f5d6); border-color: transparent; color: #08182b; font-weight: 700; }
.btn-primary:hover { background: #c0fcff; }
.card { backdrop-filter:blur(14px); }
@media (prefers-reduced-transparency: reduce) { .card { backdrop-filter:none; background:#121c38; } }
.todo-card { background: linear-gradient(180deg, rgba(19,27,61,.55), rgba(14,20,48,.55)); border-style: dashed; }
.todo-card h4 { color: #cfd5f5; }
.status { margin: 0; font-size: .82rem; font-weight: 600; }
.status.required { color: var(--amber); }
.status.optional { color: var(--violet); }
.day-meta { font-size: .8rem; color: var(--muted); font-weight: 500; margin-left: 6px; }
.empty { text-align: center; color: var(--muted); padding: 40px 0; }
footer { border-top: 1px solid var(--line); padding: 24px 0 40px; color: var(--muted); text-align: center; font-size: .92rem; }
:focus-visible { outline: 3px solid var(--amber); outline-offset: 2px; }
[hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .card, .card:hover { transition: none; transform: none; }
}
@media (max-width: 600px) {
  .toolbar { padding: 8px 0; }
  .chips { flex-wrap: nowrap; overflow-x: auto; width: 100%; padding-bottom: 2px; scrollbar-width: none; }
  .chip { flex: 0 0 auto; }
  #result-count { margin-left: 0; width: 100%; font-size: .82rem; }
  .week { scroll-margin-top: 190px; }
}
/* Studio edition: course atlas, native controls and a shared color system. */
:root {
  --bg: #050c19; --panel: #0c192c; --panel-2: #10243c; --line: #294565;
  --text: #eaf5ff; --muted: #b2c7df; --cyan: #78e8f6; --cyan-2: #41cfe2;
  --violet: #a2c5ff; --green: #8be8c5; --radius: 18px;
}
body { background-image: radial-gradient(850px 530px at 78% -12%,#15568b42,transparent 74%), linear-gradient(#12294642 1px,transparent 1px),linear-gradient(90deg,#12294642 1px,transparent 1px); background-size:auto,40px 40px,40px 40px; background-attachment:scroll; }
.wrap { width:min(1240px, calc(100% - 48px)); }
.hero { text-align:left; padding:30px 0 24px; }
.hero-frame { position:relative; display:grid; grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr); align-items:center; gap:8px; padding:clamp(24px,4.2vw,56px); border-radius:28px; border:1px solid #385f81; background:linear-gradient(125deg,#0c1e34 0%,#0e2843 56%,#101f39 100%); box-shadow:0 18px 68px #0005,inset 0 1px #8bc9ff26; }
.signature { display:flex; align-items:center; gap:10px; font-size:.7rem; letter-spacing:.11em; font-weight:750; color:#b8cfe8; margin-bottom:28px; }
.brand-mark { display:grid; place-items:center; min-width:36px; height:36px; border:1px solid #5e9ccb; border-radius:10px; color:#a6edfb; letter-spacing:.03em; font-weight:850; font-size:1rem; background:linear-gradient(135deg,#28517a,#0e253e); }
.brand-dot { color:#74d6f4; padding:0 .25em; }
.hero .eyebrow { letter-spacing:.16em; font-size:.68rem; font-weight:800; color:#8ecde9; margin:0 0 10px; }
.hero h1 { font-size:clamp(2rem,4vw,3.8rem); line-height:1.05; letter-spacing:-.055em; margin:0 0 18px; font-weight:850; }
.hero h1 span { background-image:linear-gradient(105deg,#b8f3ff,#60aeff 72%,#89e9d1); }
.hero .hero-description { color:#c4d8ec; font-size:clamp(.98rem,1.6vw,1.1rem); margin:0; max-width:52ch; }
.library { justify-content:flex-start; gap:10px; margin:24px 0 12px; }
.library a { backdrop-filter:none; padding:12px 15px; min-height:48px; border-radius:11px; font-size:.9rem; border-color:#47769b; }
.library a:first-child { background:linear-gradient(105deg,#a2effb,#8be8c5); color:#061829; border:none; }
.library a:hover { box-shadow:0 6px 20px #62d9ff30; }
.archive-links { display:flex; flex-wrap:wrap; gap:8px 20px; }
.source-repo { display:inline-block; font-size:.84rem; color:#bfd9f4; text-underline-offset:.2em; }
.hero-art { min-width:0; width:100%; }
.reel-screen { display:grid; place-items:center; aspect-ratio:1120/576; background:#081426; border-radius:16px; box-shadow:0 14px 32px #02081070,0 0 0 1px #6097ac; overflow:hidden; }
.reel-screen > * { grid-area:1/1; }
.hero-art .reel-screen svg { width:100%; height:100%; max-height:100%; position:absolute; inset:0; }
.reel-screen { position:relative; }
.hero-art .reel-screen img { border-radius:0; }
.reel-screen [hidden],.hero-art .reel-screen svg[hidden] { display:none; }
.reel-controls { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:6px; margin-top:12px; }
.reel-controls button,.reel-controls a { font:600 .84rem/1.3 system-ui; padding:10px 12px; min-height:44px; display:inline-flex; align-items:center; color:#cbf5ff; border:1px solid #468797; border-radius:12px; background:#0a2036; cursor:pointer; }
.reel-controls button[hidden] { display:none; }
.reel-controls :focus-visible { outline:3px solid #7af9dc; outline-offset:3px; }
.reel-controls :hover { background:#143559; }
#watch-film { background:linear-gradient(110deg,#073457,#194252); border-color:#6ce9ef; color:#c4ffff; }
#watch-film::before { content:""; border:6px solid transparent; border-left:9px solid #8ef4ee; }
#cinema { position:fixed; margin:auto; color:#e3f5ff; background:#07172a; border:1px solid #39718b; border-radius:18px; padding:14px; width:min(92vw, 920px); max-height:94dvh; }
#cinema::backdrop { background:#030c1cd9; }
#cinema video { display:block; margin:10px auto; width:100%; height:auto; max-height:51dvh; background:#030c1c; border-radius:8px; }
.cinema-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; }
.cinema-head h2 { font-size:clamp(1rem,2vw,1.25rem); margin:0; }
#cinema button,#cinema a { display:flex; align-items:center; min-height:44px; padding:6px 10px; border:1px solid #335878; border-radius:10px; color:#c2eafa; background:#102741; font:600 .85rem/1.3 system-ui; cursor:pointer; }
#cinema :focus-visible { outline:3px solid #90ffea; outline-offset:2px; }
#chapters { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,168px),1fr)); gap:6px; margin-top:10px; }
#chapters img { width:30px; height:30px; border-radius:0; }
#chapters button { gap:7px; text-align:left; }
#cinema #open-scene,#chapters [aria-current] { border-color:#7bf3dc; color:#09243a; background:linear-gradient(100deg,#9bf8e5,#a2daf8); }
#cinema button:hover,#cinema a:hover { border-color:#99eff2; }
@media(max-width:515px) {
  #chapters { grid-template-columns:repeat(2,minmax(0,1fr)); }
  #chapters button { padding:5px; font-size:.77rem; overflow-wrap:anywhere; }
  #chapters img { width:24px; height:24px; }
  #cinema { padding:10px; }
  .reel-controls #watch-film { order:3; width:100%; justify-content:center; }
}
.hero-art svg { width:100%; height:auto; display:block; }
.stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:10px; margin:15px 0 22px; }
.stats li { border-radius:16px; background:linear-gradient(120deg,#10263f,#0c1c30); padding:14px 19px; display:flex; flex-direction:column; align-items:flex-start; border-color:#315479; font-weight:650; font-size:.83rem; color:#b9d3eb; }
.stats strong { font-size:2rem; color:#b7f3ff; letter-spacing:-.04em; line-height:1.1; margin-bottom:5px; }
.weeknav { justify-content:flex-start; margin:0; gap:7px; }
.weeknav a { background:#0c1d32; border-color:#315273; padding:8px 13px; font-size:.8rem; line-height:1.4; min-height:38px; display:flex; align-items:center; border-radius:10px; }
.hero .course-note { max-width:none; color:#b2c7df; font-size:.84rem; margin:0 0 16px; }
.hero .weeknav-title { max-width:none; margin:0 0 8px; text-transform:uppercase; color:#9cc5e8; font-size:.72rem; letter-spacing:.14em; font-weight:750; }
.toolbar { background:#071426f0; border-color:#304966; padding:14px 0; }
.toolbar .wrap { gap:8px; }
.search input { min-height:48px; border-color:#3b6186; background:#10243b; border-radius:11px; }
.search input::placeholder { color:#a5bcd5; }
.source-search { min-height:48px; background:#173451; border-color:#436589; border-radius:11px; }
.chips { flex-basis:100%; gap:6px; }
.chip { border-radius:9px; padding:8px 13px; font-size:.82rem; min-height:40px; color:#c3d4e8; border-color:#315473; }
.chip[aria-pressed="true"] { background:linear-gradient(100deg,#a8effb,#83dfd6); color:#071b2d; font-weight:800; }
#result-count { color:#a4c8ed; font-size:.8rem; }
main { padding-top:6px; scroll-margin-top:180px; }
.week { margin:28px 0 40px; scroll-margin-top:180px; }
.week h2 { font-size:clamp(1.35rem,2.5vw,1.75rem); letter-spacing:-.025em; font-weight:800; border-bottom:1px solid #335373; padding:9px 0 15px; }
.count { background:#153b53; border:1px solid #467d97; color:#a6f0f8; min-width:31px; text-align:center; letter-spacing:0; }
.day h3 { color:#b4d8fa; font-size:.98rem; display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:22px 0 11px; }
.day-meta { margin:0; border-left:1px solid #41668e; padding-left:9px; color:#9ab9d7; }
.grid { grid-template-columns: repeat(auto-fill,minmax(min(100%,284px),1fr)); gap:12px; }
.card { --accent:#63ddec; border-color:#284969; border-top-color:var(--accent); border-radius:16px; padding:17px; gap:11px; background:linear-gradient(150deg,#122a43,#0b192b 77%); backdrop-filter:none; min-width:0; }
.card[data-filters~="python"] { --accent:#a4d7ff; }
.card[data-filters~="javascript"] { --accent:#f8cf76; }
.card[data-filters~="typescript"] { --accent:#88bafc; }
.card[data-filters~="react"] { --accent:#73e5ec; }
.card[data-filters~="sql"] { --accent:#91e2b5; }
.card[data-filters~="nodejs"] { --accent:#85dbb7; }
.card h4 { font-size:1.07rem; line-height:1.27; font-weight:750; overflow-wrap:anywhere; }
.card-head { gap:11px; align-items:center; }
.kind-emoji { display:grid; place-items:center; flex:none; width:44px; height:44px; font-size:1.3rem; line-height:1; border-radius:12px; border:1px solid #426685; background:#18334f; }
.card-icon { display:block; flex:none; width:56px; height:56px; }
.card .preview { margin:-17px -17px 2px; border-radius:14px 14px 0 0; border-bottom:1px solid #284969; }
#result-count { margin-left:0; flex:1; }
#moving-previews { padding:6px 12px; }
#moving-previews[aria-pressed="true"] { background:#123a4c; color:#a6f0f8; border-color:#4c93a8; font-weight:650; }
@media(min-width:1150px){ .chips { flex:1 1 0; } #result-count { flex:none; } }
#moving-previews::after { content:": off"; }
#moving-previews[aria-pressed="true"]::after { content:": on"; }
.kind { color:#9cc5e4; font-size:.76rem; }
.intro { color:#c4d8e9; font-size:.9rem; line-height:1.6; overflow-wrap:anywhere; }
.tag { border-color:#365b7c; color:#c0dfff; background:#142c46; font-size:.72rem; }
.actions { gap:6px; }
.actions .btn { border-color:#355473; padding:7px 11px; font-size:.79rem; border-radius:9px; min-height:44px; }
.actions .btn-primary { color:#08182b; border-color:transparent; font-weight:800; background:linear-gradient(110deg,#9eeeff,#89e5ca); }
.actions .btn-primary:hover { background:#c0fcff; }
.card:hover,.card:focus-within { border-color:var(--accent); box-shadow:0 7px 24px #030b1659; transform:none; }
.archive-art { margin-bottom:30px; padding:22px; border:1px solid #294565; border-radius:18px; background:#0c1c30; }
.archive-art h2 { margin:0; font-size:1.2rem; color:#cce7fb; }
.archive-art p { margin:4px 0 14px; color:#b2c7df; font-size:.86rem; }
.archive-art img { width:100%; height:auto; display:block; border-radius:12px; }
.archive-art img + img { margin-top:14px; }
footer { background:#071426; border-color:#2e4a66; padding:30px 0; }
@media(max-width:900px){ .hero-frame { grid-template-columns:1fr; gap:10px; } .hero-art { max-width:540px; justify-self:center; } .hero h1 { font-size:clamp(2.2rem,6vw,3.5rem); } }
@media(max-width:600px){
  .wrap { width:calc(100% - 28px); }
  .hero { padding-top:14px; }
  .hero-frame { padding:20px 18px 14px; border-radius:21px; }
  .signature { margin-bottom:18px; font-size:.65rem; letter-spacing:.08em; }
  .hero .eyebrow { font-size:.62rem; letter-spacing:.11em; }
  .hero h1 { font-size:clamp(1.9rem,9vw,2.8rem); }
  .library a { width:100%; justify-content:space-between; }
  .hero-art { width:100%; }
  .stats { grid-template-columns:repeat(3,minmax(0,1fr)); gap:6px; }
  .stats li { padding:11px 9px; font-size:.69rem; line-height:1.3; }
  .stats strong { font-size:1.7rem; }
  .weeknav { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:5px; }
  .weeknav a { padding:5px 6px; justify-content:center; font-size:.75rem; min-height:44px; text-align:center; }
  .toolbar { padding:9px 0; }
  .toolbar .search { min-width:0; flex:1 1 100px; }
  .source-search { padding:7px 11px; min-height:44px; font-size:.8rem; }
  .chips { flex-wrap:nowrap; overflow-x:auto; width:100%; gap:5px; padding:3px 2px 5px; }
  .chip { flex:0 0 auto; min-height:44px; }
  .week { scroll-margin-top:185px; }
  .week h2 { font-size:1.25rem; display:block; }
  .week h2 .count,.week h2 .todo { display:inline-block; vertical-align:middle; margin-left:5px; }
  .card { padding:15px; }
  .card .preview { margin:-15px -15px 2px; }
  #result-count { width:auto; }
  .actions .btn-primary { flex:1 0 100%; justify-content:center; }
}
@media(prefers-reduced-motion:reduce){ * { scroll-behavior:auto!important; } }
</style>
</head>
<body>
<a class="skip" href="#exercises">Skip to the exercises</a>
<div class="wrap hero">
<header class="hero-frame">
  <div class="hero-copy">
    <div class="signature"><span class="brand-mark" aria-hidden="true">KC</span><span>KEVIN CUSNIR <span class="brand-dot">&#9670;</span> LIRIOTH TELTANION</span></div>
    <p class="eyebrow">DEVELOPERS INSTITUTE &nbsp; / &nbsp; COURSE ARCHIVE</p>
    <h1><span>Fullstack2026</span><br>Build. Learn. Explore.</h1>
    <p class="hero-description">Fourteen weeks of real coursework, from the first Python function to React, SQL and a full-stack capstone. Explore the code, revisit a lesson or launch an interactive demo.</p>
    <nav class="library" aria-label="Explore the course archive">
      <a href="#exercises" id="all-demos">Explore all {{DEMOS}} demos <span aria-hidden="true">&rarr;</span></a>
      <a href="code.html">Search source &amp; lessons <span aria-hidden="true">&nearr;</span></a>
    </nav>
    <div class="archive-links"><a class="source-repo" href="{{REPO}}">Original GitHub repository <span aria-hidden="true">&nearr;</span></a>
    <a class="source-repo" href="code.html?demos=1">Runnable source library <span aria-hidden="true">&nearr;</span></a></div>
  </div>
  <div class="hero-art">
    <div class="reel-screen" id="reel-screen">
    <img id="demo-reel" width="1120" height="576" hidden alt="A 30-second tour of pixel drawing, a calculator, task API, tic-tac-toe and a sales dashboard.">
    <svg id="course-orbit" aria-hidden="true" viewBox="0 0 540 390" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="route" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#60a5fa"/><stop offset="1" stop-color="#6ee7d4"/></linearGradient>
        <radialGradient id="core"><stop stop-color="#58d1ff" stop-opacity=".28"/><stop offset="1" stop-color="#0c1e40" stop-opacity="0"/></radialGradient>
        <pattern id="fine-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" stroke="#345486" stroke-width=".6" opacity=".4"/></pattern>
      </defs>
      <rect x="16" y="16" width="508" height="358" rx="26" fill="#071427" stroke="#29466c"/>
      <rect x="16" y="16" width="508" height="358" rx="26" fill="url(#fine-grid)"/>
      <circle cx="270" cy="195" r="174" fill="url(#core)"/>
      <g transform="translate(270 195) rotate(-28)">
        <ellipse rx="208" ry="110" stroke="#6383b4" stroke-opacity=".45" stroke-width="1" stroke-dasharray="3 7"/>
        <ellipse rx="170" ry="88" stroke="#467cab" stroke-opacity=".7" stroke-width="1.2"/>
        <ellipse rx="127" ry="65" stroke="#4fc8d3" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="1 5"/>
        <path d="M-208 0C-208-61-115-110 0-110S208-61 208 0" stroke="url(#route)" stroke-width="2.4"/>
        <path d="M-170 0C-170 48-94 88 0 88S170 48 170 0" stroke="url(#route)" stroke-width="2.4" stroke-opacity=".7"/>
      </g>
      <g fill="#9eefff" stroke="#0b2845" stroke-width="2">
        <circle cx="91" cy="246" r="6"/><circle cx="69" cy="199" r="4"/><circle cx="96" cy="149" r="4"/><circle cx="151" cy="79" r="5"/>
        <circle cx="243" cy="56" r="5"/><circle cx="343" cy="63" r="5"/><circle cx="432" cy="88" r="6"/><circle cx="459" cy="139" r="4"/>
        <circle cx="438" cy="219" r="5"/><circle cx="402" cy="273" r="5"/><circle cx="337" cy="313" r="5"/><circle cx="260" cy="330" r="5"/>
        <circle cx="188" cy="318" r="4"/><circle cx="119" cy="291" r="6"/>
      </g>
      <g transform="translate(270 195)">
        <path d="M0-78 68-39V39L0 78-68 39V-39Z" fill="#102c4b" stroke="#5dbce5" stroke-width="1.5"/>
        <path d="M0-78 68-39 0 0-68-39Z" fill="#1b4d7d" stroke="#65d8ef"/>
        <path d="M-68-39 0 0V78L-68 39Z" fill="#112843" stroke="#65d8ef"/>
        <path d="M68-39 0 0V78L68 39Z" fill="#153a62" stroke="#65d8ef"/>
        <path d="m-46-39 46-26 46 26L0-12Z" fill="#3ec8e7" fill-opacity=".25"/>
        <path d="m-40-13-13 8 13 22m20-20L-7 18-20 26M15 42l11-28 10-6" stroke="#a5f3fc" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g font-family="Segoe UI, sans-serif" font-size="12" font-weight="700" letter-spacing="1" fill="#e9f7ff">
        <rect x="35" y="36" width="81" height="29" rx="8" fill="#153355" stroke="#466e9f"/><text x="48" y="55">PYTHON</text>
        <path d="M116 51h21l14 28" stroke="#79c7eb" fill="none" stroke-dasharray="3 4"/>
        <rect x="405" y="37" width="96" height="29" rx="8" fill="#153355" stroke="#466e9f"/><text x="419" y="56">JS &amp; TS</text>
        <path d="M450 66v24" stroke="#79c7eb" fill="none" stroke-dasharray="3 4"/>
        <rect x="35" y="310" width="82" height="29" rx="8" fill="#123b48" stroke="#60bcca"/><text x="49" y="329">REACT</text>
        <path d="M117 324l29-20 42 14" stroke="#79c7eb" fill="none" stroke-dasharray="3 4"/>
        <rect x="434" y="282" width="66" height="29" rx="8" fill="#123b48" stroke="#60bcca"/><text x="451" y="301">SQL</text>
        <path d="M434 294h-16l-16-21" stroke="#79c7eb" fill="none" stroke-dasharray="3 4"/>
      </g>
      <text x="270" y="355" fill="#b4d5f2" font-family="Segoe UI, sans-serif" font-size="10" letter-spacing="3" text-anchor="middle">14 WEEKS &nbsp; / &nbsp; ONE JOURNEY</text>
    </svg>
    </div>
    <div class="reel-controls">
      <button type="button" hidden id="reel-switch" aria-controls="reel-screen">Play reel · 30 s</button>
      <a id="watch-film" href="assets/course/reel/exercises.mp4" aria-haspopup="dialog">12 demos &#183; 1:11</a>
      <a href="assets/course/demo-reel.gif" target="_blank" rel="noopener">Full size ↗</a>
    </div>
  </div>
</header>
  <dialog id="cinema" aria-labelledby="cinema-title">
    <div class="cinema-head">
      <h2 id="cinema-title">Fullstack 2026 / In motion</h2>
      <form method="dialog"><button autofocus>Close</button></form>
    </div>
    <video id="film" controls muted playsinline preload="none" width="1120" height="700"
           poster="assets/course/reel/poster.webp" aria-label="Twelve silent exercise recordings. Select a chapter below.">
      <source src="assets/course/reel/exercises.webm" type="video/webm">
      <source src="assets/course/reel/exercises.mp4" type="video/mp4">
    </video>
    <div class="cinema-head">
      <a id="open-scene" href="#exercises">Open demo</a>
      <a href="assets/course/reel/exercises.mp4">Full film (MP4)</a>
    </div>
    <div id="chapters" role="group" aria-label="Jump to a chapter">{{CHAPTERS}}</div>
  </dialog>
  <ul class="stats">
    <li><strong>{{TOTAL}}</strong> exercises</li>
    <li><strong>{{DEMOS}}</strong> interactive demos</li>
    <li><strong>{{WEEKS}}</strong> weeks</li>
    <li><strong>{{TODO}}</strong> still to do</li>
  </ul>
  <p class="course-note">Server exercises use local services and sample data where indicated. Dashed cards are the ones I still have to do.</p>
  <p class="weeknav-title">Course roadmap</p>
  <ul class="weeknav" aria-label="Jump to a week">{{NAV}}</ul>
</div>
<div class="toolbar" role="search">
  <div class="wrap">
    <label class="search" for="q"><span class="skip">Search exercises</span>
      <input id="q" type="search" placeholder="Search exercises, e.g. hangman, fetch, classes…" autocomplete="off">
    </label>
    <a id="source-search" class="source-search" href="code.html" aria-label="Search all files for this query">In files ↗</a>
    <div class="chips" role="group" aria-label="Filter by technology">
      <button class="chip" type="button" data-filter="all" aria-pressed="true">All</button>
      <button class="chip" type="button" data-filter="done" aria-pressed="false">✅ Done</button>
      <button class="chip" type="button" data-filter="todo" aria-pressed="false">📝 To do</button>
      <button class="chip" type="button" data-filter="demo" aria-pressed="false">▶ Live demos</button>
      <button class="chip" type="button" data-filter="python" aria-pressed="false">Python</button>
      <button class="chip" type="button" data-filter="javascript" aria-pressed="false">JavaScript</button>
      <button class="chip" type="button" data-filter="typescript" aria-pressed="false">TypeScript</button>
      <button class="chip" type="button" data-filter="react" aria-pressed="false">React</button>
      <button class="chip" type="button" data-filter="redux" aria-pressed="false">Redux</button>
      <button class="chip" type="button" data-filter="nodejs" aria-pressed="false">Node.js</button>
      <button class="chip" type="button" data-filter="sql" aria-pressed="false">SQL</button>
    </div>
    <span id="result-count" aria-live="polite"></span>
    <button class="chip" type="button" id="moving-previews" aria-pressed="false" hidden>Moving previews</button>
  </div>
</div>
<main id="exercises" class="wrap">
{{SECTIONS}}
<p class="empty" id="empty" hidden>No exercise matches that search.</p>
</main>
<aside class="wrap archive-art" aria-labelledby="archive-art-title">
  <h2 id="archive-art-title">Original course atlas</h2>
  <p>The original visual record of the fourteen-week learning journey.</p>
  <img src="assets/readme/hero/root-banner.svg" alt="The original Fullstack2026 course map, fourteen weeks from Python to capstone and deployment." width="1200" height="420" loading="lazy">
  <img src="assets/readme/folder-pulse.svg" alt="" width="1000" height="120" loading="lazy">
</aside>
<footer>
  <div class="wrap">
    <p>Kevin Cusnir · <a href="https://github.com/LiriothTeltanion">@LiriothTeltanion</a> · <a href="{{REPO}}">Fullstack2026 on GitHub</a></p>
    <nav class="project-links" aria-label="Kevin Cusnir’s projects and links">
      <a href="https://kevincusnir.com/links/" lang="en" hreflang="en">All projects</a>
      <a href="https://kevincusnir.com/es/links/" lang="es" hreflang="es">Todos los proyectos</a>
      <a href="https://kevincusnir.com/he/links/" lang="he" hreflang="he" dir="rtl">כל הפרויקטים</a>
      <a href="https://linktr.ee/kevincusnir">Linktree</a>
    </nav>
    <p>Built with AI-assisted tooling; I reviewed, tested and can explain every change.</p>
  </div>
</footer>
<script src="assets/course/previews.js"></script>
<script src="assets/course/cinema.js"></script>
<script>
(() => {
  const reel = document.getElementById("demo-reel");
  const orbit = document.getElementById("course-orbit");
  const toggle = document.getElementById("reel-switch");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function renderReel(play) {
    if (play) reel.src = "assets/course/demo-reel.gif";
    else reel.removeAttribute("src");
    reel.hidden = !play;
    orbit.toggleAttribute("hidden", play);
    toggle.textContent = play ? "Stop reel · Show map" : "Play reel · 30 s";
  }
  reel.addEventListener("error", () => {
    if (!reel.hidden) renderReel(false);
  });
  toggle.hidden = false;
  toggle.addEventListener("click", () => renderReel(reel.hidden));
  reduced.addEventListener("change", () => {
    if (reduced.matches) renderReel(false);
  });
  renderReel(!reduced.matches && !navigator.connection?.saveData &&
    localStorageMotionAllowed());
  function localStorageMotionAllowed() {
    try { return localStorage.getItem("fullstack2026-moving-previews") !== "off"; }
    catch { return true; }
  }
  document.getElementById("moving-previews").addEventListener("click", event => {
    if (event.currentTarget.getAttribute("aria-pressed") === "false") renderReel(false);
  });
  const cards = [...document.querySelectorAll(".card")];
  const weeks = [...document.querySelectorAll(".week")];
  const days = [...document.querySelectorAll(".day")];
  const input = document.getElementById("q");
  const chips = [...document.querySelectorAll(".chip[data-filter]")];
  const count = document.getElementById("result-count");
  const empty = document.getElementById("empty");
  let filter = "all";
  function apply() {
    document.getElementById("source-search").href = "code.html?q=" + encodeURIComponent(input.value.trim());
    const words = input.value.toLowerCase().trim().split(/\\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const text = card.dataset.search;
      const tags = card.dataset.filters.split(" ");
      const ok = (filter === "all" || tags.includes(filter)) && words.every((w) => text.includes(w));
      card.hidden = !ok;
      if (ok) shown += 1;
    }
    for (const day of days) day.hidden = !day.querySelector(".card:not([hidden])");
    for (const week of weeks) week.hidden = !week.querySelector(".card:not([hidden])");
    count.textContent = shown + " of " + cards.length + " cards";
    empty.hidden = shown !== 0;
  }
  input.addEventListener("input", apply);
  document.getElementById("all-demos").addEventListener("click", () => {
    input.value = "";
    chips.find(chip => chip.dataset.filter === "demo").click();
  });
  for (const link of document.querySelectorAll(".weeknav a")) {
    link.addEventListener("click", () => {
      const week = document.querySelector(link.getAttribute("href"));
      if (week?.hidden) {
        input.value = "";
        chips.find(chip => chip.dataset.filter === "all").click();
      }
    });
  }
  for (const chip of chips) {
    chip.addEventListener("click", () => {
      filter = chip.dataset.filter;
      for (const other of chips) other.setAttribute("aria-pressed", String(other === chip));
      apply();
    });
  }
  apply();
})();
</script>
</body>
</html>
"""


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--repo", default=".")
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true")
    mode.add_argument("--check", action="store_true")
    args = parser.parse_args()
    repo = Path(args.repo).resolve()
    data = collect(repo)
    page = render(data)
    demo_index = repo / "assets/course/demos.json"
    payload = (json.dumps(demo_routes(repo), ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    target = repo / OUTPUT
    if args.write:
        target.write_bytes(page.encode("utf-8"))
        demo_index.write_bytes(payload)
        print(f"[WRITE] {OUTPUT}")
        return 0
    current = target.read_bytes().decode("utf-8") if target.exists() else ""
    if current != page or not demo_index.exists() or demo_index.read_text("utf-8") != payload.decode("utf-8"):
        print(f"[FAIL] {OUTPUT} is stale. Regenerate with: python tools/build_showcase.py --repo . --write")
        return 1
    print(f"[PASS] {OUTPUT} is current")
    return 0


if __name__ == "__main__":
    sys.exit(main())
