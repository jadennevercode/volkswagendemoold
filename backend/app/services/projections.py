"""Stored record → wire model projections.

`OrderRecord` carries the raw phone and identity number; `Order` does not. Going
through these two functions is the only way an order reaches a response, so the
raw values cannot leak by way of a forgotten mask call.
"""

from __future__ import annotations

from app.domain.models import Order, OrderListItem, OrderRecord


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
