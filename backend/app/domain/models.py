"""Wire models — the exact shapes declared in `frontend/src/lib/types.ts`.

Python stays snake_case; JSON is camelCase. That is done once, on the shared
base config, rather than with 50 hand-written aliases that would rot the moment
a field is added.

Money is `float` rather than `Decimal` purely because this is an in-memory demo
with no ledger behind it; a real order service would not make that trade.
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from app.domain.enums import (
    CustomerIdType,
    LogisticsStatus,
    OrderStatus,
    OrderType,
    PaymentMethod,
    ProductionStatus,
    SourceChannel,
)


class Wire(BaseModel):
    """Base for everything crossing the API boundary.

    `populate_by_name` lets tests and the seed generator build models with the
    Python field names while HTTP clients keep using camelCase.
    `protected_namespaces` is cleared because the domain genuinely owns fields
    called `model_code` / `model_name` (vehicle model, not ML model).
    """

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        protected_namespaces=(),
    )


class OptionPackage(Wire):
    code: str
    name: str
    price: float


class DeliveryWindow(Wire):
    """A delivery commitment with an explicit instant and store-zone context."""

    start_at: str
    end_at: str
    store_timezone: str


class Order(Wire):
    """Full order per PRD §6.1 plus the display extras `types.ts` requires."""

    order_id: str
    order_no: str
    order_type: OrderType
    source_channel: SourceChannel
    customer_id: str
    customer_name: str
    customer_phone_masked: str
    customer_id_type: CustomerIdType
    customer_id_masked: str

    dealer_id: str
    dealer_name: str
    dealer_city: str
    # Display metadata only. It deliberately does NOT participate in any date
    # arithmetic — see the V1.0-LIMITATION note on the date fields below.
    dealer_timezone_label: str
    sales_consultant: str
    delivery_advisor: str

    order_status: OrderStatus

    model_code: str
    model_name: str
    configuration_name: str
    exterior_color: str
    exterior_color_hex: str
    interior_color: str
    interior_color_hex: str
    wheel_option: str
    option_packages: list[OptionPackage]

    list_price: float
    discount_amount: float
    total_price: float
    deposit_amount: float
    paid_amount: float
    balance_amount: float
    currency: str
    payment_method: PaymentMethod
    # Only meaningful for INSTALLMENT orders; blank otherwise (PRD §11.2).
    finance_plan_code: str | None

    # V1.0-LIMITATION (PRD §10 P1/P2): every delivery-related date below is a
    # naive `YYYY-MM-DD` string. No time-of-day, no timezone, no `datetime.date`
    # — a plain string so that nothing in the stack can quietly attach an offset
    # and hide the defect. The Munich and Sydney orders showing the same bare
    # date as the Shanghai ones IS the observable symptom the demo needs.
    # Do not "fix" this by promoting these to date/datetime types.
    estimated_delivery_date: str | None
    # V1.1: absent on historical rows whose date is known but time is not.
    delivery_window: DeliveryWindow | None = None
    estimated_arrival_date: str | None
    actual_delivery_date: str | None
    # PRD §7.2 R3 — set when a delivery advisor overrides the APS-pushed value.
    manual_override: bool

    vin: str | None
    production_status: ProductionStatus
    off_line_date: str | None
    logistics_status: LogisticsStatus
    logistics_location: str | None

    license_plate_city: str
    insurance_flag: bool
    insurance_provider: str | None
    remark: str | None

    created_by: str
    created_at: str
    updated_by: str
    updated_at: str


class OrderRecord(Order):
    """Stored form of an order: identical to the wire shape plus the raw values.

    The masked fields on `Order` are precomputed at seed time, so rendering an
    order for the API is a straight projection with no chance of leaking the raw
    phone by forgetting a mask call. The raw values only leave the process
    through the audited reveal-phone endpoint.
    """

    customer_phone: str
    customer_id_no: str
    # Denormalised for scope filtering without a store lookup on every row.
    store_id: str
    region: str


class OrderListItem(Wire):
    order_no: str
    customer_name: str
    customer_phone_masked: str
    model_name: str
    configuration_name: str
    exterior_color_name: str
    exterior_color_hex: str
    order_status: OrderStatus
    estimated_delivery_date: str | None
    dealer_name: str
    delivery_advisor: str
    created_at: str


class PaymentRecord(Wire):
    payment_id: str
    order_id: str
    payment_type: str
    amount: float
    currency: str
    method: str
    paid_at: str | None
    transaction_no: str
    status: str


class OperationLog(Wire):
    log_id: str
    order_id: str
    operator_id: str
    operator_name: str
    operator_role: str
    operation_type: str
    field_name: str | None = None
    old_value: str | None = None
    new_value: str | None = None
    remark: str | None = None
    operated_at: str
    ip: str


class NotificationRecord(Wire):
    """Immutable snapshot returned by the deterministic Notification Service."""

    model_config = ConfigDict(frozen=True)

    record_id: str
    order_id: str
    change_id: str
    channel: str
    sent_at: str
    content: str
    retained_until: str


class VehicleTrackingNode(Wire):
    node_id: str
    order_id: str
    node_type: str
    node_label: str
    occurred_at: str
    location: str
    source: str


class Permissions(Wire):
    view_order_detail: bool
    view_full_phone: bool
    create_order: bool
    change_delivery_date: bool
    cancel_order: bool
    add_remark: bool
    export_orders: bool
    view_audit_trail: bool


class DetailPermissions(Wire):
    """The subset the detail page needs (`Pick<Permissions, ...>` in types.ts)."""

    change_delivery_date: bool
    add_remark: bool
    view_full_phone: bool
    view_audit_trail: bool


class SessionUser(Wire):
    user_id: str
    name: str
    role: str
    role_label: str
    store_id: str
    store_name: str
    region: str
    scope_label: str


class AvailableRole(Wire):
    role: str
    label: str
    name: str
    scope_label: str


class Session(Wire):
    user: SessionUser
    permissions: Permissions
    available_roles: list[AvailableRole]


class EnumOption(Wire):
    code: str
    label: str


class StoreOption(Wire):
    store_id: str
    name: str
    region: str
    city: str
    timezone_label: str


class ModelOption(Wire):
    model_code: str
    model_name: str


class Dictionaries(Wire):
    order_statuses: list[EnumOption]
    change_reasons: list[EnumOption]
    order_types: list[EnumOption]
    source_channels: list[EnumOption]
    production_statuses: list[EnumOption]
    logistics_statuses: list[EnumOption]
    payment_methods: list[EnumOption]
    models: list[ModelOption]
    # Stores the caller may actually filter by.
    stores: list[StoreOption]
    # Every store in the network, for display-only chrome. Grants no access.
    network_stores: list[StoreOption]
    delivery_advisors: list[str]


class OrderListResponse(Wire):
    items: list[OrderListItem]
    total: int
    page: int
    page_size: int
    # Plain dict, not a model: the keys are the snake_case QuickFilter codes and
    # must survive verbatim (`Record<QuickFilter, number>` in types.ts).
    quick_filter_counts: dict[str, int]


class OrderDetailResponse(Wire):
    order: Order
    payments: list[PaymentRecord]
    logs: list[OperationLog]
    notifications: list[NotificationRecord]
    tracking_nodes: list[VehicleTrackingNode]
    permissions: DetailPermissions


class ChangeDeliveryDateRequest(Wire):
    new_date: str
    reason: str
    remark: str | None = None


class ChangeDeliveryWindowRequest(Wire):
    start_at: str
    end_at: str
    store_timezone: str
    source: Literal["MANUAL", "APS"] = "MANUAL"
    change_id: str
    reason: str
    remark: str | None = None
    release_manual_override: bool = False


class AddRemarkRequest(Wire):
    text: str


class RevealPhoneResponse(Wire):
    phone: str


class ApiErrorDetail(Wire):
    code: str
    message: str


class ApiErrorBody(Wire):
    error: ApiErrorDetail
