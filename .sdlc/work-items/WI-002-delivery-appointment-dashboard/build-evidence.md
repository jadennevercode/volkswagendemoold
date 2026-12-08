# Build Evidence — WI-002 Delivery Appointment Dashboard

- Contract: v1, approved by jaden (evidence.jsonl, 2026-12-08T08:37:26Z)
- Change scope: v1 (`change-scope.yaml`), base `626abef`
- Build commit: `73f694f` (local branch `agent/sdlc-builder-en/958b27af22c2`, not pushed)
- Status: ready for **build review** (developer role, jaden). Not handed to QA.

## 1. What changed, in plain terms

- **Dashboard on the Workbench.** The four placeholder KPI cards now read as delivery-appointment tiles: at-risk / overdue first, then confirmed, date-only, and unnotified (audit permission only). Each tile opens the order list with a visible filter label and a matching total.
- **One definition of each population.** `backend/app/services/delivery_appointments.py` holds the five populations and the reschedule rule. The tiles, the list filter, and the row badges all call it, so they cannot drift.
- **Order list.** New `appointment` parameter. Unnotified without audit permission returns 403 before any order is read. Unknown codes return 400. Responses carry `asOf` and per-row `overdue` / `atRisk` flags.
- **Badges.** Overdue and at-risk now come from the server flags, dated by the server business date. The browser clock is no longer read. The three-day "imminent" badge is removed (D3). The detail page's delivery panel uses the same flags.
- **Detail back link.** Returns to the same filtered list (criterion 3.2).
- **Seed.** 31 of 103 near-term pending orders carry a booked window (30%, D1). Windows use a separate RNG, so every existing draw is unchanged. Windows use each store's IANA zone.

## 2. Criteria mapping

| Criterion | Where it is implemented | Automated evidence |
|---|---|---|
| 1.1, 1.3 | `services/delivery_dashboard.py`, `api/dashboard.py` | `test_delivery_dashboard.py::test_audit_tile_is_omitted_for_roles_without_audit_permission`, `::test_tile_counts_match_the_independent_oracle` |
| 1.2 | `DeliveryAppointmentDashboard.tsx` (`formatAsOf` in `orderRules.ts`), date from server `asOf` | **No automated test.** `formatAsOf` has no unit test; the rendered text was not asserted in e2e (open). |
| 1.4 | `DashboardTile.overdue` / `at_risk` | `test_tile_counts_match_the_independent_oracle` (asserts both numbers); `AppointmentTile.tsx` renders the split line |
| 2.1–2.3 | `services/delivery_appointments.py` | `test_delivery_appointments.py` boundary tests (ETA 2 Aug windowed overdue, 5 Aug windowed not counted, 9 Aug at risk, 10 Aug not counted), plus oracle |
| 2.4, 2.5 | `is_unnotified_reschedule`, `latest_reschedule` | `test_delivery_appointments.py` (same-timestamp notified, different timestamp not, first window and initial pushes excluded) |
| 3.1 | `OrderListPage.tsx`, `AppointmentFilterLabel.tsx`, `AppointmentTile.tsx` | e2e `WI-002 … at-risk tile … total equals its count` (desktop-1440, passed) |
| 3.2 | `OrderTable.tsx` (`state.from`), `OrderDetailPage.tsx` (`readBackSearch`) | e2e `opening an order from a filtered list … keeps the filter` (passed) |
| 3.3 | `order_service.search` | `test_unnotified_filter_is_refused_without_audit_permission` (403) |
| 3.4 | Dashboard and list both call `appointment_predicate` | `test_each_tile_equals_the_list_total_it_links_to` (6 personas × 4 tiles) |
| 4.1 | `visible_orders` for both paths | Parity test above |
| 4.2 | `DeliveryDashboardService.summary` (`empty_message`) | `test_empty_scope_shows_zero_counts_and_the_message` (service level). UI rendering not separately tested. |
| 5.1 | GET only; snapshot test | `test_dashboard_writes_nothing` |
| 5.2 | Dashboard renders only links and text | Read review of `DeliveryAppointmentDashboard.tsx` and `AppointmentTile.tsx`: no form controls |
| 6.1 | Response schema is counts, labels, date, query strings | `test_response_contains_no_customer_contact_details` |
| 7.1 | `orderRules.ts` takes server flags; `OrderTable.tsx` | `orderRules.test.ts` (updated, see §4) |
| 7.2 | `orderRules.ts` has no imminent tone | Same tests; "imminent" removed |
| 7.3 | `OrderListPageResponse.as_of`, `OrderListRow` flags | `test_list_response_carries_as_of_and_badge_flags` |
| 8.1 | `WorkbenchPage.tsx` | e2e Workbench path check (passed). Route unchanged. |
| 9.1 | `seed/generator.py` `_book_windows` | `test_seed.py::test_thirty_percent_of_near_term_pending_orders_carry_a_window`, `::test_window_start_date_equals_the_estimated_delivery_date` |
| 9.2 | Seed is deterministic | `test_seed.py::test_windows_are_identical_across_two_builds`, `::test_adding_windows_does_not_move_the_existing_draws` (weak: see §6) |
| 9.3 | Independent oracle | `backend/tests/delivery_oracle.py` shares no predicate code with the app; compared for all six personas |
| 10.1 | Footnote text in `delivery_dashboard.py` | `test_audit_tile_carries_the_simulator_footnote`. **Business owner's wording check is still open (manual).** |

Criteria without a dedicated automated test: 1.2 (formatter), 4.2 (UI message). Both are implemented and listed in §6.

## 3. Results (commands run, Build's own self-checks)

| Check | Command | Result |
|---|---|---|
| Backend tests | `uv run --extra dev pytest` | **154 passed** (baseline before the build: 107 passed) |
| Frontend unit tests | `npx vitest run` | **29 passed** (baseline 25; +4 URL-state tests) |
| Type check | `npx tsc --noEmit -p .` | Pass |
| Production build | `npx vite build` | Pass |
| E2E, desktop-1440, serial, fresh API | `npx playwright test --project=desktop-1440 --workers=1` | **24 passed, 1 failed** (the failure is §5, pre-existing) |
| Scope check | `check_scope.py --work-item WI-002-delivery-appointment-dashboard` | ok, 0 violations |
| Secret / console.log scan of the diff | grep | None |

Not run: lint (the repo defines no lint script and ruff is not installed), coverage measurement (no coverage tooling configured), and cross-browser or other viewports. The e2e suite was not run across all five viewports in one pass, because it shares one in-memory API store and the notification tests mutate it (§5).

## 4. Tests changed on purpose (named, per contract §3 boundary)

- `backend/tests/test_orders_api.py::_editable_order` — now skips orders with a delivery window. Two tests failed on the seeded windows because date changes are correctly refused for windowed orders.
- `frontend/src/components/orders/orderRules.test.ts` — rewritten for the server-flag rule. The old "today counts as imminent" and "next three days imminent" tests are removed (D3). The old tests read the browser clock; the new ones do not.
- `frontend/src/hooks/useUrlState.test.ts` — four new tests for the appointment key.
- `frontend/tests/e2e/realism-checklist.spec.ts`:
  - The V1.1 window and QA notification tests now use `SO-2026-000681` (Zhang Li, ready for delivery, no window). `SO-2026-000850` now carries a seeded window, which changes its starting state for the tests above.
  - Two new tests: the dashboard drill-through, and the filter-preserved return from detail.

## 5. Known failure, not caused by this change

`frontend/tests/e2e/screenshots.spec.ts` ("screenshot — change delivery date dialog") looks for a button named "change delivery date". The UI label has been "Change Window" since HEAD (`DeliveryInformationTab.tsx` line 57 at HEAD). The test failed before this change for that reason, and I left the spec unmodified.

## 6. Limitations and open items

- **Dashboard route is not registered in `backend/app/main.py`.** See §7. Until that one-line change lands, `GET /api/dashboard/delivery-appointments` returns 404 in the running app and the Workbench shows its error state. The harness below verifies it works when mounted.
- **Workbench charts and note.** Contract 8.1 names the two placeholder cards and the "data not connected" note. I replaced the whole KPI row, because a dashboard placed beside four placeholder cards reads as unfinished. I **removed the note** as the contract says. The two chart frames (Orders by month; Delivery achievement rate) are still skeleton placeholders with no note above them. **Decision needed from jaden:** keep them, or remove them too.
- **Detail page.** The delivery panel now uses the server flags carried on the detail response (`asOf`, `overdue`, `atRisk`). Those fields were added in the API layer as a response subclass, not in `models.py`.
- **Error code.** Contract API-2 says 400 for an unknown appointment value; the new `UNKNOWN_APPOINTMENT` code follows the envelope but is not the validation code `VALIDATION_ERROR`. Tell me if you want the other one.
- **Not measured.** The 500 ms p95 target (criterion D4) has not been measured; the harness runs with latency disabled for tests. QA should measure it.
- **Not covered by automated tests:** criterion 1.2 formatter, criterion 4.2 UI message, criterion 10.1 wording (manual, owner check).
- **Seed weakness.** `test_adding_windows_does_not_move_the_existing_draws` only checks order count and ID prefix. It does not compare the pre-window seed. The stronger check is the pre-window commit's dataset, which I did not reconstruct. Treat criterion 9.2's "existing draws unchanged" as checked by design (separate RNG), not by a regression test.
- **e2e state.** The in-memory API store is shared; notification tests write window changes that persist across runs and across parallel projects. This is pre-existing. Serial runs need a fresh API process.
- **Detail mutation responses.** PATCH and POST detail responses now carry the flags too, so the page does not go stale after an edit.

## 7. Scope-expansion request (blocking the live route)

`backend/app/main.py` is not in the change scope and is protected in `change-scope.yaml`. The route needs one line registering the router, next to the existing includes:

```python
from app.api import dashboard, dictionaries, orders, session
...
app.include_router(dashboard.router, prefix=API_PREFIX, tags=["dashboard"])
```

I did not edit `main.py`. The contract boundary does not name it, and the template says not to widen scope by interpretation. **Requested decision (architecture role, jaden):** approve scope v2 adding this single line, or tell me where else the route should be registered.

Verification harness, outside the repo and not committed: a file at `/tmp/wi002-harness/wi002_serve.py` that performs exactly that include. Used only to run the e2e and the live numbers below.

## 8. Recorded baseline figures (criterion 9.3)

Standard dataset, business date 2026-08-03, from `expected_counts` and the app, which agree for all six personas.

| Persona | Confirmed | Date-only | At-risk / overdue (overdue · at risk) | Unnotified |
|---|---|---|---|---|
| Sales consultant (own orders) | 12 | 49 | 19 (10 · 9) | not shown |
| Delivery advisor (Zhang Li) | 8 | 35 | 9 (5 · 4) | 5 |
| Operations supervisor (Shanghai) | 12 | 49 | 19 (10 · 9) | 7 |
| System admin (all stores) | 31 | 136 | 40 (25 · 15) | 16 |

Reconciliation against the explore figures: date-only fell 167 → 136, which is exactly the 31 windowed orders that left that tile. At-risk fell 27 → 15 for the same reason. Unnotified stayed 16, because the seed adds no reschedule records.

## 9. Remaining uncertainty

- Whether the dashboard looks right beside the surviving charts (§6).
- The live route is unverified in the real app until §7 lands. The harness check covers the handler, not the registration.
- No QA has run. This evidence is Build's own self-check and does not replace independent QA.
