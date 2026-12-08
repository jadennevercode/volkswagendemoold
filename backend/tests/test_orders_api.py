"""API behaviour: list, detail and the three audited mutations."""

from __future__ import annotations

from datetime import datetime

import pytest
from pydantic import ValidationError

from app.domain.enums import OrderStatus, RoleCode
from app.domain.state_machine import PENDING_DELIVERY_STATUSES, is_read_only
from app.repositories.store import STORE
from app.seed.lifecycle import DEMO_TODAY
from tests.conftest import headers_for

DEFAULT_ADVISOR = "Zhang Li"
NEW_DATE = "2026-09-20"
INITIAL_WINDOW = {
    "startAt": "2026-09-20T09:00:00+08:00",
    "endAt": "2026-09-20T11:00:00+08:00",
    "storeTimezone": "Asia/Shanghai",
    "source": "MANUAL",
    "changeId": "window-initial",
    "reason": "CUSTOMER_REQUEST",
}
CHANGED_WINDOW = {
    **INITIAL_WINDOW,
    "startAt": "2026-09-20T14:00:00+08:00",
    "endAt": "2026-09-20T16:00:00+08:00",
    "changeId": "window-change-1",
}


def _editable_order():
    # WI-002: seeded windows make an order authoritative, so pick one without a window.
    return next(
        order
        for order in STORE.orders
        if order.delivery_advisor == DEFAULT_ADVISOR
        and not is_read_only(order.order_status)
        and order.estimated_delivery_date
        and order.delivery_window is None
    )


def _delivered_order():
    return next(
        order
        for order in STORE.orders
        if order.delivery_advisor == DEFAULT_ADVISOR
        and order.order_status is OrderStatus.DELIVERED
    )


# --- session and dictionaries ------------------------------------------------


def test_session_defaults_to_the_zhang_li_persona(client):
    body = client.get("/api/session").json()
    assert body["user"]["name"] == DEFAULT_ADVISOR
    assert body["user"]["role"] == "DELIVERY_ADVISOR"
    assert body["permissions"]["changeDeliveryDate"] is True
    assert body["permissions"]["createOrder"] is False
    assert len(body["availableRoles"]) == 6


def test_unknown_role_header_is_rejected_with_the_error_envelope(client):
    response = client.get("/api/session", headers={"X-Demo-Role": "CHIEF_OF_VIBES"})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "UNKNOWN_ROLE"


def test_dictionaries_are_narrowed_to_the_callers_scope(client):
    mine = client.get("/api/dictionaries").json()
    assert [store["storeId"] for store in mine["stores"]] == ["ST-SHA-01"]
    assert mine["deliveryAdvisors"] == [DEFAULT_ADVISOR]
    assert len(mine["models"]) == 8
    assert {"code": "LOGISTICS_DELAY", "label": "Logistics Delay"} in mine["changeReasons"]

    admin = client.get("/api/dictionaries", headers=headers_for(RoleCode.SYSTEM_ADMIN)).json()
    assert len(admin["stores"]) == 6
    assert len(admin["deliveryAdvisors"]) == 7


# --- list --------------------------------------------------------------------


def test_list_pages_at_twenty_per_page(client):
    first = client.get("/api/orders?page=1").json()
    assert len(first["items"]) == 20
    assert first["pageSize"] == 20
    fourth = client.get("/api/orders?page=4").json()
    assert fourth["items"]
    assert {item["orderNo"] for item in first["items"]}.isdisjoint(
        item["orderNo"] for item in fourth["items"]
    )


def test_quick_filter_counts_agree_with_the_filtered_totals(client):
    counts = client.get("/api/orders").json()["quickFilterCounts"]
    for quick_filter, expected in counts.items():
        assert client.get(f"/api/orders?quickFilter={quick_filter}").json()["total"] == expected
    assert counts["all"] >= counts["pending_delivery"] >= counts["overdue"]
    assert counts["overdue"] >= 4


def test_overdue_filter_returns_only_late_undelivered_orders(client):
    items = client.get("/api/orders?quickFilter=overdue&pageSize=100").json()["items"]
    assert items
    for item in items:
        assert item["estimatedDeliveryDate"] < DEMO_TODAY
        assert OrderStatus(item["orderStatus"]) in PENDING_DELIVERY_STATUSES


def test_search_matches_order_number_name_and_phone_tail(client):
    order = _editable_order()
    by_number = client.get(f"/api/orders?orderNo={order.order_no[-6:]}").json()
    assert order.order_no in [item["orderNo"] for item in by_number["items"]]

    by_tail = client.get(f"/api/orders?customerPhone={order.customer_phone[-4:]}").json()
    assert order.order_no in [item["orderNo"] for item in by_tail["items"]]

    by_name = client.get(f"/api/orders?customerName={order.customer_name.lower()}").json()
    assert by_name["total"] >= 1


def test_every_search_panel_field_narrows_the_result_set(client):
    admin = headers_for(RoleCode.SYSTEM_ADMIN)

    by_model = client.get("/api/orders?modelCodes=XC7-LR&pageSize=100", headers=admin).json()
    assert by_model["total"] and all(
        item["modelName"] == "XC-7 Long Range" for item in by_model["items"]
    )

    by_status = client.get("/api/orders?statuses=IN_TRANSIT&statuses=OFF_LINE", headers=admin).json()
    assert {item["orderStatus"] for item in by_status["items"]} <= {"IN_TRANSIT", "OFF_LINE"}

    by_store = client.get("/api/orders?storeId=ST-MUC-01&pageSize=100", headers=admin).json()
    assert by_store["total"] == 32
    assert all(item["dealerName"].startswith("Munich") for item in by_store["items"])

    by_advisor = client.get("/api/orders?advisorId=Annika%20Vogt&pageSize=100", headers=admin).json()
    assert by_advisor["total"] == 32


def test_date_range_filters_apply_to_both_ordered_and_eta_columns(client):
    admin = headers_for(RoleCode.SYSTEM_ADMIN)

    ordered = client.get(
        "/api/orders?orderedFrom=2026-07-01&orderedTo=2026-07-31&pageSize=100", headers=admin
    ).json()
    assert ordered["total"]
    assert all("2026-07-01" <= item["createdAt"][:10] <= "2026-07-31" for item in ordered["items"])

    eta = client.get(
        "/api/orders?etaFrom=2026-09-01&etaTo=2026-09-30&pageSize=100", headers=admin
    ).json()
    assert all("2026-09-01" <= item["estimatedDeliveryDate"] <= "2026-09-30" for item in eta["items"])


def test_an_unrecognised_quick_filter_falls_back_to_all(client):
    fallback = client.get("/api/orders?quickFilter=yesterdays_vibes").json()
    assert fallback["total"] == client.get("/api/orders?quickFilter=all").json()["total"]


def test_a_phone_search_with_no_digits_matches_nothing(client):
    assert client.get("/api/orders?customerPhone=abc").json()["total"] == 0


def test_filters_combine_and_can_return_an_empty_page(client):
    body = client.get("/api/orders?statuses=DRAFT&modelCodes=XC7-LR&customerName=zzzz").json()
    assert body["total"] == 0
    assert body["items"] == []


def test_sorting_by_delivery_date_puts_blank_dates_last(client):
    items = client.get("/api/orders?sortBy=estimatedDeliveryDate&sortDir=asc&pageSize=100").json()["items"]
    dates = [item["estimatedDeliveryDate"] for item in items]
    populated = [value for value in dates if value is not None]
    assert populated == sorted(populated)
    assert dates.index(None) > len(populated) - 1 if None in dates else True


# --- detail ------------------------------------------------------------------


def test_detail_returns_the_full_bundle(client):
    order = _editable_order()
    body = client.get(f"/api/orders/{order.order_no}").json()
    assert body["order"]["orderNo"] == order.order_no
    assert body["payments"]
    assert body["logs"]
    assert body["permissions"] == {
        "changeDeliveryDate": True,
        "addRemark": True,
        "viewFullPhone": True,
        "viewAuditTrail": True,
    }
    timestamps = [log["operatedAt"] for log in body["logs"]]
    assert timestamps == sorted(timestamps, reverse=True)


def test_audit_trail_is_withheld_from_roles_that_may_not_read_it(client):
    order = next(
        candidate
        for candidate in STORE.orders
        if candidate.sales_consultant == "Wu Jiaming" and candidate.store_id == "ST-SHA-01"
    )
    body = client.get(
        f"/api/orders/{order.order_no}", headers=headers_for(RoleCode.SALES_CONSULTANT)
    ).json()
    assert body["permissions"]["viewAuditTrail"] is False
    assert body["logs"] == []


def test_unknown_order_returns_the_error_envelope(client):
    response = client.get("/api/orders/SO-2026-999999")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "ORDER_NOT_FOUND"


# --- change delivery date ----------------------------------------------------


def test_change_delivery_date_updates_flags_and_writes_the_old_and_new_values(client):
    order = _editable_order()
    previous = order.estimated_delivery_date

    body = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": NEW_DATE, "reason": "LOGISTICS_DELAY", "remark": "Vessel held at transhipment."},
    ).json()

    assert body["order"]["estimatedDeliveryDate"] == NEW_DATE
    assert body["order"]["manualOverride"] is True  # PRD §7.2 R3
    assert body["order"]["updatedBy"] == DEFAULT_ADVISOR

    entry = body["logs"][0]
    assert entry["operationType"] == "DELIVERY_DATE_CHANGED"
    assert entry["fieldName"] == "estimatedDeliveryDate"
    assert entry["oldValue"] == previous
    assert entry["newValue"] == NEW_DATE
    assert "Logistics Delay" in entry["remark"]
    assert entry["operatorName"] == DEFAULT_ADVISOR


def test_change_delivery_date_emits_no_notification(client):
    """V1.0-LIMITATION (PRD §7.2 R6). The absence is the feature."""
    order = _editable_order()
    body = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": NEW_DATE, "reason": "CUSTOMER_REQUEST"},
    ).json()
    operations = {log["operationType"] for log in body["logs"]}
    assert not {operation for operation in operations if "NOTIF" in operation}


def test_change_delivery_date_requires_a_reason(client):
    order = _editable_order()
    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-date", json={"newDate": NEW_DATE, "reason": ""}
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_change_delivery_date_rejects_an_unknown_reason(client):
    order = _editable_order()
    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": NEW_DATE, "reason": "BECAUSE_I_SAID_SO"},
    )
    assert response.status_code == 422


@pytest.mark.parametrize("value", ["20-09-2026", "2026/09/20", "2026-13-01", "2026-09-XX"])
def test_change_delivery_date_rejects_malformed_dates(client, value):
    order = _editable_order()
    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": value, "reason": "DEALER_ADJUST"},
    )
    assert response.status_code == 422


def test_change_delivery_date_is_refused_once_the_car_is_delivered(client):
    order = _delivered_order()
    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": NEW_DATE, "reason": "CUSTOMS_HOLD"},
    )
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "ORDER_LOCKED_FOR_EDIT"
    assert STORE.order_by_no(order.order_no).estimated_delivery_date != NEW_DATE


def test_change_delivery_date_is_refused_for_roles_without_the_permission(client):
    order = next(
        candidate
        for candidate in STORE.orders
        if candidate.sales_consultant == "Wu Jiaming" and not is_read_only(candidate.order_status)
    )
    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": NEW_DATE, "reason": "DEALER_ADJUST"},
        headers=headers_for(RoleCode.SALES_CONSULTANT),
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "PERMISSION_DENIED"


# --- change delivery window --------------------------------------------------


def test_first_window_assignment_keeps_date_compatibility_and_does_not_notify(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False

    body = client.patch(
        f"/api/orders/{order.order_no}/delivery-window", json=INITIAL_WINDOW
    ).json()

    assert body["order"]["deliveryWindow"] == {
        "startAt": "2026-09-20T09:00+08:00",
        "endAt": "2026-09-20T11:00+08:00",
        "storeTimezone": "Asia/Shanghai",
    }
    assert body["order"]["estimatedDeliveryDate"] == "2026-09-20"
    assert body["order"]["manualOverride"] is True
    assert body["notifications"] == []

    legacy_write = client.patch(
        f"/api/orders/{order.order_no}/delivery-date",
        json={"newDate": "2026-09-21", "reason": "CUSTOMER_REQUEST"},
    )
    assert legacy_write.status_code == 422
    assert "delivery-window endpoint" in legacy_write.json()["error"]["message"]


def test_real_window_change_notifies_each_channel_once_with_old_and_new_snapshots(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    client.patch(f"/api/orders/{order.order_no}/delivery-window", json=INITIAL_WINDOW)

    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-window", json=CHANGED_WINDOW
    )
    assert response.status_code == 200
    records = response.json()["notifications"]
    assert {record["channel"] for record in records} == {"EMAIL", "SMS"}
    assert {record["changeId"] for record in records} == {"window-change-1"}
    assert all("2026-09-20T09:00" in record["content"] for record in records)
    assert all("2026-09-20T14:00" in record["content"] for record in records)
    for record in records:
        sent_at = datetime.fromisoformat(record["sentAt"].replace("Z", "+00:00"))
        retained_until = datetime.fromisoformat(
            record["retainedUntil"].replace("Z", "+00:00")
        )
        try:
            three_year_anniversary = sent_at.replace(year=sent_at.year + 3)
        except ValueError:
            three_year_anniversary = sent_at.replace(year=sent_at.year + 3, day=28)
        assert retained_until >= three_year_anniversary

    replay = client.patch(
        f"/api/orders/{order.order_no}/delivery-window", json=CHANGED_WINDOW
    ).json()
    assert len(replay["notifications"]) == 2


def test_saved_notification_records_reject_update_and_delete_requests(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    client.patch(f"/api/orders/{order.order_no}/delivery-window", json=INITIAL_WINDOW)
    before = client.patch(
        f"/api/orders/{order.order_no}/delivery-window", json=CHANGED_WINDOW
    ).json()["notifications"]
    record = before[0]
    mutation_path = (
        f"/api/orders/{order.order_no}/notifications/{record['recordId']}"
    )

    update = client.patch(
        mutation_path,
        json={
            "channel": "PUSH",
            "sentAt": "2099-01-01T00:00:00Z",
            "content": "changed",
        },
    )
    deletion = client.delete(mutation_path)

    assert update.status_code in {404, 405}
    assert deletion.status_code in {404, 405}
    assert client.get(f"/api/orders/{order.order_no}").json()["notifications"] == before

    saved = STORE.notifications(order.order_id)[0]
    original_snapshot = (saved.channel, saved.sent_at, saved.content)
    with pytest.raises(ValidationError, match="frozen"):
        saved.channel = "PUSH"
    assert (saved.channel, saved.sent_at, saved.content) == original_snapshot


def test_normalised_noop_does_not_notify(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    client.patch(f"/api/orders/{order.order_no}/delivery-window", json=INITIAL_WINDOW)

    noop = {**INITIAL_WINDOW, "changeId": "window-noop", "startAt": "2026-09-20T09:00+08:00"}
    body = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=noop).json()
    assert body["notifications"] == []


def test_manual_window_rejects_aps_until_explicitly_released(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    client.patch(f"/api/orders/{order.order_no}/delivery-window", json=INITIAL_WINDOW)
    aps = {**CHANGED_WINDOW, "source": "APS", "changeId": "aps-change"}

    rejected = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=aps)
    assert rejected.status_code == 422
    assert "explicitly released" in rejected.json()["error"]["message"]

    accepted = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**aps, "releaseManualOverride": True},
    ).json()
    assert accepted["order"]["manualOverride"] is False
    assert len(accepted["notifications"]) == 2


@pytest.mark.parametrize(
    "overrides",
    [
        {"startAt": "2026-09-20T09:00:00", "changeId": "bad-offset"},
        {"storeTimezone": "GMT+8", "changeId": "bad-zone"},
        {"startAt": "2026-09-20T09:00:00+01:00", "changeId": "zone-mismatch"},
        {"endAt": "2026-09-20T08:00:00+08:00", "changeId": "bad-order"},
    ],
)
def test_delivery_window_requires_valid_offset_order_and_iana_zone(client, overrides):
    order = _editable_order()
    payload = {**INITIAL_WINDOW, **overrides}
    response = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=payload)
    assert response.status_code == 422


def test_notification_records_are_withheld_without_view_audit_permission(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    order.sales_consultant = "Wu Jiaming"
    client.patch(f"/api/orders/{order.order_no}/delivery-window", json=INITIAL_WINDOW)
    client.patch(f"/api/orders/{order.order_no}/delivery-window", json=CHANGED_WINDOW)

    body = client.get(
        f"/api/orders/{order.order_no}", headers=headers_for(RoleCode.SALES_CONSULTANT)
    ).json()
    assert body["permissions"]["viewAuditTrail"] is False
    assert body["notifications"] == []


# --- independent QA acceptance checks (derived from approved Contract v1) ---


def test_qa_contract_window_semantics_and_legacy_compatibility(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False

    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**INITIAL_WINDOW, "changeId": "qa-window-initial"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["order"]["deliveryWindow"] == {
        "startAt": "2026-09-20T09:00+08:00",
        "endAt": "2026-09-20T11:00+08:00",
        "storeTimezone": "Asia/Shanghai",
    }
    assert body["order"]["estimatedDeliveryDate"] == "2026-09-20"
    assert body["notifications"] == []

    historical = next(candidate for candidate in STORE.orders if candidate.delivery_window is None)
    historical_body = client.get(f"/api/orders/{historical.order_no}").json()["order"]
    assert historical_body["estimatedDeliveryDate"] is not None
    assert historical_body["deliveryWindow"] is None


def test_qa_contract_authority_change_and_idempotency_boundaries(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    initial = {**INITIAL_WINDOW, "changeId": "qa-authority-initial"}
    changed = {**CHANGED_WINDOW, "changeId": "qa-authority-change"}

    first = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=initial)
    assert first.status_code == 200
    assert first.json()["notifications"] == []

    noop = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**initial, "startAt": "2026-09-20T09:00+08:00", "changeId": "qa-noop"},
    )
    assert noop.status_code == 200
    assert noop.json()["notifications"] == []

    aps = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**changed, "source": "APS", "changeId": "qa-aps-rejected"},
    )
    assert aps.status_code == 422
    unchanged = client.get(f"/api/orders/{order.order_no}").json()["order"]
    assert unchanged["deliveryWindow"]["startAt"] == "2026-09-20T09:00+08:00"

    accepted = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=changed)
    assert accepted.status_code == 200
    records = accepted.json()["notifications"]
    assert len(records) == 2
    assert {record["changeId"] for record in records} == {"qa-authority-change"}
    assert all("2026-09-20T09:00+08:00" in record["content"] for record in records)
    assert all("2026-09-20T14:00+08:00" in record["content"] for record in records)

    replay = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=changed)
    assert replay.status_code == 200
    assert replay.json()["notifications"] == records


def test_qa_contract_notification_record_shape_linkage_and_authorization(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    order.sales_consultant = "Wu Jiaming"

    client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**INITIAL_WINDOW, "changeId": "qa-record-initial"},
    )
    visible = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**CHANGED_WINDOW, "changeId": "qa-record-change"},
    ).json()["notifications"]

    assert {record["channel"] for record in visible} == {"EMAIL", "SMS"}
    assert all(record["orderId"] == order.order_id for record in visible)
    assert all(record["sentAt"] and record["content"] for record in visible)
    assert all(
        int(record["retainedUntil"][:4]) == int(record["sentAt"][:4]) + 3
        for record in visible
    )

    denied = client.get(
        f"/api/orders/{order.order_no}", headers=headers_for(RoleCode.SALES_CONSULTANT)
    ).json()
    assert denied["permissions"]["viewAuditTrail"] is False
    assert denied["notifications"] == []


# --- independent QA acceptance checks (derived from approved Contract v2) ---


def test_qa_v2_window_contract_and_legacy_compatibility(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False

    response = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**INITIAL_WINDOW, "changeId": "qa-v2-window-initial"},
    )

    assert response.status_code == 200
    body = response.json()
    window = body["order"]["deliveryWindow"]
    assert set(window) == {"startAt", "endAt", "storeTimezone"}
    assert datetime.fromisoformat(window["startAt"]).utcoffset() is not None
    assert datetime.fromisoformat(window["endAt"]).utcoffset() is not None
    assert window["storeTimezone"] == "Asia/Shanghai"
    assert body["order"]["estimatedDeliveryDate"] == "2026-09-20"
    assert body["notifications"] == []

    historical = next(candidate for candidate in STORE.orders if candidate.delivery_window is None)
    historical_body = client.get(f"/api/orders/{historical.order_no}").json()["order"]
    assert historical_body["estimatedDeliveryDate"] is not None
    assert historical_body["deliveryWindow"] is None


def test_qa_v2_authority_change_and_idempotency_contract(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    initial = {**INITIAL_WINDOW, "changeId": "qa-v2-authority-initial"}
    changed = {**CHANGED_WINDOW, "changeId": "qa-v2-authority-change"}

    first = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=initial)
    assert first.status_code == 200
    assert first.json()["notifications"] == []

    rejected_aps = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**changed, "source": "APS", "changeId": "qa-v2-aps-rejected"},
    )
    assert rejected_aps.status_code == 422
    after_rejection = client.get(f"/api/orders/{order.order_no}").json()["order"]
    assert after_rejection["deliveryWindow"]["startAt"] == "2026-09-20T09:00+08:00"

    normalised_noop = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={
            **initial,
            "startAt": "2026-09-20T09:00+08:00",
            "changeId": "qa-v2-normalised-noop",
        },
    )
    assert normalised_noop.status_code == 200
    assert normalised_noop.json()["notifications"] == []

    accepted = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=changed)
    assert accepted.status_code == 200
    records = accepted.json()["notifications"]
    assert len(records) == 2
    assert {record["changeId"] for record in records} == {"qa-v2-authority-change"}
    assert all("2026-09-20T09:00+08:00" in record["content"] for record in records)
    assert all("2026-09-20T14:00+08:00" in record["content"] for record in records)

    replay = client.patch(f"/api/orders/{order.order_no}/delivery-window", json=changed)
    assert replay.status_code == 200
    assert replay.json()["notifications"] == records
    assert len(STORE.notifications(order.order_id)) == 2


def _qa_v2_create_notification_records(client, prefix):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    order.sales_consultant = "Wu Jiaming"
    client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**INITIAL_WINDOW, "changeId": f"{prefix}-initial"},
    )
    records = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**CHANGED_WINDOW, "changeId": f"{prefix}-change"},
    ).json()["notifications"]
    return order, records


def test_qa_v2_notification_records_are_linked_and_visible_to_authorized_users(client):
    order, records = _qa_v2_create_notification_records(client, "qa-v2-linked")
    assert {record["channel"] for record in records} == {"EMAIL", "SMS"}
    assert all(record["orderId"] == order.order_id for record in records)
    assert all(record["sentAt"] and record["content"] for record in records)

    authorized = client.get(f"/api/orders/{order.order_no}").json()
    assert authorized["permissions"]["viewAuditTrail"] is True
    assert authorized["notifications"] == records


def test_qa_v2_notification_records_are_withheld_without_permission(client):
    order, _ = _qa_v2_create_notification_records(client, "qa-v2-denied")
    denied = client.get(
        f"/api/orders/{order.order_no}", headers=headers_for(RoleCode.SALES_CONSULTANT)
    ).json()
    assert denied["permissions"]["viewAuditTrail"] is False
    assert denied["notifications"] == []


def test_qa_v2_notification_records_reject_changes_and_preserve_snapshots(client):
    order, records = _qa_v2_create_notification_records(client, "qa-v2-append-only")
    record = records[0]
    mutation_path = f"/api/orders/{order.order_no}/notifications/{record['recordId']}"
    update = client.patch(
        mutation_path,
        json={"channel": "PUSH", "sentAt": "2099-01-01T00:00:00Z", "content": "changed"},
    )
    deletion = client.delete(mutation_path)
    assert update.status_code in {404, 405}
    assert deletion.status_code in {404, 405}
    assert client.get(f"/api/orders/{order.order_no}").json()["notifications"] == records

    saved = STORE.notifications(order.order_id)[0]
    original_snapshot = (saved.channel, saved.sent_at, saved.content)
    with pytest.raises(ValidationError, match="frozen"):
        saved.content = "changed"
    assert (saved.channel, saved.sent_at, saved.content) == original_snapshot


def test_qa_v2_notification_retention_is_not_before_the_three_year_anniversary(client):
    order = _editable_order()
    order.delivery_window = None
    order.manual_override = False
    client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**INITIAL_WINDOW, "changeId": "qa-v2-retention-initial"},
    )
    records = client.patch(
        f"/api/orders/{order.order_no}/delivery-window",
        json={**CHANGED_WINDOW, "changeId": "qa-v2-retention-change"},
    ).json()["notifications"]

    assert records
    for record in records:
        sent_at = datetime.fromisoformat(record["sentAt"].replace("Z", "+00:00"))
        retained_until = datetime.fromisoformat(
            record["retainedUntil"].replace("Z", "+00:00")
        )
        try:
            anniversary = sent_at.replace(year=sent_at.year + 3)
        except ValueError:
            anniversary = sent_at.replace(year=sent_at.year + 3, day=28)
        assert retained_until >= anniversary


# --- remarks and phone reveal -------------------------------------------------


def test_add_remark_is_audited_and_allowed_on_a_delivered_order(client):
    order = _delivered_order()
    body = client.post(
        f"/api/orders/{order.order_no}/remarks", json={"text": "Customer collected the plates."}
    ).json()
    assert body["order"]["remark"] == "Customer collected the plates."
    assert body["logs"][0]["operationType"] == "REMARK_ADDED"


def test_add_remark_rejects_blank_text(client):
    order = _editable_order()
    response = client.post(f"/api/orders/{order.order_no}/remarks", json={"text": "   "})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"


def test_add_remark_rejects_an_oversized_remark(client):
    order = _editable_order()
    response = client.post(f"/api/orders/{order.order_no}/remarks", json={"text": "x" * 501})
    assert response.status_code == 422


def test_reveal_phone_returns_the_raw_number_and_logs_the_view(client):
    order = _editable_order()
    body = client.post(f"/api/orders/{order.order_no}/reveal-phone").json()
    assert body == {"phone": order.customer_phone}

    logs = client.get(f"/api/orders/{order.order_no}").json()["logs"]
    assert logs[0]["operationType"] == "SENSITIVE_FIELD_VIEWED"
    assert logs[0]["fieldName"] == "customerPhone"
    assert logs[0]["operatorName"] == DEFAULT_ADVISOR


def test_health_endpoint_is_available(client):
    assert client.get("/api/health").json() == {"status": "ok"}
