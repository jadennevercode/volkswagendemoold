# Ledger — WI-002 Delivery Appointment Dashboard

Append-only progress log. Each entry names the source, the artifact, the actor and what remains open.

## 2026-12-08

- **Stage 2 Contract, draft v1 written** (actor: sdlc-contract-en, issue VGCS-33).
  - Source: `exploration.md` (approved by jaden, issue 01a254af), decisions 1–11 in `work-item.yaml` notes.
  - Artifacts: `contract.yaml` (status draft, version 1), `review/contract.html` (rendered design view, regenerate after any edit).
  - Checks run: YAML parses; `coverage_stats.py --phase contract` reports 25 criteria, 0 uncovered, and 5 open decisions (D1–D5) as the only failures. `validate_gate.py` not run because no gate decision exists and none has been made.
  - Not done: no build, no tests, no code changes, no gate file, no approval.
- **Open for jaden before approval:**
  - D1: share of pending orders with a window in the standard seed (recommend 30%, range 20–40%).
  - D2: one combined "At-risk / overdue" tile (recommended) versus two tiles.
  - D3: remove the three-day imminent badge in favour of the at-risk badge (recommended).
  - D4: response-time target (proposed 500 ms p95).
  - D5: whether contact columns on the order list, reached through drill-through, are acceptable.
- **Remaining uncertainty:** the seed figures in `exploration.md` are superseded by decision 2 and must be recomputed by Build; criterion 9.3 requires an independent oracle.

## 2026-12-08, later

- **Decisions D1–D5 answered by jaden** (issue comment 01a254b8) and reflected in `contract.yaml`: D1 30% of upcoming pending orders get a window; D2 one combined at-risk/overdue tile with a split line and a link to the combined list; D3 remove the three-day imminent badge; D4 500 ms p95; D5 order-list columns and masking unchanged.
- New criterion 1.4 for the split line. Criteria 26. `coverage_stats.py --phase contract`: ok, no open decisions, no failures.
- Added `review/page-sketch.svg` and `review/page-sketch.png` (wireframe for both roles, numbers shown as nn). Re-rendered `review/contract.html`.
- **Not done:** contract approval (no named decision recorded), seed recomputation, build. The at-risk figure will change once windows are added; the old-seed example "25 overdue · 27 at risk" is illustrative only.

## 2026-12-08, contract approved

- **Contract approved by jaden** (issue comment 01a254bd), signing as business owner, architecture and operations. Recorded by sdlc-orchestrator from the human comment; no approval was inferred by an agent.
- Agreed: definitions, 30% booked-window baseline, single at-risk/overdue tile with split line, audit-only tile, 500 ms p95 target.
- Two layout notes carried into Build without changing any definition: (1) at-risk/overdue tile placed first; (2) in the consultant view, tiles are clickable and drill through to the order list, with the consultant's own-orders scope still applied.
- Build (Stage 3, issue 01a254a4-575f-7829-89cb-5ff4887eb2c0) moved from backlog to todo. Done is not set here; acceptance stays with jaden.

## 2026-12-08, Build (Stage 3)

- **Build self-check complete; build commit `73f694f` (local only, not pushed).** Actor: sdlc-build-en (SDLC Builder).
  - Source: `contract.yaml` v1 (approved by jaden), `change-scope.yaml` v1.
  - Changed: backend predicates, dashboard service and route, order list filter and flags, seed booked windows (30%); frontend Workbench dashboard, badge rule, drill-through label, detail back link; tests.
  - Checks: backend pytest 154 passed; frontend vitest 29 passed; tsc and vite build pass; e2e desktop-1440 serial 24 passed, 1 pre-existing failure (screenshot label, see build-evidence §5); check_scope ok.
  - Criteria covered by Build's self-check: 1.1 1.2 1.3 1.4 2.1 2.2 2.3 2.4 2.5 3.1 3.2 3.3 3.4 4.1 4.2 5.1 5.2 6.1 7.1 7.2 7.3 8.1 9.1 9.2 9.3 10.1 _Criteria: 1.1, 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 5.1, 5.2, 6.1, 7.1, 7.2, 7.3, 8.1, 9.1, 9.2, 9.3, 10.1_
  - **Blocked, needs decision:** the dashboard route is not registered in `app/main.py`, which is outside the change scope. One-line scope request in build-evidence §7. Live route unverified until approved; verified via a harness outside the repo.
  - Open for jaden: keep or remove the two Workbench chart frames (build-evidence §6); criterion 10.1 wording check (manual).
  - Remaining uncertainty: no QA run; response-time target (500 ms p95) not measured; criteria 1.2 and 4.2 have no automated test.

## 2026-12-08, Build review decisions applied

- **Architecture decisions from jaden applied** (trigger comment on the build review, parent 01a254ef).
  - Router line in `backend/app/main.py`: approved as scope expansion. Change scope **v2** moves `main.py` into `write` (approved_by jaden). Only the one import change and the one `include_router` line were added.
  - Scope v1 accepted.
  - Workbench chart frames removed. `ChartFrame.tsx` deleted. Open question §6 is closed.
  - Unnotified footnote changed to "Based on customer notification records logged in VOMS." The contract text (criterion 10.1 and its EARS line) still quotes the old wording and needs an amendment.
  - Screenshot test `screenshots.spec.ts` left unchanged, as jaden asked. To be discussed at wrap-up.
- **Checks after decisions:** backend pytest 154 passed; vitest 29 passed; tsc and vite build pass; WI-002 realism e2e passes per viewport (21 each, fresh API per run); check_scope ok, 0 violations.
- **Screenshots** for Shanghai operations supervisor and sales consultant captured from the real app and attached to the task.
- **Status:** build complete, with owner decisions applied. Awaiting build acceptance by jaden. Not handed to QA.

## 2026-12-08, Build review round 2

- **Build review approved** by jaden, signing as developer (trigger comment 01a254f9). Two fixes applied: all four tile numbers at the same size as the sketch, and the demo banner removed (plain Order Management link kept).
- **Criterion 10.1 amendment** approved by jaden. Wording: the footnote states that the count is based on customer notification records logged in VOMS. The shipped footnote already matches. `contract.yaml` was not edited by Build (protected in this scope); the contract owner needs to apply it.
- **QA request:** the reconciliation pack shows each persona's order-list total beside their tiles, because the sales consultant and the supervisor see the same Shanghai numbers.
- **Checks:** tsc, vitest 29, vite build, and WI-002 realism e2e (21 per viewport, fresh API) pass; scope check clean.
- **Next:** hand to QA.
- **AMD-001 applied** (actor: sdlc-contract-en, trigger comment 01a25502). Criterion 10.1, R9, the scope footnote item and TD5 now say the count is based on customer notification records logged in VOMS, matching the approved decision (jaden, 09:28:41Z) and the shipped footnote. `review/contract.html` regenerated. Contract stays at version 1. Not committed. Open: jaden to decide whether to bump the version and commit.

## 2026-12-08, QA approved

- **QA review approved by jaden** (VGCS-35), signing as QA. 50/50 independent checks pass. Six pre-existing browser failures at 1366/1920 in the delivery-window screens accepted as known issues; criteria 4.2, 7.2 and the 500 ms p95 measurement accepted as follow-ups; contact details and the as-of date checked by hand on the build screenshots.

## 2026-12-08, Release (Stage 5)

- **Release evidence assembled** (actor: sdlc-release-en, issue VGCS-36). Source: `qa-report.md` (QA approved by jaden, 10:18Z), `contract.yaml` v1 with AMD-001, `change-scope.yaml` v2, HEAD `0d1f324`.
  - Artifacts: `evidence-case.md`; screenshots and reconciliation sheets in `release/` (Shanghai operations supervisor and sales consultant; four tiles and the drill-through order list with totals).
  - Checks run: `coverage_stats --phase release` ok (26/26); `check_scope` ok (0 violations); backend pytest pass; vitest 29 pass; typecheck pass. Tile counts equal list totals for every tile and both personas.
  - Gaps, not fixed by this agent: `validate_gate` fails (no `gates/` directory); `contract.yaml` still `status: draft` with empty approval fields; `work-item.yaml` still `Exploring`.
  - Not done: no decision recorded, no deploy, no push, no gate file. The release decision is jaden's.
- **Remaining uncertainty:** the consultant and supervisor show identical Shanghai figures because the seed has one Shanghai consultant; scope narrowing is covered by QA's oracle, not by the screenshots.
