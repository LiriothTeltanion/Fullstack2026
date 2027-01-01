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
                link = f"](https://kevincusnir.netlify.app/{registry[folder]['href']})"
                for section in (intro, spanish, hebrew):
                    self.assertIn(link, section)
                self.assertIn(f"]({folder}/{source})", intro)
                self.assertTrue((ROOT / folder / source).is_file())
