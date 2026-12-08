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
