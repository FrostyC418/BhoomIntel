"""Extract Kerala Annexure III and check the hand-reviewed CAG date pairs."""
import json
import hashlib
import re
from datetime import datetime
from pathlib import Path
import pdfplumber

ROOT = Path(__file__).resolve().parent
KERALA = "https://sansad.in/getFile/lsapps/loksabhaquestions/annex/186/AS279_0Gemvd.pdf?source=lsapps"
DELHI = "https://cag.gov.in/uploads/download_audit_report/2016/Annexure_Union_Report_31_2016_Land_Management_in_DDA_PA.pdf"

def value(text):
    compact = text.replace(" ","").replace("\n","").replace("Ha","")
    return None if compact in ("NA","Nil","-","") else float(compact)


def extract():
    projects=[]
    with pdfplumber.open(ROOT/"kerala.pdf") as pdf:
        for page in pdf.pages[12:16]:
            for row in page.extract_table():
                if row[0]=="" and row[1]=="Thaliparambha":
                    projects[-1]["name"]+=" Thaliparambha"
                if not row[0] or not row[0].isdigit():
                    continue
                name=" ".join(row[1].split()).replace("Kadambattukon am","Kadambattukonam").replace("- ","-")
                total,available,required=map(value,row[5:8])
                projects.append(dict(id=int(row[0]),name=name,nh=row[2],status=row[4],
                    total=total,available=available,required=required,
                    stages=[v.replace("\n","") for v in row[8:12]],deposit=value(row[12]),
                    check=total is not None and abs(total-available-required)>.02,page=page.page_number))
    if [p["id"] for p in projects]!=[1,2,3,4,*range(7,29)]:
        raise ValueError("Check source serials before publishing")
    # Only one unambiguous award and one subsequent possession date per row.
    pairs=[
        (1,"Basai Darapur","07/04/05","16/05/05"),
        (2,"Tikri Kalan","01/05/08","27/09/10"),
        (4,"Nasirpur","30/06/08","13/04/09"),
        (6,"Pooth Khurd","05/09/12","04/10/12"),
        (7,"Singhola","15/05/08","18/09/12"),
        (8,"Mehrauli","27/12/13","30/12/13"),
        (10,"Khhichripur","11/06/09","14/09/12"),
        (11,"Okhla","25/06/03","14/06/07"),
        (18,"Madanpur Dabas","12/07/05","30/11/06")]
    cases=[]
    with pdfplumber.open(ROOT/"dda.pdf") as pdf:
        for serial,name,start,end in pairs:
            page=4 if serial<12 else 5
            row=next(r for r in pdf.pages[page-1].extract_table() if r[0]==str(serial)+".")
            if start not in row or end not in row or name.split()[0] not in " ".join(x or "" for x in row):
                raise ValueError(name)
            award,possession=[datetime.strptime(d,"%d/%m/%y").date() for d in (start,end)]
            cases.append(dict(id=serial,name=name,award=str(award),possession=str(possession),
                              days=(possession-award).days,page=page))
    return dict(kerala=projects,delhi=cases,keralaUrl=KERALA,delhiUrl=DELHI,
        hashes={f:hashlib.sha256((ROOT/f).read_bytes()).hexdigest() for f in ["kerala.pdf","dda.pdf"]})


if __name__=="__main__":
    data=extract()
    (ROOT/"frontend/src/evidence.json").write_text(json.dumps(data,indent=2),encoding="utf8")
    print(len(data["kerala"]),len(data["delhi"]))
