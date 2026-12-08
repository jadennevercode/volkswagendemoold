"""Dashboard API: counts, scope, parity with the list, read-only, privacy (WI-002 1.x, 3.x, 4.x, 5.x, 6.x)."""

from __future__ import annotations

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api import dashboard
from app.domain.errors import ApiError
from app.domain.enums import RoleCode
from app.domain.identity import Identity
from app.main import handle_api_error
from app.repositories.log_repo import log_repository
from app.repositories.notification_repo import notification_repository
from app.repositories.order_repo import order_repository
from app.repositories.store import STORE
from app.services.delivery_dashboard import (
    EMPTY_SCOPE_MESSAGE,
    UNNOTIFIED_FOOTNOTE,
    delivery_dashboard_service,
)
from app.seed.personas import persona_for
from tests.conftest import headers_for
from tests.delivery_oracle import expected_counts

PERSONAS = (
    RoleCode.SALES_CONSULTANT,
    RoleCode.DELIVERY_ADVISOR,
    RoleCode.CUSTOMER_SERVICE,
    RoleCode.OPERATIONS_SUPERVISOR,
    RoleCode.REGIONAL_MANAGER,
    RoleCode.SYSTEM_ADMIN,
)
TILE_KEYS_BY_CODE = {
    "confirmed": "confirmed",
    "date_only": "date_only",
    "at_risk_or_overdue": "at_risk_or_overdue",
    "unnotified": "unnotified",
}


@pytest.fixture
def dashboard_client() -> TestClient:
    """The dashboard router under the same error handling as the main app.

    `app.main` does not register this router yet (see build-evidence scope request),
    so these tests mount it explicitly. The handler under test is the same one.
    """
    app = FastAPI()
    app.add_exception_handler(ApiError, handle_api_error)
    app.include_router(dashboard.router, prefix="/api")
    return TestClient(app)


def _tiles_by_key(body: dict) -> dict[str, dict]:
    return {tile["key"]: tile for tile in body["tiles"]}


def _visible(role: RoleCode):
    return order_repository.visible_orders(persona_for(role))


@pytest.mark.parametrize("role", PERSONAS)
def test_tile_counts_match_the_independent_oracle(dashboard_client, role):
    body = dashboard_client.get("/api/dashboard/delivery-appointments", headers=headers_for(role)).json()
    expected = expected_counts(_visible(role), log_repository.for_order, notification_repository.for_order)
    tiles = _tiles_by_key(body)

    assert tiles["confirmed"]["count"] == expected["confirmed"]
    assert tiles["date_only"]["count"] == expected["date_only"]
    assert tiles["at_risk_or_overdue"]["count"] == expected["at_risk_or_overdue"]
    assert tiles["at_risk_or_overdue"]["overdue"] == expected["overdue"]
    assert tiles["at_risk_or_overdue"]["atRisk"] == expected["at_risk"]
    if "unnotified" in tiles:
        assert tiles["unnotified"]["count"] == expected["unnotified"]


@pytest.mark.parametrize("role", PERSONAS)
def test_each_tile_equals_the_list_total_it_links_to(client, dashboard_client, role):
    """Criterion 3.4 and 4.1: tile and drill-through list use one predicate over the same set."""
    headers = headers_for(role)
    body = dashboard_client.get("/api/dashboard/delivery-appointments", headers=headers).json()
    for tile in body["tiles"]:
        listed = client.get(f"/api/orders?{tile['drillThrough']}&pageSize=100", headers=headers).json()
        assert listed["total"] == tile["count"], (role, tile["key"])
        assert listed["asOf"] == body["asOf"]


def test_audit_tile_is_omitted_for_roles_without_audit_permission(dashboard_client):
    body = dashboard_client.get(
        "/api/dashboard/delivery-appointments", headers=headers_for(RoleCode.SALES_CONSULTANT)
    ).json()
    assert [tile["key"] for tile in body["tiles"]] == ["confirmed", "date_only", "at_risk_or_overdue"]


def test_audit_tile_carries_the_notification_source_footnote(dashboard_client):
    body = dashboard_client.get(
        "/api/dashboard/delivery-appointments", headers=headers_for(RoleCode.OPERATIONS_SUPERVISOR)
    ).json()
    assert _tiles_by_key(body)["unnotified"]["footnote"] == "Based on customer notification records logged in VOMS."
    assert _tiles_by_key(body)["unnotified"]["footnote"] == UNNOTIFIED_FOOTNOTE


def test_drill_through_strings_name_each_appointment(dashboard_client):
    body = dashboard_client.get(
        "/api/dashboard/delivery-appointments", headers=headers_for(RoleCode.OPERATIONS_SUPERVISOR)
    ).json()
    for tile in body["tiles"]:
        assert tile["drillThrough"] == f"appointment={tile['key']}"


def test_as_of_is_the_shared_business_date(dashboard_client):
    body = dashboard_client.get(
        "/api/dashboard/delivery-appointments", headers=headers_for(RoleCode.SYSTEM_ADMIN)
    ).json()
    assert body["asOf"] == "2026-08-03"


def test_response_contains_no_customer_contact_details(dashboard_client):
    """Criterion 6.1: names, phones, emails and addresses never appear on the dashboard."""
    text = dashboard_client.get(
        "/api/dashboard/delivery-appointments", headers=headers_for(RoleCode.SYSTEM_ADMIN)
    ).text
    for order in STORE.orders:
        assert order.customer_name not in text
        assert order.customer_phone not in text
    assert "@" not in text


def test_dashboard_writes_nothing(dashboard_client, client):
    """Criterion 5.1: the dashboard and its drill-through leave orders, logs and notifications untouched."""

    def snapshot():
        return (
            [order.model_dump() for order in STORE.orders],
            {order.order_id: len(STORE.logs(order.order_id)) for order in STORE.orders},
            {order.order_id: len(STORE.notifications(order.order_id)) for order in STORE.orders},
        )

    before = snapshot()
    headers = headers_for(RoleCode.SYSTEM_ADMIN)
    dashboard_client.get("/api/dashboard/delivery-appointments", headers=headers)
    client.get(f"/api/orders?appointment=unnotified&pageSize=100", headers=headers)
    assert snapshot() == before


def test_empty_scope_shows_zero_counts_and_the_message():
    identity = Identity(
        user_id="NOBODY-1",
        name="Nobody Assigned",
        role=RoleCode.DELIVERY_ADVISOR,
        store_id="ST-SHA-01",
        store_name="Shanghai Pudong Delivery Center",
        region="APAC East",
    )
    summary = delivery_dashboard_service.summary(identity)
    assert summary.empty_message == EMPTY_SCOPE_MESSAGE
    assert all(tile.count == 0 for tile in summary.tiles)
