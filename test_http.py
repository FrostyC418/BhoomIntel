"""End-to-end local API check using an isolated database and ephemeral port."""
import json
import socket
import sqlite3
from contextlib import closing
import base64
import predict_risk
from accounts import digest
import tempfile
import threading
import time
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request,urlopen
import uvicorn
import acquisitions
from predict_risk import app
from test_acquisitions import case


class ApiTest(unittest.TestCase):
    def test_history(self):
        with tempfile.TemporaryDirectory() as tmp, socket.socket() as sock:
            self.addCleanup(setattr,predict_risk,"users",predict_risk.users)
            predict_risk.users=None
            original=acquisitions.DB
            acquisitions.DB=Path(tmp)/"fixture.db"
            sock.bind(("127.0.0.1",0))
            url=f"http://127.0.0.1:{sock.getsockname()[1]}/api/acquisitions"
            server=uvicorn.Server(uvicorn.Config(app,lifespan="off",log_level="error"))
            thread=threading.Thread(target=server.run,kwargs={"sockets":[sock]},daemon=True)
            thread.start()

            def call(path="",payload=None,actor=None):
                req=Request(url+path,headers={"Content-Type":"application/json","X-BhoomIntel":"local",
                                             "Origin":"http://localhost:5173"},
                            data=json.dumps(payload).encode() if payload is not None else None)
                if actor:
                    req.add_header("Authorization","Basic "+base64.b64encode((actor+":fixture").encode()).decode())
                with urlopen(req,timeout=4) as res:
                    self.assertEqual(res.headers.get("access-control-allow-origin"),"http://localhost:5173")
                    return json.load(res)

            try:
                for _ in range(100):
                    if server.started:
                        break
                    time.sleep(.05)
                item=case(late=True,closed=True).model_dump(mode="json")
                last=item["observations"].pop()
                self.assertEqual(call("",[item]),[1])
                self.assertEqual(call()["projects"][0]["schedule"]["status"],"Behind pace")
                with self.assertRaises(HTTPError) as err:
                    call("",[item])
                self.assertEqual(err.exception.code,409)
                salt="02"*16
                predict_risk.users={role:dict(role=role,salt=salt,hash=digest("fixture",salt)) for role in ("editor","viewer")}
                with self.assertRaises(HTTPError) as err:
                    call()
                self.assertEqual(err.exception.code,401)
                with self.assertRaises(HTTPError) as err:
                    call("/1/updates?version=1",last,"viewer")
                self.assertEqual(err.exception.code,403)
                call("/1/updates?version=1",last,"editor")
                ledger = call(actor="viewer")
                self.assertEqual(ledger["projects"][0]["actors"], ["local", "editor"])
                self.assertIsNone(ledger["projects"][0]["risk"])
                backup = Path(tmp) / "backup.db"
                with closing(sqlite3.connect(acquisitions.DB)) as source, closing(sqlite3.connect(backup)) as target:
                    source.backup(target)
                    self.assertEqual(target.execute("PRAGMA integrity_check").fetchone(), ("ok",))
                acquisitions.DB = backup
                self.assertEqual(call(actor="viewer")["projects"], ledger["projects"])
                self.assertEqual(call(actor="viewer")["projects"][0]["schedule"]["status"],"Completed late")
            finally:
                server.should_exit=True
                thread.join(5)
                acquisitions.DB=original

