"""Order state machine and cross-field invariants (PRD §7.1).

The transition graph is data, not `if` chains, so the seed generator and the API
validate against the *same* table. Anything that disagrees with this module is
the thing that is wrong.
"""

from __future__ import annotations

from app.domain.enums import LogisticsStatus, OrderStatus, ProductionStatus
from app.domain.models import OrderRecord

# PRD §7.1. Cancellation is reachable from the three pre-production states only:
# once a car is physically being built the order goes through the separate
# "Changes & Refunds" process, which is out of scope for V1.0.
TRANSITIONS: dict[OrderStatus, frozenset[OrderStatus]] = {
    OrderStatus.DRAFT: frozenset({OrderStatus.DEPOSITED, OrderStatus.CANCELLED}),
    OrderStatus.DEPOSITED: frozenset({OrderStatus.LOCKED, OrderStatus.CANCELLED}),
    OrderStatus.LOCKED: frozenset({OrderStatus.IN_PRODUCTION, OrderStatus.CANCELLED}),
    OrderStatus.IN_PRODUCTION: frozenset({OrderStatus.OFF_LINE}),
    OrderStatus.OFF_LINE: frozenset({OrderStatus.IN_TRANSIT}),
    OrderStatus.IN_TRANSIT: frozenset({OrderStatus.READY_FOR_DELIVERY}),
    OrderStatus.READY_FOR_DELIVERY: frozenset({OrderStatus.DELIVERED}),
    OrderStatus.DELIVERED: frozenset({OrderStatus.COMPLETED}),
    OrderStatus.COMPLETED: frozenset(),
    OrderStatus.CANCELLED: frozenset(),
}

# Linear ordering of the happy path, used for "at or after" style questions.
LIFECYCLE_ORDER: tuple[OrderStatus, ...] = (
    OrderStatus.DRAFT,
    OrderStatus.DEPOSITED,
    OrderStatus.LOCKED,
    OrderStatus.IN_PRODUCTION,
    OrderStatus.OFF_LINE,
    OrderStatus.IN_TRANSIT,
    OrderStatus.READY_FOR_DELIVERY,
    OrderStatus.DELIVERED,
    OrderStatus.COMPLETED,
)

# §7.1 constraint 1 — configuration is frozen from LOCKED onwards.
CONFIG_FROZEN_STATUSES: frozenset[OrderStatus] = frozenset(
    LIFECYCLE_ORDER[LIFECYCLE_ORDER.index(OrderStatus.LOCKED) :]
)

# §7.1 constraint 2 — a VIN must exist once the car has left the line.
VIN_REQUIRED_STATUSES: frozenset[OrderStatus] = frozenset(
    LIFECYCLE_ORDER[LIFECYCLE_ORDER.index(OrderStatus.OFF_LINE) :]
)

# §7.1 constraint 3 / §7.2 R5 — terminal states accept remarks and nothing else.
READ_ONLY_STATUSES: frozenset[OrderStatus] = frozenset(
    {OrderStatus.DELIVERED, OrderStatus.COMPLETED, OrderStatus.CANCELLED}
)

# Only these carry a real delivery commitment worth chasing (PRD §5.1.2).
PENDING_DELIVERY_STATUSES: frozenset[OrderStatus] = frozenset(
    {
        OrderStatus.LOCKED,
        OrderStatus.IN_PRODUCTION,
        OrderStatus.OFF_LINE,
        OrderStatus.IN_TRANSIT,
        OrderStatus.READY_FOR_DELIVERY,
    }
)

DELIVERED_STATUSES: frozenset[OrderStatus] = frozenset(
    {OrderStatus.DELIVERED, OrderStatus.COMPLETED}
)


def can_transition(from_status: OrderStatus, to_status: OrderStatus) -> bool:
    """True when `from_status → to_status` is a legal edge of PRD §7.1."""
    return to_status in TRANSITIONS.get(from_status, frozenset())


def is_config_frozen(status: OrderStatus) -> bool:
    """Vehicle configuration may no longer be edited (§7.1 constraint 1)."""
    return status in CONFIG_FROZEN_STATUSES


def is_read_only(status: OrderStatus) -> bool:
    """Only remarks may still be appended (§7.1 constraint 3, §7.2 R5)."""
    return status in READ_ONLY_STATUSES


def reached(status: OrderStatus, milestone: OrderStatus) -> bool:
    """True when `status` sits at or beyond `milestone` on the happy path.

    Cancelled orders never "reach" anything — they left the path.
    """
    if status is OrderStatus.CANCELLED or milestone is OrderStatus.CANCELLED:
        return False
    return LIFECYCLE_ORDER.index(status) >= LIFECYCLE_ORDER.index(milestone)


def validate_order_invariants(order: OrderRecord) -> tuple[str, ...]:
    """Return every §7.1 / §11.2 invariant the order violates.

    Returning the full list rather than raising on the first problem means a bad
    seed run reports everything at once instead of one field per re-run.
    """
    violations: list[str] = []
    violations.extend(_vin_violations(order))
    violations.extend(_date_violations(order))
    violations.extend(_optional_field_violations(order))
    violations.extend(_status_consistency_violations(order))
    return tuple(violations)


def _vin_violations(order: OrderRecord) -> list[str]:
    requires_vin = order.order_status in VIN_REQUIRED_STATUSES
    if requires_vin and not order.vin:
        return [f"{order.order_no}: status {order.order_status.value} requires a VIN"]
    if not requires_vin and order.vin:
        return [f"{order.order_no}: VIN assigned before OFF_LINE"]
    return []


def _date_violations(order: OrderRecord) -> list[str]:
    violations: list[str] = []
    has_off_line_date = order.off_line_date is not None
    if has_off_line_date != (order.order_status in VIN_REQUIRED_STATUSES):
        violations.append(f"{order.order_no}: offLineDate inconsistent with status")
    is_delivered = order.order_status in DELIVERED_STATUSES
    if (order.actual_delivery_date is not None) != is_delivered:
        violations.append(f"{order.order_no}: actualDeliveryDate inconsistent with status")
    return violations


def _optional_field_violations(order: OrderRecord) -> list[str]:
    violations: list[str] = []
    if order.insurance_flag != (order.insurance_provider is not None):
        violations.append(f"{order.order_no}: insuranceProvider inconsistent with flag")
    is_installment = order.payment_method.value == "INSTALLMENT"
    if is_installment != (order.finance_plan_code is not None):
        violations.append(f"{order.order_no}: financePlanCode inconsistent with method")
    return violations


def _status_consistency_violations(order: OrderRecord) -> list[str]:
    """Production and logistics sub-states must agree with the master status."""
    violations: list[str] = []
    if order.order_status in VIN_REQUIRED_STATUSES:
        if order.production_status is not ProductionStatus.OFF_LINE:
            violations.append(f"{order.order_no}: productionStatus should be OFF_LINE")
    if order.order_status is OrderStatus.IN_TRANSIT:
        if order.logistics_status is not LogisticsStatus.IN_TRANSIT:
            violations.append(f"{order.order_no}: logisticsStatus should be IN_TRANSIT")
    if order.order_status in DELIVERED_STATUSES or order.order_status is OrderStatus.READY_FOR_DELIVERY:
        if order.logistics_status is not LogisticsStatus.ARRIVED:
            violations.append(f"{order.order_no}: logisticsStatus should be ARRIVED")
    return violations
