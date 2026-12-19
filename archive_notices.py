"""Backfill district listing history without overwriting live listings."""
import json
import time
from datetime import datetime, timezone
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from notices import SOURCES, parse

ROOT = Path(__file__).parent / 'history'


def collect(district, folder=ROOT):
    base = SOURCES[district]
    folder.mkdir(exist_ok=True,parents=True)
    path = folder / (district+'.json')
    docs = {x['url']:x for x in json.loads(path.read_text())} if path.exists() else {}
    seen = set()
    for page in range(1, 41):
        link = base if page == 1 else base+'page/'+str(page)+'/'
        try:
            with urlopen(Request(link, headers={'User-Agent':'BhoomIntel/1.0 district notice reader'}),timeout=10) as response:
                if response.url != link:
                    break
                html = response.read(3000001).decode()
            if len(html)>3000000:
                break
            items = parse(html,district)
        except (OSError,ValueError) as exc:
            print(district,page,str(exc),flush=True)
            break
        if items and all(x['url'] in seen for x in items):
            break
        for item in items:
            seen.add(item['url'])
            docs[item['url']] = dict(item, listing=link, retrieved=datetime.now(timezone.utc).isoformat())
        tmp = path.with_suffix('.tmp')
        tmp.write_text(json.dumps(list(docs.values())))
        tmp.replace(path)
        print(district,page,len(docs),flush=True)
        if base+'page/'+str(page+1)+'/' not in html:
            break
        time.sleep(1)


if __name__=='__main__':
    import argparse
    from notices import CACHE
    parser=argparse.ArgumentParser()
    parser.add_argument('--expand',action='store_true',help='Backfill additional districts into the local cache')
    args=parser.parse_args()
    with ThreadPoolExecutor(max_workers=2) as pool:
        if args.expand:
            list(pool.map(lambda d:collect(d,CACHE/'archive'),['Idukki','Pune','Nashik']))
        else:
            list(pool.map(collect,['Alappuzha','Kozhikode']))
