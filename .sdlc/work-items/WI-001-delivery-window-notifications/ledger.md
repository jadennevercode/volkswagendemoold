# Execution Ledger — WI-001

## 上下文

- Contract：approved v2，17 条 criteria，规范入口 `contract.yaml`。
- Change Scope：approved v2，基线 `fac06e3e6f4b558cbbbdbeb8416d4a558618cf47`，4 个 backend 文件白名单。
- 实施原则：先核验现有实现；若业务代码已满足 3.5/3.6，不为制造 diff 修改业务实现，只补契约对齐测试与独立可抽验输出。

## 任务

- [x] T01 固化 change-scope v2 与 Build 上下文。_Criteria: 3.5, 3.6_（commits: `07cc227`）
  - 技术要点：记录具名批准、模板指纹、精确基线与 4 文件边界。
  - 来源：`contract.yaml#criteria-3.5-3.6`、`change-scope.yaml#v2`、批准评论 `01a03a73-9b4e-72cc-a3c2-82f4b01ba5a5`。
- [x] T02 核验不可变/append-only/`retainedUntil` 现有实现，替换已被 Amendment supersede 的跨重启 Build 测试。_Criteria: 3.5, 3.6_（commits: `e57aaab`）
  - 技术要点：不得修改 `store.py`；更新/删除请求须被拒绝且原快照不变；`retainedUntil` 不早于 `sentAt` 三周年。
  - 来源：`contract.yaml#criteria-3.5-3.6`、`backend/app/domain/models.py`、`backend/app/repositories/notification_repo.py`、`backend/app/services/notification_service.py`、`backend/tests/test_orders_api.py`。
- [x] T03 对 approved Contract v2 的 17 条 criteria 执行 Build 全量自测并生成新的原始 artifacts。_Criteria: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_（commits: `4e52022`）
  - 技术要点：后端全量、前端单元与受影响浏览器回归；每条命令保留本轮 output_ref；不把 Build 自测视为 QA。
  - 来源：`contract.yaml#criteria`、`backend/tests/test_orders_api.py`、`frontend/tests/e2e/realism-checklist.spec.ts`。
- [x] T04 组装 Build Evidence v2 并请求独立 Build Review。_Criteria: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_（commits: `4e52022`）
  - 技术要点：显式列出 17 条映射、风险、未执行项与新的原始证据；旧 v1 Gate/QA 只保留为历史。
  - 来源：`contract.yaml#criteria`、`change-scope.yaml#v2`、本轮测试 artifacts。

## 变更记录

- 2026-08-25：change-scope v2 获 jaden（开发/架构）具名批准，Build 从 Held 恢复到 Executing。
- 2026-08-25：基线业务实现已满足 criteria 3.5/3.6，未修改三个业务文件；仅修订 `backend/tests/test_orders_api.py` 并生成全新的 v2 原始 artifacts。
- 2026-08-25：jaden（开发）对 `fac06e3..4e52022` 给出 Build Review v2 PASS；新 Gate 校验通过，WI 进入 Verifying。
- 2026-08-25：Release 预检 E7 治理补录：按标准动作词表追加既有 `contract_approved` 事件，沿用 Contract v2 Gate 中 jaden 的批准身份与 `2026-08-25T19:19:58Z` 批准时间；不构成重新审批或扩大授权，未改 Contract、Gate、产品代码、QA 结论或风险边界。

## 阻塞与决定

- 当前无 Build 阻塞；QA 启动前须等待 jaden 将本地 Gate/状态提交持久化为精确远端 ref，本轮不自行 push 或触发 QA。
- Contract v2 明确排除生产持久化/迁移、跨重启留存与幂等、权限调整、Kafka、供应商及真实外部集成。
- 2026-08-25 Release 预检 G3 补证：jaden（架构）明确确认 19:44 的 change-scope v2 具名批准仍有效且足以机械落盘；`scope-expansion-001.yml` 只记录 v1→v2 范围版本迁移，不新增或扩大授权，校验 1 checked / 0 invalid / 0 warnings。Build 不修改产品或 QA 产物，下一步串行交回 QA 处理 E1。

## QA Round v2

- [x] Q01 仅依据 approved Contract v2 冻结 17 条新 Test Intent，`unverifiable=0`；冻结前未读 v2 实现/Build Evidence，不复用 v1 QA 结论。
- [x] Q02 新增 6 个 backend QA v2 绑定用例与 1 个独立 browser 用例，17/17 criteria 通过，0 product failure / 0 blocked。
- [x] Q03 全量回归：backend 113/113、frontend unit 25/25、production build 成功、功能 browser 串行重跑 19/19；保留并归因默认并行首跑 flaky 与 1 个过期截图 locator。
- [x] Q04 Evidence Assurance 七项全部完成；Build v2 六份原始 artifacts 的 SHA-256、内容、scope 与 coverage 均抽验一致。
- [x] Q05 QA coverage 17/17、scope 1/0/0、SDLC audit 0 findings；Human View 已重渲染。
- [x] Q06 jaden（QA）具名阶段评审 `ok`；接受 17/17 criteria 与七项 Evidence Assurance，并将 `QA-DEBT-001`（fullyParallel 共享状态 flaky）和 `QA-DEBT-002`（截图辅助旧 locator）登记为非产品阻塞测试债务。
- [x] Q07 Release 预检 E1 治理修正：`qa-report.md` 顶部规范入口明确指向 approved Contract v2 与 QA Round v2；v1 报告作为 superseded 历史原结论保留。未改测试、产品代码、17/17 结论、测试债务或未验证边界。

QA 阶段已由 jaden（QA）具名评审通过并保持 `Verifying`：产品 criteria 全部通过；两个 test-only 遗留必须在 Release Evidence Case 中披露，不得静默记为 browser/screenshot 全绿。500/<1s、99.9%、生产跨重启持久化与留存执行、跨重启幂等、真实供应商/Kafka 均未验证且不得外推。QA 不做 Release 决定。
