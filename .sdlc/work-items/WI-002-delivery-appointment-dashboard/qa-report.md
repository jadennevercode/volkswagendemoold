# QA Report — WI-002 Delivery Appointment Dashboard

Prepared by: sdlc-qa-en (QA agent). Date: 2026-12-08. Build under test: `1ebfab1` on `feat/delivery-appointment-dashboard` (local, not pushed). Contract: version 1, approved by jaden on 2026-12-08 (evidence.jsonl, phase_reviewed, 08:37:26Z). Test plan: `test-plan.yaml`, frozen 09:37:15Z before the implementation was opened.

## Decision for jaden

**QA recommendation: conditional pass. This is not a QA sign-off.** The QA review decision is yours as the named QA holder.

- Every functional check I could run against the contract passes: 50 of 50 API and oracle checks, covering the tile counts, the boundaries, the permission matrix, drill-through totals, read-only state and the privacy fields. I found no implementation defect against the contract.
- Two things stop a clean pass:
  1. **Record gap (contract owner):** criterion 10.1 still carries the old footnote wording. Your approved amendment (evidence.jsonl, decision_recorded, 09:28:41Z) was never written into `contract.yaml`, and `contract.yaml` still reads `status: draft`, `approved_by: ""`. The shipped footnote matches the approved amendment. Please have the contract owner apply the amendment.
  2. **Unverified items (section 5):** six criteria are not verified by any run, and six browser tests fail in blocks outside WI-002. Neither set blocks the functional result, but both need your decision before sign-off.

## 1. What I checked

| Check | Result | Evidence |
|---|---|---|
| Backend pytest (full suite) | 154 passed | `uv run pytest` in `backend/` |
| Backend dashboard tests (build's own) | 17 passed | `tests/test_delivery_appointments.py` |
| QA oracle, independent of the predicate module | 50 of 50 passed | `qa/verify_wi002.py` |
| Frontend unit tests (vitest) | 29 passed | `npm run test` |
| Typecheck | pass (no errors) | `npm run typecheck` |
| Production build | pass | `npm run build` |
| WI-002 browser tests (`WI-002` block, 1440) | 2 of 2 passed | `realism-checklist.spec.ts:373` |
| Full realism spec, all three projects | 57 passed, 6 failed | 6 failures on desktop-1366 and desktop-1920 only, see section 4 |
| Dashboard p95, in-process timing (60 calls) | 11.5 ms (admin), 3.6 ms (consultant) | Not an HTTP-level measurement, see section 5 |
| Filtered list p95, in-process timing | 4.6 ms (admin), 3.5 ms (consultant) | Same caveat |

The QA oracle (`qa/verify_wi002.py`) is written from criteria 2.1 to 2.5. It imports no application predicate module. It reads raw seed records and checks the HTTP responses against them. The build's own `backend/tests/delivery_oracle.py` also imports no app module, so it is independent as well.

## 2. Baseline figures for criterion 9.3 (recorded per the contract)

On the standard dataset with business date 3 Aug 2026, the oracle counts are:

| Tile | All orders (admin scope) | Advisor scope | Consultant scope |
|---|---|---|---|
| Confirmed appointments | 31 | 8 | 12 |
| Date-only bookings | 136 | 35 | 49 |
| At-risk / overdue | 40 (25 overdue + 15 at risk) | 9 (5 + 4) | 19 (10 + 9) |
| Unnotified reschedules (audit holders only) | 16 | 5 | not shown |

Each tile matched the oracle for each role, the split line matched, and each tile equalled the list total for the same filter. These figures supersede the old-seed figures in exploration.md.

Seed checks: 103 pending orders have an ETA in the 30-day horizon, 31 of them (30%) received a window, and every window starts on its ETA's date in the store timezone. Two builds produce identical data, and 260 orders are present.

## 3. Criterion-by-criterion status

| Criterion | Status | Basis |
|---|---|---|
| 1.1 Tile set by permission | Pass | API, all three roles |
| 1.2 "as of 3 Aug 2026" from server date | Pass (API). Browser-clock independence not run | asOf in API. Text rendered from `asOf` in `DeliveryAppointmentDashboard.tsx:60` |
| 1.3 Unnotified tile omitted for non-holders | Pass | API and response text |
| 1.4 Split line, numbers add up | Pass | API, split 25 + 15 = 40 |
| 2.1 to 2.2 Confirmed, date-only | Pass | API vs oracle, all roles |
| 2.3 At-risk/overdue, boundaries | Pass | Counts pass. The boundary examples in the contract (2 Aug, 5 Aug, 9 Aug, 10 Aug) were **not** tested as individual cases. Gap |
| 2.4 to 2.5 Unnotified rule, timestamp join | Pass for counts | Oracle matches. Reformatted-timestamp behaviour not tested. Gap |
| 3.1 Drill-through total equals tile | Pass (API). Browser test at 1440 | API parity for all tiles and roles. `WI-002` browser test |
| 3.2 Detail and back keeps filter | Pass | Browser test, `WI-002` block |
| 3.3 403 for unnotified without permission | Pass | API 403, no order rows |
| 3.4 Single predicate module | Pass (count parity). Static import check not run | Dashboard and list call the same module |
| 4.1 Scope parity | Pass | Oracle per role |
| 4.2 Empty scope message | **Not run** | No persona with an empty scope was tested. Gap |
| 5.1 Read-only, store unchanged | Pass | Store snapshot before and after all requests, identical |
| 5.2 No write controls on page | Partial | Only a refresh button in `DeliveryAppointmentDashboard.tsx:43`. No DOM test run |
| 6.1 No contact fields | Pass (API). DOM not checked | Name, phone, email and address scan of response |
| 7.1 Badge uses server date, no browser clock | Pass by code reading | Badge reads server flags. `daysUntil` (the only clock helper) is unused by the app |
| 7.2 At-risk badge only, imminent badge removed | Partial | Code reading only. No test asserts the old badge is gone. Gap |
| 7.3 asOf on list, cross-screen agreement | Pass for asOf. Cross-screen badge parity not run in UI | API asOf check |
| 8.1 Placeholder cards replaced, same route | Pass by code reading | The placeholder strings are absent from `WorkbenchPage.tsx`. Route `/workbench` works in the browser test |
| 9.1 Windows at 30%, start equals ETA | Pass | Seed check |
| 9.2 Deterministic, 260 orders | Pass | Two builds compared |
| 9.3 Oracle baseline | Pass | Section 2 |
| 10.1 Simulated footnote | **Contract record gap** | Footnote reads "Based on customer notification records logged in VOMS." Contract text still asks for simulator wording. See section 4 |

## 4. Findings, routed by type

**Implementation defects against the contract:** none confirmed. Nothing to route to Build.

**Contract and record issues (route to the contract owner, Amendment):**

- **A1. Criterion 10.1 wording.** The approved amendment is not applied to `contract.yaml`. Expected: the amendment is written into the contract and the contract's status and approval fields are updated (`status`, `approved_by`, `approved_at`). Actual: `draft`, empty approval fields. The approval itself is recorded as a decision in evidence.jsonl and the ledger. Also, the wording question for the business owner (10.1 is manual) is still open. Please confirm the wording you want.
- **A2. Criterion count.** The evidence note says 25 criteria. The contract has 26 IDs (1.1 to 10.1). The 26th ID is not a defect, but the note should match.

**Environment or test-suite failures:**

- **E1. Six realism e2e failures.** Failures in `V1.1 delivery windows and notification records` (two tests) and `QA Contract v1 acceptance` (one test). They fail on desktop-1366 and desktop-1920 and pass on desktop-1440. The text they expect ("explicit UTC offset", "date known, time pending", "per-channel") is in files that WI-002 did not change. This fits pre-existing failures, but I have not run the base commit to prove it. The build's own evidence records a separate pre-existing failure in `screenshots.spec.ts`. The builder's claim of "21 passed each viewport" does not match my run on 1366 and 1920. Owner to decide: run the base to confirm, or accept as known.
- **E2. Test-plan drift.** `coverage_stats.py --phase qa` lists criteria as test_covered, but it takes that from the build's declarations, not from QA results. Its output should not be read as QA evidence.

## 5. What remains open (not verified)

1. **4.2 empty scope.** Not tested. Needed: a persona with no visible orders.
2. **1.2 browser clock.** Not tested with a faked browser date.
3. **5.2 and 6.1 on the page.** DOM-level read-only and contact checks not run.
4. **2.3 and 2.5 edge cases.** The four named boundary examples, and the reformatted-timestamp case, not run as individual tests.
5. **7.2 imminent badge removal.** No test asserts its absence.
6. **Responsive checks.** The contract does not require 320 or 768 viewports, but the test plan lists them as optional. The Playwright config covers only 1366, 1440 and 1920. Not run.
7. **Performance, 500 ms p95 (D4).** Measured in-process only, with no network or HTTP layer. Real HTTP latency on the QA environment is not measured. The contract says "not measured yet", so this stays open.
8. **Accessibility and visual regression.** Out of scope for this contract (screenshots belong to Release). Not run.
9. **Monitoring.** None exists in this environment. Operational response times are not recorded beyond the in-process numbers above.

## 6. What I did not change

Business code, the contract, the build evidence and the build's tests are untouched. The only files I added are `test-plan.yaml`, `qa/verify_wi002.py` and this report, all under the WI-002 directory. Dependencies were installed in the backend and frontend folders, as the project's setup requires. Nothing was committed or pushed.

## 7. Routing

- Build: none. No implementation defects.
- Contract (Amendment): A1 and A2 above. Owner to apply the approved 10.1 wording and update the contract's status.
- Human decisions for jaden: the QA review of this report; the decision on E1 (run base, or accept); the 10.1 wording, if it is not final; and whether any open item in section 5 must be closed before the release gate.
