"""The source reader and showcase must never lose a working lab registration."""
import json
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
        """A renumbered React bundle can still return 200 for a different exercise."""
        registry = json.loads((ROOT / "assets/course/demos.json").read_text(encoding="utf-8"))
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
                link = f"](https://kevin-fullstack2026.vercel.app/{registry[folder]['href']})"
                for section in (intro, spanish, hebrew):
                    self.assertIn(link, section)
                self.assertIn(f"]({folder}/{source})", intro)
                self.assertTrue((ROOT / folder / source).is_file())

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
