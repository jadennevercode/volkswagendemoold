# Release Human View 阻断证据

- Enact issue：VOMS-6 / `01a039e6-fc1f-7e73-a460-d659247772e9`
- Release 证据评论：`01a03ad1-68e1-738e-b904-baf8c0395054`
- Learn 交接评论：`01a03ad2-92e8-72d8-9c4d-16a32a589968`
- 固定产品输入：`origin/agent/voms-sdlc-contract/d48bea7d8960@2d07c64278dcff3ef1f3e88eb5d97990014415d2`
- 固定渲染器内容版本：`sha256:a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25`

> 历史说明：以上版本是第一次提案的旧 baseline，已由 jaden（架构）具名拒绝。现行复验基线与组合反例见 `approval-rejection.md`，不得把本文件中的旧 hash 当成待批准目标。

## 机械复现

完整 Release 预检为 `31 PASS / 4 CONCERNS / 0 FAIL`，但该旧版本的 `render_review.py release` 只读取 `contract.yaml`、`test-plan.yaml` 的 criterion 结果、回退字段和既有 Gate；它不读取 `evidence-case.md`，也不读取 `test-plan.yaml#regression_set.results`。

因此当前 Human View 对实际 WI-001 输出 `可以放行` 与 `没有需要你现在决策的事项`，同时遗漏 Evidence Case §4–§8 中的权限触及、`QA-DEBT-001/002`、browser flaky、截图 4/5、生产跨重启/留存/幂等与真实外部 E2E 未验证边界，以及未量化监控窗口。Release 环节遵守禁止手改生成 HTML 的边界并撤回快照，未进入人工 Release 决定。

## 独立场景

同一根因在两个场景可机械复现：

1. `WI-RISK-real-release`：`evidence-case.md` 存在且包含已知例外时，baseline 仍 false-pass 并遗漏风险文本。
2. `WI-MISSING-no-evidence-case`：`evidence-case.md` 完全缺失时，baseline 仍 false-pass，证明 Release Human View 与它声称呈报的 Evidence Case 没有依赖关系。

难负例 `WI-CLEAN-no-concerns` 固定为完整 §4–§8、回归全 pass、无触及项/已知例外/未量化监控；候选修复不得把它误判为有条件或阻塞。
