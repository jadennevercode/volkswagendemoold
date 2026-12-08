"""VOMS order service — FastAPI application entry point.

Two behaviours here are demo requirements rather than accidents:

* every response is delayed 300–600 ms (PRD §5.3) because an instantaneous
  enterprise system does not read as real, and the frontend's skeleton states
  need something to show;
* errors always come back as `{"error": {"code", "message"}}` (DEMO-CONTRACT
  §4.4) so the UI can raise a toast and never has to fall back to `alert()`.
"""

from __future__ import annotations

import asyncio
import os
import random

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api import dashboard, dictionaries, orders, session
from app.domain.errors import ApiError

API_PREFIX = "/api"
ALLOWED_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")
LATENCY_RANGE_SECONDS = (0.3, 0.6)
LATENCY_DISABLED_ENV = "VOMS_NO_LATENCY"

# Seeded separately from the data generator: this one only shapes response
# timing, so it must never perturb the deterministic seed sequence.
_latency_random = random.Random(7)

app = FastAPI(title="VOMS Order Service", version="1.0.0", docs_url="/api/docs")

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(ALLOWED_ORIGINS),
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Content-Type", "Accept", "X-Demo-Role"],
)


def _latency_enabled() -> bool:
    """Read per request so E2E runs can toggle it without a re-import."""
    return os.getenv(LATENCY_DISABLED_ENV) != "1"


@app.middleware("http")
async def simulate_enterprise_latency(request: Request, call_next):
    response = await call_next(request)
    if _latency_enabled():
        await asyncio.sleep(_latency_random.uniform(*LATENCY_RANGE_SECONDS))
    return response


def _error_body(code: str, message: str) -> dict[str, dict[str, str]]:
    return {"error": {"code": code, "message": message}}


@app.exception_handler(ApiError)
async def handle_api_error(_: Request, exc: ApiError) -> JSONResponse:
    return JSONResponse(status_code=exc.status_code, content=_error_body(exc.code, exc.message))


@app.exception_handler(RequestValidationError)
async def handle_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
    """Reshape FastAPI's default 422 into the contract's error envelope."""
    first = exc.errors()[0] if exc.errors() else {}
    field = ".".join(str(part) for part in first.get("loc", ())[1:]) or "request"
    return JSONResponse(
        status_code=422,
        content=_error_body("VALIDATION_ERROR", f"{field}: {first.get('msg', 'is invalid')}"),
    )


app.include_router(session.router, prefix=API_PREFIX, tags=["session"])
app.include_router(dictionaries.router, prefix=API_PREFIX, tags=["dictionaries"])
app.include_router(orders.router, prefix=API_PREFIX, tags=["orders"])
app.include_router(dashboard.router, prefix=API_PREFIX, tags=["dashboard"])


@app.get("/api/health", tags=["session"])
def health() -> dict[str, str]:
    return {"status": "ok"}
