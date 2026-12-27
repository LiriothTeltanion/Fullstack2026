"""Check that every packaged lesson matches the course reader. Never evaluate student code."""
from collections import Counter
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "python-demo"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def normalized(text):
    return text.replace("\r\n", "\n")


def verify():
    lessons = dict(json.loads((ROOT / "lessons.json").read_text(encoding="utf-8")))
    cards = json.loads((SITE / "manifest.json").read_text(encoding="utf-8"))
    seen = Counter()
    variants = set()
    for path, card in cards.items():
        uid = hashlib.sha256(path.encode()).hexdigest()[:16]
        require(uid == card["uid"], "Wrong folder key " + path)
        source = (SITE / "examples" / (uid + ".json")).read_text(encoding="utf-8")
        require(hashlib.sha256(source.encode()).hexdigest() == card["digest"], path)
        files = json.loads(source)
        for name, text in files.items():
            full = path + "/" + name
            require(full in lessons, "Unknown path " + full)
            require(normalized(text) == normalized(lessons[full]), "Review " + full)
            if full.endswith(".py"):
                seen[full] += 1
        require(path + "/README.md" in lessons, "Missing lesson " + path)
        for app in card["variants"]:
            require(app["entry"] in files and app["entry"].endswith(".py"), path)
            require(app["source"] == path + "/" + app["entry"], path)
            require(app["id"] not in variants, "Duplicate variant " + path)
            variants.add(app["id"])
    expected = Counter(p for p in lessons if p.endswith(".py"))
    require(seen == expected, "Review Python file coverage before publishing")
    print(f"Verified {len(cards)} cards, {len(variants)} programs, {len(seen)} Python files.")


if __name__ == "__main__":
    verify()
