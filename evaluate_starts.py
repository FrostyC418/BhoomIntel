"""Historical benchmark only. Never label an award-to-start interval an acquisition delay."""
from datetime import date
from pathlib import Path
from math import log1p
import json
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss,roc_auc_score
from sklearn.pipeline import make_pipeline

ROOT=Path(__file__).resolve().parent/"frontend/src"
data=json.loads((ROOT/"nhai.json").read_text(encoding="utf8"))
train,test=[],[]
for p in data["records"]:
    award,start=map(date.fromisoformat,[p["award"],p["start"]])
    if start<award or p["cost"] is None or start>date.fromisoformat(data["snapshot"]):
        continue
    x={"contract":p["mode"],"log_km":log1p(p["km"]),"log_cost":log1p(p["cost"])}
    row=(p["id"],x,int((start-award).days>180))
    if start<date(2025,1,1) and award<date(2024,7,1):
        train.append(row)
    elif award.year==2025:
        test.append(row)

clf=make_pipeline(DictVectorizer(),LogisticRegression(max_iter=500))
clf.fit([r[1] for r in train],[r[2] for r in train])
probs=clf.predict_proba([r[1] for r in test])[:,1]
y=[r[2] for r in test]
base=sum(r[2] for r in train)/len(train)
result=dict(train=len(train),test=len(test),positive=sum(y),source=data["sha256"],
    brier=round(brier_score_loss(y,probs),4),baseline=round(brier_score_loss(y,[base]*len(y)),4),
    auc=round(roc_auc_score(y,probs),4))
print(result)
result["estimates"]={r[0]:round(100*p,1) for r,p in zip(test,probs,strict=True)}
(ROOT/"startBenchmark.json").write_text(json.dumps(result,indent=2),encoding="utf8")
