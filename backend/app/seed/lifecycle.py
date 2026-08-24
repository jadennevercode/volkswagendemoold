"""Status-derived facts for a seeded order.

Which fields are populated is decided entirely by the order's lifecycle stage —
that is what makes the seed data believable and what PRD §11.2 asks for
("no VIN before the car leaves the line, no insurer when insurance was not
bought"). Deriving instead of randomising also means `validate_order_invariants`
can never fail for a reason a human would have to debug.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, timedelta
from random import Random

from app.domain.enums import LogisticsStatus, OrderStatus, ProductionStatus
from app.domain.state_machine import DELIVERED_STATUSES, reached
from app.seed.catalog import LOGISTICS_HUBS, PLANT_LOCATIONS, StoreDef

DEMO_TODAY = "2026-08-03"

# Delivery-date window per status, as day offsets from DEMO_TODAY. An order in
# production is months out; one already completed was delivered weeks ago.
ETA_WINDOWS: dict[OrderStatus, tuple[int, int]] = {
    OrderStatus.LOCKED: (35, 82),
    OrderStatus.IN_PRODUCTION: (21, 56),
    OrderStatus.OFF_LINE: (12, 34),
    OrderStatus.IN_TRANSIT: (4, 22),
    OrderStatus.READY_FOR_DELIVERY: (-6, 13),
    OrderStatus.DELIVERED: (-31, -2),
    OrderStatus.COMPLETED: (-78, -26),
}

# The shortest plausible gap between taking an order and promising a car.
MIN_LEAD_DAYS = 21

PRODUCTION_STATUS_BY_ORDER_STATUS: dict[OrderStatus, ProductionStatus] = {
    OrderStatus.DRAFT: ProductionStatus.NOT_SCHEDULED,
    OrderStatus.DEPOSITED: ProductionStatus.NOT_SCHEDULED,
    OrderStatus.CANCELLED: ProductionStatus.NOT_SCHEDULED,
    OrderStatus.LOCKED: ProductionStatus.SCHEDULED,
    OrderStatus.IN_PRODUCTION: ProductionStatus.IN_PRODUCTION,
}

VIN_PREFIXES: dict[str, str] = {"CN": "LSVAU2180", "DE": "WVWZZZ3CZ"}
VIN_YEAR_CHAR = "S"  # WMI year code for 2026 under the ISO 3779 cycle.


def to_date(iso: str) -> date:
    return date.fromisoformat(iso)


def shift(iso: str, days: int) -> str:
    return (to_date(iso) + timedelta(days=days)).isoformat()


def clamp(iso: str, earliest: str | None = None, latest: str | None = None) -> str:
    if earliest and iso < earliest:
        return earliest
    if latest and iso > latest:
        return latest
    return iso


@dataclass(frozen=True)
class LifecycleFacts:
    """The subset of order fields that follow mechanically from `order_status`."""

    production_status: ProductionStatus
    logistics_status: LogisticsStatus
    estimated_delivery_date: str | None
    estimated_arrival_date: str | None
    actual_delivery_date: str | None
    off_line_date: str | None
    vin: str | None
    logistics_location: str | None


def _production_status(status: OrderStatus) -> ProductionStatus:
    return PRODUCTION_STATUS_BY_ORDER_STATUS.get(status, ProductionStatus.OFF_LINE)


def _logistics_status(status: OrderStatus) -> LogisticsStatus:
    if status is OrderStatus.IN_TRANSIT:
        return LogisticsStatus.IN_TRANSIT
    if status is OrderStatus.READY_FOR_DELIVERY or status in DELIVERED_STATUSES:
        return LogisticsStatus.ARRIVED
    return LogisticsStatus.NOT_SHIPPED


def _estimated_delivery_date(status: OrderStatus, order_date: str, rng: Random) -> str | None:
    # PRD §7.2 R1 — APS pushes the first estimate only once the order is LOCKED,
    # so anything earlier legitimately has no delivery date at all.
    window = ETA_WINDOWS.get(status)
    if window is None:
        return None
    raw = shift(DEMO_TODAY, rng.randint(*window))
    return clamp(raw, earliest=shift(order_date, MIN_LEAD_DAYS))


def _build_vin(store: StoreDef, rng: Random) -> str:
    prefix = VIN_PREFIXES.get(store.locale, VIN_PREFIXES["DE"])
    return f"{prefix}{VIN_YEAR_CHAR}{rng.randint(0, 9_999_999):07d}"


def _logistics_location(status: OrderStatus, store: StoreDef, rng: Random) -> str | None:
    if status is OrderStatus.IN_TRANSIT:
        return rng.choice(LOGISTICS_HUBS[store.store_id])
    if status is OrderStatus.READY_FOR_DELIVERY or status in DELIVERED_STATUSES:
        return store.name
    return None


def derive(status: OrderStatus, order_date: str, store: StoreDef, rng: Random) -> LifecycleFacts:
    """Compute every status-dependent field for one order."""
    eta = _estimated_delivery_date(status, order_date, rng)
    has_vehicle = reached(status, OrderStatus.OFF_LINE)

    off_line_date = None
    estimated_arrival = None
    if eta and reached(status, OrderStatus.IN_PRODUCTION):
        estimated_arrival = clamp(shift(eta, -rng.randint(2, 7)), earliest=order_date)
    if has_vehicle and eta:
        off_line_date = clamp(
            shift(eta, -rng.randint(12, 38)), earliest=shift(order_date, 14), latest=DEMO_TODAY
        )

    actual_delivery = None
    if status in DELIVERED_STATUSES and eta:
        # Real handovers slip a day or two either side of the promise; they can
        # never be in the future relative to the demo's "now".
        actual_delivery = clamp(shift(eta, rng.randint(-3, 6)), latest=DEMO_TODAY)

    return LifecycleFacts(
        production_status=_production_status(status),
        logistics_status=_logistics_status(status),
        estimated_delivery_date=eta,
        estimated_arrival_date=estimated_arrival,
        actual_delivery_date=actual_delivery,
        off_line_date=off_line_date,
        vin=_build_vin(store, rng) if has_vehicle else None,
        logistics_location=_logistics_location(status, store, rng),
    )


def plant_for(store: StoreDef) -> str:
    return PLANT_LOCATIONS[store.locale]
