"""Per-order history: payment records, operation logs and tracking nodes.

All three are reconstructed from the order's own state rather than invented, so
the detail page's five tabs tell one consistent story: the VIN_ASSIGNED log entry
exists exactly when the order has a VIN, the SHIPPED tracking node exists exactly
when the car left the plant.
"""

from __future__ import annotations

from random import Random

from app.domain.enums import (
    OperationType,
    OrderStatus,
    PaymentStatus,
    PaymentType,
    TrackingNodeType,
)
from app.domain.models import OperationLog, OrderRecord, PaymentRecord, VehicleTrackingNode
from app.domain.state_machine import reached
from app.seed.catalog import PAYMENT_CHANNELS, StoreDef
from app.seed.lifecycle import DEMO_TODAY, plant_for, shift

SYSTEM_OPERATOR = ("SYS-APS", "APS Scheduler", "SYSTEM")
VMS_SOURCE = "VMS"
APS_SOURCE = "APS"
# Ancillary fee charged at handover in some markets; adds a believable third row.
ANCILLARY_FEE_RATE = 0.004
ANCILLARY_FEE_PROBABILITY = 0.3
# Detail page stays readable, and PRD §11.2 asks for a handful, not a firehose.
MAX_LOGS_PER_ORDER = 6


def stamp(day: str, rng: Random, start_hour: int = 9, end_hour: int = 19) -> str:
    """Attach a plausible working-hours time to a date, ISO-8601 and naive."""
    return f"{day}T{rng.randint(start_hour, end_hour):02d}:{rng.randint(0, 59):02d}:{rng.randint(0, 59):02d}"


def _serial(order_no: str) -> str:
    return order_no.rsplit("-", 1)[-1]


def _deposit_status(order: OrderRecord) -> PaymentStatus:
    """A cancelled order was paid and refunded; a draft was never paid at all."""
    if order.order_status is OrderStatus.CANCELLED:
        return PaymentStatus.REFUNDED
    return PaymentStatus.SETTLED if order.paid_amount > 0 else PaymentStatus.PENDING


def _payment(order: OrderRecord, index: int, payment_type: PaymentType, amount: float,
             day: str | None, status: PaymentStatus, rng: Random, channels: tuple[str, ...]) -> PaymentRecord:
    reference_day = day or order.created_at[:10]
    return PaymentRecord(
        payment_id=f"PAY-{_serial(order.order_no)}-{index}",
        order_id=order.order_id,
        payment_type=payment_type.value,
        amount=round(amount, 2),
        currency=order.currency,
        method=rng.choice(channels),
        paid_at=stamp(reference_day, rng) if day else None,
        transaction_no=f"TXN-{reference_day.replace('-', '')}-{rng.randint(0, 999999):06d}",
        status=status.value,
    )


def build_payments(order: OrderRecord, store: StoreDef, rng: Random) -> list[PaymentRecord]:
    """1–3 records: deposit always, balance once fully paid, sometimes a fee."""
    channels = PAYMENT_CHANNELS[store.locale]
    status = _deposit_status(order)
    deposit_day = shift(order.created_at[:10], rng.randint(0, 2))
    settled = status is not PaymentStatus.PENDING

    records = [
        _payment(order, 1, PaymentType.DEPOSIT, order.deposit_amount,
                 deposit_day if settled else None, status, rng, channels)
    ]
    if order.balance_amount > 0 or status is not PaymentStatus.SETTLED:
        return records

    reference = order.actual_delivery_date or order.estimated_delivery_date or deposit_day
    settle_day = min(shift(reference, -rng.randint(1, 6)), DEMO_TODAY)
    records.append(
        _payment(order, 2, PaymentType.BALANCE, order.total_price - order.deposit_amount,
                 settle_day, PaymentStatus.SETTLED, rng, channels)
    )
    if rng.random() < ANCILLARY_FEE_PROBABILITY:
        records.append(
            _payment(order, 3, PaymentType.OTHER, order.total_price * ANCILLARY_FEE_RATE,
                     settle_day, PaymentStatus.SETTLED, rng, channels)
        )
    return records


def _log(
    order: OrderRecord,
    index: int,
    operator: tuple[str, str, str],
    operation: OperationType,
    operated_at: str,
    *,
    field_name: str | None = None,
    old_value: str | None = None,
    new_value: str | None = None,
    remark: str | None = None,
) -> OperationLog:
    operator_id, operator_name, operator_role = operator
    return OperationLog(
        log_id=f"LOG-{_serial(order.order_no)}-{index:02d}",
        order_id=order.order_id,
        operator_id=operator_id,
        operator_name=operator_name,
        operator_role=operator_role,
        operation_type=operation.value,
        field_name=field_name,
        old_value=old_value,
        new_value=new_value,
        remark=remark,
        operated_at=operated_at,
        ip=f"10.{42 + index}.{index * 7 % 200}.{index * 13 % 250}",
    )


# A log entry before it is given its sequence number: operator, type, when, fields.
LogDraft = tuple[tuple[str, str, str], OperationType, str, dict[str, str | None]]


def _payment_drafts(payments: list[PaymentRecord], operator: tuple[str, str, str]) -> list[LogDraft]:
    return [
        (
            operator,
            OperationType.PAYMENT_RECEIVED,
            payment.paid_at or "",
            {
                "field_name": "paidAmount",
                "new_value": f"{payment.amount:.2f} {payment.currency}",
                "remark": f"{payment.payment_type} received via {payment.method}",
            },
        )
        for payment in payments
        if payment.status == PaymentStatus.SETTLED.value and payment.paid_at
    ]


def _system_drafts(order: OrderRecord, rng: Random) -> list[LogDraft]:
    """Entries written by the upstream systems, not by a person."""
    drafts: list[LogDraft] = []
    if order.estimated_delivery_date:
        # PRD §7.2 R2 — APS overwrites the whole table every night.
        drafts.append((
            SYSTEM_OPERATOR, OperationType.APS_SYNC,
            stamp(shift(order.created_at[:10], rng.randint(3, 12)), rng, 1, 4),
            {"field_name": "estimatedDeliveryDate", "new_value": order.estimated_delivery_date,
             "remark": "Nightly APS full synchronisation"},
        ))
    if order.vin and order.off_line_date:
        drafts.append((
            SYSTEM_OPERATOR, OperationType.VIN_ASSIGNED, stamp(order.off_line_date, rng),
            {"field_name": "vin", "new_value": order.vin, "remark": "Pushed by VMS after off-line"},
        ))
    return drafts


def _override_draft(order: OrderRecord, operator: tuple[str, str, str], rng: Random) -> list[LogDraft]:
    """The audited manual reschedule of PRD §7.2 R3/R4 — the one that notifies nobody."""
    if not (order.manual_override and order.estimated_delivery_date):
        return []
    return [(
        operator, OperationType.DELIVERY_DATE_CHANGED,
        stamp(shift(order.created_at[:10], rng.randint(14, 40)), rng),
        {"field_name": "estimatedDeliveryDate",
         "old_value": shift(order.estimated_delivery_date, -rng.randint(4, 18)),
         "new_value": order.estimated_delivery_date,
         "remark": "Logistics Delay"},
    )]


def _closing_draft(order: OrderRecord, sales_operator: tuple[str, str, str],
                   advisor_operator: tuple[str, str, str], rng: Random) -> LogDraft:
    """Guarantees the two-entry minimum: a single log line reads as missing data."""
    when = stamp(order.updated_at[:10], rng)
    if order.order_status is OrderStatus.DRAFT:
        return (sales_operator, OperationType.REMARK_ADDED, when,
                {"remark": "Configuration saved as a draft, awaiting deposit."})
    return (advisor_operator, OperationType.STATUS_CHANGED, when,
            {"field_name": "orderStatus", "new_value": order.order_status.value})


def build_logs(
    order: OrderRecord,
    payments: list[PaymentRecord],
    sales_operator: tuple[str, str, str],
    advisor_operator: tuple[str, str, str],
    rng: Random,
) -> list[OperationLog]:
    """2–6 entries, oldest first; the service reverses them for the UI."""
    drafts: list[LogDraft] = [
        (sales_operator, OperationType.ORDER_CREATED, order.created_at, {}),
        *_payment_drafts(payments, sales_operator),
        *_system_drafts(order, rng),
        *_override_draft(order, advisor_operator, rng),
        _closing_draft(order, sales_operator, advisor_operator, rng),
    ]
    return [
        _log(order, index, operator, operation, when, **fields)
        for index, (operator, operation, when, fields) in enumerate(drafts[:MAX_LOGS_PER_ORDER], start=1)
    ]


def _node(order: OrderRecord, index: int, node_type: TrackingNodeType, occurred_at: str,
          location: str, source: str) -> VehicleTrackingNode:
    return VehicleTrackingNode(
        node_id=f"TRK-{_serial(order.order_no)}-{index}",
        order_id=order.order_id,
        node_type=node_type.value,
        node_label=node_type.label,
        occurred_at=occurred_at,
        location=location,
        source=source,
    )


def build_tracking_nodes(order: OrderRecord, store: StoreDef, rng: Random) -> list[VehicleTrackingNode]:
    """Chronological nodes, each gated on the milestone actually having happened."""
    nodes: list[VehicleTrackingNode] = []
    plant = plant_for(store)
    status = order.order_status

    if reached(status, OrderStatus.LOCKED) and order.estimated_delivery_date:
        scheduled_day = shift(order.created_at[:10], rng.randint(4, 15))
        nodes.append(_node(order, 1, TrackingNodeType.SCHEDULED, stamp(scheduled_day, rng), plant, APS_SOURCE))

    if order.off_line_date:
        nodes.append(_node(order, 2, TrackingNodeType.OFF_LINE, stamp(order.off_line_date, rng), plant, VMS_SOURCE))

    if reached(status, OrderStatus.IN_TRANSIT) and order.off_line_date:
        ship_day = shift(order.off_line_date, rng.randint(1, 5))
        location = order.logistics_location or store.name
        nodes.append(_node(order, 3, TrackingNodeType.SHIPPED, stamp(min(ship_day, DEMO_TODAY), rng), location, VMS_SOURCE))

    if reached(status, OrderStatus.READY_FOR_DELIVERY) and order.off_line_date:
        arrive_day = min(shift(order.off_line_date, rng.randint(8, 24)), DEMO_TODAY)
        nodes.append(_node(order, 4, TrackingNodeType.ARRIVED, stamp(arrive_day, rng), store.name, VMS_SOURCE))
        nodes.append(_node(order, 5, TrackingNodeType.PDI, stamp(min(shift(arrive_day, 1), DEMO_TODAY), rng), store.name, "DMS"))

    nodes.sort(key=lambda node: node.occurred_at)
    return nodes
