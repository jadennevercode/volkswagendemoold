#!/usr/bin/env python3
"""Deterministic rejection/revalidation control for LP-002."""

import argparse
import hashlib
import json
from pathlib import Path


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
TARGET_SHA = "e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a"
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
rejection = (HERE / "sources/approval-rejection.md").read_text(encoding="utf-8")
current = json.loads((HERE / "current-results.json").read_text(encoding="utf-8"))
conflicts = []
for path in (REPO / ".sdlc/lessons").glob("*/lesson.md"):
    if path.parent == HERE:
        continue
    if 'target_path: "sdlc-core/scripts/render_review.py"' in path.read_text(encoding="utf-8"):
        conflicts.append(str(path.relative_to(REPO)))

checks = [
    result("rejection evidence opens", all((HERE / p).is_file() for p in (
        "sources/approval-rejection.md", "sources/race-reconciliation.md",
        "current-results.json", "candidate-render_review.py")),
        "named rejection, race audit, current results and rejected candidate are preserved"),
    result("current baseline matches", target.is_file() and sha256(target) == TARGET_SHA,
        f"target sha256={sha256(target) if target.is_file() else 'missing'}"),
    result("proposal is rejected and has no approval object", all(token in lesson for token in (
        "status: rejected", "target_version: null", "决定：**rejected**")),
        "rejected status, null target version and named decision are recorded"),
    result("rejected candidate integrity", sha256(HERE / "candidate-render_review.py") == CANDIDATE_SHA,
        "old candidate remains immutable audit evidence"),
    result("same three scenarios expose combination failure",
        current["passed"] == 6 and current["total"] == 7
        and any(c["name"] == "non-pass regressions enter decision list" and not c["pass"]
                for c in current["checks"]),
        "current result is 6/7 with exactly the required coexistence assertion failing"),
    result("exact source refs pinned", all(token in rejection for token in (
        "634e5e9f1dc79510993a2d3e38219fea52886c7d",
        f"sha256:{TARGET_SHA}", "sdlc-core/649a5ba1-0eff-4d11-a857-791107b2fcc3")),
        "source commit, file hash and Enact skill id are recorded"),
    result("no approval gate exists", not (HERE / "gates/lesson-approval.yml").exists(),
        "rejection must not produce a PASS gate"),
    result("race and scope mismatch recorded", all(token in
        (HERE / "sources/race-reconciliation.md").read_text(encoding="utf-8") for token in (
            "2026-08-25T21:30:04Z", "2026-08-25T21:43:02Z",
            "publish_scope: task", "adoption_scope: all", "12m58s")),
        "publication predates request and task scope does not cover all"),
    result("no conflicting Lesson", not conflicts, conflicts or "no other LP targets this renderer"),
]

payload = {"lesson": "LP-002", "approval_ready": False,
           "passed": sum(c["pass"] for c in checks), "failed": sum(not c["pass"] for c in checks), "checks": checks}
(HERE / "approval-preflight.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps(payload, ensure_ascii=False, indent=2))
raise SystemExit(0 if all(c["pass"] for c in checks) else 1)
