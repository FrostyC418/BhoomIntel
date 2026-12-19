"""Extract review hints from published extension PDFs, never outcome labels."""
from datetime import date
from hashlib import sha256
from pathlib import Path
import io
import json
import re
import sys
import time
from urllib.request import urlopen
from urllib.parse import urlsplit

from desk import sync

ROOT=Path(__file__).parent
OUT=ROOT/'order_index.json'


def hints(text):
    dates=set()
    for d,m,y in re.findall(r'(?<!\d)(\d{1,2})[./-](\d{1,2})[./-]((?:19|20)\d{2})(?!\d)',text):
        try:
            value=date(int(y),int(m),int(d)).isoformat()
            if value!='2012-09-05':  # Kerala Gazette registration masthead
                dates.add(value)
        except ValueError:
            pass
    refs=set(re.findall(r'\b[A-Z][A-Z-]{1,15}/\d{1,7}/20\d\d(?:-[A-Z0-9]+)?\b',text))
    return dict(dates=sorted(dates),references=sorted(refs),unclear='(cid:' in text or len(text.strip())<80)


def inspect(url):
    import pdfplumber
    if urlsplit(url).netloc!='cdn.s3waas.gov.in' or not url.startswith('https://'):
        raise ValueError('Not a district document')
    with urlopen(url,timeout=10) as response:
        if response.url!=url:
            raise ValueError('Redirected document')
        raw=response.read(8000001)
    if not raw.startswith(b'%PDF-') or len(raw)>8000000:
        raise ValueError('Unsupported PDF')
    with pdfplumber.open(io.BytesIO(raw)) as pdf:
        pages=[dict(page=i,**hints(p.extract_text() or '')) for i,p in enumerate(pdf.pages[:4],1)]
        return dict(pages=pages,total=len(pdf.pages),sha256=sha256(raw).hexdigest())


if __name__=='__main__':
    if (ROOT/'.pdf-tools').is_dir():
        sys.path.insert(0,str(ROOT/'.pdf-tools'))
    records=json.loads(OUT.read_text()) if OUT.exists() else {}
    for item in sync()['items']:
        url=item['url']
        if item['signal']!='Extension' or url in records:
            continue
        try:
            records[url]=inspect(url)
        except Exception as error:
            print(url,type(error).__name__,flush=True)
        else:
            temp=OUT.with_suffix('.tmp')
            temp.write_text(json.dumps(records))
            temp.replace(OUT)
        time.sleep(.6)
    print(len(records),'documents indexed')
