"""PRD §7.1 — transition graph and cross-field invariants."""

from __future__ import annotations

import pytest

from app.domain.enums import OrderStatus, ProductionStatus
from app.domain.state_machine import (
    can_transition,
    is_config_frozen,
    is_read_only,
    reached,
    validate_order_invariants,
)
from app.repositories.store import STORE


@pytest.mark.parametrize(
    ("source", "target"),
    [
        (OrderStatus.DRAFT, OrderStatus.DEPOSITED),
        (OrderStatus.DEPOSITED, OrderStatus.LOCKED),
        (OrderStatus.LOCKED, OrderStatus.IN_PRODUCTION),
        (OrderStatus.IN_PRODUCTION, OrderStatus.OFF_LINE),
        (OrderStatus.OFF_LINE, OrderStatus.IN_TRANSIT),
        (OrderStatus.IN_TRANSIT, OrderStatus.READY_FOR_DELIVERY),
        (OrderStatus.READY_FOR_DELIVERY, OrderStatus.DELIVERED),
        (OrderStatus.DELIVERED, OrderStatus.COMPLETED),
        (OrderStatus.DEPOSITED, OrderStatus.CANCELLED),
        (OrderStatus.LOCKED, OrderStatus.CANCELLED),
    ],
)
def test_allows_every_edge_on_the_happy_path(source, target):
    assert can_transition(source, target)


@pytest.mark.parametrize(
    ("source", "target"),
    [
        (OrderStatus.DRAFT, OrderStatus.LOCKED),
        (OrderStatus.LOCKED, OrderStatus.DEPOSITED),
        (OrderStatus.IN_PRODUCTION, OrderStatus.CANCELLED),
        (OrderStatus.DELIVERED, OrderStatus.READY_FOR_DELIVERY),
        (OrderStatus.COMPLETED, OrderStatus.DELIVERED),
        (OrderStatus.CANCELLED, OrderStatus.DRAFT),
    ],
)
def test_rejects_skips_reversals_and_exits_from_terminal_states(source, target):
    assert not can_transition(source, target)


def test_configuration_freezes_from_locked_onwards():
    assert not is_config_frozen(OrderStatus.DEPOSITED)
    assert is_config_frozen(OrderStatus.LOCKED)
    assert is_config_frozen(OrderStatus.IN_TRANSIT)


def test_delivered_completed_and_cancelled_are_read_only():
    assert is_read_only(OrderStatus.DELIVERED)
    assert is_read_only(OrderStatus.COMPLETED)
    assert is_read_only(OrderStatus.CANCELLED)
    assert not is_read_only(OrderStatus.READY_FOR_DELIVERY)


def test_cancelled_orders_never_count_as_having_reached_a_milestone():
    assert reached(OrderStatus.OFF_LINE, OrderStatus.LOCKED)
    assert not reached(OrderStatus.CANCELLED, OrderStatus.LOCKED)


def _first_order_with(status: OrderStatus):
    return next(order for order in STORE.orders if order.order_status is status)


def test_seeded_orders_satisfy_every_invariant():
    assert not [problem for order in STORE.orders for problem in validate_order_invariants(order)]


def test_reports_a_vin_assigned_before_the_car_left_the_line():
    order = _first_order_with(OrderStatus.LOCKED).model_copy()
    order.vin = "LSVAU2180S0000001"
    assert any("VIN assigned before OFF_LINE" in problem for problem in validate_order_invariants(order))


def test_reports_a_missing_vin_after_off_line():
    order = _first_order_with(OrderStatus.OFF_LINE).model_copy()
    order.vin = None
    assert any("requires a VIN" in problem for problem in validate_order_invariants(order))


def test_reports_an_inconsistent_production_status():
    order = _first_order_with(OrderStatus.IN_TRANSIT).model_copy()
    order.production_status = ProductionStatus.SCHEDULED
    assert any("productionStatus" in problem for problem in validate_order_invariants(order))


def test_reports_an_insurer_recorded_without_the_insurance_flag():
    order = _first_order_with(OrderStatus.LOCKED).model_copy()
    order.insurance_flag = False
    order.insurance_provider = "Ping An"
    assert any("insuranceProvider" in problem for problem in validate_order_invariants(order))
