"""Visually reviewed Idukki cases; use the edition hashes to verify source files."""
from datetime import date
from collect_stages import CACHE, ROOT, read, download, digest
from scan_extensions import extract
import json

# Project, reference, initial and declaration PDF IDs, publication dates, issue
# numbers, declaration area (ha), extension PDF ID if available. Page 1 for
# each masthead, page 2 for declared area and extension text.
CASES=[
    ("Thankamani bus stand","C7-4799/2023","2024091929","2025043025",
     "2024-09-11","2025-04-28","2916","1617",0.0528,None),
    ("Ramakkalmedu · Nirmalacity 220 kV substation","C7-5040/2023","2024091858","17612099607055",
     "2024-09-11","2025-09-22","2918","3381",1.5466,"17576520999406"),
    ("Pappootty Hall–Vengalloor Riverview Road","C7-5258/2023","2024122427","17950873928502",
     "2024-12-10","2026-11-09","3942","3018",0.0118,"17713908143470"),
]
OUT=ROOT/"frontend/src/idukkiHistory.json"


def build():
    import pypdfium2 as pdf
    CACHE.mkdir(parents=True,exist_ok=True)
    docs={d["url"].split("/")[-1][:-4]:d for d in read(ROOT/"idukki_sources.json")}
    for doc in docs.values():
        if digest(download(doc["url"]))!=doc["sha256"]:
            raise ValueError("Changed government record: "+doc["url"])
    result=[]
    for name,ref,start,end,first,last,a,b,area,order in CASES:
        extension=None
        if order:
            url=docs[order]["url"]
            with pdf.PdfDocument(download(url)) as file:
                text=" ".join(file[1].get_textpage().get_text_bounded().split())
                entry=extract(text)
                if not entry or not entry["reference"].startswith(ref) or f"{area:.4f} Hectare" not in text:
                    raise ValueError("Cross-check extension "+ref)
                extension=dict(**entry,url=url)
        result.append(dict(name=name,reference=ref,initial=first,published=last,
                           initialIssue=a,issue=b,area=area,noticeUrl=docs[start]["url"],
                           declarationUrl=docs[end]["url"],extension=extension,
                           days=(date.fromisoformat(last)-date.fromisoformat(first)).days))
    return result


if __name__=="__main__":
    result=build()
    OUT.write_text(json.dumps(result,indent=2)+"\n",encoding="utf8")
    print(len(result),"reviewed cases")
