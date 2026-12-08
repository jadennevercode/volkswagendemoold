"""Stored record → wire model projections.

`OrderRecord` carries the raw phone and identity number; `Order` does not. Going
through these two functions is the only way an order reaches a response, so the
raw values cannot leak by way of a forgotten mask call.
"""

from __future__ import annotations

from app.domain.models import (
    Order,
    OrderDetailResponse,
    OrderListItem,
    OrderListResponse,
    OrderRecord,
)
from app.services.delivery_appointments import is_at_risk, is_overdue


class OrderListRow(OrderListItem):
    """A list row plus the server's badge flags (WI-002 criteria 7.1 to 7.3).

    The flags come from the same predicates as the dashboard tiles, so a row badge
    and a tile cannot disagree.
    """

    overdue: bool
    at_risk: bool


class OrderDetailPageResponse(OrderDetailResponse):
    """The detail bundle plus the server badge flags for the delivery panel (WI-002 7.1)."""

    as_of: str
    overdue: bool
    at_risk: bool


class OrderListPageResponse(OrderListResponse):
    """The list response with `asOf`, the business date the badges were computed on."""

    items: list[OrderListRow]
    as_of: str


def to_order(record: OrderRecord) -> Order:
    """Drop the raw columns and keep the masked ones (PRD §7.3)."""
    return Order.model_validate(record.model_dump())


def to_list_item(record: OrderRecord) -> OrderListItem:
    """The nine columns of PRD §5.1.3, plus the colour swatch the list renders."""
    return OrderListItem(
        order_no=record.order_no,
        customer_name=record.customer_name,
        customer_phone_masked=record.customer_phone_masked,
        model_name=record.model_name,
        configuration_name=record.configuration_name,
        exterior_color_name=record.exterior_color,
        exterior_color_hex=record.exterior_color_hex,
        order_status=record.order_status,
        estimated_delivery_date=record.estimated_delivery_date,
        dealer_name=record.dealer_name,
        delivery_advisor=record.delivery_advisor,
        created_at=record.created_at,
    )


def to_list_row(record: OrderRecord) -> OrderListRow:
    """A list item with the badge flags the table needs."""
    return OrderListRow(
        **to_list_item(record).model_dump(),
        overdue=is_overdue(record),
        at_risk=is_at_risk(record),
    )
