import tempfile
from datetime import date
from pathlib import Path
import unittest
from unittest.mock import patch

import collect_stages as collect
import stage_history as stages


class StageTests(unittest.TestCase):
    def test_coverage_and_no_inferred_outcomes(self):
        data=stages.read(stages.OUT)
        rows=data["items"]
        self.assertEqual(len(collect.candidates()),data["screened"])
        self.assertEqual(sum(data["counts"].values())+len(rows),data["screened"])
        self.assertEqual(len(set(r["sha256"] for r in rows)),len(rows))
        self.assertEqual(set(stages.REVIEW),{r["issue"] for r in rows})
        self.assertEqual(sum(bool(r["original"]) for r in rows),8)
        for r in rows:
            self.assertEqual(r["days"],(date.fromisoformat(r["published"])-date.fromisoformat(r["initial"])).days)
            self.assertGreater(r["days"],0)
            self.assertTrue({"deadline","late","handover","risk"}.isdisjoint(r))

    def test_header_and_citation(self):
        self.assertIsNone(stages.masthead("dated 05-09-2012 with RNI"))
        self.assertEqual(stages.masthead("PUBLISHED BY AUTHORITY 04th November 2020 No. 2627"),
                         (date(2020,11,4),"2627"))
        day=date(2020,7,7)
        self.assertTrue(stages.citation("No.1669 dated 07-07-2020","1669",day))
        self.assertFalse(stages.citation("No.16690 dated 07-07-2020","1669",day))

    def test_download_validation_and_cache(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(collect,"CACHE",Path(tmp)), \
                patch.object(collect,"build_opener") as opener, patch.object(collect.time,"sleep"):
            url="https://cdn.s3waas.gov.in/sample.pdf"
            with self.assertRaises(ValueError):
                collect.download("https://example.org/sample.pdf")
            path=collect.location(url)
            path.write_bytes(b"%PDF-truncated")
            response=opener.return_value.open.return_value.__enter__.return_value
            response.url=url
            response.read.return_value=b"not a document"
            with self.assertRaises(ValueError):
                collect.download(url)
            response.read.return_value=b"%PDF-1.5\n%%EOF"
            self.assertEqual(collect.download(url),path)
            collect.download(url)
            self.assertEqual(opener.call_count,2)

