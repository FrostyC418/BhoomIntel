from unittest import TestCase
from audit_sources import SRC, inventory, read, timelines
from scan_extensions import extract, OUT
from datetime import date


class AuditTests(TestCase):
    def test_inventory_matches_archive(self):
        report = inventory()
        self.assertEqual(report, read(SRC/"sourceAudit.json"))
        self.assertEqual(sum(report["categories"].values()), report["documents"])
        self.assertLessEqual(report["uniqueHashes"], report["indexed"])
        self.assertLessEqual(report["indexed"], report["documents"])

    def test_possession_not_handover(self):
        data = read(SRC/"evidence.json")
        histories = timelines(data)
        self.assertEqual(sum(t["partial"] for t in histories),5)
        self.assertTrue(all(t["deadline"] is None for t in histories))
        basai = next(t for t in histories if t["id"]==1)
        self.assertEqual(basai["transfer"],"2011-08-05")
        self.assertEqual(basai["possession"],"2005-05-16")
        data["hashes"]["dda.pdf"]="changed edition"
        with self.assertRaises(ValueError):
            timelines(data)

    def test_extension_requires_explicit_grant(self):
        text = ("Proceedings No.DCKKD/10620/2022/B4 19(1) Declaration "
                "expired on 15/08/2025 and therefore requested")
        self.assertIsNone(extract(text))
        decision = (" sanction is accorded to extend the time limit in publishing the "
                    "Declaration for a further period of six months from the date of expiry")
        self.assertEqual(extract(text+decision), dict(reference="DCKKD/10620/2022/B4",
                                                     expiry="2025-08-15",months=6))
        self.assertIsNone(extract((text+decision).replace("19(1)","11(1)")))

    def test_extension_provenance(self):
        rows = read(OUT)["items"]
        self.assertEqual(len({row["sha256"] for row in rows}),len(rows))
        self.assertEqual([(r["expiry"],r["months"]) for r in rows
                          if r["reference"]=="DCKKD/10620/2022/B4"],
                         [("2025-08-15",6),("2026-02-15",12)])
        for r in rows:
            date.fromisoformat(r["expiry"])
            self.assertTrue(r["url"].startswith("https://cdn.s3waas.gov.in/"))
            self.assertTrue(1<=r["page"]<=6)
            self.assertNotIn("handover",r)

