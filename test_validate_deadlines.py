import unittest
from datetime import date, timedelta

from test_acquisitions import case
from validate_deadlines import Candidate, Report, evaluate
from validate_public_declarations import Gazette, Proceeding, ProgressSource, evaluate as evaluate_public


def candidate(ref, start, late=False, closed=True, group=None):
    entry = case(ref, start, late, closed)
    return Candidate(group=group or ref, plan=entry.plan, plan_available_on=start,
                     reports=[Report(available_on=row.observed, observation=row) for row in entry.observations])


class DeadlineValidationTests(unittest.TestCase):
    cutoff = date(2022, 1, 1)
    close = date(2023, 1, 1)

    def test_temporal_and_group_isolation_and_paired_metrics(self):
        train = [candidate(str(i), date(2019, 1, 1), bool(i % 2)) for i in range(32)]
        held = [candidate("H"+str(i), self.cutoff, bool(i % 2), group=str(i) if i == 0 else None)
                for i in range(10)]
        train[1].reports[-1].available_on = self.cutoff
        unresolved = candidate("unresolved", self.cutoff, closed=False)
        delayed = candidate("delayed", self.cutoff)
        delayed.reports[0].available_on += timedelta(days=21)
        result = evaluate(train + held + [unresolved, delayed], None, self.cutoff, self.close)
        self.assertEqual(result["train"], 30)
        self.assertEqual(result["holdout"], 12)
        self.assertEqual(result["holdout_known_outcomes"], 11)
        self.assertEqual(result["holdout_with_inputs"], 11)
        self.assertEqual(result["evaluated"], 10)
        self.assertEqual(result["evaluation_coverage"], 10/12)
        self.assertAlmostEqual(result["baseline"], .25)
        self.assertLess(result["brier"], result["baseline"])
        self.assertEqual(sum(bucket["count"] for bucket in result["calibration"]), 10)
        self.assertEqual(result["median_useful_lead_days"], 27.5)
        self.assertFalse(result["published"])

    def test_unavailable_outcome_and_target_are_not_labeled(self):
        item = candidate("A", self.cutoff)
        item.reports[-1].available_on = self.close + timedelta(days=1)
        handover = evaluate([item], None, self.cutoff, self.close)
        self.assertEqual(handover["holdout"], 1)
        self.assertEqual(handover["holdout_known_outcomes"], 0)
        self.assertNotIn("brier", handover)
        self.assertEqual(evaluate([item], "Declaration", self.cutoff, self.close)["holdout"], 0)

    def test_public_declaration_uses_available_observations_and_excludes_known_outcomes(self):
        def public_case(issue, observed, published):
            citation = dict(url="https://example.test/document.pdf", page=1, sha256="0" * 64)
            return Proceeding(
                name=f"Test {issue}", reference=str(issue), group=str(issue),
                notice=Gazette(**citation, issue=issue, gazetted_on=date(2021, 4, 10)),
                observations=[ProgressSource(**citation, kind="rehabilitation", listed_on=observed)],
                declaration=Gazette(**citation, issue=100 + issue, gazetted_on=published),
            )

        anchor = date(2022, 3, 10)
        cases = [
            public_case(1, anchor, date(2022, 4, 11)),
            public_case(2, anchor + timedelta(days=1), date(2022, 4, 8)),
            public_case(3, anchor - timedelta(days=1), anchor),
        ]
        review = evaluate_public(cases, self.cutoff, self.close)
        self.assertEqual(review["holdout"], 3)
        self.assertEqual(review["holdout_known_outcomes"], 3)
        self.assertEqual(review["holdout_with_inputs"], 1)
        self.assertEqual(review["evaluated_outcomes"], {"on_time": 0, "late": 1})
        self.assertEqual(review["declared_at_or_before_checkpoint"], 1)
        self.assertNotIn("brier", review)
