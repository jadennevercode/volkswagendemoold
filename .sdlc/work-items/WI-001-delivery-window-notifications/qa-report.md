# QA Report — WI-001 交付时间窗与变更通知

- 对应 contract 版本：1
- Test Intent 冻结时间：2026-08-25T18:43:08Z
- 报告时间：2026-08-25T19:02:07Z
- 被测 revision：`3cad92e9030ec8b2a3c361d269f9f0faa9328043`

## Test Intent 呈报

18 条 criteria 均从 approved Contract v1 独立派生并在读取实现前冻结；`unverifiable=[]`。完整业务预期见 `test-plan.yaml#test_intents`。摘要：1.1–1.5 锁定带偏移/IANA/历史未知/兼容语义；2.1–2.6 锁定人工权威与首次、no-op、重复边界；3.1–3.5 锁定逐渠道结果、授权与三年不可变留存；4.1/4.2 锁定 500 在线用户下 `<1s` 首屏和工作时段 `>=99.9%` 可用性。

## 工作线一：常规验证

### 覆盖情况

| Criterion | Test Intent | 策略 | 结果 |
|---|---|---|---|
| 1.1 | TI-001 | schema | ✅ pass |
| 1.2 | TI-002 | api-contract | ✅ pass |
| 1.3 | TI-003 | api-contract | ✅ pass |
| 1.4 | TI-004 | integration/browser | ✅ pass |
| 1.5 | TI-005 | api-contract | ✅ pass |
| 2.1 | TI-006 | integration | ✅ pass |
| 2.2 | TI-007 | integration | ✅ pass |
| 2.3 | TI-008 | api-contract | ✅ pass |
| 2.4 | TI-009 | integration | ✅ pass |
| 2.5 | TI-010 | integration | ✅ pass |
| 2.6 | TI-011 | integration | ✅ pass |
| 3.1 | TI-012 | api-contract | ✅ pass（仅确定性模拟） |
| 3.2 | TI-013 | integration | ✅ pass（仅当前进程） |
| 3.3 | TI-014 | browser | ✅ pass |
| 3.4 | TI-015 | security | ✅ pass |
| 3.5 | TI-016 | release/integration | ❌ fail：重新初始化后 2 条记录变 0 |
| 4.1 | TI-017 | performance | ⛔ blocked：无目标负载环境/500 会话 runner/首屏 trace |
| 4.2 | TI-018 | manual | ⛔ blocked：无本轮运维观测与具名确认 |

### 执行结果

| 执行类别 | 用例数 | 通过 | 失败 | flaky | blocked |
|---|---:|---:|---:|---:|---:|
| fast / integration | 13 | 13 | 0 | 0 | 0 |
| browser | 2 | 2 | 0 | 0 | 0 |
| release | 2 | 1 | 1 | 0 | 0 |
| heavy | 1 | 0 | 0 | 0 | 1 |
| human | 1 | 0 | 0 | 0 | 1 |

浏览器 TC-004 首两次因 QA 选择了已被前一用例修改或没有旧日期的 fixture 而失败，原始 trace 保留在 `qa-artifacts/browser*`；仅修正 binding 后第三次 2/2 通过，冻结预期未变，归因 `test`，不记产品 flaky。

### 回归

| 选择依据 | 结论 |
|---|---|
| 本次触及的共享路径 | 共享订单模型、公共订单 API、订单详情 UI、授权过滤 |
| 因此必须重跑的既有用例 | 全部后端；全部前端单元；生产构建；既有桌面浏览器回归 |

| 用例 | 结果 |
|---|---|
| Backend existing suite | ✅ 103/103 passed，58.069s |
| Frontend unit | ✅ 25/25 passed，13.571s；首次缺 node_modules，经 lockfile 物化环境后通过 |
| Frontend production build | ✅ 92 modules transformed，26.529s |
| Existing browser regression | ✅ 17/17 passed，126.546s，desktop-1440 / 1 worker / no retry |

### 失败归因

| 用例 | 现象 | 归因 | 后续 |
|---|---|---|---|
| TC-016 | 存储重新初始化后，通知记录由 2 条变为 0 | design | `defects/DEF-001.md`；先批准持久存储设计/范围，再回 Build |
| TC-017 | 无法在代表性目标环境制造 500 在线会话并采集首屏 trace | environment | 补目标环境与获批 performance runner；Release 前重跑 |
| TC-018 | 缺少 jaden 本轮工作时段可用性观测与具名结论 | environment | jaden（运维）提供区间、口径、证据并确认 `>=99.9%` |

### Flaky

无产品 flaky。Build 自证曾发生 3-worker page-load 超时，但没有原始 trace 可供 QA 归因；QA 独立与回归浏览器 runner 均固定 1 worker、0 retry。

## 工作线二：Evidence Assurance

| 检查项 | 结果 | 说明 |
|---|---|---|
| 每条 criterion 都有对应变更或明确的未执行说明 | ⚠️ partial | 18/18 有映射；4.1/4.2 明确未执行，但 3.5 被映射为已完成，实际仅有当前进程 append-only 与 `retainedUntil` 元数据。 |
| 变更与 criterion 的映射真实成立（抽查 diff） | ⚠️ partial | 抽查 1.1/2.1/2.6/3.3 映射成立；3.5 映射只覆盖内存不可变模型，不覆盖三年持久留存。 |
| 无越界修改（`check_scope.py`） | ✅ pass | 基于 `8b525f0`：16 个业务/测试文件，0 violations，0 unused，0 boundary finding。 |
| 无未声明的工具动作 | ✅ pass with concern | Build 的 pytest/npm/build/browser/scope/coverage/diff 动作均有事件；`npm ci` 已声明，但 change-scope 未单列 dependency-install 类别，建议后续明确分类。 |
| build-evidence 的“未执行事项”与实际一致 | ❌ fail | 4.1/4.2 一致；跨重新初始化留存同样未执行，却只放在风险说明而未列入未执行事项，且 3.5 仍声称完成。 |
| Evidence Event 链条完整，无断点 | ✅ pass | file events → commits → Build Evidence → PASS Gate → Verifying 状态链存在，commit 范围可解析。 |
| 抽验 `output_refs` 原始 trace | ❌ fail | 10 条 Build `command_run` 中 9 条 `output_refs=[]`；后端、前端、构建和两轮浏览器自证均没有原始日志/trace 可抽验。QA 独立重跑产物不能追补 Builder 历史。 |

## 结论

- 建议状态：**不通过，回 Executing / 设计与范围复审**。
- 通过范围：criteria 1.1–3.4 的获批确定性模拟与当前进程 demo 语义通过独立 QA；既有回归 103 backend + 25 frontend unit + build + 17 browser 全绿。
- 主要遗留：`DEF-001`（criterion 3.5）；criterion 4.1/4.2 未验证；Build 原始测试 trace 缺失。
- 治理审计：`sdlc_audit.py` 报 1 个 high `gate-status-mismatch`，因为 PASS Build Gate 后 WI 被 QA defect 按流程从 Verifying 回退到 Executing；该回退已由 `status_changed` 事件显式记录，不静默改回 Verifying，后续工具需识别 QA re-entry。
- 本结论不外推到真实通知供应商、Kafka、机器身份或跨重启持久化。
- **本报告不做 Release 决定**。当前证据不足以进入 Release。
