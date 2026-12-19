"""Walk-forward comparisons of publication intervals, not deadline classifications."""
import argparse
from datetime import date
import json
from statistics import mean, median

from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from evaluate_declarations import features
from stage_history import OUT, read

DATA = OUT.with_name("expandedStages.json")
REPORT = OUT.with_name("modelComparison.json")


def prior(row, records):
    return [r for r in records if r["published"] < row["initial"]
            and (r["initial"], r["initialIssue"]) != (row["initial"], row["initialIssue"])]


def pages(row):
    return (row.get("original") or {}).get("pages")


def predictors(row, records, fallback):
    history = prior(row, records)
    local = [r["days"] for r in history if r["district"] == row["district"]]
    recent = sorted(history, key=lambda r:r["published"])[-5:]
    return features(row) + [
        float(row["district"] == "Idukki"),
        date.fromisoformat(row["initial"]).toordinal()/365.25,
        len(local), median(local) if local else None,
        median(r["days"] for r in recent) if recent else None,
        pages(row) or fallback,
    ]


def compare(items):
    records = sorted((r for r in items if not r["qualified"]), key=lambda r:r["initial"])
    tests = []
    for row in records:
        train = prior(row, records)
        if len(train) < 5 or not any(r["district"] == row["district"] for r in train):
            continue
        target = [r["days"] for r in train]
        sizes = [pages(r) for r in train if pages(r)]
        # Only training data determines missing-value replacements and scaling.
        def vector(r):
            values = predictors(r, train, median(sizes) if sizes else 0)
            if not sizes:
                values[-1] = 0
            return [median(target) if x is None else x for x in values]

        x = [vector(r) for r in train]
        test = vector(row)
        models = {
            "ridge": (Ridge(alpha=5), 3),
            "expanded": (make_pipeline(StandardScaler(), Ridge(alpha=5)), len(test)),
            "forest": (RandomForestRegressor(n_estimators=100, min_samples_leaf=3,
                                             random_state=42), len(test)),
        }
        result = dict(issue=row["issue"], district=row["district"], asOf=row["initial"],
                      latest=max(r["published"] for r in train), train=len(train),
                      actual=row["days"], baseline=median(target), bounded=[])
        for name, (model, width) in models.items():
            model.fit([v[:width] for v in x], target)
            raw = float(model.predict([test[:width]])[0])
            if raw < 1:
                result["bounded"].append(name)
            result[name] = round(max(1.0, raw), 1)
        tests.append(result)
    errors = {name: round(mean(abs(r[name]-r["actual"]) for r in tests), 1)
              for name in ("baseline", "ridge", "expanded", "forest")} if tests else {}
    return dict(eligible=len(records), results=tests, errors=errors, published=False)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    report = compare(read(DATA)["items"])
    if args.check:
        if report != read(REPORT):
            raise SystemExit("Model comparison changed")
    else:
        REPORT.write_text(json.dumps(report, indent=2)+"\n", encoding="utf8")
    print(len(report["results"]), "tests", report["errors"])
