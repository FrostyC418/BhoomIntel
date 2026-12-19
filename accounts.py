"""Optional operator-managed accounts for a same-origin installation."""
import hashlib
import hmac
import json
import os
import secrets
from pathlib import Path
from fastapi import HTTPException
from fastapi.security import HTTPBasic

basic = HTTPBasic(auto_error=False)
FILE = Path(__file__).with_name(".operators.json")


def digest(password, salt):
    return hashlib.scrypt(password.encode(),salt=bytes.fromhex(salt),n=16384,r=8,p=1,dklen=32).hex()


def authorize(users, credentials, method):
    error = HTTPException(401,"Sign in required",headers={"WWW-Authenticate":'Basic realm="BhoomIntel"'})
    if credentials is None:
        raise error
    user = users.get(credentials.username)
    candidate = digest(credentials.password, user["salt"] if user else "00"*16)
    if not user or not hmac.compare_digest(candidate,user["hash"]):
        raise error
    if method not in ("GET","HEAD") and user["role"]!="editor":
        raise HTTPException(403,"An editor account is required to change projects")
    return credentials.username


if __name__=="__main__":
    import argparse
    import getpass
    import re
    p=argparse.ArgumentParser()
    p.add_argument("name")
    p.add_argument("role",choices=["viewer","editor"])
    args=p.parse_args()
    if not re.fullmatch(r"[a-zA-Z0-9_.-]{1,64}",args.name):
        p.error("Use a simple account name")
    password=getpass.getpass("Password (12+ ASCII characters): ")
    if len(password)<12 or not password.isascii() or password!=getpass.getpass("Repeat password: "):
        p.error("Invalid or mismatched password")
    users=json.loads(FILE.read_text()) if FILE.exists() else {}
    salt=secrets.token_hex(16)
    users[args.name]=dict(role=args.role,salt=salt,hash=digest(password,salt))
    temp=FILE.with_suffix(".tmp")
    with os.fdopen(os.open(temp,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600),"w") as out:
        json.dump(users,out)
    temp.replace(FILE)
    print("Restart the API to load operator accounts.")
