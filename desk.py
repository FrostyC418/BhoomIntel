"""Index source documents without turning publication dates into project dates."""
from collections import defaultdict

import json
import re
import sqlite3

from archive_notices import ROOT
from notices import notices, CACHE

SIGNALS = [
    ("Extension", r"\b(?:extensions?|extend(?:ed|ing)?|prolongation)\b"),
    ("Rehabilitation", r"\brehabilitation\b|\bresettlement\b"),
    ("Award", r"\bawards?\b"),
    ("Declaration", r"\b19\s*\(\s*1\s*\)|\bdeclaration\b"),
    ("Preliminary notice", r"\b11\s*\(\s*1\s*\)|\bpreliminary notification\b"),
    ("Expert review", r"\bexpert committee?\b"),
    ("Impact study", r"\bs\s*i\s*a\b|\bsocial impact\b"),
]
STOP = set("""acquire acquiring acquisition additional alappuzha approach appropriate approval
approved assessment authority bridge building bypass collector committee
compensation construction correction decision declaration department development
district doubling draft establishment expert extended extending extension final
flyover gazette government hearing highway impact improvement insulated inviting
issued junction kannur kerala kottayam kozhikode land lands laying legal line
notice notification objections order period preliminary proceedings project
proposed public publication published purpose railway recommendation reconstruction
regarding rehabilitation report resettlement revenue rfctlarr road rules scheme
section social state station study substation taluk technical time under validity
village widening work works""".split())


def signal(title):
    return next((name for name, pattern in SIGNALS if re.search(pattern,title,re.I)), "Other notice")


def index(items):
    # Only suggest links within a district. Never merge project identities.
    groups = defaultdict(list)
    for i, item in enumerate(items):
        item["signal"] = signal(item["title"])
        item["related"] = []
        words = set(re.findall(r'[a-z]{5,}',item['title'].lower())) - STOP
        for word in words:
            groups[item['district'],word].append(i)
    candidates = defaultdict(lambda:defaultdict(list))
    for (_,word),ids in groups.items():
        if not 2<=len(ids)<=25:
            continue
        for i in ids:
            for j in ids:
                if i!=j and (len(word)>=8 or len(ids)<=5):
                    candidates[i][j].append(word)
    references=defaultdict(set)
    for i,item in enumerate(items):
        for page in item.get("pdf",{}).get("pages",[]):
            for ref in page["references"]:
                references[item["district"],ref].add(i)
    for (_,ref),ids in references.items():
        for i in ids:
            for j in ids:
                if i!=j:
                    candidates[i][j].append("File "+ref)
    for i, matches in candidates.items():
        for j,words in sorted(matches.items(),key=lambda pair:(-len(pair[1]),pair[0])):
            if words[0].startswith("File ") or len(words)>=2 or (len(words[0])>=8 and len(groups[items[i]['district'],words[0]])<=8):
                items[i]['related'].append(dict(url=items[j]['url'],terms=sorted(words)))
    return items


def sync():
    sources = notices()
    CACHE.mkdir(exist_ok=True)
    db = sqlite3.connect(CACHE/'listings.sqlite3',timeout=10)
    try:
        with db:
            db.execute("CREATE TABLE IF NOT EXISTS docs(url TEXT PRIMARY KEY, body TEXT NOT NULL)")
            for source in sources:
                for item in source['items']:
                    body=dict(item,listing=source['source'],retrieved=source['fetched'])
                    db.execute("INSERT OR REPLACE INTO docs VALUES (?,?)",(item['url'],json.dumps(body)))
            docs = {url:json.loads(body) for url,body in db.execute("SELECT url,body FROM docs")}
    finally:
        db.close()
    for path in [*ROOT.glob('*.json'),*(CACHE/'archive').glob('*.json')]:
        for doc in json.loads(path.read_text(encoding='utf8')):
            docs.setdefault(doc['url'],doc)
    latest={doc['url'] for source in sources for doc in source['items']}
    items=sorted(docs.values(),key=lambda i:(i['date'],i['url']),reverse=True)
    path=ROOT.parent/'order_index.json'
    orders=json.loads(path.read_text()) if path.is_file() else {}
    for item in items:
        item['state']='Maharashtra' if item['district'] in ('Pune','Nashik') else 'Kerala'
        if item['url'] in orders:
            item['pdf']=orders[item['url']]
        item['latest']=item['url'] in latest
    return dict(items=index(items),sources=[{k:v for k,v in s.items() if k!='items'} for s in sources])
