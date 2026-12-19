"""Local district monitoring and documented acquisition records."""
import os
import json
import asyncio
import logging
from contextlib import asynccontextmanager
from pathlib import Path
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware
from acquisitions import router
from notices import notices
from desk import sync
from accounts import basic, authorize, FILE

users=json.loads(FILE.read_text()) if FILE.exists() else None


async def monitor():
    while True:
        try:
            await asyncio.to_thread(sync)
        except Exception:
            logging.exception("District synchronization failed")
        await asyncio.sleep(305)


@asynccontextmanager
async def lifespan(app):
    worker=asyncio.create_task(monitor())
    try:
        yield
    finally:
        worker.cancel()
        await asyncio.gather(worker,return_exceptions=True)


app = FastAPI(title="BhoomIntel | Land acquisition monitor", lifespan=lifespan)


@app.middleware("http")
async def access(request:Request, call_next):
    if users is not None:
        try:
            request.state.actor=await asyncio.to_thread(authorize,users,await basic(request),request.method)
        except HTTPException as exc:
            return JSONResponse({"detail":exc.detail},status_code=exc.status_code,headers=exc.headers)
    elif request.client is None or request.client.host not in ("127.0.0.1","::1","testclient"):
        return JSONResponse({"detail":"Local workspace only"},status_code=403)
    response=await call_next(request)
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"]="no-store"
    return response


app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173").split(","),
    allow_methods=["GET","POST"], allow_headers=["Content-Type","X-BhoomIntel"],
)
app.add_middleware(TrustedHostMiddleware,allowed_hosts=["localhost","127.0.0.1","testserver"])
app.include_router(router)
app.get("/api/notices")(notices)
app.get("/api/desk")(sync)
dist = Path(__file__).parent / "frontend/dist"
if (dist/"index.html").is_file():
    app.mount("/", StaticFiles(directory=dist,html=True), name="frontend")
