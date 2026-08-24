"""PRD §2.2 — scope is enforced in the repository, not by hiding things in the UI."""

from __future__ import annotations

import pytest

from app.domain.enums import RoleCode
from app.domain.permissions import Scope, has_permission, permissions_for
from app.repositories.order_repo import OrderRepository
from app.repositories.store import STORE
from app.seed.personas import persona_for
from app.services.masking import mask_identifier, mask_phone
from tests.conftest import headers_for

repository = OrderRepository()


def _order_of(advisor_name: str):
    return next(order for order in STORE.orders if order.delivery_advisor == advisor_name)


def test_delivery_advisor_sees_only_their_own_orders():
    zhang_li = persona_for(RoleCode.DELIVERY_ADVISOR)
    visible = repository.visible_orders(zhang_li)
    assert visible
    assert {order.delivery_advisor for order in visible} == {zhang_li.name}


def test_delivery_advisor_cannot_open_a_colleagues_order():
    zhang_li = persona_for(RoleCode.DELIVERY_ADVISOR)
    colleague_order = _order_of("Chen Yuwen")
    # Same store, different owner: still invisible, and indistinguishable from
    # an order that does not exist.
    assert colleague_order.store_id == zhang_li.store_id
    assert repository.find_visible(zhang_li, colleague_order.order_no) is None


def test_customer_service_sees_the_whole_store_but_not_other_stores():
    identity = persona_for(RoleCode.CUSTOMER_SERVICE)
    visible = repository.visible_orders(identity)
    assert {order.store_id for order in visible} == {identity.store_id}
    assert len({order.delivery_advisor for order in visible}) > 1


def test_regional_manager_sees_every_store_in_their_region():
    identity = persona_for(RoleCode.REGIONAL_MANAGER)
    visible = repository.visible_orders(identity)
    assert {order.region for order in visible} == {identity.region}
    assert len({order.store_id for order in visible}) > 1


def test_system_admin_sees_everything():
    visible = repository.visible_orders(persona_for(RoleCode.SYSTEM_ADMIN))
    assert len(visible) == len(STORE.orders)


def test_sales_consultant_scope_follows_the_sales_column():
    identity = persona_for(RoleCode.SALES_CONSULTANT)
    visible = repository.visible_orders(identity)
    assert visible
    assert {order.sales_consultant for order in visible} == {identity.name}


@pytest.mark.parametrize(
    ("role", "scope"),
    [
        (RoleCode.SALES_CONSULTANT, Scope.OWN_ORDERS),
        (RoleCode.DELIVERY_ADVISOR, Scope.OWN_ORDERS),
        (RoleCode.CUSTOMER_SERVICE, Scope.OWN_STORE),
        (RoleCode.OPERATIONS_SUPERVISOR, Scope.OWN_STORE),
        (RoleCode.REGIONAL_MANAGER, Scope.OWN_REGION),
        (RoleCode.SYSTEM_ADMIN, Scope.ALL),
    ],
)
def test_scope_matrix_matches_the_contract(role, scope):
    assert persona_for(role).policy.scope is scope


def test_only_the_regional_manager_is_denied_the_full_phone():
    denied = [role for role in RoleCode if not has_permission(role, "view_full_phone")]
    assert denied == [RoleCode.REGIONAL_MANAGER]


def test_permission_map_is_dense_for_every_role():
    for role in RoleCode:
        assert len(permissions_for(role)) == 8


def test_unknown_permission_keys_fail_closed():
    assert not has_permission(RoleCode.SYSTEM_ADMIN, "delete_everything")


def test_regional_manager_never_receives_an_unmasked_phone(client):
    identity = persona_for(RoleCode.REGIONAL_MANAGER)
    order = repository.visible_orders(identity)[0]
    headers = headers_for(RoleCode.REGIONAL_MANAGER)

    detail = client.get(f"/api/orders/{order.order_no}", headers=headers).json()
    assert detail["order"]["customerPhoneMasked"] == mask_phone(order.customer_phone)
    assert detail["order"]["customerIdMasked"] == mask_identifier(order.customer_id_no)
    assert order.customer_phone not in client.get(
        f"/api/orders/{order.order_no}", headers=headers
    ).text

    denied = client.post(f"/api/orders/{order.order_no}/reveal-phone", headers=headers)
    assert denied.status_code == 403
    assert denied.json()["error"]["code"] == "PERMISSION_DENIED"


def test_list_totals_are_counted_after_scoping(client):
    everything = client.get("/api/orders", headers=headers_for(RoleCode.SYSTEM_ADMIN)).json()
    mine = client.get("/api/orders").json()
    assert everything["total"] == len(STORE.orders)
    assert mine["total"] == 72
    assert mine["quickFilterCounts"]["all"] == 72
