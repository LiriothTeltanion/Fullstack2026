#!/usr/bin/env python3
"""Index public coursework from the checked-out Git revision without running it."""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import zipfile

EXTENSIONS = {
    ".html", ".py", ".js", ".cjs", ".mjs", ".ts", ".tsx", ".jsx",
    ".css", ".sql", ".ejs", ".md", ".txt", ".json", ".vue",
}
WEEK = re.compile(r"^Week(1[0-4]|[1-9])(?=[A-Za-z])")
PRIVATE = re.compile(
    r"gh[pousr]_[A-Za-z0-9]{32}|github_pat_[\w]{20}|-----BEGIN (?:\w+ )?PRIVATE KEY"
    r"|AKIA[A-Z0-9]{16}|sk-(?:proj-)?[A-Za-z0-9_-]{32,}"
)
ASSIGNMENT = re.compile(
    r"""\b(?:api[_-]?key|secret|token|password|passwd)\b\s*[:=]\s*['"]([^'"\s]{12,})['"]""",
    re.I,
)


def eligible(path: str) -> bool:
    file = PurePosixPath(path)
    return bool(
        WEEK.match(path) and len(file.parts) > 1 and file.suffix.lower() in EXTENSIONS
        and not path.endswith("lock.json")
        and not any(p.startswith(".") or p == "node_modules" for p in file.parts)
    )


def inspect_source(path: str, text: str) -> None:
    """Fail closed and report only the file name, never the candidate value."""
    for match in ASSIGNMENT.finditer(text):
        if path.endswith("/config.example.js") and match[1].upper().startswith("YOUR_"):
            continue
        raise ValueError(f"Check source configuration in {path}")
    if PRIVATE.search(text):
        raise ValueError(f"Check source configuration in {path}")


def collect(repo: Path) -> dict[str, str]:
    # The Git snapshot excludes local credentials, working notes and build outputs.
    data = subprocess.check_output(["git", "-C", str(repo), "archive", "--format=zip", "HEAD"])
    records = {}
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        for name in archive.namelist():
            if not eligible(name):
                continue
            text = archive.read(name).decode("utf-8")
            inspect_source(name, text)
            records[name] = text
    weeks = Counter(int(WEEK.match(name)[1]) for name in records)
    if set(weeks) != set(range(1, 15)):
        raise ValueError("The source index must cover all fourteen weeks")
    return records


def verify_examples(repo: Path, records: dict[str, str]) -> None:
    examples = json.loads((repo / "assets/course/examples.json").read_text(encoding="utf-8"))
    for path, _, dependencies, approved in examples:
        payload = "\0".join(records[p].replace("\r\n", "\n") for p in [path, *dependencies])
        if hashlib.sha256(payload.encode()).hexdigest() != approved:
            raise ValueError(f"Review browser exercise before updating its digest: {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=Path.cwd())
    parser.add_argument("--write", action="store_true", help="Build the web search index")
    args = parser.parse_args()
    records = collect(args.repo)
    verify_examples(args.repo, records)
    if args.write:
        payload = json.dumps(list(records.items()), ensure_ascii=False, separators=(",", ":"))
        (args.repo / "lessons.json").write_bytes(payload.encode())
    print(f"Validated {len(records):,} source files across 14 weeks.")


if __name__ == "__main__":
    main()
