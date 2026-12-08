# Evidence Case — WI-002 Delivery Appointment Dashboard

- Work Item: WI-002
- Contract version: 1 (AMD-001 applied to criterion 10.1; version not bumped)
- Release candidate: `0d1f324` on `feat/delivery-appointment-dashboard` (local, not pushed)
- Application code under test: `1ebfab1` (the QA build). Since then only `.sdlc/` records changed, so the application code is identical to the QA build.
- Assembled by: sdlc-release-en (SDLC Release agent), 2026-12-08
- Status: **release approved by jaden on 2026-12-08 13:24Z with CONCERNS** (`gates/release.yml`). Accepted open items and owners are listed in section 6 and in the gate file. Deployment and push have not been done.

## Decision needed from jaden

Approve or reject the release of the Workbench delivery appointment dashboard as the Stage 5 release candidate.

- If approved: the dashboard goes live with the next release. It is read-only and writes nothing, so the rollback is a plain revert of the change commits, and no data needs restoring.
- If rejected or deferred: the Workbench keeps its placeholder cards. Nothing else changes.

The release has not been deployed or pushed. Deploy and push are outside this agent's permissions and were not done.

## Preflight (deterministic checks, run on 2026-12-08)

| Check | Result |
|---|---|
| `coverage_stats.py --phase release` | ok. 26 of 26 criteria covered by build, design and test records. 0 open decisions. |
| `check_scope.py` | ok. Scope v2, 35 changed files, 0 violations. |
| `validate_gate.py` | **fails**. The work item has no `gates/` directory. Contract, build and QA approvals exist only as `evidence.jsonl` entries, not as gate files. |
| Contract record | **gap**. `contract.yaml` still reads `status: draft` and `approved_by: ""`. The approval is recorded in `evidence.jsonl` (08:37:26Z) and the 10.1 amendment is applied in the text. |
| Work item status | **stale**. `work-item.yaml` still reads `status: Exploring`. |

Preflight status: the coverage and scope checks pass. The gate check and the two record gaps are open and are listed in section 6.

## Re-verification on HEAD (this run)

| Check | Result |
|---|---|
| Backend pytest (`uv run pytest`) | pass, exit 0 |
| Frontend unit tests (`npx vitest run`) | 29 passed |
| Typecheck (`tsc --noEmit`) | pass |
| Screenshots and reconciliation | captured from the running app (API and Vite dev server) on HEAD |

Not re-run in this pass: the Playwright realism suite and the QA oracle script. Their results are taken from QA's report (`qa-report.md`).

## 1. Business goal and scope

**What it achieves:** Store and regional delivery teams see the day's delivery appointments on the Workbench, each figure linked to the order list behind it. The figures should match each other and the order list.

**Included:** four-tile dashboard (at-risk / overdue with split line, confirmed appointments, date-only bookings, unnotified reschedules for audit holders), drill-through to the order list with a visible filter and total, row badges aligned with the tiles, seed windows at 30%, the footnote on the unnotified tile.

**Not included:** exports, print views, write actions, contact details on the dashboard, production monitoring (none exists in this environment).

## 2. Contract coverage

Every criterion in contract v1 appears below. Results are from QA's report and this run's checks.

| Criterion | Verification | Result | Evidence |
|---|---|---|---|
| 1.1 Tiles by permission | automated | Pass | QA API check, three roles |
| 1.2 "as of 3 Aug 2026" from server date | automated | Pass for API and page text. **Browser-clock independence not tested.** | `asOf` in API; screenshots show "as of 3 Aug 2026" |
| 1.3 Unnotified tile hidden for non-holders | automated | Pass | API and page, consultant screenshot |
| 1.4 Split line adds up (25 + 15 = 40 on admin scope) | automated | Pass | QA API check |
| 2.1 Confirmed appointments | automated | Pass | API vs independent oracle, all roles |
| 2.2 Date-only bookings | automated | Pass | API vs oracle |
| 2.3 At-risk / overdue, boundaries | automated | Pass on counts. **The four named boundary dates were not tested one by one.** | QA oracle counts |
| 2.4 Unnotified rule | automated | Pass on counts | Oracle match |
| 2.5 Timestamp equality | automated | Pass on counts. **Reformatted-timestamp case not tested.** | Oracle match |
| 3.1 Drill-through total equals tile | automated | Pass | Browser capture: all tiles equal list totals for both personas (table below) |
| 3.2 Back from detail keeps filter | automated | Pass | Browser test in `WI-002` block |
| 3.3 Unnotified link refused without permission | automated | Pass | API 403, no order rows |
| 3.4 Dashboard and list share one predicate | automated | Pass on count parity. Static import check not run. | QA parity tests |
| 4.1 Scope parity | automated | Pass | Oracle per role |
| 4.2 Empty scope message | not automated | **Not tested. Accepted by jaden as a follow-up.** | QA report section 5 |
| 5.1 Read-only, store unchanged | automated | Pass | Store snapshot identical before and after |
| 5.2 No write controls on page | partial | Only a refresh control. **No DOM test run.** | Code reading |
| 6.1 No contact fields | automated | Pass on API. **DOM not checked by automation.** The Workbench shows no phone or email. The list shows masked phone digits (last four), as before this change. | Capture script: no full phone-like or email-like text on the Workbench or the list |
| 7.1 Row badges use server date | by code reading | Pass by code reading | Badge reads server flags |
| 7.2 Imminent badge removed | by code reading | **No test asserts its absence. Accepted by jaden as a follow-up.** | QA report section 5 |
| 7.3 "as of" on list, cross-screen agreement | partial | `as of 3 Aug 2026` on the list. Badge parity not tested in UI. | Capture: list header shows "as of 3 Aug 2026" |
| 8.1 Placeholder cards replaced | by code reading | Pass by code reading | Screenshots show the four tiles and no placeholder cards |
| 9.1 Windows at 30%, start on ETA date | automated | Pass | Seed tests |
| 9.2 Deterministic seed, 260 orders | automated | Pass | Two builds compared |
| 9.3 Independent oracle | automated | Pass | `delivery_oracle.py` |
| 10.1 Unnotified footnote wording | manual (jaden) | Pass. Amendment AMD-001 applied to the contract text. Approval recorded in `evidence.jsonl` (09:28:41Z). | Screenshots show the footnote |

## 3. Interface compatibility

- Breaking change: no. Old clients ignore the new `appointment` parameter and the new response fields.
- Changed behaviour for all viewers: the overdue rule on the order list and the row badges now follow the contract rules. The three-day "imminent" badge is removed.
- Affected consumers: the order list (`/orders`) and the Workbench. No other consumer is known.

## 4. Security and privacy

- Touches permissions: yes. The unnotified tile and the `appointment=unnotified` filter require the audit permission. Refusal is enforced on the server (403, no order data).
- Personal data: the dashboard returns counts only. The order list it links to shows customer names and masked phone digits (last four), as the existing list already does. Both are seeded demo data.
- Secrets: none in the change. The evidence files contain no tokens or credentials.
- Read-only: confirmed by a store snapshot before and after all dashboard and drill-through requests.

## 5. QA results

- QA verdict: conditional pass, approved by jaden on 2026-12-08 (`qa-report.md`, evidence 10:18:00Z).
- QA oracle: 50 of 50 checks passed (tile counts, boundaries, permission matrix, drill-through totals, read-only snapshot, seed determinism).
- Unit and build checks on the QA build: backend pytest 154 passed; vitest 29 passed; typecheck and production build pass. Re-confirmed on HEAD (see above).
- WI-002 browser tests: 2 of 2 at 1440.
- Realism spec (QA run): 57 passed, 6 failed at 1366 and 1920 in older delivery-window and QA-notification blocks (outside WI-002). Accepted by jaden as known issues.
- Regression: existing tests named in the contract boundary all pass.
- Risk-based selection: functional, permission, parity, boundary and security tests were run. Performance, visual regression and responsive viewports at 320 and 768 were not run (see section 6).

### Reconciliation (this run, read from the running app on HEAD)

| Persona | Tile | Tile count | Linked list total | Match |
|---|---|---|---|---|
| Han Yifei, Delivery Operations Supervisor (Shanghai) | At-risk / overdue | 19 (10 overdue · 9 at risk) | 19 | yes |
| | Confirmed appointments | 12 | 12 | yes |
| | Date-only bookings | 49 | 49 | yes |
| | Unnotified reschedules | 7 | 7 | yes |
| Wu Jiaming, Sales Consultant (Shanghai) | At-risk / overdue | 19 (10 overdue · 9 at risk) | 19 | yes |
| | Confirmed appointments | 12 | 12 | yes |
| | Date-only bookings | 49 | 49 | yes |
| | Unnotified reschedules | hidden | not shown | as designed |

Both personas show the same Shanghai figures. The seed has one sales consultant in Shanghai (Wu Jiaming), and ownership is matched by name. So her "own orders" scope covers the whole store in this dataset. The screenshots therefore cannot show scope narrowing. Scope narrowing is covered by the QA oracle with other seeded roles.

## 6. Known exceptions and open items

| Item | Severity | Why it is acceptable for this release | Owner |
|---|---|---|---|
| Six browser failures in the older delivery-window and QA-notification blocks at 1366 and 1920 | Medium, pre-existing | Not in WI-002. They were failing before this change. Accepted by jaden on 2026-12-08 (evidence 10:18Z). | jaden (wrap-up list) |
| 4.2 empty-scope message not tested | Low | Accepted by jaden as a follow-up. | jaden |
| 7.2 imminent-badge removal not asserted by a test | Low | Accepted by jaden as a follow-up. Code reading only. | jaden |
| 500 ms p95 (D4) measured in-process only (about 11.5 ms); HTTP latency not measured | Medium | Accepted by jaden as a follow-up. | jaden |
| 1.2 browser-clock independence, 5.2 and 6.1 DOM checks not automated | Low | Pages checked by screenshot review (as-of date and contact details). DOM checks not run. | jaden |
| `contract.yaml` still `status: draft`, `approved_by: ""` | Record gap | Approval is recorded in `evidence.jsonl`; the 10.1 text is applied. The contract owner should set the status and approval fields. | Contract owner (jaden) |
| `gates/` directory missing; `validate_gate.py` fails | Record gap | Decisions are in `evidence.jsonl`, not gate files. | Orchestrator |
| `work-item.yaml` status still `Exploring` | Record gap | Stale status. | Orchestrator |
| `frontend/tests/e2e/screenshots.spec.ts` label mismatch (pre-existing) | Low | Existing failure at HEAD, outside this change; jaden asked to leave it for wrap-up. | jaden |
| No production monitoring in this environment | Medium | Environment limit, stated in the contract. | Operations (jaden) |
| Commits are local only (not pushed) | Process | Pushing is outside this agent's permissions. | jaden |

## 7. Deployment and rollback

- **Deployment:** one release, no feature flag. The change is read-only and additive. The only data change is seed content, rebuilt on start. Nothing has been deployed or pushed.
- **Rollback:** revert the feature commits on the feature branch: `73f694f` (build), `3ea3320`, `ec13fe7` and the merge `1ebfab1`. The exact revert list is confirmed at release time. Old clients ignore the new parameter and field. The Workbench returns to its placeholder cards.
- **Data after rollback:** nothing persists. The in-memory store is rebuilt on restart. Bookmarked links with an `appointment` parameter show the unfiltered list.

## 8. Monitoring and support

- **What to watch:** no production monitoring exists in this environment. QA recorded in-process response time (p95 about 11.5 ms) and error count across the QA run. HTTP latency has not been measured.
- **Who responds:** jaden, as business owner and operations holder, takes reports of mismatched numbers. A mismatch is a defect against criteria 3.1 and 7.3.

## 9. Approval

Recorded in `gates/release.yml`: **CONCERNS**, approved by jaden as business owner and for operations, 2026-12-08 13:24Z (comment 01a255d3). Input: HEAD `0d1f324`. Rollback: revert feature commits `73f694f`, `3ea3320`, `ec13fe7` and merge `1ebfab1`. The gate records the decision only; it does not mean the change is deployed or pushed.

## Attachments for the request

- `release/workbench-operations-supervisor.png` — Workbench as the Shanghai delivery operations supervisor (four tiles)
- `release/workbench-sales-consultant.png` — Workbench as the Shanghai sales consultant (unnotified tile hidden)
- `release/reconciliation-operations-supervisor.png` — tiles next to the linked order list and totals
- `release/reconciliation-sales-consultant.png` — tiles next to the linked order list and totals
- `release/orders-*.png` — drill-through list for each tile and persona (seven images)
- `release/capture-result.json` — values read from the page
