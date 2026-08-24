"""The caller's identity as the server understands it.

Everything downstream — scope filtering, permission checks, audit attribution —
reads from this one immutable object, so there is never a second, looser notion
of "who is asking" floating around the codebase.
"""

from __future__ import annotations

from dataclasses import dataclass

from app.domain.enums import RoleCode
from app.domain.permissions import RolePolicy, policy_for


@dataclass(frozen=True)
class Identity:
    user_id: str
    name: str
    role: RoleCode
    store_id: str
    store_name: str
    region: str
    # Demo-only: real deployments would take this from the request socket.
    ip: str = "10.42.7.19"

    @property
    def policy(self) -> RolePolicy:
        return policy_for(self.role)

    @property
    def scope_label(self) -> str:
        return self.policy.scope_label

    def can(self, permission_key: str) -> bool:
        return permission_key in self.policy.granted
