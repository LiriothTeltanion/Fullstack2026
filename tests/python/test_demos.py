"""The source reader and showcase must never lose a working lab registration."""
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
