"""Search, sort and quick-filter logic for the order list (PRD §5.1).

Kept separate from `order_service` because it is pure: given a list of orders and
a query it returns a list of orders. No identity, no repository, no side effects
— scope has already been applied by the time anything here runs.
"""

from __future__ import annotations

from dataclasses import dataclass, field

from app.domain.enums import QuickFilter
from app.domain.models import OrderRecord
from app.domain.state_machine import DELIVERED_STATUSES, PENDING_DELIVERY_STATUSES
from app.seed.lifecycle import DEMO_TODAY, shift

PAGE_SIZES = (20, 50, 100)
DEFAULT_PAGE_SIZE = 20
THIS_WEEK_DAYS = 7
# Sortable columns, mapped to the record attribute they read.
SORT_FIELDS: dict[str, str] = {
    "orderNo": "order_no",
    "customerName": "customer_name",
    "modelName": "model_name",
    "orderStatus": "order_status",
    "estimatedDeliveryDate": "estimated_delivery_date",
    "dealerName": "dealer_name",
    "deliveryAdvisor": "delivery_advisor",
    "createdAt": "created_at",
}
DEFAULT_SORT_BY = "createdAt"
DEFAULT_SORT_DIR = "desc"


@dataclass(frozen=True)
class OrderQuery:
    """Every `GET /orders` parameter from DEMO-CONTRACT §4.1."""

    order_no: str | None = None
    customer_name: str | None = None
    customer_phone: str | None = None
    model_codes: tuple[str, ...] = ()
    statuses: tuple[str, ...] = ()
    store_id: str | None = None
    advisor_id: str | None = None
    ordered_from: str | None = None
    ordered_to: str | None = None
    eta_from: str | None = None
    eta_to: str | None = None
    quick_filter: QuickFilter = QuickFilter.ALL
    # WI-002 API-2: one of the delivery-appointment codes, or None for no appointment filter.
    appointment: str | None = None
    page: int = 1
    page_size: int = DEFAULT_PAGE_SIZE
    sort_by: str = DEFAULT_SORT_BY
    sort_dir: str = DEFAULT_SORT_DIR
    extra: dict[str, str] = field(default_factory=dict)


def _contains(haystack: str, needle: str | None) -> bool:
    return needle is None or needle.strip().lower() in haystack.lower()


def _phone_matches(order: OrderRecord, needle: str | None) -> bool:
    """Last-four search (PRD §5.1.1) runs against the raw stored digits."""
    if not needle:
        return True
    digits = "".join(char for char in needle if char.isdigit())
    if not digits:
        return False
    return digits in "".join(char for char in order.customer_phone if char.isdigit())


def matches(order: OrderRecord, query: OrderQuery) -> bool:
    """Apply every search-panel criterion except the quick filter."""
    if not _contains(order.order_no, query.order_no):
        return False
    if not _contains(order.customer_name, query.customer_name):
        return False
    if not _phone_matches(order, query.customer_phone):
        return False
    if query.model_codes and order.model_code not in query.model_codes:
        return False
    if query.statuses and order.order_status.value not in query.statuses:
        return False
    if query.store_id and order.store_id != query.store_id:
        return False
    if query.advisor_id and order.delivery_advisor != query.advisor_id:
        return False
    return _date_ranges_match(order, query)


def _date_ranges_match(order: OrderRecord, query: OrderQuery) -> bool:
    ordered_on = order.created_at[:10]
    if query.ordered_from and ordered_on < query.ordered_from:
        return False
    if query.ordered_to and ordered_on > query.ordered_to:
        return False
    eta = order.estimated_delivery_date
    if query.eta_from and (eta is None or eta < query.eta_from):
        return False
    if query.eta_to and (eta is None or eta > query.eta_to):
        return False
    return True


def _is_pending(order: OrderRecord) -> bool:
    return order.order_status in PENDING_DELIVERY_STATUSES


def _is_overdue(order: OrderRecord) -> bool:
    """Promised before today and still not handed over."""
    return (
        _is_pending(order)
        and order.estimated_delivery_date is not None
        and order.estimated_delivery_date < DEMO_TODAY
    )


def _is_this_week(order: OrderRecord) -> bool:
    eta = order.estimated_delivery_date
    if eta is None or order.order_status in DELIVERED_STATUSES:
        return False
    return DEMO_TODAY <= eta <= shift(DEMO_TODAY, THIS_WEEK_DAYS - 1)


def quick_filter_predicate(quick_filter: QuickFilter, actor_name: str):
    """`mine` is a *display* filter on top of scope, not a substitute for it."""
    predicates = {
        QuickFilter.ALL: lambda order: True,
        QuickFilter.PENDING_DELIVERY: _is_pending,
        QuickFilter.THIS_WEEK: _is_this_week,
        QuickFilter.OVERDUE: _is_overdue,
        QuickFilter.MINE: lambda order: order.delivery_advisor == actor_name,
    }
    return predicates[quick_filter]


def quick_filter_counts(orders: list[OrderRecord], actor_name: str) -> dict[str, int]:
    """Counts for the tab strip, over the searched set (PRD §5.1.2)."""
    return {
        member.value: sum(1 for order in orders if quick_filter_predicate(member, actor_name)(order))
        for member in QuickFilter
    }


def _sort_key(field_name: str):
    def key(order: OrderRecord):
        value = getattr(order, field_name)
        # Orders without a delivery date sort last in both directions rather
        # than blowing up on a None comparison.
        return (value is None, str(value) if value is not None else "")

    return key


def sort_orders(orders: list[OrderRecord], sort_by: str, sort_dir: str) -> list[OrderRecord]:
    field_name = SORT_FIELDS.get(sort_by, SORT_FIELDS[DEFAULT_SORT_BY])
    return sorted(orders, key=_sort_key(field_name), reverse=sort_dir.lower() != "asc")


def paginate(orders: list[OrderRecord], page: int, page_size: int) -> list[OrderRecord]:
    size = page_size if page_size in PAGE_SIZES else DEFAULT_PAGE_SIZE
    start = max(page - 1, 0) * size
    return orders[start : start + size]
