"""`/api/orders` — list, detail, and the three audited mutations."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.deps import CurrentIdentity, CurrentOrderQuery
from app.domain.models import (
    AddRemarkRequest,
    ChangeDeliveryDateRequest,
    ChangeDeliveryWindowRequest,
    RevealPhoneResponse,
)
from app.services.order_service import order_service
from app.services.projections import OrderDetailPageResponse, OrderListPageResponse

router = APIRouter(prefix="/orders")


@router.get("", response_model=OrderListPageResponse)
def list_orders(identity: CurrentIdentity, query: CurrentOrderQuery) -> OrderListPageResponse:
    return order_service.search(identity, query)


@router.get("/{order_no}", response_model=OrderDetailPageResponse)
def get_order(order_no: str, identity: CurrentIdentity) -> OrderDetailPageResponse:
    return order_service.detail(identity, order_no)


@router.patch("/{order_no}/delivery-date", response_model=OrderDetailPageResponse)
def change_delivery_date(
    order_no: str, payload: ChangeDeliveryDateRequest, identity: CurrentIdentity
) -> OrderDetailPageResponse:
    """Audited reschedule. Emits no customer notification — PRD §7.2 R6."""
    return order_service.change_delivery_date(
        identity, order_no, payload.new_date, payload.reason, payload.remark
    )


@router.patch("/{order_no}/delivery-window", response_model=OrderDetailPageResponse)
def change_delivery_window(
    order_no: str, payload: ChangeDeliveryWindowRequest, identity: CurrentIdentity
) -> OrderDetailPageResponse:
    """Accept a delivery window; external notification delivery remains simulated locally."""
    return order_service.change_delivery_window(
        identity=identity,
        order_no=order_no,
        start_at=payload.start_at,
        end_at=payload.end_at,
        store_timezone=payload.store_timezone,
        source=payload.source,
        change_id=payload.change_id,
        reason=payload.reason,
        remark=payload.remark,
        release_manual_override=payload.release_manual_override,
    )


@router.post("/{order_no}/remarks", response_model=OrderDetailPageResponse)
def add_remark(
    order_no: str, payload: AddRemarkRequest, identity: CurrentIdentity
) -> OrderDetailPageResponse:
    return order_service.add_remark(identity, order_no, payload.text)


@router.post("/{order_no}/reveal-phone", response_model=RevealPhoneResponse)
def reveal_phone(order_no: str, identity: CurrentIdentity) -> RevealPhoneResponse:
    """Unmasking writes a SENSITIVE_FIELD_VIEWED audit entry (PRD §7.3)."""
    return order_service.reveal_phone(identity, order_no)
