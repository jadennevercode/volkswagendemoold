#!/usr/bin/env python3
"""Fixed three-scenario regression for LP-003's Release Human View candidate."""

import argparse
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

import yaml


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
REAL_WI = REPO / ".sdlc/work-items/WI-001-delivery-window-notifications"
REAL_EVIDENCE = HERE / "sources/evidence-case.md"


def prepare_suite(renderer, candidate, temp):
    suite = temp / "sdlc-core"
    shutil.copytree(renderer.parent.parent, suite)
    if candidate:
        shutil.copy2(candidate.resolve(), suite / "scripts/render_review.py")
    return suite / "scripts/render_review.py"


def prepare_fixtures(root):
    items = root / ".sdlc/work-items"
    items.mkdir(parents=True)

    risk = items / "WI-RISK-real-release"
    shutil.copytree(REAL_WI, risk)
    shutil.copy2(REAL_EVIDENCE, risk / "evidence-case.md")

    clean = items / "WI-CLEAN-no-concerns"
    shutil.copytree(REAL_WI, clean)
    plan_path = clean / "test-plan.yaml"
    plan = yaml.safe_load(plan_path.read_text(encoding="utf-8"))
    for result in plan.get("regression_set", {}).get("results", []):
        result["status"] = "pass"
        result["attribution"] = None
        result["follow_up"] = "clean fixture: pass"
    plan_path.write_text(yaml.safe_dump(plan, allow_unicode=True, sort_keys=False), encoding="utf-8")
    (clean / "evidence-case.md").write_text(
        """# Evidence Case — clean fixture

## 4. 安全与隐私

- 是否触及认证：否。
- 是否触及权限：否。
- 是否触及个人数据：否。

## 5. QA 结果

全部验收与回归均通过。

## 6. 已知例外

无已知例外。

## 7. 部署与回退

已有分批发布、回退和数据状态说明。

## 8. 监控与支持准备

由运维观察 24 小时，异常时回退并响应。
""",
        encoding="utf-8",
    )

    missing = items / "WI-MISSING-no-evidence-case"
    shutil.copytree(clean, missing)
    (missing / "evidence-case.md").unlink()


def render(renderer, root, work_item):
    proc = subprocess.run(
        ["python3", str(renderer), "release", "--root", str(root), "--work-item", work_item],
        text=True,
        capture_output=True,
    )
    if proc.returncode:
        raise RuntimeError(f"render failed for {work_item}: {proc.stdout}{proc.stderr}")
    return (root / f".sdlc/work-items/{work_item}/review/release.html").read_text(encoding="utf-8")


def check(name, condition, details):
    return {"name": name, "pass": bool(condition), "details": details}


def decision_block(html):
    marker = '<ol class="decisions">'
    if marker not in html:
        return ""
    return html.split(marker, 1)[1].split("</ol>", 1)[0]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--renderer", type=Path, required=True)
    parser.add_argument("--candidate", type=Path)
    parser.add_argument("--expect", choices=["baseline", "candidate", "current"], required=True)
    parser.add_argument("--output", type=Path)
    args = parser.parse_args()

    with tempfile.TemporaryDirectory(prefix="lp003-") as temp_name:
        temp = Path(temp_name)
        renderer = prepare_suite(args.renderer.resolve(), args.candidate, temp)
        root = temp / "fixtures"
        prepare_fixtures(root)
        risk = render(renderer, root, "WI-RISK-real-release")
        clean = render(renderer, root, "WI-CLEAN-no-concerns")
        missing = render(renderer, root, "WI-MISSING-no-evidence-case")

        if args.expect == "baseline":
            checks = [
                check("risk false-pass reproduced", 'class="verdict v-pass"' in risk, "baseline says pass"),
                check("risk evidence omitted", "QA-DEBT-001" not in risk and "跨重启幂等" not in risk,
                      "baseline omits Evidence Case risk text"),
                check("clean remains pass", 'class="verdict v-pass"' in clean, "clean fixture passes"),
                check("missing evidence false-pass reproduced", 'class="verdict v-pass"' in missing,
                      "baseline does not depend on evidence-case.md"),
            ]
        elif args.expect == "candidate":
            checks = [
                check("risk becomes conditional", 'class="verdict v-conditional"' in risk,
                      "risk fixture has decision items, not a false pass"),
                check("risk evidence visible", "QA-DEBT-001" in risk and "跨重启幂等" in risk,
                      "Evidence Case §4–§8 is preserved in HTML"),
                check("regression debt visible", "RG-V2-BROWSER=flaky" in risk and "RG-V2-SCREENSHOTS=fail" in risk,
                      "test-plan regression_set non-pass results are surfaced"),
                check("clean remains pass", 'class="verdict v-pass"' in clean and "需要你决策的" not in clean,
                      "clean evidence is not misclassified"),
                check("missing evidence blocks", 'class="verdict v-block"' in missing and "evidence-case.md 缺失" in missing,
                      "missing risk input fails closed"),
            ]
        else:
            risk_decisions = decision_block(risk)
            checks = [
                check("current renderer compiles", True,
                      "renderer executed all three fixtures without a syntax/import error"),
                check("risk becomes conditional", 'class="verdict v-conditional"' in risk,
                      "risk fixture has decision items, not a false pass"),
                check("risk evidence visible", "QA-DEBT-001" in risk and "跨重启幂等" in risk,
                      "Evidence Case §4–§8 is preserved in HTML"),
                check("known exceptions enter decision list",
                      "QA-DEBT-001" in risk_decisions and "QA-DEBT-002" in risk_decisions,
                      "both known-exception rows must be first-screen decision items"),
                check("non-pass regressions enter decision list",
                      "RG-V2-BROWSER" in risk_decisions and "RG-V2-SCREENSHOTS" in risk_decisions,
                      "known exceptions and regression concerns must coexist in the decision list"),
                check("clean remains pass", 'class="verdict v-pass"' in clean and "需要你决策的" not in clean,
                      "clean evidence is not misclassified"),
                check("missing evidence blocks", 'class="verdict v-block"' in missing and "evidence-case.md 缺失" in missing,
                      "missing risk input fails closed"),
            ]

    payload = {"expect": args.expect, "passed": sum(c["pass"] for c in checks), "total": len(checks), "checks": checks}
    if args.output:
        args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload, ensure_ascii=False, indent=2))
    raise SystemExit(0 if all(c["pass"] for c in checks) else 1)


if __name__ == "__main__":
    main()
