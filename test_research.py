import unittest
from datetime import date
from unittest.mock import patch
from pathlib import Path
from tempfile import TemporaryDirectory

from audit_sources import read, SRC
from evaluate_declarations import evaluate, features, REPORT
from ocr_evidence import clues
import desk


class ResearchTests(unittest.TestCase):
    def test_only_observed_inputs(self):
        rows=read(SRC/"stageHistory.json")["items"]
        report=evaluate(rows)
        self.assertEqual(report,read(REPORT))
        self.assertFalse(report["published"])
        self.assertGreater(len(report["results"]),0)
        for r in report["results"]:
            self.assertLess(r["latest"],r["asOf"])
            self.assertGreaterEqual(r["train"],5)
        self.assertEqual(features(rows[0]),features(dict(rows[0],days=0,area=500,published=None)))
        latest=max(rows,key=lambda r:r["published"])
        changed=[dict(r,days=10000) if r is latest else r for r in rows]
        self.assertEqual([r["estimate"] for r in evaluate(changed)["results"]],
                         [r["estimate"] for r in report["results"]])

    def test_scans_are_clues_only(self):
        self.assertEqual(clues("05-09-2012 31/02/2025 DCIDK/5258/2023-C7 10.12.2024"),
                         (["2024-12-10"],["DCIDK/5258/2023-C7"]))
        rows=read(SRC/"scanReview.json")["items"]
        self.assertEqual(len(rows),len({(r["sha256"],r["page"]) for r in rows}))
        for row in rows:
            self.assertTrue(0<=row["confidence"]<=100)
            self.assertFalse({"text","risk","deadline","late"}.intersection(row))

    def test_case_links(self):
        sources={r["url"] for r in read(SRC.parent.parent/"idukki_sources.json")}
        cases=read(SRC/"idukkiHistory.json")
        self.assertEqual(len(cases),3)
        for r in cases:
            self.assertIn(r["noticeUrl"],sources)
            self.assertIn(r["declarationUrl"],sources)
            self.assertEqual(r["days"],(date.fromisoformat(r["published"])-date.fromisoformat(r["initial"])).days)
            if r["extension"]:
                self.assertIn(r["extension"]["url"],sources)
                self.assertTrue(r["extension"]["reference"].startswith(r["reference"]+"/"))

    def test_district_state_and_repeat_sync(self):
        with TemporaryDirectory() as tmp, patch.object(desk,"ROOT",Path(tmp)), patch.object(desk,"CACHE",Path(tmp)), patch.object(desk,"notices") as fetch:
            fetch.return_value=[dict(source="listing",fetched=None,items=[
                dict(url=d,district=d,title="Award",date="2025-01-01") for d in ("Idukki","Pune","Nashik")])]
            for _ in range(2):
                rows=desk.sync()["items"]
                self.assertEqual(len(rows),3)
                self.assertEqual({r["district"]:r["state"] for r in rows},
                                 {"Idukki":"Kerala","Pune":"Maharashtra","Nashik":"Maharashtra"})
