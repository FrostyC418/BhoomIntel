"""Reconstruct observed Kerala Gazette intervals, not statutory or handover labels."""
import argparse
from collections import Counter, defaultdict
from datetime import date
import json
import re
from collect_stages import candidates, location, digest, read, ROOT, CACHE

OUT = ROOT/"frontend/src/stageHistory.json"
# Reviewed Gazette year/number -> cited initial issue and date. Only these
# exact PDFs may publish; new files and amendments require field review.
CITATIONS = """2022/2684 933 2021-02-24
2023/2927 1112 2022-04-01
2023/3773 936 2023-03-15
2023/4152 4459 2022-12-30
2024/28 354 2023-01-30
2024/107 4399 2022-12-27
2024/2113 2359 2022-07-15
2025/2854 1150 2024-03-26
2026/1965 152 2024-01-16
2026/1966 153 2024-01-16
2026/2392 4171 2023-12-23
2019/2002 2283 2018-09-05
2019/2101 371 2019-02-15
2020/2186 647 2019-03-11
2020/2684 2651 2019-11-05
2020/2629 2485 2019-10-21
2020/2627 1669 2020-07-07
2021/2032 1439 2020-06-06
2021/2043 2364 2020-10-12
2022/2298 5 2022-01-01
2022/2563 3692 2021-12-17
2023/138 2543 2020-10-22
2023/350 2325 2021-08-06
2023/2064 206 2022-01-17
2024/1600 2645 2023-08-09
2024/3439 2237 2023-07-06
2025/608 812 2024-03-04
2025/946 106 2023-01-11
2025/1731 2022 2022-06-20
2025/1969 1605 2021-05-21
2025/2470 2830 2023-08-26"""
REVIEW = {key:(number,date.fromisoformat(day)) for key,number,day in
          (line.split() for line in CITATIONS.splitlines())}
QUALIFIED = {"2022/2684","2023/4152","2020/2186","2023/350","2025/608","2025/1969","2021/2032"}
MONTHS = "January February March April May June July August September October November December".split()


def masthead(text):
    header = text.partition("PUBLISHED BY AUTHORITY")[2]
    m = re.search(r"\b(\d{1,2})(?:st|nd|rd|th) ([A-Za-z]+) (20\d\d)\b.{0,220}?\bNo\.\s*(\d+)\b", header)
    if m and m[2] in MONTHS:
        return date(int(m[3]), MONTHS.index(m[2])+1, int(m[1])), m[4]


def citation(text, number, day):
    text=text.replace("\u00ad","-")
    pattern = rf"(?<!\d)0?{day.day}[./\s-]+0?{day.month}[./\s-]+(?:{day.year}|{day.year%100:02d})(?!\d)"
    for m in re.finditer(pattern,text):
        if re.search(rf"(?<!\d){number}(?!\d)",text[max(0,m.start()-65):m.end()+65]):
            return True
    return False


def build(extra=(), review=REVIEW, qualified=QUALIFIED):
    import pypdfium2 as pdf
    docs = candidates()
    manifest=read(CACHE/"status.json")
    for doc in extra:
        docs.append(doc)
        manifest[doc["url"]]=doc
    seen, initial, declarations = set(),defaultdict(list),{}
    counts=Counter()
    for doc in docs:
        path=location(doc["url"])
        key=digest(path)
        saved=manifest.get(doc["url"],{})
        if saved.get("sha256")!=key or "error" in saved:
            raise ValueError("Unverified source. Run collect_stages.py and review failures.")
        if key in seen:
            counts["duplicate"]+=1
            continue
        seen.add(key)
        with pdf.PdfDocument(path) as file:
            text=" ".join(file[0].get_textpage().get_text_bounded().split())
            head=masthead(text)
            if not head:
                counts["noHeader"]+=1
                continue
            published, issue=head
            identity=f"{published.year}/{issue}"
            if doc["stage"]=="Preliminary notice":
                initial[doc["district"],published,issue].append(dict(url=doc["url"],sha256=key))
                counts["preliminary"]+=1
                continue
            if identity not in review:
                counts["notSelected"]+=1
                continue
            number,day=review[identity]
            page=2 if identity=="2023/138" else 1
            if page==2:
                text=" ".join(file[1].get_textpage().get_text_bounded().split())
            if identity in declarations and citation(text,number,day) and declarations[identity]["published"]==str(published):
                counts["repeatedIssue"]+=1
                continue
            if not citation(text,number,day) or day>=published or identity in declarations:
                raise ValueError("Review citation or duplicate issue: "+identity)
            declarations[identity]=dict(issue=identity,title=doc["title"],district=doc["district"],
                initial=day.isoformat(),initialIssue=number,published=published.isoformat(),
                days=(published-day).days,url=doc["url"],page=page,sha256=key,qualified=identity in qualified)
    if review.keys()!=declarations.keys():
        raise ValueError("Missing reviewed declarations: "+str(review.keys()-declarations.keys()))
    for item in declarations.values():
        links=initial[item["district"],date.fromisoformat(item["initial"]),item["initialIssue"]]
        item["original"]=links[0] if len(links)==1 else None
    return dict(screened=len(docs),counts=dict(counts),items=sorted(declarations.values(),key=lambda r:r["published"]))


def verify_pages(report, review=REVIEW):
    """Check against a second text reader, including each linked original."""
    import pdfplumber
    for row in report["items"]:
        with pdfplumber.open(location(row["url"])) as pdf:
            body=" ".join(pdf.pages[row["page"]-1].extract_text().split())
            header=" ".join(pdf.pages[0].extract_text().split())
            day=date.fromisoformat(row["published"])
            if not citation(body,*review[row["issue"]]) or not header_date(header,day):
                raise ValueError("Declaration check failed: "+row["issue"])
        if row["original"]:
            with pdfplumber.open(location(row["original"]["url"])) as pdf:
                header=" ".join(pdf.pages[0].extract_text().split())
                if not header_date(header,date.fromisoformat(row["initial"])):
                    raise ValueError("Initial notice check failed: "+row["issue"])


def header_date(header,day):
    return re.search(rf"(?<!\d)0?{day.day}(?:st|nd|rd|th)\s+{MONTHS[day.month-1]}\s+{day.year}\b",header)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    report=build()
    verify_pages(report)
    if args.check:
        if read(OUT)!=report:
            raise SystemExit("Evidence changed; review before rebuilding")
    else:
        if OUT.exists():
            old={r["issue"]:r["sha256"] for r in read(OUT)["items"]}
            if any(old.get(r["issue"],r["sha256"])!=r["sha256"] for r in report["items"]):
                raise SystemExit("Changed declaration PDF; review required")
        tmp=OUT.with_suffix(".tmp")
        tmp.write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
        tmp.replace(OUT)
    print(len(report["items"]), "timelines", report["counts"])
