"""Independent offline check of the PDF page supporting each extracted extension."""
import re
from datetime import datetime
from hashlib import sha256

import pdfplumber

from scan_extensions import CACHE, OUT, read, digest


def check(row):
    path = CACHE / (sha256(row["url"].encode()).hexdigest()+".pdf")
    if digest(path) != row["sha256"]:
        return "PDF changed"
    with pdfplumber.open(path) as pdf:
        text = " ".join(pdf.pages[row["page"]-1].extract_text().split())
    if row["reference"].replace(" ","") not in text.replace(" ",""):
        return "reference not found"
    grant = text.lower().partition("sanction is accorded")[2][:260]
    if "declaration" not in grant:
        return "missing declaration grant"
    term = re.search(r"\b(six|twelve|\d+) months?\b", grant)
    if not term or {"six":"6","twelve":"12"}.get(term[1], term[1]) != str(row["months"]):
        return "term mismatch"
    dates = re.findall(r"\b\d{1,2}[-/.]\d{1,2}[-/.]\d{4}\b", grant)
    if "date of expiry" not in grant:
        dates = re.findall(r"expire[ds]? on (\d{1,2}[-/.]\d{1,2}[-/.]\d{4})",text.lower())
    if not dates or datetime.strptime(re.sub("[.-]", "/", dates[0]),"%d/%m/%Y").date().isoformat()!=row["expiry"]:
        return "expiry mismatch: "+grant
    return None


if __name__=="__main__":
    rows=read(OUT)["items"]
    errors=[(r["reference"],error) for r in rows if (error:=check(r))]
    print(len(rows),"records;",len(errors),"exceptions")
    for err in errors:
        print(ascii(err))
    if errors or not rows:
        raise SystemExit(1)
