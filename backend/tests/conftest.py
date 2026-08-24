"""Shared test fixtures.

Latency is disabled process-wide (DEMO-CONTRACT §4.5) and the in-memory store is
rebuilt between tests, because the mutating endpoints write into the same
singleton the seed assertions read from.
"""

from __future__ import annotations

import os

os.environ["VOMS_NO_LATENCY"] = "1"

import pytest
from fastapi.testclient import TestClient

from app.domain.enums import RoleCode
from app.main import app
from app.repositories.store import STORE
from app.seed.personas import persona_for
from app.services import audit


@pytest.fixture(autouse=True)
def pristine_store():
    """Restore the deterministic seed before and after every test."""
    STORE.reset()
    audit.reset_clock()
    yield
    STORE.reset()
    audit.reset_clock()


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def orders() -> list:
    return STORE.orders


def identity_for(role: RoleCode):
    return persona_for(role)


def headers_for(role: RoleCode) -> dict[str, str]:
    return {"X-Demo-Role": role.value}
