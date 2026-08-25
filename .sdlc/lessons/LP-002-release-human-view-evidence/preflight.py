#!/usr/bin/env python3
"""Deterministic Lesson Approval preflight for LP-002."""

import argparse
import hashlib
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
TARGET_SHA = "a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25"
CANDIDATE_SHA = "4942543f20767548583d8525fe66be4571437e397a1c8ad080b42499b8a93ba8"


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def result(name, passed, details):
    return {"name": name, "pass": bool(passed), "details": details}


parser = argparse.ArgumentParser()
parser.add_argument("--target", type=Path, required=True)
args = parser.parse_args()
target = args.target.resolve()

lesson = (HERE / "lesson.md").read_text(encoding="utf-8")
evidence = (HERE / "sources/evidence-case.md").read_text(encoding="utf-8")
baseline = json.loads((HERE / "baseline-results.json").read_text(encoding="utf-8"))
candidate = json.loads((HERE / "candidate-results.json").read_text(encoding="utf-8"))
conflicts = []
for path in (REPO / ".sdlc/lessons").glob("*/lesson.md"):
    if path.parent == HERE:
        continue
    if 'target_path: "sdlc-core/scripts/render_review.py"' in path.read_text(encoding="utf-8"):
        conflicts.append(str(path.relative_to(REPO)))

checks = [
    result("source evidence opens", all((HERE / p).is_file() for p in (
        "sources/release-blocker.md", "sources/evidence-case.md", "baseline-results.json", "candidate-results.json")),
        "four declared source artifacts exist"),
    result("Evidence Case sections 4-8 exist", all(f"## {n}." in evidence for n in range(4, 9)),
        "risk source has every required section"),
    result("target version matches", target.is_file() and sha256(target) == TARGET_SHA,
        f"target sha256={sha256(target) if target.is_file() else 'missing'}"),
    result("classification fields controlled", all(token in lesson for token in (
        "target_kind: tool", 'target_path: "sdlc-core/scripts/render_review.py"',
        f'target_version: "sha256:{TARGET_SHA}"', "adoption_scope: all", "new_asset: false")),
        "tool / existing asset / exact version / all"),
    result("validation fields complete", all(token in lesson for token in (
        "**适用范围**：", "**反例**：", "| 结构校验：", "| 依赖解析：", "| 权限检查：",
        "| 样例 / 反例：", "| 场景运行：", "| 回归结果：")),
        "scope, counterexample and all six validation rows are present"),
    result("no conflicting Lesson", not conflicts, conflicts or "no other LP targets this renderer"),
    result("fixed regression and candidate integrity", baseline["passed"] == baseline["total"] == 4
        and candidate["passed"] == candidate["total"] == 5
        and sha256(HERE / "candidate-render_review.py") == CANDIDATE_SHA,
        "baseline 4/4, candidate 5/5, candidate hash pinned"),
]

payload = {"lesson": "LP-002", "passed": sum(c["pass"] for c in checks), "failed": sum(not c["pass"] for c in checks), "checks": checks}
(HERE / "approval-preflight.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(payload, ensure_ascii=False, indent=2))
raise SystemExit(0 if all(c["pass"] for c in checks) else 1)
