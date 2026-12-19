"""Rebuild the expanded Gazette cohort without changing the original benchmark."""
import argparse
from datetime import date
import json

import pypdfium2 as pdf

import idukki_history
import stage_history as stage
from collect_stages import ROOT, digest, download, location, read

OUT = stage.OUT.with_name("expandedStages.json")
FORMS = """2026/3034 3893 2023-11-30
2025/2862 995 2023-03-18
2025/2533 3791 2023-11-24
2025/1779 2570 2023-08-03
2025/1247 1446 2022-05-04
2024/4107 830 2023-03-06
2024/3146 2295 2023-07-12
2023/1330 2711 2022-08-17
2022/4049 1189 2022-04-07
2022/3823 421 2022-02-07"""


def build():
    listings = {r["url"]: r for r in read(ROOT/"history/Alappuzha.json")}
    extra = read(ROOT/"form_sources.json")
    for doc in extra:
        download(doc["url"])
        doc.update(title=listings[doc["url"]]["title"], district="Alappuzha")
    review = dict(stage.REVIEW)
    for issue, number, day in (line.split() for line in FORMS.splitlines()):
        review[issue] = number, date.fromisoformat(day)
    # 1247 cites another preliminary notice, issue 2785 of 2023.
    report = stage.build(extra, review, stage.QUALIFIED | {"2025/1247"})
    stage.verify_pages(report, review)
    rows = report["items"]
    for r in idukki_history.build():
        rows.append(dict(title=r["name"], district="Idukki", initial=r["initial"],
            initialIssue=r["initialIssue"], published=r["published"], days=r["days"],
            issue=r["published"][:4]+"/"+r["issue"], qualified=False,
            url=r["declarationUrl"], sha256=digest(location(r["declarationUrl"])), page=1,
            original=dict(url=r["noticeUrl"], sha256=digest(location(r["noticeUrl"])))))
    if len({r["issue"] for r in rows}) != len(rows):
        raise ValueError("Duplicate declaration")
    for row in rows:
        if row["original"]:
            with pdf.PdfDocument(location(row["original"]["url"])) as doc:
                row["original"]["pages"] = len(doc)
    return dict(screened=report["screened"], items=sorted(rows, key=lambda r:r["published"]))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    report = build()
    if args.check:
        if report != read(OUT):
            raise SystemExit("Expanded evidence differs")
    else:
        OUT.write_text(json.dumps(report, indent=2)+"\n", encoding="utf8")
    print(len(report["items"]), "histories;", sum(bool(r["original"]) for r in report["items"]), "paired")
