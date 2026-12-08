"""Independent oracle for the delivery-appointment counts (WI-002 criterion 9.3).

Written from the definitions in contract criteria 2.1 to 2.5, not from the
implementation. It must not import `app.services.delivery_appointments`,
`app.services.delivery_dashboard` or any predicate helper. It reads raw order,
log and notification records only.
"""

from __future__ import annotations

from datetime import date, timedelta

# Criterion 2.1 to 2.3: the Pending Delivery population, spelled out.
PENDING_STATUSES = frozenset(
    {"LOCKED", "IN_PRODUCTION", "OFF_LINE", "IN_TRANSIT", "READY_FOR_DELIVERY"}
)
BUSINESS_DATE = date(2026, 8, 3)
AT_RISK_DAYS = 6
RESCHEDULE_FIELD_NAMES = ("estimatedDeliveryDate", "deliveryWindow")


def _as_date(value: str | None) -> date | None:
    return date.fromisoformat(value) if value else None


def _is_unnotified(order, logs, notifications) -> bool:
    if order.order_status not in PENDING_STATUSES:
        return False
    reschedules = [
        log
        for log in logs
        if log.field_name in RESCHEDULE_FIELD_NAMES and log.old_value is not None
    ]
    if not reschedules:
        return False
    latest = max(reschedules, key=lambda log: log.operated_at)
    return all(record.sent_at != latest.operated_at for record in notifications)


def expected_counts(orders, logs_of, notifications_of) -> dict[str, int]:
    """Counts for the four tiles, plus the two numbers under the at-risk tile."""
    counts = {
        "confirmed": 0,
        "date_only": 0,
        "at_risk_or_overdue": 0,
        "overdue": 0,
        "at_risk": 0,
        "unnotified": 0,
    }
    last_at_risk_day = BUSINESS_DATE + timedelta(days=AT_RISK_DAYS)
    for order in orders:
        pending = order.order_status in PENDING_STATUSES
        eta = _as_date(order.estimated_delivery_date)
        has_window = order.delivery_window is not None

        if pending and has_window:
            counts["confirmed"] += 1
        if pending and not has_window and eta is not None:
            counts["date_only"] += 1

        overdue = pending and eta is not None and eta < BUSINESS_DATE
        at_risk = (
            pending
            and not has_window
            and eta is not None
            and BUSINESS_DATE <= eta <= last_at_risk_day
        )
        if overdue:
            counts["overdue"] += 1
        if at_risk:
            counts["at_risk"] += 1
        if overdue or at_risk:
            counts["at_risk_or_overdue"] += 1

        if _is_unnotified(order, logs_of(order.order_id), notifications_of(order.order_id)):
            counts["unnotified"] += 1
    return counts
