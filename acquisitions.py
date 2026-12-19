"""Local acquisition ledger. Never imports the synthetic model or its labels."""
import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Annotated
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field, ConfigDict, StringConstraints, model_validator

router = APIRouter(prefix="/api/acquisitions")
DB = Path(os.getenv("BHOOMINTEL_DB", Path(__file__).with_name("acquisitions.sqlite3")))
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=400)]
Percent = Annotated[float, Field(ge=0,le=100)]
IST = timezone(timedelta(hours=5,minutes=30))


STAGES = ("Notification", "Survey", "Objections", "Declaration", "Compensation")


class Plan(BaseModel):
    model_config = ConfigDict(extra="forbid",allow_inf_nan=False)
    notice: Annotated[str, Field(pattern=r"^https://cdn\.s3waas\.gov\.in/[A-Za-z0-9_./%-]+\.pdf$",max_length=500)] | None = None
    reference: Text
    name: Text
    state: Text
    district: Text
    start: date
    deadline: date
    area: float = Field(gt=0,le=100000000)
    source: Text
    targets: dict[str, date] = Field(default_factory=dict)
    latitude: float | None = Field(None,ge=-85,le=85)
    longitude: float | None = Field(None,ge=-180,le=180)
    families: int | None = Field(None,ge=0,le=100000000)

    @model_validator(mode="after")
    def valid_plan(self):
        if (self.latitude is None) != (self.longitude is None):
            raise ValueError("Supply both coordinates or leave both blank")
        if self.start >= self.deadline:
            raise ValueError("Deadline must be after acquisition start")
        dates=[self.targets[k] for k in STAGES if k in self.targets]
        if len(dates)!=len(self.targets) or dates!=sorted(dates) or any(not self.start < d <= self.deadline for d in dates):
            raise ValueError("Stage deadlines must be in order, after start and no later than handover")
        return self


class Observation(BaseModel):
    model_config = ConfigDict(extra="forbid",allow_inf_nan=False)
    observed: date
    possessed: float = Field(ge=0,le=100000000)
    cases: int = Field(ge=0,le=1000000)
    paid: Percent
    docs: Percent
    rehab: Percent | None = None
    completed: date | None = None
    evidence: Text
    approvals: int | None = Field(None,ge=0,le=1000000)
    milestones: dict[str, date | None] = Field(default_factory=dict)


class Entry(BaseModel):
    plan: Plan
    observations: list[Observation] = Field(min_length=1,max_length=1000)

    @model_validator(mode="after")
    def chronology(self):
        previous = None
        for row in self.observations:
            if not self.plan.start <= row.observed <= datetime.now(IST).date():
                raise ValueError("Observation must be between start and today")
            if previous and (previous.completed or row.observed <= previous.observed):
                raise ValueError("Updates must move forward and cannot follow completion")
            if row.possessed > self.plan.area or (row.possessed==self.plan.area) != bool(row.completed):
                raise ValueError("Full possession and a handover date must be recorded together")
            if row.completed and (row.completed < self.plan.start or row.completed > row.observed or (previous and row.completed <= previous.observed)):
                raise ValueError("Handover must follow the last open observation and be no later than this update")
            if previous and row.possessed < previous.possessed:
                raise ValueError("Cumulative possession cannot decrease")
            if row.milestones.keys()!=self.plan.targets.keys():
                raise ValueError("Each planned stage needs an actual date or explicit null for open")
            for name,actual in row.milestones.items():
                prior=previous.milestones[name] if previous else None
                if prior and prior!=actual:
                    raise ValueError("Completed milestone dates cannot be changed")
                if actual and (not self.plan.start <= actual <= (row.completed or row.observed)
                               or (previous and not prior and actual<=previous.observed)):
                    raise ValueError("Stage completion must follow its last open report and be within the reporting period")
                if row.completed and not actual:
                    raise ValueError("Enter actual dates for planned milestones before closing")
            previous = row
        return self


@contextmanager
def database():
    db=sqlite3.connect(DB,timeout=8)
    try:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY, ref TEXT UNIQUE, plan TEXT NOT NULL)")
            db.execute("""CREATE TABLE IF NOT EXISTS history(
                project INTEGER NOT NULL, version INTEGER NOT NULL, observation TEXT NOT NULL,
                recorded TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(project,version))""")
            db.execute("CREATE TABLE IF NOT EXISTS audit(project INTEGER, version INTEGER, actor TEXT NOT NULL, PRIMARY KEY(project,version))")
            yield db
    finally:
        db.close()


def read_entries(db):
    entries={}
    for key,plan,obs,stamp,actor in db.execute("""SELECT id,plan,observation,recorded,actor FROM projects
             JOIN history ON project=id LEFT JOIN audit USING(project,version) ORDER BY id,history.version"""):
        if key not in entries:
            entries[key]={"plan":json.loads(plan),"observations":[],"recorded":[],"actors":[]}
        entries[key]["observations"].append(json.loads(obs))
        entries[key]["actors"].append(actor)
        entries[key]["recorded"].append(stamp+"Z")
    return entries


def schedule(plan,row):
    elapsed=(row.observed-plan.start).days
    duration=(plan.deadline-plan.start).days
    remaining=(plan.deadline-row.observed).days
    fraction=row.possessed/plan.area
    if row.completed:
        status="Completed late" if row.completed>plan.deadline else "Completed on time"
    elif remaining<0:
        status="Overdue"
    elif remaining==0:
        status="Due today"
    else:
        status="Behind pace" if fraction<elapsed/duration else "On pace"
    return dict(status=status,remaining=remaining,progress=100 if row.completed else min(99.99,round(fraction*100,2)),
        needed=round((plan.area-row.possessed)/remaining,4) if remaining>0 and not row.completed else None,
        expected=round(100*min(1,elapsed/duration),2),
        variance=(row.completed-plan.deadline).days if row.completed else None)


FEATURES = ("Time used", "Land in possession", "Compensation paid", "Documents complete",
            "Legal cases", "Land area", "Planned duration", "Rehabilitation",
            "Rehabilitation unreported", "Pending approvals", "Approvals unreported",
            "Affected families", "Family count unreported")


def features(plan, row, deadline):
    duration = (deadline-plan.start).days
    return [(row.observed-plan.start).days/duration, row.possessed/plan.area, row.paid/100,
            row.docs/100, row.cases, plan.area, duration, (row.rehab or 0)/100,
            int(row.rehab is None), row.approvals or 0, int(row.approvals is None),
            plan.families or 0, int(plan.families is None)]


def evaluate(entries, stage=None):
    # A project belongs to only one split. Weight its reports to sum to one.
    cases, pending = [], {}
    for key, entry in entries.items():
        plan = entry.plan
        deadline = plan.deadline if stage is None else plan.targets.get(stage)
        if not deadline:
            continue
        records = entry.observations
        snapshots = []
        for row in records:
            finished = row.completed if stage is None else row.milestones[stage]
            if finished or row.observed > deadline:
                if snapshots:
                    late = finished is None or finished > deadline
                    cases.append((snapshots[0][0], row.observed, key, snapshots, int(late)))
                break
            if row.observed < deadline:
                snapshots.append((row.observed, features(plan, row, deadline)))
        else:
            if snapshots and records[-1].observed < deadline:
                pending[key] = snapshots[-1]
    cases.sort()
    info = dict(eligible=len(cases), status="Collecting outcomes", published=False)
    if len(cases) < 50:
        return info, {}
    cutoff = cases[int(.8*len(cases))][0]
    train = [r for r in cases if r[1] < cutoff]
    test = [r for r in cases if r[0] >= cutoff]
    info.update(train=len(train), test=len(test), cutoff=cutoff)
    if len(train)<30 or len(test)<10 or any(len({r[4] for r in group})<2 for group in [train,test]):
        info["status"]="Need more time-separated on-time and late cases"
        return info, {}
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler
    from sklearn.metrics import brier_score_loss

    def samples(group):
        return list(zip(*[(x, y, 1/len(history)) for _,_,_,history,y in group for _,x in history]))

    X, y, weights = samples(train)
    scaler = StandardScaler().fit(X, sample_weight=weights)
    fit = LogisticRegression(max_iter=500).fit(scaler.transform(X), y, sample_weight=weights)
    X_test, truth, weights = samples(test)
    predictions = fit.predict_proba(scaler.transform(X_test))[:,1]
    rate = sum(r[4] for r in train)/len(train)
    loss = brier_score_loss(truth, predictions, sample_weight=weights)
    baseline = brier_score_loss(truth, [rate]*len(truth), sample_weight=weights)
    info.update(brier=round(loss,4),baseline=round(baseline,4),status="Holdout evaluation")
    if loss>=baseline:
        info["status"]="No improvement over historical rate"
        return info, {}
    info.update(status="Exploratory progress model",published=True)
    scores={}
    for key,(observed,values) in pending.items():
        if observed < cutoff:
            continue
        x = scaler.transform([values])
        probability = fit.predict_proba(x)[0,1]
        terms = sorted(zip(FEATURES, x[0]*fit.coef_[0]), key=lambda t:-t[1])
        scores[key] = dict(percent=round(100*probability,1), as_of=observed,
                           drivers=[name for name,value in terms if value>0][:3])
    return info,scores


def status_at(deadline, observed, completed, today):
    if completed:
        return "Completed late" if completed > deadline else "Completed on time"
    if observed > deadline:
        return "Overdue"
    if today > deadline:
        return "Verify handover"
    return "Due today" if today==deadline else "Open"


@router.get("")
def ledger():
    with database() as db:
        raw=read_entries(db)
    entries={k:Entry.model_validate(v) for k,v in raw.items()}
    info,scores=evaluate(entries)
    today=datetime.now(IST).date()
    stages={s:evaluate(entries,s) for s in STAGES if any(s in e.plan.targets for e in entries.values())}
    info["stages"]={s:result[0] for s,result in stages.items()}
    rows=[]
    for key,e in entries.items():
        last=e.observations[-1]
        handover=status_at(e.plan.deadline,last.observed,last.completed,today)
        prediction=scores.get(key) if handover=="Open" else None
        timeline=[]
        for name,(meta,forecasts) in stages.items():
            if name not in e.plan.targets:
                continue
            target=e.plan.targets[name]
            done=last.milestones[name]
            status=status_at(target,last.observed,done,today)
            timeline.append(dict(name=name,deadline=target,completed=done,days_left=(target-today).days,
                status="Verify completion" if status=="Verify handover" else status,
                prediction=forecasts.get(key) if status=="Open" else None))
        pace=schedule(e.plan,last)
        if handover=="Open":
            handover=pace["status"]
        rows.append(dict(id=key,**raw[key],schedule=pace,current_status=handover,
                         risk=prediction["percent"] if prediction else None,
                         drivers=prediction["drivers"] if prediction else [],milestones=timeline,
                         days_left=(e.plan.deadline-today).days))
    return dict(projects=rows,model=info,as_of=today)


def check_write(request):
    if request.headers.get("X-BhoomIntel")!="local" or request.headers.get("sec-fetch-site")=="cross-site":
        raise HTTPException(403,"Use the local project workspace")


def append(db,key,version,obs,request):
    actor=getattr(getattr(request,"state",None),"actor","local")
    db.execute("INSERT INTO audit VALUES(?,?,?)",(key,version,actor))
    db.execute("INSERT INTO history(project,version,observation) VALUES(?,?,?)",(key,version,obs.model_dump_json()))


@router.post("",status_code=201)
def create(request:Request,items:list[Entry]):
    check_write(request)
    if not 1<=len(items)<=1000:
        raise HTTPException(422,"Submit 1 to 1000 projects")
    keys=[]
    with database() as db:
        for item in items:
            try:
                key=db.execute("INSERT INTO projects(ref,plan) VALUES(?,?)",
                    (item.plan.reference.casefold(),item.plan.model_dump_json())).lastrowid
            except sqlite3.IntegrityError:
                raise HTTPException(409,"Duplicate reference: "+item.plan.reference) from None
            keys.append(key)
            for index,obs in enumerate(item.observations,1):
                append(db,key,index,obs,request)
    return keys


@router.post("/{key}/updates")
def update(key:int,version:int,observation:Observation,request:Request):
    check_write(request)
    with database() as db:
        db.execute("BEGIN IMMEDIATE")
        data=read_entries(db).get(key)
        if not data:
            raise HTTPException(404,"Project not found")
        if len(data["observations"])!=version:
            raise HTTPException(409,"Another update was saved. Reload before submitting again.")
        try:
            Entry(plan=data["plan"],observations=data["observations"]+[observation])
        except ValueError as exc:
            raise HTTPException(422,str(exc)) from exc
        append(db,key,version+1,observation,request)
    return key

