---
id: LP-004
status: published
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

**Validation status**: partly run before approval.
- Checked: every WI-002 reference in §1 exists and says what the table claims (`qa-report.md` E1, `gates/release.yml` status_reason, `evidence-case.md` §6 and line 125, `build-evidence.md` §5 and line 63).
- Not run: the six checks in the core template, and any historical replay.
- Open: `build-evidence.md` line 63 says the six failures appear when all three viewports run in one Playwright invocation (shared in-memory API store), and pass on a fresh API process per viewport. That points to test-harness state as a likely cause. It does not prove the failures are pre-existing, and the base run is still needed to settle it. Whether a base run on WI-002 would show any of the six failures were introduced by this change is also still open.

## 4. Approve — approval

- Approval: jaden (架构), comment `01a255f6-b7fe-7aa8-83ae-cda2125d44f3`, 2026-12-08T14:02:42Z. The comment says "LP-004 is approved, scope VOMS for now."
- Approved object: this lesson proposal as committed in `d7fba00`, sha256 `93644091832d10d6d1f6c1771c8c39fd9bb54c2f735b2fb941bcc20f5f0f5d84`.
- Gate file: `gates/lesson-approval.yml` — `gate: PASS`, `approved_by: jaden`, `publish_scope: project`, `adoption_scope: project`. `validate_gate.py --file` passes.
- Benefit: a "pre-existing" label is either backed by a base run or visibly marked "not verified" with a named risk owner.
- Risk: QA and release work takes one base run per claimed pre-existing failure. Cost on WI-002 would have been six browser tests at two viewports.
- Rollback: set this lesson's status to `deprecated` and record the reason in §6. No other file depends on it yet.

## 5. Publish — published (VOMS, project scope)

- Status set to `published` in the frontmatter. Scope is VOMS only (`project`). It is not published to organization scope.
- Target: the WI-002 QA checklist named in §2. **No shared checklist file exists yet**, so there is no file to edit. The rule takes effect through this lesson record and the approval gate. The next QA report for a VOMS work item should follow it. It should not be treated as a checked-in checklist item.
- Not pushed. The change is a local commit on the lesson branch, and push is outside this lesson's permissions.

## 6. Observe again — not started

Next observation: the next VOMS QA report or release gate that labels any failure "pre-existing". Check whether it cites a base-commit run or a named "not verified" owner. If the rule is ignored or applied too broadly, raise an amendment with the evidence, or deprecate it.
