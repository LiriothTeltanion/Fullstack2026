"""The source reader and showcase must never lose a working lab registration."""
import json
import re
import subprocess
import sys
import unittest

from _loader import ROOT


class CourseDemoTests(unittest.TestCase):
    def test_each_card_targets_its_own_exercise(self):
        result = subprocess.run(
            [sys.executable, "tools/verify_demos.py"],
            cwd=ROOT, check=True, text=True, capture_output=True,
        )
        self.assertGreaterEqual(int(result.stdout.split()[1]), 277)

    def test_course_footers_keep_the_three_directory_routes_and_linktree(self):
        base = "https://kevincusnir.com"
        routes = {"en": "/links/", "es": "/es/links/", "he": "/he/links/"}
        linktree = "https://linktr.ee/kevincusnir"
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        for url in (linktree, *(base + route for route in routes.values())):
            self.assertEqual(readme.count(f"]({url})"), 1)
        for page in ("index.html", "code.html"):
            with self.subTest(page=page):
                source = (ROOT / page).read_text(encoding="utf-8")
                footer = source.split("<footer>", 1)[1].split("</footer>", 1)[0]
                self.assertIn('href="assets/course/project-links.css"', source)
                self.assertIn(f'href="{linktree}"', footer)
                for locale, route in routes.items():
                    self.assertIn(f'href="{base}{route}" lang="{locale}" hreflang="{locale}"', footer)
                self.assertIn('hreflang="he" dir="rtl"', footer)

    def test_readme_examples_follow_the_demo_registry(self):
        """Every exercise link opens the main screen, at the card of that same exercise."""
        main = "https://kevincusnir.com/fullstack2026"
        registry = json.loads((ROOT / "assets/course/demos.json").read_text(encoding="utf-8"))
        art = json.loads((ROOT / "assets/course/art.json").read_text(encoding="utf-8"))
        showcase = (ROOT / "index.html").read_text(encoding="utf-8")
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        intro = readme.split("## At a glance", 1)[0]
        spanish, hebrew = readme.split('<a id="es"></a>', 1)[1].split('<a id="he"></a>', 1)
        for folder, source in (
            ("Week1Python/RemoteLearningPython/Exercises/Fibonacci", "fibonacci.py"),
            ("Week6DatabasesAndNodejs/Day3DatabaseConcepts2/DailyChallenge/ItemsAndOrders",
             "items_and_orders.sql"),
            ("Week8React/Day4MiniProject/DailyChallenge/Calculator", "src/utils/calculate.js"),
        ):
            with self.subTest(folder=folder):
                anchor = art[folder]["id"]
                card = showcase.split(f' id="{anchor}"', 1)[1].split("</article>", 1)[0]
                self.assertIn(f'href="{registry[folder]["href"]}"', card)
                link = f"]({main}#{anchor})"
                for section in (intro, spanish, hebrew):
                    self.assertIn(link, section)
                self.assertIn(f"]({folder}/{source})", intro)
                self.assertTrue((ROOT / folder / source).is_file())

    def test_readme_opens_the_showcase_only_through_its_main_screen(self):
        ids = {entry["id"] for entry in json.loads(
            (ROOT / "assets/course/art.json").read_text(encoding="utf-8")).values()}
        for guide in ("README.md", "tools/live-labs/README.md"):
            text = (ROOT / guide).read_text(encoding="utf-8")
            deep = re.findall(r"https://kevin-fullstack2026\.vercel\.app/[^)\s\"]+", text)
            self.assertEqual(deep, [], guide)
            for anchor in re.findall(r"https://kevincusnir\.com/fullstack2026#([^)\s\"]+)", text):
                self.assertIn(anchor, ids, guide)

    def test_readme_shortcuts_keep_primary_and_alternate_hosts_distinct(self):
        readme = (ROOT / "README.md").read_text(encoding="utf-8")
        self.assertIn("[All 277 demos](https://kevincusnir.com/fullstack2026)", readme)
        self.assertIn('href="https://kevincusnir.com/fullstack2026"><img src="assets/readme/screens/mobile-source-library.jpg"', readme)
        self.assertIn("[Vercel](https://kevin-fullstack2026.vercel.app/)", readme)
        self.assertIn("[GitHub Pages](https://liriothteltanion.github.io/Fullstack2026/)", readme)
        self.assertNotIn("/code.html?demos=1", readme)
        self.assertNotIn("https://kevincusnir.com/demos", readme)
        for label in ("277 interactive demos", "Open the demo library", "demo index"):
            self.assertIn(f"[{label}](https://kevincusnir.com/fullstack2026)", readme)
        alternate = "[Netlify (alternate; may lag)](https://kevincusnir.netlify.app/)"
        self.assertIn(alternate, readme)
        self.assertNotIn("https://kevincusnir.netlify.app/", readme.replace(alternate, ""))
