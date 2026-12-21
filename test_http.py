"""End-to-end local API check using an isolated database and ephemeral port."""
import json
import asyncio
import socket
import sqlite3
from contextlib import closing
import base64
import predict_risk
from accounts import digest
from fastapi import Request as AppRequest
from unittest.mock import AsyncMock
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
    def test_named_accounts_do_not_allow_remote_clients(self):
        self.addCleanup(setattr,predict_risk,"users",predict_risk.users)
        salt="02"*16
        predict_risk.users={"editor":dict(role="editor",salt=salt,hash=digest("fixture",salt))}
        request=AppRequest({"type":"http","method":"GET","path":"/api/acquisitions",
                            "client":("192.0.2.1",12345),
                            "headers":[(b"authorization",b"Basic "+base64.b64encode(b"editor:fixture"))]})
        next_handler=AsyncMock()
        response=asyncio.run(predict_risk.access(request,next_handler))
        self.assertEqual(response.status_code,403)
        self.assertEqual(json.loads(response.body),{"detail":"Local workspace only"})
        next_handler.assert_not_awaited()

    def test_history(self):
        with tempfile.TemporaryDirectory() as tmp, socket.socket() as sock:
            self.addCleanup(setattr,predict_risk,"users",predict_risk.users)
            predict_risk.users=None
            original=acquisitions.DB
            acquisitions.DB=Path(tmp)/"fixture.db"
            sock.bind(("127.0.0.1",0))
            url=f"http://127.0.0.1:{sock.getsockname()[1]}/api/acquisitions"
            server=uvicorn.Server(uvicorn.Config(app,lifespan="off",log_level="error",proxy_headers=False))
            thread=threading.Thread(target=server.run,kwargs={"sockets":[sock]},daemon=True)
            thread.start()

            def call(path="",payload=None,actor=None,*,password="fixture",guard=True):
                headers={"Content-Type":"application/json","Origin":"http://localhost:5173"}
                if guard:
                    headers["X-BhoomIntel"]="local"
                req=Request(url+path,headers=headers,
                            data=json.dumps(payload).encode() if payload is not None else None)
                if actor:
                    req.add_header("Authorization","Basic "+base64.b64encode((actor+":"+password).encode()).decode())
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
                predict_risk.users={name:dict(role=role,salt=salt,hash=digest("fixture",salt))
                                    for name,role in (("intake","editor"),("reviewer","viewer"),("field","editor"))}
                with self.assertRaises(HTTPError) as err:
                    call()
                self.assertEqual(err.exception.code,401)
                with self.assertRaises(HTTPError) as err:
                    call(actor="reviewer",password="wrong")
                self.assertEqual(err.exception.code,401)
                with self.assertRaises(HTTPError) as err:
                    call("/1/updates?version=1",last,"reviewer")
                self.assertEqual(err.exception.code,403)
                named=case(ref="Named").model_dump(mode="json")
                with self.assertRaises(HTTPError) as err:
                    call("",[named],"reviewer")
                self.assertEqual(err.exception.code,403)
                with self.assertRaises(HTTPError) as err:
                    call("",[named],"intake",guard=False)
                self.assertEqual(err.exception.code,403)
                with closing(sqlite3.connect(acquisitions.DB)) as source:
                    self.assertEqual(source.execute("PRAGMA journal_mode=WAL").fetchone(),("wal",))
                    # Hold a reader open so commits remain in the WAL until the backup check.
                    source.execute("BEGIN")
                    source.execute("SELECT count(*) FROM history").fetchone()
                    self.assertEqual(call("",[named],"intake"),[2])
                    call("/1/updates?version=1",last,"field")
                    with self.assertRaises(HTTPError) as err:
                        call("/1/updates?version=1",last,"intake")
                    self.assertEqual(err.exception.code,409)
                    ledger=call(actor="reviewer")
                    self.assertEqual([row["actors"] for row in ledger["projects"]],[["local","field"],["intake"]])
                    self.assertFalse(ledger["model"]["published"])
                    self.assertIsNone(ledger["projects"][0]["risk"])
                    self.assertTrue(acquisitions.DB.with_suffix(".db-wal").is_file())
                    source.rollback()
                    backup=Path(tmp)/"backup.db"
                    with closing(sqlite3.connect(backup)) as target:
                        source.backup(target)
                        self.assertEqual(target.execute("PRAGMA integrity_check").fetchone(),("ok",))
                restored=Path(tmp)/"restored.db"
                with closing(sqlite3.connect(backup)) as saved, closing(sqlite3.connect(restored)) as target:
                    saved.backup(target)
                    self.assertEqual(target.execute("PRAGMA integrity_check").fetchone(),("ok",))
                acquisitions.DB=restored
                self.assertEqual(call(actor="reviewer")["projects"],ledger["projects"])
                self.assertEqual(call(actor="reviewer")["projects"][0]["schedule"]["status"],"Completed late")
            finally:
                server.should_exit=True
                thread.join(5)
                acquisitions.DB=original

