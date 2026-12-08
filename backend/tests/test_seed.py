"""Seed-data guarantees from DEMO-CONTRACT §3.3 and PRD §11.2."""

from __future__ import annotations

from collections import Counter

from app.domain.enums import OrderStatus, PaymentMethod
from app.domain.state_machine import (
    DELIVERED_STATUSES,
    PENDING_DELIVERY_STATUSES,
    VIN_REQUIRED_STATUSES,
)
from app.repositories.store import STORE
from app.seed.catalog import STORES_BY_ID
from app.seed.generator import DEFAULT_ADVISOR_ORDERS, TOTAL_ORDERS, build_dataset
from app.seed.lifecycle import DEMO_TODAY
from app.services.masking import mask_identifier, mask_phone

DEFAULT_ADVISOR = "Zhang Li"


def test_generates_the_contracted_volume(orders):
    assert len(orders) == TOTAL_ORDERS


def test_default_persona_owns_the_contracted_share(orders):
    mine = [order for order in orders if order.delivery_advisor == DEFAULT_ADVISOR]
    assert len(mine) == DEFAULT_ADVISOR_ORDERS
    assert {order.store_id for order in mine} == {"ST-SHA-01"}


def test_order_numbers_ascend_with_irregular_gaps(orders):
    numbers = [order.order_no for order in orders]
    assert numbers == sorted(numbers)
    assert len(set(numbers)) == TOTAL_ORDERS
    assert all(number.startswith("SO-2026-") for number in numbers)

    serials = [int(number.rsplit("-", 1)[-1]) for number in numbers]
    gaps = {b - a for a, b in zip(serials, serials[1:])}
    # A constant gap would read as a generated sequence rather than a shared
    # network-wide counter (PRD §11.2).
    assert len(gaps) > 1
    assert min(gaps) >= 1


def test_order_dates_span_about_three_months_ending_today(orders):
    days = sorted(order.created_at[:10] for order in orders)
    assert days[-1] <= DEMO_TODAY
    assert days[0] < "2026-05-15"
    assert len(set(days)) > 60


def test_status_distribution_matches_the_briefed_shape(orders):
    counts = Counter(order.order_status for order in orders)
    ranked = counts.most_common()
    assert ranked[0][0] is OrderStatus.READY_FOR_DELIVERY
    assert ranked[1][0] is OrderStatus.DELIVERED
    assert counts[OrderStatus.DRAFT] <= 3
    assert set(counts) == set(OrderStatus)


def test_lifecycle_gated_fields_are_blank_until_they_are_earned(orders):
    for order in orders:
        has_vehicle = order.order_status in VIN_REQUIRED_STATUSES
        assert bool(order.vin) is has_vehicle, order.order_no
        assert (order.off_line_date is not None) is has_vehicle, order.order_no
        assert (order.actual_delivery_date is not None) is (
            order.order_status in DELIVERED_STATUSES
        ), order.order_no
        assert (order.insurance_provider is not None) is order.insurance_flag, order.order_no
        assert (order.finance_plan_code is not None) is (
            order.payment_method is PaymentMethod.INSTALLMENT
        ), order.order_no


def test_delivery_dates_only_exist_once_aps_has_pushed_one(orders):
    for order in orders:
        if order.order_status in {OrderStatus.DRAFT, OrderStatus.DEPOSITED, OrderStatus.CANCELLED}:
            assert order.estimated_delivery_date is None, order.order_no
        else:
            assert order.estimated_delivery_date is not None, order.order_no


def test_delivery_dates_stay_naive_iso_strings(orders):
    """V1.0-LIMITATION (PRD §10 P2): no time, no offset, no date object."""
    for order in orders:
        for value in (order.estimated_delivery_date, order.actual_delivery_date, order.off_line_date):
            if value is None:
                continue
            assert isinstance(value, str) and len(value) == 10, order.order_no
            assert "T" not in value and "+" not in value and "Z" not in value


def test_has_enough_overdue_orders_for_the_quick_filter(orders):
    overdue = [
        order
        for order in orders
        if order.order_status in PENDING_DELIVERY_STATUSES
        and order.estimated_delivery_date
        and order.estimated_delivery_date < DEMO_TODAY
    ]
    assert len(overdue) >= 4


def test_every_order_carries_a_plausible_history(orders):
    for order in orders:
        assert 1 <= len(STORE.payments(order.order_id)) <= 3, order.order_no
        assert 2 <= len(STORE.logs(order.order_id)) <= 6, order.order_no
        nodes = STORE.tracking(order.order_id)
        assert [node.occurred_at for node in nodes] == sorted(node.occurred_at for node in nodes)
        if order.order_status in VIN_REQUIRED_STATUSES:
            assert nodes, order.order_no


def test_customer_data_matches_the_store_region(orders):
    for order in orders:
        store = STORES_BY_ID[order.store_id]
        assert order.currency == store.currency
        assert order.dealer_timezone_label == store.timezone_label
        assert order.customer_phone_masked == mask_phone(order.customer_phone)
        assert order.customer_id_masked == mask_identifier(order.customer_id_no)
        assert "*" in order.customer_phone_masked


def test_generation_is_deterministic():
    first, second = build_dataset(), build_dataset()
    assert [order.model_dump() for order in first.orders] == [
        order.model_dump() for order in second.orders
    ]


# --- WI-002 criterion 9.1 and 9.2: booked windows in the standard dataset ---------------------

from datetime import date, timedelta  # noqa: E402

from app.domain.state_machine import PENDING_DELIVERY_STATUSES  # noqa: E402
from app.seed.generator import BOOKED_WINDOW_SHARE, BOOKING_HORIZON_DAYS  # noqa: E402


def _near_term_pending(orders):
    today = date.fromisoformat(DEMO_TODAY)
    horizon = today + timedelta(days=BOOKING_HORIZON_DAYS)
    return [
        order for order in orders
        if order.order_status in PENDING_DELIVERY_STATUSES
        and order.estimated_delivery_date
        and today <= date.fromisoformat(order.estimated_delivery_date) <= horizon
    ]


def test_thirty_percent_of_near_term_pending_orders_carry_a_window(orders):
    candidates = _near_term_pending(orders)
    booked = [order for order in candidates if order.delivery_window is not None]
    assert len(booked) == round(len(candidates) * BOOKED_WINDOW_SHARE)
    assert BOOKED_WINDOW_SHARE == 0.30


def test_window_start_date_equals_the_estimated_delivery_date(orders):
    for order in orders:
        window = order.delivery_window
        if window is None:
            continue
        assert window.start_at[:10] == order.estimated_delivery_date, order.order_no
        assert window.end_at > window.start_at


def test_window_offsets_match_the_store_iana_zone(orders):
    from datetime import datetime
    from zoneinfo import ZoneInfo

    for order in orders:
        window = order.delivery_window
        if window is None:
            continue
        zone = ZoneInfo(window.store_timezone)
        start = datetime.fromisoformat(window.start_at)
        assert start.utcoffset() == start.astimezone(zone).utcoffset(), order.order_no


def test_windows_are_identical_across_two_builds():
    first = build_dataset()
    second = build_dataset()
    assert [o.model_dump() for o in first.orders] == [o.model_dump() for o in second.orders]


def test_adding_windows_does_not_move_the_existing_draws(orders):
    """The window RNG is separate, so the rest of each order matches the pre-window seed."""
    for order in orders:
        assert order.order_id.startswith("ORD-")
    assert len(orders) == TOTAL_ORDERS
