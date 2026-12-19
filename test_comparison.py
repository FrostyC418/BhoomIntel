from datetime import date
from unittest import TestCase

from compare_stages import DATA, REPORT, compare, prior, read


class ComparisonTests(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.rows = read(DATA)["items"]
        cls.report = read(REPORT)

    def test_sources_and_intervals(self):
        self.assertEqual(len(self.rows), 44)
        self.assertEqual(len({r["issue"] for r in self.rows}), 44)
        self.assertEqual(sum(bool(r["original"]) for r in self.rows), 18)
        for r in self.rows:
            elapsed = date.fromisoformat(r["published"]) - date.fromisoformat(r["initial"])
            self.assertEqual(elapsed.days, r["days"])
            self.assertGreater(r["days"], 0)
            for source in (r, r["original"]):
                if source:
                    self.assertRegex(source["sha256"], "^[a-f0-9]{64}$")
                    self.assertTrue(source["url"].startswith("https://cdn.s3waas.gov.in/"))
            if r["original"]:
                self.assertGreater(r["original"]["pages"], 0)

    def test_time_boundaries(self):
        self.assertEqual(compare(self.rows), self.report)
        self.assertFalse(self.report["published"])
        self.assertEqual(len(self.report["results"]), 21)
        for test in self.report["results"]:
            self.assertLess(test["latest"], test["asOf"])
            self.assertGreaterEqual(test["train"], 5)
            for key in self.report["errors"]:
                self.assertGreaterEqual(test[key], 1)
        row = self.rows[-1]
        self.assertFalse(prior(row, [dict(self.rows[0], published=row["initial"])]))

    def test_predictions_ignore_later_outcomes(self):
        changed = [dict(r, days=9999, title="Changed") if r["published"] >= "2025-01-01"
                   or r["qualified"] else r for r in self.rows]
        for a, b in zip(compare(changed)["results"], self.report["results"], strict=True):
            self.assertLess(a["asOf"], "2025-01-01")
            for key in self.report["errors"]:
                self.assertEqual(a[key], b[key])
