"""Extract reported declaration expiry and extension terms, never impute handover."""
from datetime import datetime
import json
import re
import time
from urllib.request import urlopen
from urllib.parse import urlsplit
from audit_sources import ROOT, SRC, digest, read, signal

CACHE = ROOT/".notices"/"orders"
OUT = SRC/"extensions.json"
MONTHS = {name:i for i,name in enumerate(
    "one two three four five six seven eight nine ten eleven twelve".split(),1)}


def extract(text):
    text = " ".join(text.split())
    if not re.search(r"19\s*\(1\)\s*Declaration",text,re.I):
        return
    match = re.search(r"expire[ds]?\s+on\s+(\d{1,2}[./-]\d{1,2}[./-]\d{4}),?\s+and therefore requested",text,re.I)
    term = re.search(r"sanction is accorded to extend the time limit in publishing the (?:19\(1\) )?Declaration for a (?:further )?period of (\w+) months? from (?:the date of expiry|\d{2}[./-]\d{2}[./-]\d{4})",text,re.I)
    ref = re.search(r"Proceedings No\.?\s*((?:[A-Z]+/)?[A-Z]+\d*[-–/]\d+/\d{2,4}(?:[/-][A-Z0-9-]+)?)(?=\s|$)",text)
    if not ref:
        ref = re.search(r"Extension\s+(?:Notification No\s+)?(G\.O\.\(P\)\s*(?:No\.)?\s*\d+/\d{4}/RD)\s+dated",text)
    if not (match and term and ref):
        return
    months = int(term[1]) if term[1] in {str(n) for n in range(1,13)} else MONTHS.get(term[1].lower())
    if not months:
        return
    expiry = datetime.strptime(re.sub(r"[.-]","/",match[1]),"%d/%m/%Y").date()
    return dict(reference=ref[1], expiry=str(expiry), months=months)


def inspect(doc):
    import pypdfium2 as pdfium
    url = doc["url"]
    if urlsplit(url).netloc!="cdn.s3waas.gov.in" or not url.startswith("https://"):
        raise ValueError("Unsupported source")
    from hashlib import sha256
    path = CACHE/(sha256(url.encode()).hexdigest()+".pdf")
    if not path.exists():
        time.sleep(.6)
        with urlopen(url, timeout=9) as response:
            raw = response.read(8000001)
            if response.url!=url or len(raw)>8000000 or not raw.startswith(b"%PDF"):
                raise ValueError("Unexpected response")
        path.write_bytes(raw)
    with pdfium.PdfDocument(path) as pdf:
        for index in range(min(len(pdf),6)):
            entry = extract(pdf[index].get_textpage().get_text_bounded())
            if entry:
                return dict(**entry, page=index+1, sha256=digest(path),
                            **{k:doc[k] for k in ("district","url","title","date")})


def main():
    CACHE.mkdir(parents=True,exist_ok=True)
    docs = {d["url"]:d for f in sorted((ROOT/"history").glob("*.json"))
            for d in read(f) if signal(d["title"])=="Extension"}
    results, failures, seen = [], [], set()
    for doc in docs.values():
        try:
            item=inspect(doc)
        except Exception as exc:
            failures.append(dict(url=doc["url"],reason=type(exc).__name__))
            continue
        if item and item["sha256"] not in seen:
            seen.add(item["sha256"])
            results.append(item)
    if not results:
        raise ValueError("No matches; retained previous index")
    results.sort(key=lambda d:(d["district"],d["reference"],d["expiry"]))
    temp = OUT.with_suffix(".tmp")
    temp.write_text(json.dumps(dict(attempted=len(docs),failures=failures,items=results),indent=2),encoding="utf8")
    temp.replace(OUT)
    print(len(docs),"candidates",len(results),"matched",len(failures),"failed")


if __name__=="__main__":
    main()
