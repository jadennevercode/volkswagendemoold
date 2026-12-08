"""Deterministic seed generation for the VOMS demo (PRD §11.2).

Determinism matters more than realism here: the same 260 orders must appear on
every machine, in every screenshot and in every E2E run. Hence one fixed
`Random(SEED)` drawn from in a fixed order, and a fixed `DEMO_TODAY` rather than
`date.today()` — data that quietly changes at midnight is not demoable.

Volume and shape come from DEMO-CONTRACT §3.3 and PRD §11.2:
260 orders, 72 of them Zhang Li's, order numbers ascending with irregular gaps,
three months of order dates, and a status mix weighted towards Ready for
Delivery. Every rule is asserted at the bottom of this module, so a generator
that drifts fails at import instead of on stage.
"""

from __future__ import annotations

from datetime import date, datetime, time, timedelta
from dataclasses import dataclass, field
from random import Random
from zoneinfo import ZoneInfo

from app.domain.enums import OrderStatus, OrderType, PaymentMethod, SourceChannel
from app.domain.models import (
    DeliveryWindow,
    OperationLog,
    OptionPackage,
    OrderRecord,
    PaymentRecord,
    VehicleTrackingNode,
)
from app.domain.state_machine import PENDING_DELIVERY_STATUSES, validate_order_invariants
from app.seed.catalog import (
    DEPOSIT_AMOUNTS,
    DELIVERY_ADVISORS,
    FINANCE_PLANS,
    INSURANCE_PROVIDERS,
    MODELS,
    SALES_CONSULTANTS,
    STORES_BY_ID,
    StaffDef,
    StoreDef,
    convert_price,
)
from app.seed.customers import build_customer
from app.seed.history import build_logs, build_payments, build_tracking_nodes, stamp
from app.seed.lifecycle import DEMO_TODAY, derive, shift

SEED = 20260803
TOTAL_ORDERS = 260
DEFAULT_ADVISOR_ORDERS = 72
ORDER_NO_PREFIX = "SO-2026-"
ORDER_NO_START = 118
ORDER_NO_MAX_GAP = 8
ORDER_WINDOW_DAYS = 92
MIN_OVERDUE_ORDERS = 4

# WI-002 criterion 9.1 (decision D1): a share of pending orders due in the next
# 30 days carries a booked window. The booking RNG is separate from `Random(SEED)`
# so that adding windows never moves any existing draw.
BOOKED_WINDOW_SHARE = 0.30
BOOKING_HORIZON_DAYS = 30
BOOKING_SEED = SEED + 1
BOOKING_START_HOURS = (9, 10, 13, 14)
BOOKING_LENGTH_HOURS = 2
# IANA zones for the window offsets. Catalog keeps display labels only (GMT+8 and so on).
STORE_TIMEZONES: dict[str, str] = {
    "ST-SHA-01": "Asia/Shanghai",
    "ST-SZX-01": "Asia/Shanghai",
    "ST-SIN-01": "Asia/Singapore",
    "ST-MUC-01": "Europe/Berlin",
    "ST-HAM-01": "Europe/Berlin",
    "ST-SYD-01": "Australia/Sydney",
}

# Orders per store. Shanghai carries more because the default persona alone owns
# 72 of them (DEMO-CONTRACT §3.3); the rest are even so no store looks abandoned.
STORE_ORDER_COUNTS: dict[str, int] = {
    "ST-SHA-01": 100,
    "ST-SZX-01": 32,
    "ST-SIN-01": 32,
    "ST-MUC-01": 32,
    "ST-HAM-01": 32,
    "ST-SYD-01": 32,
}

# PRD §11.2: Ready for Delivery most common, Delivered next, Draft very rare.
STATUS_COUNTS: dict[OrderStatus, int] = {
    OrderStatus.READY_FOR_DELIVERY: 72,
    OrderStatus.DELIVERED: 55,
    OrderStatus.IN_TRANSIT: 34,
    OrderStatus.IN_PRODUCTION: 29,
    OrderStatus.COMPLETED: 25,
    OrderStatus.OFF_LINE: 18,
    OrderStatus.LOCKED: 14,
    OrderStatus.DEPOSITED: 8,
    OrderStatus.CANCELLED: 3,
    OrderStatus.DRAFT: 2,
}

# Older orders should mostly be further along. This ranking plus a noisy sort
# gives that correlation without making it suspiciously perfect.
_MATURITY: dict[OrderStatus, int] = {
    OrderStatus.DRAFT: 0, OrderStatus.DEPOSITED: 1, OrderStatus.CANCELLED: 2,
    OrderStatus.LOCKED: 3, OrderStatus.IN_PRODUCTION: 4, OrderStatus.OFF_LINE: 5,
    OrderStatus.IN_TRANSIT: 6, OrderStatus.READY_FOR_DELIVERY: 7,
    OrderStatus.DELIVERED: 8, OrderStatus.COMPLETED: 9,
}
_MATURITY_NOISE = 26.0

ORDER_TYPE_WEIGHTS = ((OrderType.INDIVIDUAL, 82), (OrderType.CORPORATE, 13), (OrderType.KEY_ACCOUNT, 5))
CHANNEL_WEIGHTS = (
    (SourceChannel.STORE, 46), (SourceChannel.WEBSITE, 20), (SourceChannel.APP, 18),
    (SourceChannel.REFERRAL, 11), (SourceChannel.LIVESTREAM, 5),
)
INSTALLMENT_RATE = 0.45
INSURANCE_RATE = 0.72
MANUAL_OVERRIDE_RATE = 0.14
REMARK_RATE = 0.35
DISCOUNT_STEP = 500
MAX_DISCOUNT_RATE = 0.055
MAX_OPTION_PACKAGES = 3

REMARKS = (
    "Customer prefers a weekday afternoon handover.",
    "Corporate fleet order — invoice to head office.",
    "Requested delivery after the plate quota result.",
    "Trade-in appraisal completed; settlement pending.",
    "Customer travelling until the end of the month.",
    "Roof rails to be fitted before handover.",
    "Second vehicle for an existing owner — loyalty discount applied.",
    "Handover to be filmed for the store's social channel.",
)


@dataclass
class Dataset:
    """The whole in-memory database, built once at import."""

    orders: list[OrderRecord] = field(default_factory=list)
    payments: dict[str, list[PaymentRecord]] = field(default_factory=dict)
    logs: dict[str, list[OperationLog]] = field(default_factory=dict)
    tracking: dict[str, list[VehicleTrackingNode]] = field(default_factory=dict)


def _weighted(rng: Random, weights: tuple[tuple, ...]):
    population = [item for item, _ in weights]
    return rng.choices(population, weights=[weight for _, weight in weights], k=1)[0]


def _advisor_slots() -> list[StaffDef]:
    """One advisor per order slot, honouring the per-store and Zhang Li quotas."""
    advisors_by_store: dict[str, list[StaffDef]] = {}
    for advisor in DELIVERY_ADVISORS:
        advisors_by_store.setdefault(advisor.store_id, []).append(advisor)

    slots: list[StaffDef] = []
    for store_id, total in STORE_ORDER_COUNTS.items():
        store_advisors = advisors_by_store[store_id]
        if len(store_advisors) == 1:
            slots.extend([store_advisors[0]] * total)
            continue
        # Shanghai: the default persona takes the contracted 72, their colleague
        # takes the remainder so the store still looks like a team.
        primary, secondary = store_advisors
        slots.extend([primary] * DEFAULT_ADVISOR_ORDERS)
        slots.extend([secondary] * (total - DEFAULT_ADVISOR_ORDERS))
    return slots


def _status_slots(rng: Random) -> list[OrderStatus]:
    """Assign the exact status multiset, correlated with order age."""
    statuses: list[OrderStatus] = []
    for status, count in STATUS_COUNTS.items():
        statuses.extend([status] * count)
    statuses.sort(key=lambda status: -_MATURITY[status])
    noisy_slots = sorted(range(TOTAL_ORDERS), key=lambda index: index + rng.gauss(0, _MATURITY_NOISE))

    assigned: list[OrderStatus] = [OrderStatus.DRAFT] * TOTAL_ORDERS
    for slot, status in zip(noisy_slots, statuses):
        assigned[slot] = status
    return assigned


def _order_dates() -> list[str]:
    """Three months of order dates, ending at DEMO_TODAY and evenly spread."""
    last = date.fromisoformat(DEMO_TODAY)
    first = last - timedelta(days=ORDER_WINDOW_DAYS)
    span = ORDER_WINDOW_DAYS
    return [
        (first + timedelta(days=round(index * span / (TOTAL_ORDERS - 1)))).isoformat()
        for index in range(TOTAL_ORDERS)
    ]


def _paid_amount(status: OrderStatus, deposit: float, total: float, rng: Random) -> float:
    if status in (OrderStatus.DRAFT, OrderStatus.CANCELLED):
        return 0.0
    if status in (OrderStatus.DELIVERED, OrderStatus.COMPLETED):
        return total
    if status is OrderStatus.READY_FOR_DELIVERY and rng.random() < 0.35:
        return total
    return deposit


def _party_fields(index: int, order_no: str, order_type: OrderType, customer, store: StoreDef,
                  advisor: StaffDef, consultant: StaffDef, rng: Random) -> dict:
    """Who bought what, from whom, where — plus the raw values only storage holds."""
    return {
        "order_id": f"ORD-{index + 1:05d}",
        "order_no": order_no,
        "order_type": order_type,
        "source_channel": _weighted(rng, CHANNEL_WEIGHTS),
        "customer_id": customer.customer_id,
        "customer_name": customer.name,
        "customer_phone": customer.phone,
        "customer_phone_masked": customer.phone_masked,
        "customer_id_type": customer.id_type,
        "customer_id_no": customer.id_no,
        "customer_id_masked": customer.id_masked,
        "dealer_id": store.store_id,
        "dealer_name": store.name,
        "dealer_city": store.city,
        "dealer_timezone_label": store.timezone_label,
        "store_id": store.store_id,
        "region": store.region,
        "sales_consultant": consultant.name,
        "delivery_advisor": advisor.name,
    }


def _vehicle_fields(store: StoreDef, rng: Random) -> dict:
    """Everything the configurator decides, including the resulting sticker price."""
    model = rng.choice(MODELS)
    exterior = rng.choice(model.exterior_colors)
    interior = rng.choice(model.interior_colors)
    option_packages = [
        OptionPackage(code=pkg.code, name=pkg.name, price=convert_price(pkg.base_price_eur, store.currency))
        for pkg in rng.sample(model.packages, rng.randint(0, MAX_OPTION_PACKAGES))
    ]
    list_price = convert_price(model.base_price_eur, store.currency)
    discount = float(round(list_price * rng.uniform(0, MAX_DISCOUNT_RATE) / DISCOUNT_STEP) * DISCOUNT_STEP)
    return {
        "model_code": model.model_code,
        "model_name": model.model_name,
        "configuration_name": rng.choice(model.configurations),
        "exterior_color": exterior.name,
        "exterior_color_hex": exterior.hex,
        "interior_color": interior.name,
        "interior_color_hex": interior.hex,
        "wheel_option": rng.choice(model.wheel_options),
        "option_packages": option_packages,
        "list_price": list_price,
        "discount_amount": discount,
        "total_price": list_price + sum(pkg.price for pkg in option_packages) - discount,
    }


def _money_fields(status: OrderStatus, total_price: float, store: StoreDef, rng: Random) -> dict:
    deposit = DEPOSIT_AMOUNTS[store.currency]
    paid = _paid_amount(status, deposit, total_price, rng)
    method = PaymentMethod.INSTALLMENT if rng.random() < INSTALLMENT_RATE else PaymentMethod.FULL_PAYMENT
    return {
        "deposit_amount": deposit,
        "paid_amount": paid,
        "balance_amount": round(total_price - paid, 2),
        "currency": store.currency,
        "payment_method": method,
        # Blank on a full-payment order — PRD §11.2 wants fields legitimately empty.
        "finance_plan_code": rng.choice(FINANCE_PLANS[store.locale])
        if method is PaymentMethod.INSTALLMENT
        else None,
    }


def _delivery_fields(facts, rng: Random) -> dict:
    return {
        "estimated_delivery_date": facts.estimated_delivery_date,
        "estimated_arrival_date": facts.estimated_arrival_date,
        "actual_delivery_date": facts.actual_delivery_date,
        "manual_override": bool(facts.estimated_delivery_date) and rng.random() < MANUAL_OVERRIDE_RATE,
        "vin": facts.vin,
        "production_status": facts.production_status,
        "off_line_date": facts.off_line_date,
        "logistics_status": facts.logistics_status,
        "logistics_location": facts.logistics_location,
    }


def _service_fields(store: StoreDef, rng: Random) -> dict:
    insured = rng.random() < INSURANCE_RATE
    return {
        "license_plate_city": store.license_plate_city,
        "insurance_flag": insured,
        "insurance_provider": rng.choice(INSURANCE_PROVIDERS[store.locale]) if insured else None,
        "remark": rng.choice(REMARKS) if rng.random() < REMARK_RATE else None,
    }


def _build_order(index: int, order_no: str, order_date: str, status: OrderStatus,
                 advisor: StaffDef, consultant: StaffDef, store: StoreDef, rng: Random) -> OrderRecord:
    order_type = _weighted(rng, ORDER_TYPE_WEIGHTS)
    customer = build_customer(store, order_type, rng)
    vehicle = _vehicle_fields(store, rng)
    money = _money_fields(status, vehicle["total_price"], store, rng)
    facts = derive(status, order_date, store, rng)
    created_at = stamp(order_date, rng)
    last_touch = max(filter(None, (facts.actual_delivery_date, facts.off_line_date, order_date)))

    return OrderRecord(
        **_party_fields(index, order_no, order_type, customer, store, advisor, consultant, rng),
        **vehicle,
        **money,
        **_delivery_fields(facts, rng),
        **_service_fields(store, rng),
        order_status=status,
        created_by=consultant.name,
        created_at=created_at,
        updated_by=advisor.name,
        updated_at=max(created_at, stamp(last_touch, rng)),
    )


def _force_overdue(orders: list[OrderRecord], rng: Random) -> None:
    """Guarantee the `overdue` quick filter has something to show for the persona.

    The status-driven date windows produce overdue orders naturally, but "roughly
    a handful" is not a demo guarantee — this pins the floor.
    """
    candidates = [
        order for order in orders
        if order.delivery_advisor == DELIVERY_ADVISORS[0].name
        and order.order_status in PENDING_DELIVERY_STATUSES
        and order.estimated_delivery_date
    ]
    already_overdue = [order for order in candidates if order.estimated_delivery_date < DEMO_TODAY]
    shortfall = MIN_OVERDUE_ORDERS - len(already_overdue)
    if shortfall <= 0:
        return
    fixable = [order for order in candidates if order.estimated_delivery_date >= DEMO_TODAY]
    for order in fixable[:shortfall]:
        order.estimated_delivery_date = shift(DEMO_TODAY, -rng.randint(2, 11))
        # Keep the physical timeline behind the promise date coherent.
        if order.off_line_date and order.off_line_date > order.estimated_delivery_date:
            order.off_line_date = shift(order.estimated_delivery_date, -14)


def _window_on(day: str, start_hour: int, store_id: str) -> DeliveryWindow:
    """A window whose start date is the order's ETA, in the store's own zone."""
    zone_name = STORE_TIMEZONES[store_id]
    start = datetime.combine(date.fromisoformat(day), time(start_hour), tzinfo=ZoneInfo(zone_name))
    end = start + timedelta(hours=BOOKING_LENGTH_HOURS)
    return DeliveryWindow(
        start_at=start.isoformat(timespec="minutes"),
        end_at=end.isoformat(timespec="minutes"),
        store_timezone=zone_name,
    )


def _book_windows(orders: list[OrderRecord]) -> None:
    """Give the agreed share of near-term pending orders a booked window (criterion 9.1)."""
    horizon = shift(DEMO_TODAY, BOOKING_HORIZON_DAYS)
    candidates = [
        order for order in orders
        if order.order_status in PENDING_DELIVERY_STATUSES
        and order.estimated_delivery_date
        and DEMO_TODAY <= order.estimated_delivery_date <= horizon
    ]
    rng = Random(BOOKING_SEED)
    booked_count = round(len(candidates) * BOOKED_WINDOW_SHARE)
    for order in rng.sample(candidates, booked_count):
        start_hour = rng.choice(BOOKING_START_HOURS)
        order.delivery_window = _window_on(order.estimated_delivery_date, start_hour, order.store_id)


def _assert_invariants(dataset: Dataset) -> None:
    """Fail loudly at import rather than quietly serving incoherent demo data."""
    orders = dataset.orders
    assert len(orders) == TOTAL_ORDERS, f"expected {TOTAL_ORDERS} orders, got {len(orders)}"

    zhang_li = [order for order in orders if order.delivery_advisor == DELIVERY_ADVISORS[0].name]
    assert len(zhang_li) == DEFAULT_ADVISOR_ORDERS, f"default advisor owns {len(zhang_li)} orders"

    numbers = [order.order_no for order in orders]
    assert numbers == sorted(numbers), "order numbers must ascend"
    assert len(set(numbers)) == TOTAL_ORDERS, "order numbers must be unique"

    violations = [problem for order in orders for problem in validate_order_invariants(order)]
    assert not violations, f"{len(violations)} invariant violations, first: {violations[:3]}"

    for order in orders:
        assert 1 <= len(dataset.payments[order.order_id]) <= 3, order.order_no
        assert 2 <= len(dataset.logs[order.order_id]) <= 6, order.order_no

    overdue = [
        order for order in orders
        if order.order_status in PENDING_DELIVERY_STATUSES
        and order.estimated_delivery_date
        and order.estimated_delivery_date < DEMO_TODAY
    ]
    assert len(overdue) >= MIN_OVERDUE_ORDERS, f"only {len(overdue)} overdue orders"


def build_dataset() -> Dataset:
    """Build the complete demo data set. Pure apart from the fixed RNG."""
    rng = Random(SEED)
    advisor_slots = _advisor_slots()
    rng.shuffle(advisor_slots)
    statuses = _status_slots(rng)
    order_dates = _order_dates()
    consultants = {consultant.store_id: consultant for consultant in SALES_CONSULTANTS}

    dataset = Dataset()
    serial = ORDER_NO_START
    for index in range(TOTAL_ORDERS):
        advisor = advisor_slots[index]
        store = STORES_BY_ID[advisor.store_id]
        order = _build_order(
            index=index,
            order_no=f"{ORDER_NO_PREFIX}{serial:06d}",
            order_date=order_dates[index],
            status=statuses[index],
            advisor=advisor,
            consultant=consultants[store.store_id],
            store=store,
            rng=rng,
        )
        dataset.orders.append(order)
        # Irregular gaps imply the other stores in the network are also ordering
        # into the same sequence (PRD §11.2).
        serial += rng.randint(1, ORDER_NO_MAX_GAP)

    _force_overdue(dataset.orders, rng)
    _book_windows(dataset.orders)
    _build_history(dataset, rng)
    _assert_invariants(dataset)
    return dataset


def _build_history(dataset: Dataset, rng: Random) -> None:
    advisor_ids = {advisor.name: advisor.staff_id for advisor in DELIVERY_ADVISORS}
    consultant_ids = {consultant.name: consultant.staff_id for consultant in SALES_CONSULTANTS}
    for order in dataset.orders:
        store = STORES_BY_ID[order.store_id]
        payments = build_payments(order, store, rng)
        sales_operator = (consultant_ids[order.sales_consultant], order.sales_consultant, "SALES_CONSULTANT")
        advisor_operator = (advisor_ids[order.delivery_advisor], order.delivery_advisor, "DELIVERY_ADVISOR")
        dataset.payments[order.order_id] = payments
        dataset.logs[order.order_id] = build_logs(order, payments, sales_operator, advisor_operator, rng)
        dataset.tracking[order.order_id] = build_tracking_nodes(order, store, rng)
