"""Canonical VOMS enums (DEMO-CONTRACT §2 / PRD §6.3).

Every enum member carries its English display label so the API can hand the UI a
ready-made `{code, label}` option list. Keeping the label next to the code means
there is exactly one place to change wording, and the frontend never has to own
a parallel translation table that can silently drift.

The UI is English-only (DEMO-CONTRACT §1) even though the business data spans
APAC and EMEA — labels here are the single source of that wording.
"""

from __future__ import annotations

from enum import Enum


class LabelledStr(str, Enum):
    """A `str` enum whose members also carry a human-readable English label.

    Subclassing `str` keeps members JSON-serialisable and directly comparable to
    the raw wire codes, which is what every Pydantic model and query parameter
    actually exchanges.
    """

    label: str

    def __new__(cls, value: str, label: str) -> "LabelledStr":
        member = str.__new__(cls, value)
        member._value_ = value
        member.label = label
        return member


class OrderStatus(LabelledStr):
    DRAFT = ("DRAFT", "Draft")
    DEPOSITED = ("DEPOSITED", "Deposit Paid")
    LOCKED = ("LOCKED", "Locked")
    IN_PRODUCTION = ("IN_PRODUCTION", "In Production")
    OFF_LINE = ("OFF_LINE", "Off Production Line")
    IN_TRANSIT = ("IN_TRANSIT", "In Transit")
    READY_FOR_DELIVERY = ("READY_FOR_DELIVERY", "Ready for Delivery")
    DELIVERED = ("DELIVERED", "Delivered")
    COMPLETED = ("COMPLETED", "Completed")
    CANCELLED = ("CANCELLED", "Cancelled")


class ChangeReason(LabelledStr):
    PRODUCTION_RESCHEDULE = ("PRODUCTION_RESCHEDULE", "Production Reschedule")
    LOGISTICS_DELAY = ("LOGISTICS_DELAY", "Logistics Delay")
    CUSTOMS_HOLD = ("CUSTOMS_HOLD", "Customs Hold")
    CUSTOMER_REQUEST = ("CUSTOMER_REQUEST", "Customer Request")
    DEALER_ADJUST = ("DEALER_ADJUST", "Dealer Adjustment")


class OrderType(LabelledStr):
    INDIVIDUAL = ("INDIVIDUAL", "Individual")
    CORPORATE = ("CORPORATE", "Corporate")
    KEY_ACCOUNT = ("KEY_ACCOUNT", "Key Account")


class SourceChannel(LabelledStr):
    STORE = ("STORE", "Store")
    WEBSITE = ("WEBSITE", "Website")
    APP = ("APP", "Mobile App")
    LIVESTREAM = ("LIVESTREAM", "Livestream")
    REFERRAL = ("REFERRAL", "Referral")


class ProductionStatus(LabelledStr):
    NOT_SCHEDULED = ("NOT_SCHEDULED", "Not Scheduled")
    SCHEDULED = ("SCHEDULED", "Scheduled")
    IN_PRODUCTION = ("IN_PRODUCTION", "In Production")
    OFF_LINE = ("OFF_LINE", "Off Production Line")


class LogisticsStatus(LabelledStr):
    NOT_SHIPPED = ("NOT_SHIPPED", "Not Shipped")
    IN_TRANSIT = ("IN_TRANSIT", "In Transit")
    ARRIVED = ("ARRIVED", "Arrived at Store")


class PaymentMethod(LabelledStr):
    FULL_PAYMENT = ("FULL_PAYMENT", "Full Payment")
    INSTALLMENT = ("INSTALLMENT", "Installment")


class CustomerIdType(LabelledStr):
    ID_CARD = ("ID_CARD", "National ID")
    PASSPORT = ("PASSPORT", "Passport")
    BUSINESS_LICENSE = ("BUSINESS_LICENSE", "Business License")


class PaymentType(LabelledStr):
    DEPOSIT = ("DEPOSIT", "Deposit")
    BALANCE = ("BALANCE", "Balance")
    OTHER = ("OTHER", "Other")


class PaymentStatus(LabelledStr):
    """Not in the contract's enum table but required by `PaymentRecord.status`."""

    SETTLED = ("SETTLED", "Settled")
    PENDING = ("PENDING", "Pending")
    REFUNDED = ("REFUNDED", "Refunded")


class TrackingNodeType(LabelledStr):
    SCHEDULED = ("SCHEDULED", "Production Scheduled")
    OFF_LINE = ("OFF_LINE", "Off Production Line")
    SHIPPED = ("SHIPPED", "Shipped")
    ARRIVED = ("ARRIVED", "Arrived at Store")
    PDI = ("PDI", "PDI Completed")


class OperationType(LabelledStr):
    ORDER_CREATED = ("ORDER_CREATED", "Order Created")
    STATUS_CHANGED = ("STATUS_CHANGED", "Status Changed")
    DELIVERY_DATE_CHANGED = ("DELIVERY_DATE_CHANGED", "Delivery Date Changed")
    REMARK_ADDED = ("REMARK_ADDED", "Remark Added")
    PAYMENT_RECEIVED = ("PAYMENT_RECEIVED", "Payment Received")
    VIN_ASSIGNED = ("VIN_ASSIGNED", "VIN Assigned")
    SENSITIVE_FIELD_VIEWED = ("SENSITIVE_FIELD_VIEWED", "Sensitive Field Viewed")
    APS_SYNC = ("APS_SYNC", "APS Synchronisation")


class RoleCode(LabelledStr):
    SALES_CONSULTANT = ("SALES_CONSULTANT", "Sales Consultant")
    DELIVERY_ADVISOR = ("DELIVERY_ADVISOR", "Delivery Advisor")
    CUSTOMER_SERVICE = ("CUSTOMER_SERVICE", "Customer Service")
    OPERATIONS_SUPERVISOR = ("OPERATIONS_SUPERVISOR", "Delivery Operations Supervisor")
    REGIONAL_MANAGER = ("REGIONAL_MANAGER", "Regional Manager")
    SYSTEM_ADMIN = ("SYSTEM_ADMIN", "System Administrator")


class QuickFilter(LabelledStr):
    """Quick-filter tabs above the order list (PRD §5.1.2).

    Codes stay snake_case on the wire because `types.ts` declares them that way
    and they are dict *keys* in `quickFilterCounts`, not model fields, so the
    camelCase alias generator never touches them.
    """

    ALL = ("all", "All")
    PENDING_DELIVERY = ("pending_delivery", "Pending Delivery")
    THIS_WEEK = ("this_week", "Delivering This Week")
    OVERDUE = ("overdue", "Overdue")
    MINE = ("mine", "Assigned to Me")


def options(enum_cls: type[LabelledStr]) -> list[dict[str, str]]:
    """Render an enum as the `[{code, label}]` list the filter controls consume."""
    return [{"code": member.value, "label": member.label} for member in enum_cls]
