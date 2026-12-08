---
id: LP-004
status: observe
created: 2026-12-08
source_work_item: WI-002
---

# LP-004 — A failure may be called "pre-existing" only after the base commit has been run

## 1. Observe — what happened

**Evidence**

| Evidence | Reference |
|---|---|
| QA wrote that the six browser failures "fit pre-existing failures, but I have not run the base commit to prove it" | `WI-002/qa-report.md` item E1 |
| Release gate accepted the six failures as "pre-existing, outside WI-002" | `WI-002/gates/release.yml` (status_reason) |
| Evidence case lists the six failures as "Medium, pre-existing" | `WI-002/evidence-case.md` line 125 |
| The screenshot test was already failing at HEAD, because it looks for "change delivery date" while the UI says "Change Window" | `WI-002/build-evidence.md` §5 |
| QA claims about the builder's "21 passed each viewport" did not match QA's own run on 1366 and 1920 | `WI-002/qa-report.md` item E1 |

**What happened**: Six browser failures in older delivery-window screens were carried into release. They were accepted as known and pre-existing. No one ran the base commit to confirm that. The screenshot test was confirmed stale only because the builder read the HEAD label. The release decision therefore rests on an unproven label.

**Why it is worth capturing**: "Pre-existing" is a cheap label that moves a failure out of the release decision. It is easy to repeat on every project where a base run is slow or inconvenient.

## 2. Classify — what to update

```yaml
target_kind: checklist
target_path: "WI-002 QA checklist (project-level; no shared checklist file exists yet)"
new_asset: false
target_version: "not yet versioned"
adoption_scope: project   # VOMS only until observed on a second work item
```

**Change summary**: Before a failure is labelled "pre-existing" in a QA report or release gate, record one of:
- the base-commit run result for the same test (commit hash and pass/fail), or
- an explicit "not verified" label, with the owner who accepts the risk unverified.

A stale test that fails at base is recorded as a defect with an owner and a date, not as background noise.

## 3. Validate — where the boundary is

**Scope**: applies whenever a QA report, evidence case or gate relies on a failure being pre-existing.

**Counterexamples**
- The screenshot test was traced to a label mismatch by reading HEAD code (`DeliveryInformationTab.tsx`). That is a strong base check, but it was not a test run. The rule should accept a code-level trace as the base result when it names the exact file and line, and still require a run for the browser failures.
- Where the base run is expensive, the rule still allows "not verified, accepted by owner". It requires the gap to be written down, not hidden.

**Cost of adopting it**: one base-commit run per claimed pre-existing failure. On WI-002 this would have been six browser tests at two viewports.

**Validation status**: not run. The six checks in the core template have not been applied, and no historical replay has been done. Open: whether a base run on WI-002 would have shown any of the six failures were introduced by this change.

## 4. Approve — approval

- Gate file: `gates/lesson-approval.yml` — **not created. No approval exists.**
- Approver: to be named. Per `.sdlc/config.yaml`, the learn phase is held by 架构, which is jaden in this workspace.
- Target version, adoption scope, benefit and risk: to be filled in at approval.

## 5. Publish — not published

Leave this section empty until a named approval exists and `validate_gate.py --file <gate-file>` passes.

## 6. Observe again — not started
