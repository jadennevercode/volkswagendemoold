"""Role → permission matrix and role → data-scope rules (DEMO-CONTRACT §2.4).

PRD §2.2 is explicit that the visible data range is decided by store membership
plus order ownership and is "forced into the query condition, not relied upon by
frontend hiding". This module is the declaration of that rule; the repository
layer is where it is applied.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import Enum

from app.domain.enums import RoleCode


class Scope(str, Enum):
    """How much of the order book a role may see."""

    OWN_ORDERS = "OWN_ORDERS"
    OWN_STORE = "OWN_STORE"
    OWN_REGION = "OWN_REGION"
    ALL = "ALL"


PERMISSION_KEYS: tuple[str, ...] = (
    "view_order_detail",
    "view_full_phone",
    "create_order",
    "change_delivery_date",
    "cancel_order",
    "add_remark",
    "export_orders",
    "view_audit_trail",
)


@dataclass(frozen=True)
class RolePolicy:
    """Everything the server needs to know about a role, in one immutable row."""

    scope: Scope
    scope_label: str
    granted: frozenset[str]

    def permissions(self) -> dict[str, bool]:
        """Dense permission map — every key present, so the UI never sees `undefined`."""
        return {key: key in self.granted for key in PERMISSION_KEYS}


_ALL_PERMISSIONS = frozenset(PERMISSION_KEYS)

# Transcribed cell-for-cell from DEMO-CONTRACT §2.4 / PRD §2.2.
ROLE_POLICIES: dict[RoleCode, RolePolicy] = {
    RoleCode.SALES_CONSULTANT: RolePolicy(
        scope=Scope.OWN_ORDERS,
        scope_label="Own orders",
        granted=frozenset({"view_order_detail", "view_full_phone", "create_order", "add_remark"}),
    ),
    RoleCode.DELIVERY_ADVISOR: RolePolicy(
        scope=Scope.OWN_ORDERS,
        scope_label="Own orders",
        granted=frozenset(
            {
                "view_order_detail",
                "view_full_phone",
                "change_delivery_date",
                "add_remark",
                "view_audit_trail",
            }
        ),
    ),
    RoleCode.CUSTOMER_SERVICE: RolePolicy(
        scope=Scope.OWN_STORE,
        scope_label="All orders in own store",
        granted=frozenset(
            {"view_order_detail", "view_full_phone", "add_remark", "view_audit_trail"}
        ),
    ),
    RoleCode.OPERATIONS_SUPERVISOR: RolePolicy(
        scope=Scope.OWN_STORE,
        scope_label="Own store",
        granted=_ALL_PERMISSIONS,
    ),
    RoleCode.REGIONAL_MANAGER: RolePolicy(
        # The one role without `view_full_phone`: regional reporting never needs
        # a customer's number, so the matrix withholds it.
        scope=Scope.OWN_REGION,
        scope_label="Own region",
        granted=frozenset({"view_order_detail", "export_orders", "view_audit_trail"}),
    ),
    RoleCode.SYSTEM_ADMIN: RolePolicy(
        scope=Scope.ALL,
        scope_label="All stores",
        granted=_ALL_PERMISSIONS,
    ),
}


def policy_for(role: RoleCode) -> RolePolicy:
    return ROLE_POLICIES[role]


def permissions_for(role: RoleCode) -> dict[str, bool]:
    return ROLE_POLICIES[role].permissions()


def has_permission(role: RoleCode, key: str) -> bool:
    """Unknown keys deny by default rather than raising — fail closed."""
    return key in ROLE_POLICIES[role].granted
