"""Rebuild the public evidence inventory. Never publishes local ledger records."""
import argparse
from collections import Counter, defaultdict
from datetime import date
from hashlib import sha256
import json
from pathlib import Path
from desk import signal

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "frontend/src"
OUTPUT = SRC / "sourceAudit.json"

# CAG Report 31 (2016), I-B serial -> I-A serial, PDF page, Section 4,
# Section 6, land not received and date of transfer to the user department.
# Transcribed against the rendered report. A transfer can itself be partial.
DDA_HASH = "f8e8f88ff0bba7227be57ea6eb55aa85bc64eba2c0e946c342c2749e40309c2a"
CROSSWALK = {
    1: (7,1,"2004-04-01","2004-11-10","Nil","2011-08-05"),
    2: (9,2,"2006-06-15","2007-06-14","67-01","2011-10-21"),
    4: (15,3,"2006-05-02","2007-02-05","4-08",None),
    6: (2,1,"2009-09-09","2010-09-08","29-09","2015-09-22"),
    7: (3,1,"2006-05-15","2007-05-14","Nil","2012-09-18"),
    8: (4,1,"2011-07-21","2012-07-19","0-10",None),
    10: (11,2,"2006-11-22","2007-06-12","Nil",None),
    11: (13,2,"2000-07-13","2001-06-27","Nil","2007-06-18"),
    18: (18,3,"2003-03-21","2004-03-18","131-01",None),
}


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def timelines(evidence):
    if evidence["hashes"]["dda.pdf"] != DDA_HASH:
        raise ValueError("Re-review the DDA annexures before linking a different edition")
    result = []
    for item in evidence["delhi"]:
        serial, page, first, declaration, remaining, transfer = CROSSWALK[item["id"]]
        dates = [date.fromisoformat(x) for x in (first,declaration,item["award"],item["possession"])]
        if dates != sorted(dates) or (transfer and transfer < item["possession"]):
            raise ValueError("Check chronology for "+item["name"])
        result.append(dict(**item, serial=serial, annexPage=page, notification=first,
                           declaration=declaration, outstanding=remaining, transfer=transfer,
                           partial=remaining!="Nil", deadline=None))
    if len(result)!=len(CROSSWALK) or {i["id"] for i in result}!=set(CROSSWALK):
        raise ValueError("Changed DDA selection")
    return result


def inventory():
    evidence = read(SRC/"evidence.json")
    register = read(SRC/"nhai.json")
    for filename, expected in {**evidence["hashes"],"nhai.pdf":register["sha256"]}.items():
        path = ROOT/filename
        if path.is_file() and digest(path)!=expected:
            raise ValueError("Source PDF changed: "+filename)
    orders = read(ROOT/"order_index.json")
    docs = {}
    districts = []
    for path in sorted((ROOT/"history").glob("*.json")):
        rows = read(path)
        dates = [date.fromisoformat(row["date"]) for row in rows]
        for row in rows:
            if row["district"]!=path.stem or not row["url"].startswith("https://cdn.s3waas.gov.in/"):
                raise ValueError("Unexpected provenance: "+row["url"])
            docs[row["url"]] = row
        districts.append(dict(name=path.stem, count=len(rows), first=str(min(dates)), last=str(max(dates))))
    if not docs:
        raise ValueError("District archive absent")
    refs = defaultdict(dict)
    hashes = set()
    unclear = 0
    for url in sorted(orders.keys() & docs.keys()):
        pdf, doc = orders[url], docs[url]
        hashes.add(pdf["sha256"])
        unclear += any(page["unclear"] for page in pdf["pages"])
        for page in pdf["pages"]:
            for ref in page["references"]:
                refs[doc["district"],ref].setdefault(pdf["sha256"],dict(
                    url=url, page=page["page"], title=doc["title"], date=doc["date"]))
    leads = [dict(district=d, reference=r, documents=sorted(group.values(),key=lambda v:v["date"]))
             for (d,r),group in sorted(refs.items()) if len(group)>1]
    return dict(districts=districts, documents=len(docs), indexed=len(orders.keys() & docs.keys()),
                uniqueHashes=len(hashes), unclear=unclear, leads=leads,
                categories=dict(sorted(Counter(signal(d["title"]) for d in docs.values()).items())),
                kerala=len(evidence["kerala"]), highway=len(register["records"]),
                timelines=timelines(evidence),
                inputs={p.name:digest(p) for p in [SRC/"nhai.json",SRC/"evidence.json",
                    ROOT/"order_index.json",*sorted((ROOT/"history").glob("*.json"))]})


if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    args = parser.parse_args()
    report = inventory()
    if args.check:
        if report!=read(OUTPUT):
            raise SystemExit("Inventory changed. Review inputs and rerun python audit_sources.py")
    else:
        temp = OUTPUT.with_suffix(".tmp")
        temp.write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\n",encoding="utf8")
        temp.replace(OUTPUT)
    print({k:v if k not in ("timelines","leads","inputs") else len(v) for k,v in report.items()})
