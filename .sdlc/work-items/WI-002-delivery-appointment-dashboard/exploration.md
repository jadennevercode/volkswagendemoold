# Exploration Record: WI-002 Delivery Appointment Dashboard

- Work item: WI-002-delivery-appointment-dashboard (Stage 1 of 5, Explore)
- Parent request: 01a25493 (Enact issue VGCS-32 is this Stage 1 task)
- Business owner and sole approver for all gates: jaden
- Source checked: VOMS repository, `main` at `a6aa92d`
- Status: draft for jaden's Explore review. Nothing here is approved, and no contract or code has been written.

---

## 1. Decision summary

- **Six of seven definitions can be computed from data VOMS already holds.** WI-001 added the delivery window (`start_at`, `end_at`, IANA store timezone) and the notification records. Definition 7 (screenshots) is out of scope for this step.
- **"Today" does not exist as a store business date.** The server uses a hard-coded constant, `DEMO_TODAY = 2026-08-03`, and the browser uses the viewer's clock. The request assumes a store business date. Decision 1 in §8.
- **The standard dataset has zero confirmed appointments.** No seeded order has a delivery window. The "Confirmed appointments" tile would show 0 in both planned screenshots.
- **The "unnotified reschedule" tile will count V1.0 date-only changes.** Those changes are unnotified by design (PRD §7.2 R6). In the standard dataset that is 16 pending orders, and nothing in the current code can clear them except a later window change.
- **The two drill-through links for the confirmed, date-only and unnotified tiles cannot reproduce the tile sets with the current order-list filters.** Pending and Overdue can be reproduced exactly. At-risk can only be approximated.
- **Two definitions contradict themselves or the code:** the "counted once if both" sentence for overdue and at-risk can never be true, and the pending wording includes statuses the Pending Delivery tab excludes. See §6.

### Standard dataset figures (read-only computation, not a UI check)

Computed from the seed in process, with `DEMO_TODAY = 2026-08-03`, a fresh start and no mutations. All 260 orders, then the Shanghai store `ST-SHA-01` (100 orders).

| Tile | All stores | Shanghai (`ST-SHA-01`) | Basis |
|---|---|---|---|
| Confirmed appointments | 0 | 0 | Pending with a delivery window. No seeded order has a window. |
| Date-only bookings | 167 | 61 | Pending, ETA present, no window. |
| Overdue | 25 | 10 | Pending, ETA before 2026-08-03. |
| At-risk | 27 | 18 | Pending, ETA 2026-08-03 to 2026-08-09 inclusive, no window. |
| Unnotified reschedules | 16 | 7 | Pending orders whose one reschedule log has no notification record. No notification records are seeded. |

Overdue and at-risk do not overlap in this data, and cannot overlap under the definitions.

---

## 2. What I checked

- **Read:** parent request and its decision comment (`01a254a2`), the intake comment, `.sdlc/config.yaml` (roles: all five held by jaden) and `current.yaml`, and the WI-001 record for the delivery-window and notification design.
- **Code read:** list search and scope, audit-permission gating, the reschedule and delivery-window write paths, the notification simulator, the audit writer, seed history, the frontend order-list rules and tabs, and the Workbench placeholder.
- **Run, read-only:** seed counts above, using system `python3` with `PYTHONDONTWRITEBYTECODE=1`. A first attempt with `uv run` created `backend/.venv`; I deleted it, and no tracked file was changed.
- **Not checked:** the running application, the test suite, browser behaviour, screenshots, and any production data (none is in the repository).

---

## 3. Verified facts (evidence)

Paths are relative to the VOMS repository root.

| # | Fact | Source |
|---|---|---|
| F1 | Pending population is LOCKED, IN_PRODUCTION, OFF_LINE, IN_TRANSIT, READY_FOR_DELIVERY. DRAFT, DEPOSITED and CANCELLED are excluded. | `backend/app/domain/state_machine.py:58-66` |
| F2 | Pending Delivery tab uses that same set. Label "Pending Delivery". | `backend/app/services/order_query.py:105-106, 129`; `frontend/src/components/orders/QuickFilterTabs.tsx:20` |
| F3 | Overdue tab: pending and ETA before `DEMO_TODAY`. | `backend/app/services/order_query.py:109-115` |
| F4 | "This Week" tab: ETA from `DEMO_TODAY` through `DEMO_TODAY + 6` inclusive. Excludes only DELIVERED and COMPLETED, so CANCELLED and DRAFT are included. Label "Delivering This Week". | `backend/app/services/order_query.py:118-122`; `QuickFilterTabs.tsx:21` |
| F5 | `DEMO_TODAY = "2026-08-03"` is a constant. Used by the list tabs and by audit timestamps. No store business date or per-store date setting exists in code. Stores carry only a display label `timezone_label`. | `backend/app/seed/lifecycle.py:20`; `backend/app/services/audit.py:36-41`; `backend/app/seed/catalog.py:40`; `KNOWN-LIMITATIONS.md:32-43` |
| F6 | Row badges use the browser's calendar day, not `DEMO_TODAY`. The frontend "overdue" rule also treats DRAFT and DEPOSITED as overdue when their ETA has passed, which the backend does not. | `frontend/src/components/orders/orderRules.ts:11, 33-72`; `frontend/src/lib/format.ts:72-79` |
| F7 | Scope is applied in one place, `visible_orders`. Sales consultant and delivery advisor see own orders by name. Customer service and operations supervisor see own store. Regional manager sees own region. System admin sees all. Search calls the same function. | `backend/app/repositories/order_repo.py:27-57`; `backend/app/services/order_service.py:65` |
| F8 | Audit permission key is `view_audit_trail`. Granted to delivery advisor, customer service, regional manager, operations supervisor and system admin. Not granted to sales consultant. Enforced server-side: logs and notifications are returned as empty lists without it. Frontend flag `viewAuditTrail`. | `backend/app/domain/permissions.py:34, 55-59, 67-96`; `backend/app/domain/identity.py:35-36`; `backend/app/services/order_service.py:233-249`; `frontend/src/lib/types.ts:43`; `frontend/src/pages/OrderDetailPage.tsx:191, 197` |
| F9 | Delivery window is `{start_at, end_at, store_timezone}` with explicit offsets. Written only by `PATCH /orders/{no}/delivery-window`. It also sets `estimated_delivery_date` to the window's start date. | `backend/app/domain/models.py:51-56`; `backend/app/services/order_service.py:275-300`; `backend/app/api/orders.py:41-57`; `backend/app/repositories/order_repo.py:97` |
| F10 | V1.0 date change (`PATCH .../delivery-date`) writes a `DELIVERY_DATE_CHANGED` log on `estimatedDeliveryDate`. It sends no notification, by design. It is refused once a window exists. | `backend/app/services/order_service.py:87-123` (comment at 92-96; refusal at 104-107) |
| F11 | Window change writes an audit log on field `deliveryWindow` with JSON old and new snapshots. Notifications are created only if a previous window existed. First assignment: log, no notification. Same window again: no log, no notification. | `backend/app/services/order_service.py:125-187` (notification condition at 183-185; no-op at 161-166) |
| F12 | Notification record has `change_id`, `channel` (EMAIL, SMS), `sent_at`, `content`, `retained_until`. Produced by a deterministic simulator. | `backend/app/domain/models.py:193-204`; `backend/app/services/notification_service.py:15-40`; `backend/app/repositories/notification_repo.py:13-29` |
| F13 | The audit log has no `change_id`, so it cannot be joined to a notification by key. Both are written with the same timestamp, so a join is possible on order plus timestamp equality. | `backend/app/domain/models.py:178-190`; `backend/app/services/order_service.py:168-181` |
| F14 | Seed: 0 orders with a window, 0 notification records. 26 `DELIVERY_DATE_CHANGED` logs (one per order, all by the delivery advisor, all with old and new values). 247 `APS_SYNC` logs with no old value, which are initial pushes. | `backend/app/seed/history.py:148-178`; `backend/app/repositories/store.py` (`_install`) |
| F15 | All data and notification records are held in memory and reset on restart. | `backend/app/repositories/store.py`; WI-001 `work-item.yaml` notes (QA entries on criterion 3.5) |
| F16 | Order-list filters: order number, customer name, phone, model codes, statuses, store, advisor, order date range, ETA range, and quick filter (`all`, `pending_delivery`, `this_week`, `overdue`, `mine`). No filter for window presence, reschedule or notification state. | `backend/app/services/order_query.py:36-55` |
| F17 | The Workbench page has placeholder KPI cards "Pending Delivery" and "Delivering This Week" under a "data not connected" note. | `frontend/src/pages/WorkbenchPage.tsx:20-35, 101` |

---

## 4. Definition-by-definition

Each definition has its data, its status and its example. The examples are hypothetical unless marked.

### D1. Confirmed appointment
- **Data:** status in the pending set (F1), and `delivery_window` present (F9).
- **Status:** computable. The standard dataset yields 0 (see §1).
- **Ambiguity:** the parent text says "not yet handed over, not cancelled". That literal reading includes DRAFT and DEPOSITED. The parent also says "the same population as the Pending Delivery tab", which excludes them. I have used the tab population. Seeded DRAFT and DEPOSITED orders (10 in total) have no ETA, so no count changes today.
- **Ordinary example (hypothetical):** an IN_TRANSIT order with window `2026-08-12T09:00+08:00` to `2026-08-12T11:00+08:00`, store timezone `Asia/Shanghai`. Counted.
- **Boundary example (hypothetical):** a DELIVERED order with a window. Not counted, because it is not pending.

### D2. Date-only booking
- **Data:** pending, ETA present, no window.
- **Status:** computable. 167 globally, 61 in Shanghai.
- **Ordinary example (hypothetical):** a LOCKED order with ETA `2026-09-14` and no window. Counted.
- **Boundary example (hypothetical):** a pending order with no ETA at all. Not counted, because it has no date. A DELIVERED order with an ETA. Not counted.

### D3. Unnotified reschedule
- **Data:** the order's latest reschedule log, which is `DELIVERY_DATE_CHANGED` (F10) or `APS_SYNC` / `DELIVERY_DATE_CHANGED` on the window (F11). Notified means a notification record exists with the same order and `sent_at` equal to the log's `operated_at` (F13).
- **Status:** computable only after decisions 3 to 5 in §8.
- **Problems:**
  1. V1.0 date changes never produce a notification (F10). Under the literal definition, every one of them is unnotified for ever. The standard dataset gives 16 pending orders this way.
  2. First window assignment produces no notification (F11), so it is unnotified by construction.
  3. The 247 `APS_SYNC` initial pushes have no old value (F14). They are not changes in any ordinary sense.
  4. The join between log and notification is implicit (F13) and fragile if the timestamp is ever reformatted.
- **Ordinary example (hypothetical):** a pending order whose delivery advisor changed the ETA from `2026-06-07` to `2026-06-21` under the V1.0 path. Counted.
- **Boundary example (hypothetical):** a window change accepted with EMAIL and SMS records. Not counted. Re-submitting the same window (a no-op, F11) creates no new change, so the previous status stands.

### D4. Overdue and at-risk
- **Overdue:** pending and ETA before today (F3 rule). Status computable.
- **At-risk:** ETA from today through today + 6 inclusive, and no window. The range is the same as the existing "This Week" tab (F4). The difference is the window exclusion, and the parent did not say whether at-risk also requires a pending status (see §6).
- **Contradiction:** an order cannot be both. Overdue needs ETA before today, at-risk needs ETA today or later. The sentence "counted once even if it is both" can never apply.
- **"Today":** the server uses `DEMO_TODAY`, the browser uses its own calendar day (F5, F6). See decision 1.
- **Ordinary example (hypothetical, with `DEMO_TODAY` as today):** a pending order with ETA `2026-07-30` and no window. Overdue, not at-risk.
- **Boundary examples (hypothetical):** ETA `2026-08-09` (today + 6) and no window. At-risk. ETA `2026-08-10` (today + 7). Neither. ETA `2026-08-02`. Overdue only. A pending order with ETA `2026-08-05` and a window. Not at-risk, because a confirmed window exists.

### D5. Scope
- **Data:** the same `visible_orders` set that the list uses (F7).
- **Status:** met by construction. The dashboard can reuse the function, so it cannot drift from the list.
- **Example:** operations supervisor Han Yifei (`U-OS-4001`, own store `ST-SHA-01`) sees the 100 Shanghai orders. Sales consultant Wu Jiaming (`U-SC-2001`) sees only orders whose `sales_consultant` is her name. I have not counted her set.

### D6. Audit permission
- **Data:** `view_audit_trail` (F8).
- **Status:** met. Tiles must be absent from the response for non-holders, and drill-through must be refused server-side, not only hidden in the UI.
- **Example:** a delivery advisor sees the two tiles. A sales consultant gets no tiles and no notification data, even by typing a drill-through URL.

### D7. Reconciliation screenshots
- **Out of scope for this step.** Recorded here because of §1: the standard dataset gives a zero "confirmed" tile, so the screenshot would not show a populated confirmed tile without a decision (decision 2).

---

## 5. Drill-through reproducibility

Each tile's link must reproduce its set exactly, using the existing list parameters (F16).

| Tile | Closest existing filter | Exact? |
|---|---|---|
| Pending (implied by the list) | `quick_filter=pending_delivery` | Yes |
| Overdue | `quick_filter=overdue` | Yes on the tab. The row badges can disagree (F6). |
| At-risk | `quick_filter=pending_delivery&eta_from=…&eta_to=…` | No. There is no "no window" filter. |
| Date-only bookings | none | No. There is no window-presence filter. |
| Confirmed appointments | none | No. |
| Unnotified reschedules | none | No. Notification state is not a list field. |

The `this_week` tab is not a substitute for at-risk. It includes windowed orders and CANCELLED orders.

To make the four non-exact links work, one of the following is needed. This is decision 9.

- Add list filters (window presence, reschedule and notification state) to `GET /orders`, with matching changes in the frontend URL state. This changes a shared contract.
- Add a dashboard endpoint that returns order numbers for each tile, with the list page reading from it.
- Link to the nearest tab and say so on the tile. This is the weakest option.

---

## 6. Conflicts and ambiguities

| # | Conflict | Sources | Disposition |
|---|---|---|---|
| C1 | The request assumes a store business date. None exists. | Parent decision comment; F5 | Decision 1 |
| C2 | "Counted once even if both" for overdue and at-risk is impossible by date. | Parent decision comment item 4; F3 and F4 date ranges | Decision 7 |
| C3 | Pending wording ("not handed over, not cancelled") includes DRAFT and DEPOSITED. The tab excludes them. | Parent decision comment items 1 and 4; F1 | Decision 8. Tab population assumed. |
| C4 | At-risk text does not say whether the pending status is required. This Week includes CANCELLED. | Parent decision comment item 4; F4 | Decision 6 |
| C5 | Row badges and the Overdue tab use different dates and different status sets. | F3 and F6 | Decision 1 covers the date. Whether to fix the row badges is decision 11. |
| C6 | "Notified" means a simulated record. Real notification infrastructure is not built. | F12; WI-001 work item notes (Build Review v2 and QA entries) | State this on the tile and in the Release evidence. Not a decision. |
| C7 | Reschedule history and notification records do not share a key. | F13 | Technical. Contract must specify the join. Not a decision. |

---

## 7. Assumptions (kept separate from the evidence above)

| # | Assumption | Basis | Owner | How to verify |
|---|---|---|---|---|
| A1 | The "standard dataset" VOMS starts with is the seed generated with `DEMO_TODAY = 2026-08-03`. | F5, F14 | jaden | Confirm, or name the dataset that should be used. |
| A2 | Counts in §1 match the running application with no prior mutations. | Computed in process from the seed, not from the UI. | Explore (this record) | Build or QA runs the list and the dashboard against the seed and compares. |
| A3 | Notification records are simulator output only. No real channel exists. | F12; WI-001 notes | jaden | Confirm this is the intended state for WI-002. |
| A4 | "Shanghai store" means `ST-SHA-01`, and the operations supervisor is Han Yifei. | `backend/app/seed/personas.py` | jaden | Confirm. |
| A5 | Each seeded order has at most one reschedule log. | F14 (26 logs on 26 orders) | Explore | Verified in the seed; this is assumed to hold for the standard dataset only. |

---

## 8. Open decisions for jaden

Each decision says what it changes. I have not chosen for you where the choice belongs to the business. Recommendations are marked.

1. **Source of "today".** Options:
   - A. Keep `DEMO_TODAY` (2026-08-03) for dashboard and list, and say so on the tile. Numbers match the list. The row badges must then follow the same server date. *Recommended for the demo.*
   - B. Add a per-store business date. This is new data and a new owner.
   - C. Use the browser's clock. Not recommended: the numbers change every day and differ between viewers.
2. **Zero confirmed appointments in the standard dataset.** Options:
   - A. Keep the standard dataset. The confirmed tile shows 0 in both screenshots.
   - B. Add delivery windows to the standard dataset. This changes the baseline everyone reconciles against and may affect existing tests.
   - C. Use a separate scenario dataset for the screenshots. You asked for the standard dataset, so this needs your agreement.
3. **Do V1.0 date-only changes count as unnotified reschedules?**
   - A. Yes, literal reading. 16 pending orders globally, 7 in Shanghai. They clear only if the order later moves to a window.
   - B. No. Exclude changes made through the V1.0 date path.
   - C. Count only changes made after notifications go live.
4. **Is a first window assignment a reschedule?** It creates a log and no notification (F11). Counting it makes it unnotified for ever. Options: count it, or treat it as the first commitment and exclude it.
5. **Exclude `APS_SYNC` entries with no old value?** These are initial pushes (F14). *Recommended: exclude.* No change to the standard dataset.
6. **Does at-risk require the pending status?** *Recommended: yes*, the same population as overdue. No change to the standard dataset.
7. **Remove "counted once even if both" from the definitions?** The overlap cannot occur. *Recommended: remove.*
8. **Pending population.** *Recommended: the Pending Delivery tab population (F1), as the parent's "same population" wording says.*
9. **Drill-through mechanism.** Options: extend `GET /orders` filters, add a dashboard endpoint, or link to the nearest tab (see §5). Extending the list changes a shared contract.
10. **Where the dashboard lives.** Options: the existing Workbench page (which has placeholder KPI cards, F17), or a new page. This does not block the contract.
11. **Row badges (C5).** Fix them to the same date and status rule in this change, or leave them and record the difference. Fixing them widens the change.

---

## 9. Work-item record gap

- The WI-002 record (`work-item.yaml`, ledger) is not in this checkout. The checkout's `main` contains only WI-001. The intake comment says the record sits uncommitted in jaden's working tree.
- I created this file in `.sdlc/work-items/WI-002-delivery-appointment-dashboard/`. It is uncommitted and not pushed. When the intake record is available, the two should be reconciled.
- I did not change any status field or create any other record.

---

## 10. What remains open

- Nothing in §8 is decided. Each decision needs your answer before Contract can define acceptance criteria.
- Not verified by running anything: the UI, the list under a real browser date, dashboard counts after mutations, and the Shanghai and sales-consultant figures in the UI.
- No approval is given or implied by this record. Explore review goes to jaden.
