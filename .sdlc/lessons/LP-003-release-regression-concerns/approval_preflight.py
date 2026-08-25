#!/usr/bin/env python3
"""Deterministic pre-approval control for LP-003."""

import argparse
import hashlib
import json
import re
from pathlib import Path


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
BASELINE_SHA = "e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a"
CANDIDATE_SHA = "8ddd45fff9429f6eedc9e011170e06d993df44cf2afdf366c4895b230f541aa6"


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def result(name, passed, details):
    return {"name": name, "pass": bool(passed), "details": details}


parser = argparse.ArgumentParser()
parser.add_argument("--target", type=Path, required=True)
args = parser.parse_args()
target = args.target.resolve()

lesson = (HERE / "lesson.md").read_text(encoding="utf-8")
baseline = json.loads((HERE / "baseline-results.json").read_text(encoding="utf-8"))
candidate = json.loads((HERE / "candidate-results.json").read_text(encoding="utf-8"))
compiled = json.loads((HERE / "compile-results.json").read_text(encoding="utf-8"))
suite = json.loads((HERE / "suite-validation-results.json").read_text(encoding="utf-8"))
conflicts = []
for path in (REPO / ".sdlc/lessons").glob("*/lesson.md"):
    if path.parent == HERE:
        continue
    content = path.read_text(encoding="utf-8")
    status_match = re.search(r"^status:\s*([^\n]+)", content, re.MULTILINE)
    status = status_match.group(1).strip() if status_match else "unknown"
    if (status not in {"rejected", "deprecated"}
            and 'target_path: "sdlc-core/scripts/render_review.py"' in content):
        conflicts.append(str(path.relative_to(REPO)))

baseline_failure = [check["name"] for check in baseline["checks"] if not check["pass"]]
checks = [
    result("source evidence opens", all((HERE / path).is_file() for path in (
        "sources/reentry.md", "sources/evidence-case.md", "candidate.diff")),
        "reentry, fixed Evidence Case and candidate diff are present"),
    result("published baseline matches", target.is_file() and sha256(target) == BASELINE_SHA,
        f"target sha256={sha256(target) if target.is_file() else 'missing'}"),
    result("LP baseline copy matches", sha256(HERE / "baseline-render_review.py") == BASELINE_SHA,
        f"baseline copy sha256={sha256(HERE / 'baseline-render_review.py')}"),
    result("candidate integrity locked", sha256(HERE / "candidate-render_review.py") == CANDIDATE_SHA,
        f"candidate sha256={sha256(HERE / 'candidate-render_review.py')}"),
    result("approval object exact", all(token in lesson for token in (
        "status: approve", 'target_path: "sdlc-core/scripts/render_review.py"',
        'target_version: "634e5e9f1dc79510993a2d3e38219fea52886c7d"',
        "adoption_scope: all", CANDIDATE_SHA)),
        "baseline commit, candidate hash and scope all are explicit"),
    result("fixed regression improves 6/7 to 7/7",
        baseline["passed"] == 6 and baseline["total"] == 7
        and baseline_failure == ["non-pass regressions enter decision list"]
        and candidate["passed"] == candidate["total"] == 7,
        f"baseline={baseline['passed']}/{baseline['total']} failures={baseline_failure}; candidate={candidate['passed']}/{candidate['total']}"),
    result("candidate compile passes", compiled["passed"] == 1 and compiled["failed"] == 0
        and compiled["candidate_sha256"] == CANDIDATE_SHA,
        "explicit source compile passed against locked candidate"),
    result("suite and ten Skill quick validations pass",
        suite["suite_check"]["passed"] == suite["suite_check"]["total"] == 5
        and suite["quick_validation"]["passed"] == suite["quick_validation"]["total"] == 10
        and suite["baseline_sha256"] == BASELINE_SHA
        and suite["candidate_sha256"] == CANDIDATE_SHA,
        "LP-local suite check 5/5; exact Enact Skill quick validation 10/10"),
    result("no approval gate exists", not (HERE / "gates/lesson-approval.yml").exists(),
        "named approval has not yet been given"),
    result("no active conflicting Lesson", not conflicts,
        conflicts or "only rejected LP-002 targets the same renderer"),
]

payload = {
    "lesson": "LP-003",
    "approval_ready": all(check["pass"] for check in checks),
    "passed": sum(check["pass"] for check in checks),
    "failed": sum(not check["pass"] for check in checks),
    "checks": checks,
}
(HERE / "approval-preflight.json").write_text(
    json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
)
print(json.dumps(payload, ensure_ascii=False, indent=2))
raise SystemExit(0 if payload["approval_ready"] else 1)
