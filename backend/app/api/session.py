"""`GET /api/session` — who am I, what may I do, who else can I become."""

from __future__ import annotations

from fastapi import APIRouter

from app.api.deps import CurrentIdentity
from app.domain.enums import RoleCode
from app.domain.models import AvailableRole, Permissions, Session, SessionUser
from app.domain.permissions import permissions_for
from app.seed.personas import PERSONAS

router = APIRouter()


@router.get("/session", response_model=Session)
def get_session(identity: CurrentIdentity) -> Session:
    return Session(
        user=SessionUser(
            user_id=identity.user_id,
            name=identity.name,
            role=identity.role.value,
            role_label=identity.role.label,
            store_id=identity.store_id,
            store_name=identity.store_name,
            region=identity.region,
            scope_label=identity.scope_label,
        ),
        permissions=Permissions.model_validate(permissions_for(identity.role)),
        # The switcher advertises the persona behind each role so the demo can
        # explain *why* the visible order count changes when you switch.
        available_roles=[
            AvailableRole(
                role=role.value,
                label=role.label,
                name=PERSONAS[role].name,
                scope_label=PERSONAS[role].scope_label,
            )
            for role in RoleCode
        ],
    )
