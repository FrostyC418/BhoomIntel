"""Refresh the published NHAI register: python import_nhai.py [local.pdf]."""
import hashlib
import io
import json
import sys
from datetime import datetime
from pathlib import Path
from urllib.request import urlopen

import pdfplumber

ROOT = Path(__file__).resolve().parent
URL = "https://nhai.gov.in/nhai/sites/default/files/mix_file/Under_Implementation_01-Dec-2026.pdf"
KEYS = "id name highway km award start cost mode lanes company state".split()


def extract(raw):
    records = []
    with pdfplumber.open(io.BytesIO(raw)) as pdf:
        for page in pdf.pages:
            table = page.extract_table()
            if not table or table[1][0] != "Status as on 01-Dec-2026":
                raise ValueError(f"Unexpected report format: page {page.page_number}")
            for row in table[4:]:
                values = [" ".join((cell or "").split()) or None for cell in row]
                item = dict(zip(KEYS, values, strict=True))
                item["page"] = page.page_number
                item["id"] = int(item["id"])
                if item["id"] != len(records)+1 or not item["name"] or not item["state"]:
                    raise ValueError(f"Missing or misaligned record: {item}")
                for key in ("km", "cost"):
                    if item[key]:
                        item[key] = float(item[key].replace(",", ""))
                for key in ("award", "start"):
                    if item[key]:
                        item[key] = datetime.strptime(item[key], "%d-%m-%Y").date().isoformat()
                records.append(item)
            page.close()
    if len(records) != 1212:
        raise ValueError(f"Incomplete report: {len(records)} rows")
    return dict(source=URL, snapshot="2026-12-01", sha256=hashlib.sha256(raw).hexdigest(), records=records)


if __name__ == "__main__":
    raw = Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urlopen(URL, timeout=60).read()
    register = extract(raw)
    out = ROOT / "frontend/src/nhai.json"
    temp = out.with_suffix(".tmp")
    temp.write_text(json.dumps(register, ensure_ascii=False, allow_nan=False), encoding="utf8")
    temp.replace(out)
    print("Imported", len(register["records"]))
