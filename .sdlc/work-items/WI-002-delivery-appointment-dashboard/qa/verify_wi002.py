"""QA verification for WI-002 against the frozen test plan (test-plan.yaml, qa_plan_version 1).

Written by QA from the contract definitions in criteria 2.1 to 2.5. It does NOT import
any predicate module from the application (app.services.delivery_appointments,
app.services.delivery_dashboard). It reads raw seed records from the store and checks the
HTTP responses against its own oracle.

Run from the backend directory:
    uv run python ../.sdlc/work-items/WI-002-delivery-appointment-dashboard/qa/verify_wi002.py
Exit code 0 = every check passed, 1 = at least one check failed, 2 = the script could not run.
"""

from __future__ import annotations

import json
import os
import sys
from datetime import date, datetime, timedelta

os.environ["VOMS_NO_LATENCY"] = "1"

try:
    from fastapi.testclient import TestClient

    from app.domain.enums import RoleCode
    from app.main import API_PREFIX, app
    from app.repositories.store import STORE
    from app.seed.generator import build_dataset
    from app.seed.personas import persona_for
except Exception as exc:  # noqa: BLE001 - the tool itself failed to start
    print(f"TOOL-ERROR could not import application: {exc}")
    sys.exit(2)

# Criteria 2.1 to 2.3: the Pending Delivery population, spelled out here, not imported.
PENDING = {"LOCKED", "IN_PRODUCTION", "OFF_LINE", "IN_TRANSIT", "READY_FOR_DELIVERY"}
BUSINESS_DATE = date(2026, 8, 3)  # decision 1; contract 1.2
AT_RISK_LAST = BUSINESS_DATE + timedelta(days=6)  # criterion 2.3 "plus 6 days inclusive"
RESCHEDULE_FIELDS = {"estimatedDeliveryDate", "deliveryWindow"}  # criterion 2.4

results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  -- {detail}" if detail else ""))


def d(value: str | None) -> date | None:
    return date.fromisoformat(value) if value else None


# ---------------------------------------------------------------------------
# Oracle: counts from raw records, written from the definitions.
# ---------------------------------------------------------------------------
def oracle_is_pending(order) -> bool:
    return order.order_status in PENDING


def oracle_unnotified(order) -> bool:
    if not oracle_is_pending(order):
        return False
    reschedules = [
        log
        for log in STORE.logs(order.order_id)
        if log.field_name in RESCHEDULE_FIELDS and log.old_value not in (None, "")
    ]
    if not reschedules:
        return False
    latest = max(reschedules, key=lambda log: datetime.fromisoformat(log.operated_at))
    notified = any(rec.sent_at == latest.operated_at for rec in STORE.notifications(order.order_id))
    return not notified


def oracle_counts(orders) -> dict[str, int]:
    pending = [o for o in orders if oracle_is_pending(o)]
    eta = lambda o: d(o.estimated_delivery_date)  # noqa: E731
    return {
        "confirmed": sum(1 for o in pending if o.delivery_window is not None),
        "date_only": sum(
            1 for o in pending if o.delivery_window is None and eta(o) is not None
        ),
        "overdue": sum(1 for o in pending if eta(o) is not None and eta(o) < BUSINESS_DATE),
        "at_risk": sum(
            1
            for o in pending
            if o.delivery_window is None
            and eta(o) is not None
            and BUSINESS_DATE <= eta(o) <= AT_RISK_LAST
        ),
        "unnotified": sum(1 for o in orders if oracle_unnotified(o)),
    }


def at_risk_or_overdue(orders) -> int:
    pending = [o for o in orders if oracle_is_pending(o)]
    n = 0
    for o in pending:
        e = d(o.estimated_delivery_date)
        if e is None:
            continue
        if e < BUSINESS_DATE or (o.delivery_window is None and BUSINESS_DATE <= e <= AT_RISK_LAST):
            n += 1  # counted once even if both clauses hold (they cannot, but the count is per order)
    return n


def scoped(orders, role: RoleCode):
    """Criteria 4.1 scope: own orders for advisors and consultants, own store, or all."""
    me = persona_for(role)
    if role == RoleCode.SALES_CONSULTANT:
        return [o for o in orders if o.sales_consultant == me.name]
    if role == RoleCode.DELIVERY_ADVISOR:
        return [o for o in orders if o.delivery_advisor == me.name]
    if role == RoleCode.SYSTEM_ADMIN:
        return list(orders)
    raise ValueError(role)


# ---------------------------------------------------------------------------
def snapshot() -> str:
    return json.dumps(
        {
            "orders": [o.model_dump(mode="json") for o in STORE.orders],
            "logs": {o.order_id: [l.model_dump(mode="json") for l in STORE.logs(o.order_id)] for o in STORE.orders},
            "notifications": {
                o.order_id: [n.model_dump(mode="json") for n in STORE.notifications(o.order_id)]
                for o in STORE.orders
            },
        },
        sort_keys=True,
        default=str,
    )


def list_total(client: TestClient, role: RoleCode, appointment: str) -> tuple[int, int]:
    r = client.get(f"{API_PREFIX}/orders", params={"appointment": appointment, "pageSize": 100}, headers={"X-Demo-Role": role.value})
    return r.status_code, (r.json().get("total") if r.status_code == 200 else -1)


def main() -> int:
    client = TestClient(app)
    orders = list(STORE.orders)
    check("seed: 260 orders present (1.x baseline, 9.2)", len(orders) == 260, f"found {len(orders)}")

    # --- 9.1: 30% of pending orders due in the next 30 days receive a window at ETA ---
    horizon = BUSINESS_DATE + timedelta(days=30)
    candidates = [o for o in orders if oracle_is_pending(o) and d(o.estimated_delivery_date) and BUSINESS_DATE <= d(o.estimated_delivery_date) <= horizon]
    windowed = [o for o in candidates if o.delivery_window is not None]
    expected_share = round(len(candidates) * 0.30)
    check(
        "9.1 share: booked windows = 30% of candidates",
        len(windowed) == expected_share,
        f"candidates={len(candidates)} windowed={len(windowed)} expected={expected_share}",
    )
    bad_start = [o.order_no for o in windowed if o.delivery_window.start_at[:10] != o.estimated_delivery_date]
    check("9.1 start date equals ETA for every windowed order", not bad_start, f"mismatches={bad_start[:5]}")

    # --- 9.2: deterministic rebuild ---
    first = build_dataset()
    second = build_dataset()
    same = [o.model_dump(mode="json") for o in first.orders] == [o.model_dump(mode="json") for o in second.orders]
    check("9.2 two builds produce identical orders", same)
    check("9.2 rebuilt dataset has 260 orders", len(first.orders) == 260)

    # --- 9.3: oracle baseline numbers, recorded here ---
    baseline = oracle_counts(orders)
    print(f"ORACLE baseline (all orders): {baseline}")

    # --- Read-only snapshot before requests (5.1) ---
    before = snapshot()

    # --- Permission / scope matrix against the dashboard API ---
    roles = [RoleCode.SYSTEM_ADMIN, RoleCode.DELIVERY_ADVISOR, RoleCode.SALES_CONSULTANT]
    for role in roles:
        r = client.get(f"{API_PREFIX}/dashboard/delivery-appointments", headers={"X-Demo-Role": role.value})
        check(f"API-1 {role.value} returns 200", r.status_code == 200, f"status={r.status_code}")
        if r.status_code != 200:
            continue
        body = r.json()
        tiles = {t["key"]: t for t in body["tiles"]}
        my = scoped(orders, role)
        exp = oracle_counts(my)
        has_audit = persona_for(role).can("view_audit_trail")
        # 1.1 and 1.3 presence rules
        expected_keys = {"confirmed", "date_only", "at_risk_or_overdue"} | ({"unnotified"} if has_audit else set())
        check(f"1.1/1.3 {role.value} tile set", set(tiles) == expected_keys, f"got={sorted(tiles)}")
        check(f"1.2 {role.value} asOf equals business date", body.get("asOf") == "2026-08-03", f"asOf={body.get('asOf')}")
        check(f"2.1 {role.value} confirmed count", tiles["confirmed"]["count"] == exp["confirmed"], f"api={tiles['confirmed']['count']} oracle={exp['confirmed']}")
        check(f"2.2 {role.value} date-only count", tiles["date_only"]["count"] == exp["date_only"], f"api={tiles['date_only']['count']} oracle={exp['date_only']}")
        risk = tiles["at_risk_or_overdue"]
        check(
            f"2.3 {role.value} at-risk/overdue count (once per order)",
            risk["count"] == at_risk_or_overdue(my) == risk["overdue"] + risk["atRisk"] if "atRisk" in risk else risk["count"] == at_risk_or_overdue(my),
            f"api={risk['count']} oracle={at_risk_or_overdue(my)} split={risk.get('overdue')}+{risk.get('atRisk')}",
        )
        check(f"1.4 {role.value} split line numbers equal oracle", risk.get("overdue") == exp["overdue"] and risk.get("atRisk") == exp["at_risk"], f"api={risk.get('overdue')}/{risk.get('atRisk')} oracle={exp['overdue']}/{exp['at_risk']}")
        if has_audit:
            check(f"2.4/2.5 {role.value} unnotified count", tiles["unnotified"]["count"] == exp["unnotified"], f"api={tiles['unnotified']['count']} oracle={exp['unnotified']}")
            check(f"10.1 {role.value} unnotified footnote present", bool(tiles["unnotified"].get("footnote")))
        # 6.1 no contact fields
        text = r.text.lower()
        contact_leak = any(tok in text for tok in ("phone", "email", "address", "customer_name", "customername"))
        check(f"6.1 {role.value} no contact field names in response", not contact_leak)
        # 4.1 tile equals list total for the same filter
        for key, code in (("confirmed", "confirmed"), ("date_only", "date_only"), ("at_risk_or_overdue", "at_risk_or_overdue")):
            status, total = list_total(client, role, code)
            check(f"3.1/4.1 {role.value} {key} tile == list total", status == 200 and total == tiles[key]["count"], f"tile={tiles[key]['count']} list={total} status={status}")
        if has_audit:
            status, total = list_total(client, role, "unnotified")
            check(f"3.1/4.1 {role.value} unnotified tile == list total", status == 200 and total == tiles["unnotified"]["count"], f"tile={tiles['unnotified']['count']} list={total}")

    # --- 1.3 / 3.3 refusal: consultant asks for unnotified ---
    status, _ = list_total(client, RoleCode.SALES_CONSULTANT, "unnotified")
    check("3.3 consultant unnotified filter refused with 403", status == 403, f"status={status}")
    r = client.get(f"{API_PREFIX}/orders", params={"appointment": "unnotified"}, headers={"X-Demo-Role": RoleCode.SALES_CONSULTANT.value})
    check("3.3 refusal body carries no order rows", "items" not in r.json() if r.status_code == 403 else False)
    r = client.get(f"{API_PREFIX}/dashboard/delivery-appointments", headers={"X-Demo-Role": RoleCode.SALES_CONSULTANT.value})
    check("1.3 consultant dashboard has no unnotified key in response", "unnotified" not in r.text)

    # --- Adverse: unknown appointment code ---
    r = client.get(f"{API_PREFIX}/orders", params={"appointment": "bogus"}, headers={"X-Demo-Role": RoleCode.SYSTEM_ADMIN.value})
    check("adverse unknown appointment value is 400", r.status_code == 400, f"status={r.status_code}")

    # --- 7.3 list response carries asOf ---
    r = client.get(f"{API_PREFIX}/orders", headers={"X-Demo-Role": RoleCode.SYSTEM_ADMIN.value})
    check("7.3 order list response carries asOf 2026-08-03", r.status_code == 200 and r.json().get("asOf") == "2026-08-03")

    # --- 5.1 read-only: snapshot unchanged after all requests ---
    after = snapshot()
    check("5.1 store snapshot unchanged after dashboard and drill-through requests", before == after)

    # --- Criterion 4.2 empty scope: a viewer with no orders in scope (use a fake identity) ---
    print("NOTE  4.2 empty-scope check needs a persona with no orders; see test-plan results for status.")

    passed = sum(1 for _, ok, _ in results if ok)
    failed = [(n, det) for n, ok, det in results if not ok]
    print(f"\nSUMMARY {passed}/{len(results)} checks passed; {len(failed)} failed")
    for name, det in failed:
        print(f"  FAILED: {name} -- {det}")
    return 0 if not failed else 1


if __name__ == "__main__":
    sys.exit(main())
