"""Delivery-appointment dashboard counts (WI-002 criteria 1.x, 4.x, 5.1, 6.1).

The tiles count the viewer's visible orders through the same predicates the order
list filter uses (criterion 3.4). The response carries counts, labels, the
business date and drill-through query strings only: no customer fields.
"""

from __future__ import annotations

from app.domain.identity import Identity
from app.domain.models import Wire
from app.repositories.log_repo import LogRepository, log_repository
from app.repositories.notification_repo import NotificationRepository, notification_repository
from app.repositories.order_repo import OrderRepository, order_repository
from app.seed.lifecycle import DEMO_TODAY
from app.services.delivery_appointments import (
    AT_RISK_OR_OVERDUE,
    CONFIRMED,
    DATE_ONLY,
    UNNOTIFIED,
    appointment_predicate,
    is_at_risk,
    is_overdue,
)

EMPTY_SCOPE_MESSAGE = "No orders in your scope"
UNNOTIFIED_FOOTNOTE = (
    "Notification records in this version come from a simulator and are not real customer messages."
)

TILE_LABELS: dict[str, str] = {
    CONFIRMED: "Confirmed appointments",
    DATE_ONLY: "Date-only bookings",
    AT_RISK_OR_OVERDUE: "At-risk / overdue",
    UNNOTIFIED: "Unnotified reschedules",
}


class DashboardTile(Wire):
    key: str
    label: str
    count: int
    drill_through: str
    footnote: str | None = None
    # Only on the at-risk / overdue tile: the two numbers under the count (criterion 1.4).
    overdue: int | None = None
    at_risk: int | None = None


class DeliveryAppointmentDashboard(Wire):
    as_of: str
    empty_message: str | None = None
    tiles: list[DashboardTile]


class DeliveryDashboardService:
    def __init__(
        self,
        orders: OrderRepository = order_repository,
        logs: LogRepository = log_repository,
        notifications: NotificationRepository = notification_repository,
    ) -> None:
        self._orders = orders
        self._logs = logs
        self._notifications = notifications

    def summary(self, identity: Identity) -> DeliveryAppointmentDashboard:
        # Scope first, as on the order list: counts never cover orders the viewer cannot see.
        visible = self._orders.visible_orders(identity)

        def count(code: str) -> int:
            keep = appointment_predicate(code, self._logs.for_order, self._notifications.for_order)
            return sum(1 for order in visible if keep(order))

        tiles = [
            DashboardTile(
                key=CONFIRMED,
                label=TILE_LABELS[CONFIRMED],
                count=count(CONFIRMED),
                drill_through=f"appointment={CONFIRMED}",
            ),
            DashboardTile(
                key=DATE_ONLY,
                label=TILE_LABELS[DATE_ONLY],
                count=count(DATE_ONLY),
                drill_through=f"appointment={DATE_ONLY}",
            ),
            DashboardTile(
                key=AT_RISK_OR_OVERDUE,
                label=TILE_LABELS[AT_RISK_OR_OVERDUE],
                count=count(AT_RISK_OR_OVERDUE),
                drill_through=f"appointment={AT_RISK_OR_OVERDUE}",
                overdue=sum(1 for order in visible if is_overdue(order)),
                at_risk=sum(1 for order in visible if is_at_risk(order)),
            ),
        ]
        # Criterion 1.3: the tile is left out for holders of no audit permission, not greyed out.
        if identity.can("view_audit_trail"):
            tiles.append(
                DashboardTile(
                    key=UNNOTIFIED,
                    label=TILE_LABELS[UNNOTIFIED],
                    count=count(UNNOTIFIED),
                    drill_through=f"appointment={UNNOTIFIED}",
                    footnote=UNNOTIFIED_FOOTNOTE,
                )
            )

        return DeliveryAppointmentDashboard(
            as_of=DEMO_TODAY,
            empty_message=None if visible else EMPTY_SCOPE_MESSAGE,
            tiles=tiles,
        )


delivery_dashboard_service = DeliveryDashboardService()
