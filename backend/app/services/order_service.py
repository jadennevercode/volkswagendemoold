"""Order use cases: search, detail, and the three audited mutations.

Every method takes the caller's `Identity` and starts from the repository's
scoped view, so permission and scope are never optional arguments a caller can
forget to pass.
"""

from __future__ import annotations

import json
import re
from datetime import datetime
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from app.domain.enums import ChangeReason, OperationType
from app.domain.errors import OrderLockedForEdit, OrderNotFound, PermissionDenied, ValidationFailed
from app.domain.identity import Identity
from app.domain.models import (
    DeliveryWindow,
    DetailPermissions,
    OrderRecord,
    RevealPhoneResponse,
)
from app.repositories.notification_repo import NotificationRepository, notification_repository
from app.domain.state_machine import is_read_only
from app.repositories.log_repo import LogRepository, log_repository
from app.repositories.order_repo import OrderRepository, order_repository
from app.seed.lifecycle import DEMO_TODAY
from app.services import audit
from app.services.delivery_appointments import UNNOTIFIED, appointment_predicate, is_at_risk, is_overdue
from app.services.notification_service import NotificationServiceSimulator, notification_service
from app.services.order_query import (
    OrderQuery,
    matches,
    paginate,
    quick_filter_counts,
    quick_filter_predicate,
    sort_orders,
)
from app.services.projections import (
    OrderDetailPageResponse,
    OrderListPageResponse,
    to_list_row,
    to_order,
)

ISO_DATE_LENGTH = 10
MAX_REMARK_LENGTH = 500
OFFSET_SUFFIX = re.compile(r"(?:Z|[+-]\d{2}:\d{2})$")


class OrderService:
    def __init__(
        self,
        orders: OrderRepository = order_repository,
        logs: LogRepository = log_repository,
        notifications: NotificationRepository = notification_repository,
        notification_gateway: NotificationServiceSimulator = notification_service,
    ) -> None:
        self._orders = orders
        self._logs = logs
        self._notifications = notifications
        self._notification_gateway = notification_gateway

    # --- reads ---------------------------------------------------------------

    def search(self, identity: Identity, query: OrderQuery) -> OrderListPageResponse:
        # Refused before any order is read: the unnotified filter reveals audit data (WI-002 3.3).
        if query.appointment == UNNOTIFIED and not identity.can("view_audit_trail"):
            raise PermissionDenied("Your role cannot filter by unnotified reschedules.")

        # Scope first, always: counting or paging before this would leak volume
        # information about orders the caller may not see (PRD §2.2).
        scoped = self._orders.visible_orders(identity)
        searched = [order for order in scoped if matches(order, query)]
        if query.appointment:
            keep = appointment_predicate(
                query.appointment, self._logs.for_order, self._notifications.for_order
            )
            searched = [order for order in searched if keep(order)]
        counts = quick_filter_counts(searched, identity.name)

        bucket = quick_filter_predicate(query.quick_filter, identity.name)
        selected = [order for order in searched if bucket(order)]
        ordered = sort_orders(selected, query.sort_by, query.sort_dir)
        page = paginate(ordered, query.page, query.page_size)

        return OrderListPageResponse(
            items=[to_list_row(order) for order in page],
            total=len(ordered),
            page=max(query.page, 1),
            page_size=query.page_size,
            quick_filter_counts=counts,
            as_of=DEMO_TODAY,
        )

    def detail(self, identity: Identity, order_no: str) -> OrderDetailPageResponse:
        return self._detail_for(identity, self._require(identity, order_no))

    # --- mutations -----------------------------------------------------------

    def change_delivery_date(
        self, identity: Identity, order_no: str, new_date: str, reason: str, remark: str | None
    ) -> OrderDetailPageResponse:
        """PRD §7.2 R3–R6.

        V1.0-LIMITATION (PRD §7.2 R6): no notification is emitted here. Do not
        add one. The customer only finds out because the delivery advisor picks
        up the phone — that gap is the entire premise of the V1.1 change request,
        so making this method "helpfully" publish an event would erase the demo.
        """
        if not identity.can("change_delivery_date"):
            raise PermissionDenied("Your role cannot change the delivery date of an order.")
        order = self._require(identity, order_no)
        if is_read_only(order.order_status):
            raise OrderLockedForEdit(
                f"Order {order.order_no} is {order.order_status.label.lower()} and can no longer be rescheduled."
            )
        if order.delivery_window is not None:
            raise ValidationFailed(
                "This order has an authoritative delivery window; use the delivery-window endpoint."
            )

        self._validate_date(new_date)
        change_reason = self._validate_reason(reason)
        previous = order.estimated_delivery_date

        timestamp = audit.record(
            order,
            identity,
            OperationType.DELIVERY_DATE_CHANGED,
            field_name="estimatedDeliveryDate",
            old_value=previous,
            new_value=new_date,
            remark=f"{change_reason.label}{f' — {remark}' if remark else ''}",
        ).operated_at
        self._orders.apply_delivery_date(order, new_date, identity.name, timestamp)
        return self._detail_for(identity, order)

    def change_delivery_window(
        self,
        identity: Identity,
        order_no: str,
        start_at: str,
        end_at: str,
        store_timezone: str,
        source: str,
        change_id: str,
        reason: str,
        remark: str | None,
        release_manual_override: bool,
    ) -> OrderDetailPageResponse:
        """Accept one authoritative delivery window and record its notification result."""
        if not identity.can("change_delivery_date"):
            raise PermissionDenied("Your role cannot change the delivery window of an order.")
        order = self._require(identity, order_no)
        if is_read_only(order.order_status):
            raise OrderLockedForEdit(
                f"Order {order.order_no} is {order.order_status.label.lower()} and can no longer be rescheduled."
            )

        cleaned_change_id = (change_id or "").strip()
        if not cleaned_change_id:
            raise ValidationFailed("A change id is required for idempotent delivery-window writes.")
        if self._notifications.was_processed(cleaned_change_id):
            return self._detail_for(identity, order)

        window = self._validate_window(start_at, end_at, store_timezone)
        change_reason = self._validate_reason(reason)
        if source == "APS" and order.manual_override and not release_manual_override:
            raise ValidationFailed(
                "The manual delivery window remains authoritative until it is explicitly released."
            )

        previous = order.delivery_window
        if previous == window:
            self._orders.apply_delivery_window(
                order, window, source, identity.name, order.updated_at
            )
            self._notifications.append_delivery(cleaned_change_id, [])
            return self._detail_for(identity, order)

        timestamp = audit.record(
            order,
            identity,
            OperationType.APS_SYNC if source == "APS" else OperationType.DELIVERY_DATE_CHANGED,
            field_name="deliveryWindow",
            old_value=self._window_snapshot(previous),
            new_value=self._window_snapshot(window),
            remark=f"{change_reason.label}{f' — {remark}' if remark else ''}",
        ).operated_at
        self._orders.apply_delivery_window(order, window, source, identity.name, timestamp)

        records = (
            self._notification_gateway.deliver_window_change(
                order, cleaned_change_id, previous, window, timestamp
            )
            if previous is not None
            else []
        )
        self._notifications.append_delivery(cleaned_change_id, records)
        return self._detail_for(identity, order)

    def add_remark(self, identity: Identity, order_no: str, text: str) -> OrderDetailPageResponse:
        """Allowed even on delivered orders — §7.1 keeps remarks open by design."""
        if not identity.can("add_remark"):
            raise PermissionDenied("Your role cannot add remarks to an order.")
        order = self._require(identity, order_no)
        cleaned = (text or "").strip()
        if not cleaned:
            raise ValidationFailed("A remark cannot be empty.")
        if len(cleaned) > MAX_REMARK_LENGTH:
            raise ValidationFailed(f"A remark must be {MAX_REMARK_LENGTH} characters or fewer.")

        timestamp = audit.record(
            order,
            identity,
            OperationType.REMARK_ADDED,
            field_name="remark",
            old_value=order.remark,
            new_value=cleaned,
        ).operated_at
        self._orders.apply_remark(order, cleaned, identity.name, timestamp)
        return self._detail_for(identity, order)

    def reveal_phone(self, identity: Identity, order_no: str) -> RevealPhoneResponse:
        """PRD §7.3 — unmasking is a permission *and* an audited event."""
        if not identity.can("view_full_phone"):
            raise PermissionDenied("Your role cannot view full customer phone numbers.")
        order = self._require(identity, order_no)
        audit.record(
            order,
            identity,
            OperationType.SENSITIVE_FIELD_VIEWED,
            field_name="customerPhone",
            remark="Full customer phone number revealed",
        )
        return RevealPhoneResponse(phone=order.customer_phone)

    # --- helpers -------------------------------------------------------------

    def _require(self, identity: Identity, order_no: str) -> OrderRecord:
        order = self._orders.find_visible(identity, order_no)
        if order is None:
            raise OrderNotFound(f"Order {order_no} was not found.")
        return order

    def _detail_for(self, identity: Identity, order: OrderRecord) -> OrderDetailPageResponse:
        may_audit = identity.can("view_audit_trail")
        return OrderDetailPageResponse(
            as_of=DEMO_TODAY,
            overdue=is_overdue(order),
            at_risk=is_at_risk(order),
            order=to_order(order),
            payments=self._orders.payments_for(order),
            # Withheld server-side, not merely hidden by the UI, for roles the
            # §2.4 matrix denies the audit trail to.
            logs=self._logs.for_order(order.order_id) if may_audit else [],
            notifications=self._notifications.for_order(order.order_id) if may_audit else [],
            tracking_nodes=self._orders.tracking_for(order),
            permissions=DetailPermissions(
                change_delivery_date=identity.can("change_delivery_date"),
                add_remark=identity.can("add_remark"),
                view_full_phone=identity.can("view_full_phone"),
                view_audit_trail=may_audit,
            ),
        )

    @staticmethod
    def _validate_date(value: str) -> None:
        # V1.0-LIMITATION: validated as a bare `YYYY-MM-DD` string and stored as
        # one. Parsing it into a date here would be the first step towards
        # inventing the timezone the V1.0 contract does not have.
        if len(value) != ISO_DATE_LENGTH or value[4] != "-" or value[7] != "-":
            raise ValidationFailed("The new delivery date must be in YYYY-MM-DD form.")
        year, month, day = value.split("-")
        if not (year.isdigit() and month.isdigit() and day.isdigit()):
            raise ValidationFailed("The new delivery date must be in YYYY-MM-DD form.")
        if not (1 <= int(month) <= 12 and 1 <= int(day) <= 31):
            raise ValidationFailed("The new delivery date is not a real calendar date.")

    @staticmethod
    def _validate_reason(reason: str) -> ChangeReason:
        # PRD §7.2 R4 — a change without a stated reason is not accepted at all.
        if not reason:
            raise ValidationFailed("A change reason is required.")
        try:
            return ChangeReason(reason)
        except ValueError as exc:
            raise ValidationFailed(f"'{reason}' is not a valid change reason.") from exc

    @staticmethod
    def _validate_window(start_at: str, end_at: str, store_timezone: str) -> DeliveryWindow:
        if not OFFSET_SUFFIX.search(start_at) or not OFFSET_SUFFIX.search(end_at):
            raise ValidationFailed("Delivery-window start and end must include an explicit UTC offset.")
        try:
            start = datetime.fromisoformat(start_at.replace("Z", "+00:00"))
            end = datetime.fromisoformat(end_at.replace("Z", "+00:00"))
        except ValueError as exc:
            raise ValidationFailed("Delivery-window start and end must be valid ISO timestamps.") from exc
        if start.utcoffset() is None or end.utcoffset() is None:
            raise ValidationFailed("Delivery-window start and end must include an explicit UTC offset.")
        if start >= end:
            raise ValidationFailed("Delivery-window end must be later than its start.")
        try:
            zone = ZoneInfo(store_timezone)
        except ZoneInfoNotFoundError as exc:
            raise ValidationFailed("The delivery window must reference a valid IANA store timezone.") from exc
        if (
            start.astimezone(zone).utcoffset() != start.utcoffset()
            or end.astimezone(zone).utcoffset() != end.utcoffset()
        ):
            raise ValidationFailed("Delivery-window offsets must match the IANA store timezone.")
        return DeliveryWindow(
            start_at=start.isoformat(timespec="minutes"),
            end_at=end.isoformat(timespec="minutes"),
            store_timezone=store_timezone,
        )

    @staticmethod
    def _window_snapshot(window: DeliveryWindow | None) -> str | None:
        if window is None:
            return None
        return json.dumps(window.model_dump(by_alias=True), ensure_ascii=False, sort_keys=True)


order_service = OrderService()
