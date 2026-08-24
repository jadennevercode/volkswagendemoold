"""`/api/orders` — list, detail, and the three audited mutations."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.deps import CurrentIdentity, CurrentOrderQuery
from app.domain.models import (
    AddRemarkRequest,
    ChangeDeliveryDateRequest,
    OrderDetailResponse,
    OrderListResponse,
    RevealPhoneResponse,
)
from app.services.order_service import order_service

router = APIRouter(prefix="/orders")


@router.get("", response_model=OrderListResponse)
def list_orders(identity: CurrentIdentity, query: CurrentOrderQuery) -> OrderListResponse:
    return order_service.search(identity, query)


@router.get("/{order_no}", response_model=OrderDetailResponse)
def get_order(order_no: str, identity: CurrentIdentity) -> OrderDetailResponse:
    return order_service.detail(identity, order_no)


@router.patch("/{order_no}/delivery-date", response_model=OrderDetailResponse)
def change_delivery_date(
    order_no: str, payload: ChangeDeliveryDateRequest, identity: CurrentIdentity
) -> OrderDetailResponse:
    """Audited reschedule. Emits no customer notification — PRD §7.2 R6."""
    return order_service.change_delivery_date(
        identity, order_no, payload.new_date, payload.reason, payload.remark
    )


@router.post("/{order_no}/remarks", response_model=OrderDetailResponse)
def add_remark(
    order_no: str, payload: AddRemarkRequest, identity: CurrentIdentity
) -> OrderDetailResponse:
    return order_service.add_remark(identity, order_no, payload.text)


@router.post("/{order_no}/reveal-phone", response_model=RevealPhoneResponse)
def reveal_phone(order_no: str, identity: CurrentIdentity) -> RevealPhoneResponse:
    """Unmasking writes a SENSITIVE_FIELD_VIEWED audit entry (PRD §7.3)."""
    return order_service.reveal_phone(identity, order_no)
