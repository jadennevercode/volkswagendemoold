"""Order repository — and the only place data scope is enforced.

PRD §2.2: "the visible data range of non-admin roles is determined by store
membership plus order ownership, injected into the query as a SQL condition, not
relied upon by hiding things in the frontend."

This module is that condition. Every read path — list, counts, detail, and the
lookups behind the mutating endpoints — goes through `visible_orders` or
`find_visible`, so no caller can accidentally page or count over rows the user is
not allowed to see. Filtering and pagination happen strictly *after* this.
"""

from __future__ import annotations

from collections.abc import Callable

from app.domain.enums import RoleCode
from app.domain.identity import Identity
from app.domain.models import DeliveryWindow, OrderRecord, PaymentRecord, VehicleTrackingNode
from app.domain.permissions import Scope
from app.repositories.store import STORE, InMemoryStore

OrderPredicate = Callable[[OrderRecord], bool]

# "Own orders" means something different per role: a sales consultant owns what
# they sold, a delivery advisor owns what they are delivering.
_OWNERSHIP_FIELD: dict[RoleCode, str] = {
    RoleCode.SALES_CONSULTANT: "sales_consultant",
    RoleCode.DELIVERY_ADVISOR: "delivery_advisor",
}


def _scope_predicate(identity: Identity) -> OrderPredicate:
    scope = identity.policy.scope
    if scope is Scope.ALL:
        return lambda order: True
    if scope is Scope.OWN_REGION:
        return lambda order: order.region == identity.region
    if scope is Scope.OWN_STORE:
        return lambda order: order.store_id == identity.store_id
    # Scope.OWN_ORDERS — ownership is by name because that is what the order
    # rows carry; a real schema would join on the staff id.
    field = _OWNERSHIP_FIELD.get(identity.role)
    if field is None:
        # Fail closed: an unmapped role sees nothing rather than everything.
        return lambda order: False
    return lambda order: getattr(order, field) == identity.name


class OrderRepository:
    def __init__(self, store: InMemoryStore = STORE) -> None:
        self._store = store

    def visible_orders(self, identity: Identity) -> list[OrderRecord]:
        """Every order this identity may see, scope applied, nothing else."""
        allowed = _scope_predicate(identity)
        return [order for order in self._store.orders if allowed(order)]

    def find_visible(self, identity: Identity, order_no: str) -> OrderRecord | None:
        """Look up one order, still through the scope filter.

        An out-of-scope order is indistinguishable from a non-existent one, which
        is what keeps the detail route from being an enumeration oracle.
        """
        order = self._store.order_by_no(order_no)
        if order is None or not _scope_predicate(identity)(order):
            return None
        return order

    def payments_for(self, order: OrderRecord) -> list[PaymentRecord]:
        return self._store.payments(order.order_id)

    def tracking_for(self, order: OrderRecord) -> list[VehicleTrackingNode]:
        return self._store.tracking(order.order_id)

    def apply_delivery_date(self, order: OrderRecord, new_date: str, actor: str, updated_at: str) -> None:
        """Persist a manual delivery-date override (PRD §7.2 R3).

        Mutation lives here rather than in the service so there is exactly one
        place where stored order state changes.
        """
        order.estimated_delivery_date = new_date
        order.manual_override = True
        order.updated_by = actor
        order.updated_at = updated_at

    def apply_delivery_window(
        self,
        order: OrderRecord,
        window: DeliveryWindow,
        source: str,
        actor: str,
        updated_at: str,
    ) -> None:
        """Persist an accepted authoritative window and retain date compatibility."""
        order.delivery_window = window
        order.estimated_delivery_date = window.start_at[:10]
        order.manual_override = source == "MANUAL"
        order.updated_by = actor
        order.updated_at = updated_at

    def apply_remark(self, order: OrderRecord, remark: str, actor: str, updated_at: str) -> None:
        order.remark = remark
        order.updated_by = actor
        order.updated_at = updated_at


order_repository = OrderRepository()
