"""Delivery-appointment populations (WI-002 criteria 2.1–2.5).

This module is the one place where the five delivery-appointment populations and
the unnotified-reschedule rule are defined. The dashboard tiles, the order-list
`appointment` filter and the row badges all call these functions (criteria 3.4
and 7.3), so a tile and the list it opens cannot disagree.

Every predicate is pure: it reads one order and, for the reschedule rule, that
order's logs and notification records. Nothing here writes.
"""

from __future__ import annotations

from collections.abc import Callable, Sequence
from http import HTTPStatus

from app.domain.errors import ApiError
from app.domain.models import NotificationRecord, OperationLog, OrderRecord
from app.domain.state_machine import PENDING_DELIVERY_STATUSES
from app.seed.lifecycle import DEMO_TODAY, shift

CONFIRMED = "confirmed"
DATE_ONLY = "date_only"
AT_RISK_OR_OVERDUE = "at_risk_or_overdue"
UNNOTIFIED = "unnotified"
APPOINTMENT_CODES: tuple[str, ...] = (CONFIRMED, DATE_ONLY, AT_RISK_OR_OVERDUE, UNNOTIFIED)

# Criterion 2.3: "from the business date to the business date plus 6 days inclusive".
AT_RISK_WINDOW_DAYS = 6
# Criterion 2.4: the audit fields that record a delivery-date or window change.
RESCHEDULE_FIELDS = frozenset({"estimatedDeliveryDate", "deliveryWindow"})

OrderPredicate = Callable[[OrderRecord], bool]
LogsFor = Callable[[str], Sequence[OperationLog]]
NotificationsFor = Callable[[str], Sequence[NotificationRecord]]


class UnknownAppointment(ApiError):
    status_code = HTTPStatus.BAD_REQUEST
    code = "UNKNOWN_APPOINTMENT"


def parse_appointment(value: str | None) -> str | None:
    """Empty means no appointment filter. Anything else must be a known code."""
    if not value:
        return None
    if value not in APPOINTMENT_CODES:
        raise UnknownAppointment(
            f"appointment must be one of {', '.join(APPOINTMENT_CODES)}; got '{value}'."
        )
    return value


def is_pending(order: OrderRecord) -> bool:
    return order.order_status in PENDING_DELIVERY_STATUSES


def is_confirmed(order: OrderRecord) -> bool:
    """Criterion 2.1: pending, with a delivery window agreed with the customer."""
    return is_pending(order) and order.delivery_window is not None


def is_date_only(order: OrderRecord) -> bool:
    """Criterion 2.2: pending, with an estimated date and no delivery window."""
    return (
        is_pending(order)
        and order.delivery_window is None
        and order.estimated_delivery_date is not None
    )


def is_overdue(order: OrderRecord) -> bool:
    """Criterion 2.3, first clause: the estimated date is before the business date.

    Applies whether or not the order has a window.
    """
    eta = order.estimated_delivery_date
    return is_pending(order) and eta is not None and eta < DEMO_TODAY


def is_at_risk(order: OrderRecord) -> bool:
    """Criterion 2.3, second clause: due within six days and no window yet."""
    eta = order.estimated_delivery_date
    return (
        is_pending(order)
        and order.delivery_window is None
        and eta is not None
        and DEMO_TODAY <= eta <= shift(DEMO_TODAY, AT_RISK_WINDOW_DAYS)
    )


def is_at_risk_or_overdue(order: OrderRecord) -> bool:
    """The union of the two clauses. They cannot overlap, so counts add up."""
    return is_overdue(order) or is_at_risk(order)


def latest_reschedule(logs: Sequence[OperationLog]) -> OperationLog | None:
    """Criterion 2.4: a change with a recorded old value.

    The first window assignment (no old window) and initial system pushes (no old
    date) carry no old value, so they are not reschedules.
    """
    reschedules = [
        log
        for log in logs
        if log.field_name in RESCHEDULE_FIELDS and log.old_value is not None
    ]
    return max(reschedules, key=lambda log: log.operated_at, default=None)


def is_unnotified_reschedule(
    order: OrderRecord,
    logs: Sequence[OperationLog],
    notifications: Sequence[NotificationRecord],
) -> bool:
    """Criteria 2.4 and 2.5.

    The order's latest reschedule has no notification for the same order with the
    same timestamp. Orders with no reschedule are never counted.
    """
    if not is_pending(order):
        return False
    latest = latest_reschedule(logs)
    if latest is None:
        return False
    return not any(record.sent_at == latest.operated_at for record in notifications)


_SIMPLE_PREDICATES: dict[str, OrderPredicate] = {
    CONFIRMED: is_confirmed,
    DATE_ONLY: is_date_only,
    AT_RISK_OR_OVERDUE: is_at_risk_or_overdue,
}


def appointment_predicate(
    code: str,
    logs_for: LogsFor,
    notifications_for: NotificationsFor,
) -> OrderPredicate:
    """The predicate for one appointment code.

    `logs_for` and `notifications_for` are only consulted for the unnotified code,
    so the other three never touch the audit or notification stores.
    """
    if code == UNNOTIFIED:
        return lambda order: is_unnotified_reschedule(
            order, logs_for(order.order_id), notifications_for(order.order_id)
        )
    return _SIMPLE_PREDICATES[code]
