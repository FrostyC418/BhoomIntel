"""Read-only connector for public Kerala district document lists."""
import json
import re
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
from pathlib import Path
from threading import Lock
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

SOURCES = {
    "Idukki": "https://idukki.nic.in/en/document-category/land-acquisition/",
    "Pune": "https://pune.gov.in/en/document-category/land-acquisition-awards/",
    "Nashik": "https://nashik.gov.in/en/document-category/land-acquisition-awards/",
    "Alappuzha": "https://alappuzha.nic.in/en/document-category/land-acquisition/",
    "Kozhikode": "https://kozhikode.nic.in/en/document-category/land-acquisition-details/",
    "Kannur": "https://kannur.nic.in/en/notice_category/announcements/",
    "Kottayam": "https://kottayam.nic.in/en/notice_category/announcements/",
}
CACHE = Path(__file__).with_name(".notices")
lock = Lock()
last_check = 0
result = None


def clean(markup):
    return " ".join(unescape(re.sub(r"<[^>]*>", " ", markup)).split())


def parse(html, district):
    items = {}
    valid = 0
    for row in re.findall(r"<tr\b[^>]*>(.*?)</tr>", html, re.I | re.S):
        cells = re.findall(r"<td\b[^>]*>(.*?)</td>", row, re.I | re.S)
        if len(cells) not in (3, 5):
            continue
        title = clean(cells[0])
        dates = [clean(cell) for cell in cells[1:-1] if re.fullmatch(r"\d\d/\d\d/\d{4}", clean(cell))]
        links = re.findall(r"""href=["'](https://cdn\.s3waas\.gov\.in/[^"'<> ]+\.pdf)["']""", cells[-1], re.I)
        if not dates or not title or not links:
            continue
        date = datetime.strptime(dates[0], "%d/%m/%Y").date().isoformat()
        valid += 1
        if "announcements" in SOURCES[district] and not re.search(
                r"land acquisition|acquisition of (?:additional )?land|RFCTLARR|acquisition for", title, re.I):
            continue
        for link in links:
            items[link] = dict(title=title, date=date, url=link, district=district)
    if not valid:
        raise ValueError("Unrecognised district report")
    return list(items.values())


def fetch(pair):
    district, url = pair
    path = CACHE / (district+".json")
    base = dict(district=district, source=url)
    try:
        with urlopen(Request(url, headers={"User-Agent":"BhoomIntel/1.0 district notice reader"}), timeout=7) as response:
            if urlsplit(response.url).netloc != urlsplit(url).netloc or not response.url.startswith("https://"):
                raise ValueError("Unexpected redirect")
            data = response.read(3_000_001)
            if len(data)>3_000_000:
                raise ValueError("Unexpected report size")
        items = parse(data.decode("utf8"), district)
        snapshot = dict(items=items, fetched=datetime.now(timezone.utc).isoformat())
    except (OSError, ValueError, TimeoutError):
        try:
            snapshot = json.loads(path.read_text(encoding="utf8"))
        except (OSError, ValueError):
            snapshot = dict(items=[], fetched=None)
        return dict(**base, **snapshot, stale=True)
    try:
        CACHE.mkdir(exist_ok=True)
        temp = path.with_suffix(".tmp")
        temp.write_text(json.dumps(snapshot),encoding="utf8")
        temp.replace(path)
    except OSError:
        pass
    return dict(**base, **snapshot, stale=False)


def notices():
    global last_check, result
    with lock:
        if result is None or time.monotonic()-last_check >= 300:
            with ThreadPoolExecutor(max_workers=4) as pool:
                result = list(pool.map(fetch, SOURCES.items()))
            last_check = time.monotonic()
        return result
