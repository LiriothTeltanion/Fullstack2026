import hashlib
import json
import re
import unittest

from _loader import ROOT, load_file

library = load_file("build_lessons", ROOT / "tools/build_lessons.py")


class CourseLibraryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.records = library.collect(ROOT)
        cls.examples = json.loads((ROOT / "assets/course/examples.json").read_text(encoding="utf-8"))

    def test_public_course_scope(self):
        self.assertGreater(len(self.records), 2500)
        self.assertEqual(set(range(1, 15)), {int(library.WEEK.match(p)[1]) for p in self.records})
        self.assertTrue(any("exercise3_calculator" in p for p in self.records))
        self.assertTrue(any(p.endswith("/README.md") for p in self.records))
        for path in ["Week1Python/.env", "Week2OOP/.cache/data.json", "Week3/a.md",
                     "Week9Redux/node_modules/example.js", "Week8React/package-lock.json",
                     "Week15Other/index.html", "assets/course/reader.js", "../Week1Python/project.py"]:
            with self.subTest(path=path):
                self.assertFalse(library.eligible(path))

    def test_rejects_material_outside_configuration_examples(self):
        fake = "password" + " = '" + "x" * 24 + "'"
        with self.assertRaisesRegex(ValueError, "Check source"):
            library.inspect_source("Week1Python/example.py", fake)

    def test_previews_are_reviewed_with_their_local_dependencies(self):
        library.verify_examples(ROOT, self.records)
        self.assertGreaterEqual(len(self.examples), 10)
        for path, _, refs, digest in self.examples:
            self.assertTrue(path.endswith(".html"))
            self.assertTrue(all(p.startswith(path.rsplit("/", 1)[0] + "/") for p in refs))
            self.assertTrue(all(p.endswith((".css", ".js")) for p in refs))
            sample = self.records[path]
            self.assertNotRegex(sample, r'(?i)<(?:iframe|base|object|embed)\b|(?:src|href)="(?:https?:|/)')
            self.assertNotEqual(hashlib.sha256(b"").hexdigest(), digest)
        altered = self.records.copy()
        altered[self.examples[0][0]] += " "
        with self.assertRaisesRegex(ValueError, "Review browser exercise"):
            library.verify_examples(ROOT, altered)

    def test_reader_labels_are_utf8(self):
        for name in ("code.html", "assets/course/reader.js", "index.html"):
            source = (ROOT / name).read_text(encoding="utf-8")
            with self.subTest(file=name):
                self.assertNotRegex(source, r"[\ufffd\u00c2\u00c3]|\u00e2[\u0080-\u00bf\u20ac]")
                self.assertIn("\u00b7", source)

    def test_favicon_and_sandbox(self):
        def favicon(name):
            html = (ROOT / name).read_text(encoding="utf-8")
            return re.search(r'<link rel="icon".*?>', html)[0]

        self.assertEqual(favicon("index.html"), favicon("code.html"))
        source = (ROOT / "assets/course/reader.js").read_text(encoding="utf-8")
        self.assertIn("setAttribute('sandbox','allow-scripts')", source)
        self.assertNotIn("allow-same-origin", source)
        self.assertNotIn("innerHTML", source)
        self.assertIn("crypto.subtle.digest", source)
