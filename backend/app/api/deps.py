"""Request-scoped dependencies: who is calling, and what did they ask for.

Identity comes from the `X-Demo-Role` header (DEMO-CONTRACT §4). There is no
login in the demo, but the server still re-derives scope and permissions from the
role on every request rather than trusting anything the client sends about what
it should be allowed to see.
"""

from __future__ import annotations

from typing import Annotated

from fastapi import Depends, Header, Query

from app.domain.enums import QuickFilter, RoleCode
from app.domain.errors import UnknownRole
from app.domain.identity import Identity
from app.seed.personas import DEFAULT_PERSONA, persona_for
from app.services.delivery_appointments import parse_appointment
from app.services.order_query import DEFAULT_PAGE_SIZE, DEFAULT_SORT_BY, DEFAULT_SORT_DIR, OrderQuery


def resolve_identity(
    x_demo_role: Annotated[str | None, Header(alias="X-Demo-Role")] = None,
) -> Identity:
    """Absent or blank header → the default Zhang Li persona."""
    if not x_demo_role:
        return DEFAULT_PERSONA
    try:
        role = RoleCode(x_demo_role)
    except ValueError as exc:
        raise UnknownRole(f"'{x_demo_role}' is not a known role.") from exc
    return persona_for(role)


CurrentIdentity = Annotated[Identity, Depends(resolve_identity)]


def _quick_filter(value: str | None) -> QuickFilter:
    """Unknown values fall back to `all` rather than 400-ing a browsing user."""
    try:
        return QuickFilter(value) if value else QuickFilter.ALL
    except ValueError:
        return QuickFilter.ALL


def resolve_order_query(
    orderNo: Annotated[str | None, Query()] = None,
    customerName: Annotated[str | None, Query()] = None,
    customerPhone: Annotated[str | None, Query()] = None,
    modelCodes: Annotated[list[str] | None, Query()] = None,
    statuses: Annotated[list[str] | None, Query()] = None,
    storeId: Annotated[str | None, Query()] = None,
    advisorId: Annotated[str | None, Query()] = None,
    orderedFrom: Annotated[str | None, Query()] = None,
    orderedTo: Annotated[str | None, Query()] = None,
    etaFrom: Annotated[str | None, Query()] = None,
    etaTo: Annotated[str | None, Query()] = None,
    quickFilter: Annotated[str | None, Query()] = None,
    appointment: Annotated[str | None, Query()] = None,
    page: Annotated[int, Query(ge=1)] = 1,
    pageSize: Annotated[int, Query(ge=1, le=100)] = DEFAULT_PAGE_SIZE,
    sortBy: Annotated[str, Query()] = DEFAULT_SORT_BY,
    sortDir: Annotated[str, Query()] = DEFAULT_SORT_DIR,
) -> OrderQuery:
    """Translate the camelCase query string into the internal query object."""
    return OrderQuery(
        order_no=orderNo,
        customer_name=customerName,
        customer_phone=customerPhone,
        model_codes=tuple(modelCodes or ()),
        statuses=tuple(statuses or ()),
        store_id=storeId,
        advisor_id=advisorId,
        ordered_from=orderedFrom,
        ordered_to=orderedTo,
        eta_from=etaFrom,
        eta_to=etaTo,
        quick_filter=_quick_filter(quickFilter),
        # Unknown codes are a 400 here, before any order is read.
        appointment=parse_appointment(appointment),
        page=page,
        page_size=pageSize,
        sort_by=sortBy,
        sort_dir=sortDir,
    )


CurrentOrderQuery = Annotated[OrderQuery, Depends(resolve_order_query)]
