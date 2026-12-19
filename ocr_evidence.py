"""Local OCR fallback. Raw page text stays in the ignored cache."""
from hashlib import sha256
import argparse
import json
import re
import subprocess
from datetime import datetime
from collect_stages import candidates, location, download
from stage_history import masthead
from scan_extensions import ROOT, CACHE, digest, read, signal

WORK=ROOT/".notices"/"ocr"
OUT=ROOT/"frontend/src/scanReview.json"


def sources():
    for doc in read(ROOT/"idukki_sources.json"):
        path=download(doc["url"])
        if digest(path)!=doc["sha256"]:
            raise ValueError("Idukki PDF changed; review required")
        yield doc,path,2
    for doc in candidates():
        yield doc,location(doc["url"]),2
    for path in sorted((ROOT/"history").glob("*.json")):
        for doc in read(path):
            if signal(doc["title"])=="Extension":
                yield doc,CACHE/(sha256(doc["url"].encode()).hexdigest()+".pdf"),3


def prepare():
    import pypdfium2 as pdf
    WORK.mkdir(exist_ok=True,parents=True)
    jobs={}
    for doc,path,limit in sources():
        key=digest(path)
        with pdf.PdfDocument(path) as file:
            first=" ".join(file[0].get_textpage().get_text_bounded().split())
            if masthead(first) or (signal(doc["title"])=="Extension" and "GOVERNMENT OF KERALA" in first):
                continue
            for i in range(min(limit,len(file))):
                name=f"{key}-{i+1}"
                png=WORK/(name+".png")
                if not png.exists():
                    page=file[i]
                    scale=min(3,2200/max(page.get_size()))
                    page.render(scale=scale).to_pil().convert("L").save(png)
                jobs[name]=dict(title=doc["title"],district=doc["district"],url=doc["url"],sha256=key,page=i+1)
    (WORK/"jobs.json").write_text(json.dumps(list(jobs)),encoding="utf8")
    return jobs


def clues(text):
    dates=set()
    for raw in re.findall(r"(?<!\d)\d{1,2}[-./]\d{1,2}[-./]20\d\d(?!\d)",text):
        try:
            day=datetime.strptime(re.sub("[.-]","/",raw),"%d/%m/%Y").date()
            if str(day)!="2012-09-05":
                dates.add(str(day))
        except ValueError:
            pass
    refs=set(re.findall(r"\b(?:DCKKD|DCALP|DCIDK|C7|G[1-5]|REV-B[12])[-/]\d{1,7}/20\d\d(?:[-/][A-Z0-9]{1,6})?\b",text.upper()))
    return sorted(dates),sorted(refs)


def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--languages",nargs="+",default=["mal","eng"],choices=["eng","mal","hin"])
    languages=parser.parse_args().languages
    jobs=prepare()
    subprocess.run(["node",str(ROOT/"frontend/read_scans.mjs"),*languages],check=True)
    rows=[]
    for key,doc in jobs.items():
        data=read(WORK/(key+"-"+"-".join(languages)+".json"))
        dates,refs=clues(data["text"])
        rows.append(dict(**doc,dates=dates,references=refs,confidence=data["confidence"]))
    if not rows:
        raise ValueError("No scanned pages")
    tmp=OUT.with_suffix(".tmp")
    tmp.write_text(json.dumps(dict(languages=languages,items=rows),indent=2),encoding="utf8")
    tmp.replace(OUT)


if __name__=="__main__":
    main()
