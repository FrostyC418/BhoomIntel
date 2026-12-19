"""Resumable download of the two-district stage evidence cohort."""
from hashlib import sha256
import json
from http.client import HTTPException
import time
from urllib.parse import urlsplit
from urllib.request import build_opener, HTTPRedirectHandler
from audit_sources import ROOT, read, signal, digest

CACHE=ROOT/".notices"/"stages"
LIMIT=16_000_000


class DirectOnly(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def valid(raw):
    return len(raw)<=LIMIT and raw.startswith(b"%PDF-") and b"%%EOF" in raw[-4096:]


def candidates():
    docs={}
    for path in sorted((ROOT/"history").glob("*.json")):
        for row in read(path):
            stage=signal(row["title"])
            if stage in ("Declaration","Preliminary notice"):
                docs[row["url"]]=dict(row,stage=stage)
    return sorted(docs.values(),key=lambda d:(d["stage"],d["district"],d["date"]))


def location(url):
    return CACHE/(sha256(url.encode()).hexdigest()+".pdf")


def download(url):
    parts=urlsplit(url)
    if parts.scheme!="https" or parts.netloc!="cdn.s3waas.gov.in" or not parts.path.endswith(".pdf"):
        raise ValueError("Unexpected PDF source")
    path=location(url)
    if path.exists() and path.stat().st_size<=LIMIT and valid(path.read_bytes()):
        return path
    time.sleep(.6)
    with build_opener(DirectOnly).open(url,timeout=12) as response:
        raw=response.read(LIMIT+1)
        if response.url!=url or not valid(raw):
            raise ValueError("Unexpected PDF response or size")
    tmp=path.with_suffix(".tmp")
    tmp.write_bytes(raw)
    tmp.replace(path)
    return path


def collect():
    CACHE.mkdir(parents=True,exist_ok=True)
    docs=candidates()
    status=CACHE/"status.json"
    previous=read(status) if status.exists() else {}
    results={url:previous[url] for url in (d["url"] for d in docs) if url in previous}
    completed=set()
    for attempt in range(2):
        for i,doc in enumerate(docs):
            url=doc["url"]
            if url in completed:
                continue
            try:
                checksum=digest(download(url))
                expected=previous.get(url,{}).get("sha256")
                if expected and expected!=checksum:
                    raise ValueError("Content differs from the recorded hash; review the source")
                results[url]={"sha256":checksum}
                completed.add(url)
            except (OSError,ValueError,HTTPException) as exc:
                results[url]={**previous.get(url,{}),"error":str(exc)}
            tmp=status.with_suffix(".tmp")
            tmp.write_text(json.dumps(results),encoding="utf8")
            tmp.replace(status)
            if i%20==0:
                print(i+1,len(docs),flush=True)
    print(len(docs),"URLs;",len(docs)-len(completed),"failed")
    if len(completed)!=len(docs):
        raise SystemExit(1)


if __name__=="__main__":
    collect()
