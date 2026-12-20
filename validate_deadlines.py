"""Offline protocol v1 for reviewed ledger-format deadline cohorts; never publishes scores."""
import argparse
import json
from datetime import date, timedelta
from pathlib import Path
from statistics import mean, median

from pydantic import BaseModel, ConfigDict, model_validator

from acquisitions import Entry, Observation, Plan, STAGES, Text, features

LEAD = timedelta(days=30)
MIN_TRAIN_GROUPS = 30
MIN_EVALUATED_GROUPS = 10


class Report(BaseModel):
    model_config = ConfigDict(extra="forbid")
    available_on: date
    observation: Observation


class Candidate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    group: Text
    plan: Plan
    plan_available_on: date
    reports: list[Report]

    @model_validator(mode="after")
    def chronology(self):
        if self.reports:
            Entry(plan=self.plan, observations=[report.observation for report in self.reports])
        if any(report.available_on < report.observation.observed for report in self.reports):
            raise ValueError("A report cannot be available before its observation date")
        return self


def evaluate(cohort, stage, cutoff, close):
    """Use exactly one prediction date per candidate and only source-dated evidence."""
    if stage not in (None, *STAGES) or cutoff >= close:
        raise ValueError("Supply a supported target and a cutoff before the evaluation close")
    references = [case.plan.reference.casefold() for case in cohort]
    if len(references) != len(set(references)):
        raise ValueError("Duplicate proceeding reference")

    candidates = []
    for case in cohort:
        plan = case.plan
        due = plan.deadline if stage is None else plan.targets.get(stage)
        if not due or plan.start > close:
            continue
        anchor = due - LEAD
        if anchor > close:
            continue
        known = []
        outcome = None
        for report in sorted(case.reports, key=lambda item: item.available_on):
            if report.available_on > close:
                break
            row = report.observation
            actual = row.completed if stage is None else row.milestones[stage]
            if actual or row.observed > due:
                if outcome is None:
                    outcome = (report.available_on, int(actual is None or actual > due), min(due, actual or due))
            elif report.available_on <= anchor:
                known.append(row)

        values = None
        if (known and plan.start <= anchor and case.plan_available_on <= anchor
                and (outcome is None or outcome[0] > anchor)):
            values = features(plan, max(known, key=lambda row: row.observed), due)
        candidates.append((case.group.casefold(), anchor, values, outcome))

    return evaluate_snapshots(candidates, stage or "Handover", cutoff, close)


def evaluate_snapshots(candidates, target, cutoff, close):
    """Score a fixed chronological split of precomputed, source-dated snapshots."""
    holdout = [row for row in candidates if row[1] >= cutoff]
    held_groups = {row[0] for row in holdout}
    train = [row for row in candidates if row[1] < cutoff and row[0] not in held_groups
             and row[2] is not None and row[3] is not None and row[3][0] < cutoff]
    paired = [row for row in holdout if row[2] is not None and row[3] is not None]
    train_groups = len({row[0] for row in train})
    evaluated_groups = len({row[0] for row in paired})
    train_late = sum(row[3][1] for row in train)
    evaluated_late = sum(row[3][1] for row in paired)
    report = {
        "protocol": 1, "target": target, "prediction_days_before_deadline": LEAD.days,
        "cutoff": str(cutoff), "evaluation_close": str(close), "train": len(train),
        "train_groups": train_groups, "evaluated_groups": evaluated_groups,
        "holdout": len(holdout), "holdout_with_inputs": sum(row[2] is not None for row in holdout),
        "holdout_known_outcomes": sum(row[3] is not None for row in holdout), "evaluated": len(paired),
        "evaluation_coverage": len(paired) / len(holdout) if holdout else None,
        "train_outcomes": {"on_time": len(train) - train_late, "late": train_late},
        "evaluated_outcomes": {"on_time": len(paired) - evaluated_late, "late": evaluated_late},
        "minimum_groups": {"train": MIN_TRAIN_GROUPS, "evaluated": MIN_EVALUATED_GROUPS},
        "published": False,
    }
    if (train_groups < MIN_TRAIN_GROUPS or evaluated_groups < MIN_EVALUATED_GROUPS
            or not 0 < train_late < len(train) or not 0 < evaluated_late < len(paired)):
        return dict(report, status="Insufficient independent on-time and late evidence")

    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import brier_score_loss
    from sklearn.preprocessing import StandardScaler

    X, y = [row[2] for row in train], [row[3][1] for row in train]
    scaler = StandardScaler().fit(X)
    model = LogisticRegression(max_iter=500).fit(scaler.transform(X), y)
    predicted = model.predict_proba(scaler.transform([row[2] for row in paired]))[:, 1]
    actuals = [row[3][1] for row in paired]
    calibration = []
    for i in range(5):
        bucket = [(score, actual) for score, actual in zip(predicted, actuals) if min(4, int(score * 5)) == i]
        if bucket:
            scores, labels = zip(*bucket)
            calibration.append(dict(lower=i/5, upper=(i+1)/5, count=len(bucket),
                                    predicted=float(mean(scores)), observed=mean(labels)))
    return dict(report, status="Offline evaluation only; independent release review required",
                brier=float(brier_score_loss(actuals, predicted)),
                baseline=float(brier_score_loss(actuals, [mean(y)] * len(actuals))),
                calibration=calibration,
                median_useful_lead_days=median(max(0, (row[3][2] - row[1]).days) for row in paired))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cohort", type=Path)
    parser.add_argument("--target", choices=("Handover", *STAGES), required=True)
    parser.add_argument("--cutoff", type=date.fromisoformat, required=True)
    parser.add_argument("--close", type=date.fromisoformat, required=True)
    args = parser.parse_args()
    rows = [Candidate.model_validate(row) for row in json.loads(args.cohort.read_text(encoding="utf-8"))]
    print(json.dumps(evaluate(rows, None if args.target == "Handover" else args.target,
                              args.cutoff, args.close), indent=2))
