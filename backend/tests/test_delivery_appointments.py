"""Delivery-appointment predicates and the order-list appointment filter (WI-002 2.1-2.5, 3.1, 3.3, 7.x)."""

from __future__ import annotations

from app.domain.enums import OrderStatus, RoleCode
from app.domain.models import DeliveryWindow, NotificationRecord, OperationLog, OrderRecord
from app.domain.state_machine import PENDING_DELIVERY_STATUSES
from app.repositories.store import STORE
from app.services.delivery_appointments import (
    AT_RISK_OR_OVERDUE,
    CONFIRMED,
    DATE_ONLY,
    UNNOTIFIED,
    is_at_risk,
    is_confirmed,
    is_date_only,
    is_overdue,
    is_unnotified_reschedule,
)
from tests.conftest import headers_for

WINDOW = DeliveryWindow(
    start_at="2026-08-12T09:00+08:00", end_at="2026-08-12T11:00+08:00", store_timezone="Asia/Shanghai"
)


def _pending_order(status: OrderStatus = OrderStatus.IN_TRANSIT) -> OrderRecord:
    """Any seeded order, reshaped to the status and date under test. Store resets after each test."""
    order = next(o for o in STORE.orders if o.order_status is not OrderStatus.DELIVERED)
    order.order_status = status
    order.delivery_window = None
    order.estimated_delivery_date = "2026-08-20"
    return order


def _log(order: OrderRecord, field: str, old: str | None, at: str) -> OperationLog:
    return OperationLog(
        log_id="LOG-TEST-01", order_id=order.order_id, operator_id="U", operator_name="Tester",
        operator_role="DELIVERY_ADVISOR", operation_type="DELIVERY_DATE_CHANGED",
        field_name=field, old_value=old, new_value="x", operated_at=at, ip="10.0.0.1",
    )


def _notice(order: OrderRecord, sent_at: str) -> NotificationRecord:
    return NotificationRecord(
        record_id="N-1", order_id=order.order_id, change_id="C-1", channel="EMAIL",
        sent_at=sent_at, content="changed", retained_until="2029-08-03T10:00:00Z",
    )


# --- 2.1 and 2.2: confirmed and date-only ---------------------------------------------------


def test_in_transit_order_with_a_window_is_confirmed():
    order = _pending_order(OrderStatus.IN_TRANSIT)
    order.delivery_window = WINDOW
    assert is_confirmed(order)
    assert not is_date_only(order)


def test_delivered_order_with_a_window_is_not_confirmed():
    order = _pending_order(OrderStatus.DELIVERED)
    order.delivery_window = WINDOW
    assert not is_confirmed(order)


def test_locked_order_with_a_date_and_no_window_is_date_only():
    order = _pending_order(OrderStatus.LOCKED)
    order.estimated_delivery_date = "2026-09-14"
    assert is_date_only(order)


def test_order_with_no_date_is_neither_date_only_nor_at_risk():
    order = _pending_order(OrderStatus.LOCKED)
    order.estimated_delivery_date = None
    assert not is_date_only(order)
    assert not is_at_risk(order)


# --- 2.3: at-risk and overdue ---------------------------------------------------------------


def test_overdue_applies_even_with_a_window():
    order = _pending_order(OrderStatus.IN_TRANSIT)
    order.estimated_delivery_date = "2026-08-02"
    order.delivery_window = WINDOW
    assert is_overdue(order)


def test_window_on_the_business_date_is_not_overdue_and_not_at_risk():
    order = _pending_order(OrderStatus.IN_TRANSIT)
    order.estimated_delivery_date = "2026-08-05"
    order.delivery_window = WINDOW
    assert not is_overdue(order)
    assert not is_at_risk(order)


def test_at_risk_boundaries_are_the_business_date_through_plus_six():
    order = _pending_order(OrderStatus.LOCKED)
    order.estimated_delivery_date = "2026-08-09"  # business date + 6
    assert is_at_risk(order)
    order.estimated_delivery_date = "2026-08-10"  # business date + 7
    assert not is_at_risk(order)


def test_status_outside_the_pending_population_is_never_at_risk_or_overdue():
    order = _pending_order(OrderStatus.DEPOSITED)
    order.estimated_delivery_date = "2026-08-01"
    assert not is_overdue(order)
    assert not is_at_risk(order)


# --- 2.4 and 2.5: unnotified reschedules ----------------------------------------------------


def test_a_date_change_with_no_notification_is_unnotified():
    order = _pending_order(OrderStatus.LOCKED)
    logs = [_log(order, "estimatedDeliveryDate", "2026-08-10", "2026-08-03T20:00:00")]
    assert is_unnotified_reschedule(order, logs, [])


def test_a_notification_with_the_same_timestamp_counts_as_notified():
    order = _pending_order(OrderStatus.LOCKED)
    logs = [_log(order, "estimatedDeliveryDate", "2026-08-10", "2026-08-03T20:00:00")]
    assert not is_unnotified_reschedule(order, logs, [_notice(order, "2026-08-03T20:00:00")])


def test_a_notification_with_a_different_timestamp_does_not_count():
    order = _pending_order(OrderStatus.LOCKED)
    logs = [_log(order, "estimatedDeliveryDate", "2026-08-10", "2026-08-03T20:00:00")]
    assert is_unnotified_reschedule(order, logs, [_notice(order, "2026-08-03T20:00:01")])


def test_first_window_assignment_and_initial_pushes_are_not_reschedules():
    order = _pending_order(OrderStatus.LOCKED)
    logs = [
        _log(order, "deliveryWindow", None, "2026-08-03T20:00:00"),
        _log(order, "estimatedDeliveryDate", None, "2026-08-03T20:01:00"),
    ]
    assert not is_unnotified_reschedule(order, logs, [])


def test_order_with_no_reschedule_record_is_not_counted():
    order = _pending_order(OrderStatus.LOCKED)
    assert not is_unnotified_reschedule(order, [], [])


# --- list filter, API behaviour -------------------------------------------------------------


def test_unknown_appointment_is_a_400(client):
    response = client.get("/api/orders?appointment=nope", headers=headers_for(RoleCode.OPERATIONS_SUPERVISOR))
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "UNKNOWN_APPOINTMENT"


def test_unnotified_filter_is_refused_without_audit_permission(client):
    response = client.get(f"/api/orders?appointment={UNNOTIFIED}", headers=headers_for(RoleCode.SALES_CONSULTANT))
    assert response.status_code == 403
    assert "items" not in response.json()


def test_list_response_carries_as_of_and_badge_flags(client):
    body = client.get("/api/orders?pageSize=100", headers=headers_for(RoleCode.OPERATIONS_SUPERVISOR)).json()
    assert body["asOf"] == "2026-08-03"
    for item in body["items"]:
        assert isinstance(item["overdue"], bool)
        assert isinstance(item["atRisk"], bool)
        assert not (item["overdue"] and item["atRisk"])


def test_list_confirmed_total_equals_the_windowed_pending_orders_in_scope(client):
    """The supervisor sees one store; the list total must be that store's windowed pending orders."""
    headers = headers_for(RoleCode.OPERATIONS_SUPERVISOR)
    listed = client.get(f"/api/orders?appointment={CONFIRMED}&pageSize=100", headers=headers).json()
    in_scope = [
        o for o in STORE.orders
        if o.store_id == "ST-SHA-01"
        and o.delivery_window is not None
        and o.order_status in PENDING_DELIVERY_STATUSES
    ]
    assert listed["total"] == len(in_scope)
    assert listed["total"] > 0
