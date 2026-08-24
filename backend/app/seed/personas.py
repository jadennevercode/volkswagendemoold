"""One demo persona per role, for the `X-Demo-Role` identity switch.

The default is Zhang Li (DEMO-CONTRACT §2.4). The other five exist so the role
switcher demonstrates *server-side* scoping: switching role changes what the API
returns, not merely what the UI draws.

The Regional Manager deliberately sits in APAC South, the only region holding two
stores, so "own region" is visibly wider than "own store" rather than being an
indistinguishable synonym for it.
"""

from __future__ import annotations

from app.domain.enums import RoleCode
from app.domain.identity import Identity
from app.seed.catalog import STORES_BY_ID


def _identity(user_id: str, name: str, role: RoleCode, store_id: str) -> Identity:
    store = STORES_BY_ID[store_id]
    return Identity(
        user_id=user_id,
        name=name,
        role=role,
        store_id=store.store_id,
        store_name=store.name,
        region=store.region,
    )


PERSONAS: dict[RoleCode, Identity] = {
    RoleCode.SALES_CONSULTANT: _identity(
        "U-SC-2001", "Wu Jiaming", RoleCode.SALES_CONSULTANT, "ST-SHA-01"
    ),
    RoleCode.DELIVERY_ADVISOR: _identity(
        "U-DA-1001", "Zhang Li", RoleCode.DELIVERY_ADVISOR, "ST-SHA-01"
    ),
    RoleCode.CUSTOMER_SERVICE: _identity(
        "U-CS-3001", "Yao Chunmei", RoleCode.CUSTOMER_SERVICE, "ST-SHA-01"
    ),
    RoleCode.OPERATIONS_SUPERVISOR: _identity(
        "U-OS-4001", "Han Yifei", RoleCode.OPERATIONS_SUPERVISOR, "ST-SHA-01"
    ),
    RoleCode.REGIONAL_MANAGER: _identity(
        "U-RM-5001", "Elaine Koh", RoleCode.REGIONAL_MANAGER, "ST-SZX-01"
    ),
    RoleCode.SYSTEM_ADMIN: _identity(
        "U-AD-6001", "Priya Raman", RoleCode.SYSTEM_ADMIN, "ST-SHA-01"
    ),
}

DEFAULT_ROLE = RoleCode.DELIVERY_ADVISOR
DEFAULT_PERSONA = PERSONAS[DEFAULT_ROLE]


def persona_for(role: RoleCode) -> Identity:
    return PERSONAS[role]
