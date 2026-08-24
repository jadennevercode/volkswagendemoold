"""`GET /api/dictionaries` — the option lists behind the filter panel.

PRD §5.1.1 says the delivery-store dropdown is "constrained by data permission",
so the store and advisor lists are narrowed to the caller's scope here. Offering
a store filter that can only ever return zero rows would be worse than not
offering it.
"""

from __future__ import annotations

from fastapi import APIRouter

from app.api.deps import CurrentIdentity
from app.domain.enums import (
    ChangeReason,
    LogisticsStatus,
    OrderStatus,
    OrderType,
    PaymentMethod,
    ProductionStatus,
    RoleCode,
    SourceChannel,
    options,
)
from app.domain.identity import Identity
from app.domain.models import Dictionaries, EnumOption, ModelOption, StoreOption
from app.domain.permissions import Scope
from app.seed.catalog import DELIVERY_ADVISORS, MODELS, STORES, StoreDef

router = APIRouter()


def _visible_stores(identity: Identity) -> list[StoreDef]:
    scope = identity.policy.scope
    if scope is Scope.ALL:
        return list(STORES)
    if scope is Scope.OWN_REGION:
        return [store for store in STORES if store.region == identity.region]
    return [store for store in STORES if store.store_id == identity.store_id]


def _visible_advisors(identity: Identity, stores: list[StoreDef]) -> list[str]:
    # A delivery advisor only ever sees their own orders, so listing colleagues
    # would just be a menu of empty results.
    if identity.role is RoleCode.DELIVERY_ADVISOR:
        return [identity.name]
    store_ids = {store.store_id for store in stores}
    return [advisor.name for advisor in DELIVERY_ADVISORS if advisor.store_id in store_ids]


def _enum_options(enum_cls) -> list[EnumOption]:
    return [EnumOption.model_validate(option) for option in options(enum_cls)]


@router.get("/dictionaries", response_model=Dictionaries)
def get_dictionaries(identity: CurrentIdentity) -> Dictionaries:
    stores = _visible_stores(identity)
    return Dictionaries(
        order_statuses=_enum_options(OrderStatus),
        change_reasons=_enum_options(ChangeReason),
        order_types=_enum_options(OrderType),
        source_channels=_enum_options(SourceChannel),
        production_statuses=_enum_options(ProductionStatus),
        logistics_statuses=_enum_options(LogisticsStatus),
        payment_methods=_enum_options(PaymentMethod),
        models=[
            ModelOption(model_code=model.model_code, model_name=model.model_name)
            for model in MODELS
        ],
        # `stores` is the caller's permitted scope and drives the delivery-store
        # filter (PRD Sect. 5.1.1 - the filter is bound by data permission).
        stores=[_to_option(store) for store in stores],
        # `network_stores` is the full dealer network, for display-only chrome
        # such as the top-bar store switcher (PRD Sect. 4.1). It confers no
        # access: every option there is inert, and the order repository still
        # scopes by role. The two lists are kept separate because collapsing
        # them makes a single-store user's switcher look broken.
        network_stores=[_to_option(store) for store in STORES],
        delivery_advisors=_visible_advisors(identity, stores),
    )


def _to_option(store: StoreDef) -> StoreOption:
    return StoreOption(
        store_id=store.store_id,
        name=store.name,
        region=store.region,
        city=store.city,
        timezone_label=store.timezone_label,
    )
