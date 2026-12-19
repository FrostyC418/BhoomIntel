"""Retrospective duration experiment only, not a live delay score."""
import argparse
from datetime import date
import json
from math import sin, cos, pi
from statistics import mean, median
from sklearn.linear_model import Ridge
from stage_history import OUT, read

REPORT=OUT.with_name("stageEvaluation.json")


def features(row):
    # No declaration text, extension counts or publication dates as predictors.
    season=2*pi*(date.fromisoformat(row["initial"]).month-1)/12
    return [float(row["district"]=="Alappuzha"),sin(season),cos(season)]


def evaluate(rows):
    records=sorted((r for r in rows if not r["qualified"]),key=lambda r:r["initial"])
    output=[]
    for row in records:
        train=[r for r in records if r["published"]<row["initial"] and
               (r["initial"],r["initialIssue"])!=(row["initial"],row["initialIssue"])]
        if len(train)<5 or not any(r["district"]==row["district"] for r in train):
            continue
        target=[r["days"] for r in train]
        model=Ridge(alpha=5).fit([features(r) for r in train],target)
        output.append(dict(issue=row["issue"],asOf=row["initial"],train=len(train),
            latest=max(r["published"] for r in train),actual=row["days"],baseline=median(target),
            estimate=round(float(model.predict([features(row)])[0]),1)))
    def error(key):
        return round(mean(abs(r[key]-r["actual"]) for r in output),1) if output else None
    return dict(eligible=len(records),results=output,modelError=error("estimate"),
                medianError=error("baseline"),published=False)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    report=evaluate(read(OUT)["items"])
    if args.check:
        if read(REPORT)!=report:
            raise SystemExit("Evaluation changed")
    else:
        REPORT.write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
    print(len(report["results"]),"backtests",report["modelError"],report["medianError"])
