# Build Evidence — WI-002 Delivery Appointment Dashboard

- Contract: v1, approved by jaden (evidence.jsonl, 2026-12-08T08:37:26Z)
- Change scope: **v2** (`change-scope.yaml`), base `626abef`. v1 accepted by jaden; v2 adds `backend/app/main.py` (approved by jaden, architecture, 2026-12-08)
- Build commit: `73f694f` (code), `87db325` (SDLC records), plus the decision follow-up commit on local branch `agent/sdlc-builder-en/958b27af22c2` (not pushed)
- Status: build review **approved** by jaden (signing as developer), with the review-round fixes in §12 applied. Handed to QA as the next step. QA has not run.

## 1. What changed, in plain terms

- **Dashboard on the Workbench.** The four placeholder KPI cards now read as delivery-appointment tiles: at-risk / overdue first, then confirmed, date-only, and unnotified (audit permission only). Each tile opens the order list with a visible filter label and a matching total.
- **Chart frames removed.** The two placeholder chart frames are gone, along with their component. Charts come back when there is data behind them (decision, §10).
- **One definition of each population.** `backend/app/services/delivery_appointments.py` holds the five populations and the reschedule rule. The tiles, the list filter, and the row badges all call it, so they cannot drift.
- **Order list.** New `appointment` parameter. Unnotified without audit permission returns 403 before any order is read. Unknown codes return 400. Responses carry `asOf` and per-row `overdue` / `atRisk` flags.
- **Badges.** Overdue and at-risk now come from the server flags, dated by the server business date. The browser clock is no longer read. The three-day "imminent" badge is removed (D3). The detail page's delivery panel uses the same flags.
- **Detail back link.** Returns to the same filtered list (criterion 3.2).
- **Route registered.** `backend/app/main.py` imports `dashboard` and includes the router at `/api/dashboard` (one import change, one include line, scope v2).
- **Unnotified footnote.** Now reads "Based on customer notification records logged in VOMS." (decision, §10).
- **Seed.** 31 of 103 near-term pending orders carry a booked window (30%, D1). Windows use a separate RNG, so every existing draw is unchanged. Windows use each store's IANA zone.

## 2. Criteria mapping

| Criterion | Where it is implemented | Automated evidence |
|---|---|---|
| 1.1, 1.3 | `services/delivery_dashboard.py`, `api/dashboard.py` | `test_delivery_dashboard.py::test_audit_tile_is_omitted_for_roles_without_audit_permission`, `::test_tile_counts_match_the_independent_oracle` |
| 1.2 | `DeliveryAppointmentDashboard.tsx` (`formatAsOf` in `orderRules.ts`), date from server `asOf` | **No automated test.** `formatAsOf` has no unit test; the rendered text was not asserted in e2e (open). Visible in the screenshots (§11). |
| 1.4 | `DashboardTile.overdue` / `at_risk` | `test_tile_counts_match_the_independent_oracle` (asserts both numbers); `AppointmentTile.tsx` renders the split line |
| 2.1–2.3 | `services/delivery_appointments.py` | `test_delivery_appointments.py` boundary tests (ETA 2 Aug windowed overdue, 5 Aug windowed not counted, 9 Aug at risk, 10 Aug not counted), plus oracle |
| 2.4, 2.5 | `is_unnotified_reschedule`, `latest_reschedule` | `test_delivery_appointments.py` (same-timestamp notified, different timestamp not, first window and initial pushes excluded) |
| 3.1 | `OrderListPage.tsx`, `AppointmentFilterLabel.tsx`, `AppointmentTile.tsx` | e2e `WI-002 … at-risk tile … total equals its count` (passes on all three viewports) |
| 3.2 | `OrderTable.tsx` (`state.from`), `OrderDetailPage.tsx` (`readBackSearch`) | e2e `opening an order from a filtered list … keeps the filter` (passes on all three viewports) |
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
| 8.1 | `WorkbenchPage.tsx` | e2e Workbench path check. Route unchanged. Chart frames removed (§10). |
| 9.1 | `seed/generator.py` `_book_windows` | `test_seed.py::test_thirty_percent_of_near_term_pending_orders_carry_a_window`, `::test_window_start_date_equals_the_estimated_delivery_date` |
| 9.2 | Seed is deterministic | `test_seed.py::test_windows_are_identical_across_two_builds`, `::test_adding_windows_does_not_move_the_existing_draws` (weak: see §6) |
| 9.3 | Independent oracle | `backend/tests/delivery_oracle.py` shares no predicate code with the app; compared for all six personas |
| 10.1 | Footnote in `delivery_dashboard.py` (`UNNOTIFIED_FOOTNOTE`). Amended in §12: the footnote states that the count is based on customer notification records logged in VOMS. | `test_audit_tile_carries_the_notification_source_footnote` asserts the approved text exactly. Amendment approved by jaden (§12). |

Criteria without a dedicated automated test: 1.2 (formatter), 4.2 (UI message). Both are implemented and listed in §6.

## 3. Results (commands run, Build's own self-checks, re-run after the decisions)

| Check | Command | Result |
|---|---|---|
| Backend tests | `uv run pytest` (in `backend/`) | **154 passed** (exit 0) |
| Frontend unit tests | `npx vitest run` | **29 passed** |
| Type check | `npx tsc --noEmit` | Pass |
| Production build | `npx vite build` | Pass |
| E2E WI-002 realism spec, each viewport in its own run, serial, fresh API | `npx playwright test tests/e2e/realism-checklist.spec.ts --project=<p> --workers=1` | **desktop-1440: 21 passed; desktop-1366: 21 passed; desktop-1920: 21 passed** |
| Scope check | `check_scope.py --work-item WI-002-delivery-appointment-dashboard --root .` | ok, 0 violations (scope v2) |
| Live route in the real app | `main.py` unmodified except the router line; `GET /api/dashboard/delivery-appointments` | Returns the tiles (Shanghai supervisor: 12 confirmed, 49 date-only, 19 at-risk/overdue, 7 unnotified) |
| Secret / console.log scan of the diff | grep | None |

Notes on the e2e run:
- Running all three viewports in **one** Playwright invocation gave 6 failures (V1.1 window and QA notification tests on desktop-1366 and desktop-1920). Cause: the in-memory API store is shared across the projects in one run, and the notification tests mutate it. Each viewport passes on a fresh API process. This is the pre-existing design noted in §6, not a regression from this change.
- The pre-existing failure in `screenshots.spec.ts` (§5) is unchanged. I did not run it in this pass.

Not run: lint (the repo defines no lint script and ruff is not installed), coverage measurement (no coverage tooling configured), and cross-browser or other viewports (1320/1024/768 and the other breakpoints).

## 4. Tests changed on purpose (named, per contract §3 boundary)

- `backend/tests/test_orders_api.py::_editable_order` — now skips orders with a delivery window. Two tests failed on the seeded windows because date changes are correctly refused for windowed orders.
- `frontend/src/components/orders/orderRules.test.ts` — rewritten for the server-flag rule. The old "today counts as imminent" and "next three days imminent" tests are removed (D3). The old tests read the browser clock; the new ones do not.
- `frontend/src/hooks/useUrlState.test.ts` — four new tests for the appointment key.
- `backend/tests/test_delivery_dashboard.py` — footnote test renamed to `test_audit_tile_carries_the_notification_source_footnote` and asserts the approved wording.
- `frontend/tests/e2e/realism-checklist.spec.ts`:
  - The V1.1 window and QA notification tests now use `SO-2026-000681` (Zhang Li, ready for delivery, no window). `SO-2026-000850` now carries a seeded window, which changes its starting state for the tests above.
  - Two new tests: the dashboard drill-through, and the filter-preserved return from detail.
- `frontend/tests/e2e/screenshots.spec.ts` — **not modified** (§5). jaden asked that this old test stay as it is for now.

## 5. Known failure, not caused by this change

`frontend/tests/e2e/screenshots.spec.ts` ("screenshot — change delivery date dialog") looks for a button named "change delivery date". The UI label has been "Change Window" since HEAD (`DeliveryInformationTab.tsx` line 57 at HEAD). The test failed before this change for that reason. The spec is left unmodified, as jaden asked. jaden wants to discuss how it slipped through at wrap-up.

## 6. Limitations and open items

- **Detail page.** The delivery panel now uses the server flags carried on the detail response (`asOf`, `overdue`, `atRisk`). Those fields were added in the API layer as a response subclass, not in `models.py`.
- **Error code.** Contract API-2 says 400 for an unknown appointment value; the new `UNKNOWN_APPOINTMENT` code follows the envelope but is not the validation code `VALIDATION_ERROR`. Tell me if you want the other one.
- **Not measured.** The 500 ms p95 target (criterion D4) has not been measured; the harness runs with latency disabled for tests. QA should measure it.
- **Not covered by automated tests:** criterion 1.2 formatter, criterion 4.2 UI message.
- **Seed weakness.** `test_adding_windows_does_not_move_the_existing_draws` only checks order count and ID prefix. It does not compare the pre-window seed. The stronger check is the pre-window commit's dataset, which I did not reconstruct. Treat criterion 9.2's "existing draws unchanged" as checked by design (separate RNG), not by a regression test.
- **e2e state.** The in-memory API store is shared; notification tests write window changes that persist across runs and across parallel projects. This is pre-existing. Serial runs need a fresh API process per viewport (§3).
- **Detail mutation responses.** PATCH and POST detail responses now carry the flags too, so the page does not go stale after an edit.
- **Contract text.** Contract v1 criterion 10.1 (and the EARS line at `contract.yaml` line 199) still quotes the old simulator footnote. The approved wording is in §10. The contract needs an amendment or an owner-accepted note, or the two will disagree on acceptance.
- **Contract 8.1 wording.** Contract 8.1 names the two placeholder cards and the note; the chart frames were not named in the contract. Their removal is a scope-side decision, recorded here.

## 7. Scope change (resolved)

`backend/app/main.py` was protected in scope v1. Scope v2 moves it into `write` for one change, approved by jaden (architecture):

```python
from app.api import dashboard, dictionaries, orders, session
...
app.include_router(dashboard.router, prefix=API_PREFIX, tags=["dashboard"])
```

No other line in `main.py` was changed. The earlier verification harness at `/tmp/wi002-harness/wi002_serve.py` is no longer used. Live checks run against the real `main.py`.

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

- The Workbench without charts is the final layout. Whether jaden wants charts back is for a later work item, once there is data behind them.
- No QA has run. This evidence is Build's own self-check and does not replace independent QA.
- The 500 ms p95 target is unmeasured (§6).
- Criterion 1.2 (date formatting) and 4.2 (empty-scope UI message) have no automated test (§2).

## 10. Decisions received on the build review (architecture, jaden)

1. **Router line in `main.py`:** approved as a scope expansion (scope v2). Added exactly the one line in §7.
2. **Chart frames:** removed. Reason given: empty frames with no explanation invite the question this page is meant to stop. Charts return when there is data behind them. `ChartFrame.tsx` deleted.
3. **Change scope v1:** accepted. Superseded by v2 for the `main.py` entry only.
4. **Footnote wording:** changed to "Based on customer notification records logged in VOMS." The old text ("Notification records in this version come from a simulator and are not real customer messages.") is replaced.
5. **Screenshot test:** `screenshots.spec.ts` left as it is. jaden will discuss how it slipped through at wrap-up.
6. **Screenshots for review:** attached below (§11).

## 11. Screenshots for build review

Captured from the real app (API on the real `main.py`, Vite dev server), 1440 × 900, business date 3 Aug 2026:

- `workbench-shanghai-operations-supervisor.png` — Han Yifei, Delivery Operations Supervisor, Shanghai Pudong Delivery Center. Four tiles: at-risk / overdue 19 (10 overdue · 9 at risk), confirmed 12, date-only 49, unnotified 7 with the new footnote.
- `workbench-sales-consultant.png` — Wu Jiaming, Sales Consultant, Shanghai Pudong Delivery Center. Three tiles (no unnotified tile, as designed): at-risk / overdue 19, confirmed 12, date-only 49.

Both screenshots are kept in the workdir outside the repository and attached to the Enact task. The **v1** captures are the ones reviewed in §10. The **v2** captures, taken after the §12 changes, are the current view.

## 12. Review round 2 (jaden, trigger comment 01a254f9)

jaden approved the build review with two fixes, and approved a criterion amendment. Changes:

1. **Number sizes.** All four tile counts now use the same size (`text-display`, the 44 px bold size in the sketch). Before, only the at-risk tile was large. The `emphasis` prop is removed. Files: `components/workbench/AppointmentTile.tsx`, `components/workbench/DeliveryAppointmentDashboard.tsx`.
2. **Banner removed.** The demo-only banner under the tiles is removed. A plain "Open Order Management" link stays in its place. File: `pages/WorkbenchPage.tsx`.
3. **Criterion 10.1 amendment (approved by jaden).** The criterion now reads: "the footnote states that the count is based on customer notification records logged in VOMS." The shipped footnote text already matches this wording. **`contract.yaml` is not edited by Build.** It is a protected file in the change scope, and the contract text (criterion 10.1 and its EARS line) still shows the older wording. The contract owner needs to apply the amendment so the contract and the build match.
4. **Order list totals beside the tiles (no code change).** jaden asked that QA and the final reconciliation pack show each person's order list total next to their tiles. The reason: the sales consultant (Wu Jiaming) sold all 100 Shanghai orders, so his tiles (19 / 12 / 49) match the supervisor's. This is correct and not a leak, but a reader comparing the two screenshots needs the list totals to see why. **QA test plan:** for each persona, record the order-list total under the Order Management link and confirm each tile's count equals the list total it opens.

Checks after the round-2 changes: `tsc --noEmit` pass; vitest 29 passed; `vite build` pass; WI-002 realism e2e passes per viewport (desktop-1440 21, desktop-1366 21, desktop-1920 21, each run on a fresh API); scope check 0 violations.

Screenshots (v2, 1440 × 900): `workbench-v2-shanghai-operations-supervisor.png` and `workbench-v2-sales-consultant.png`, in the workdir outside the repository.
