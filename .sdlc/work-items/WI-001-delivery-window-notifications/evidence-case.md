# Evidence Case — WI-001 交付时间窗与变更通知

- Work Item：WI-001
- contract 版本：2（approved by jaden）
- 组装时间：2026-08-25T21:36:01Z
- 最终决定更新：2026-08-25T21:40:56Z
- 固定输入：`origin/agent/voms-sdlc-contract/d48bea7d8960@2d07c64278dcff3ef1f3e88eb5d97990014415d2`

## 1. 业务目标与范围

**要达成什么**：客户不再只能看到单点交付日期，而能依据明确时间窗安排提车；权威窗口真实变化时，客户收到同时包含原窗口与新窗口的通知；内部人员能按订单追溯渠道、发送时间和实际发送内容。依据：`contract.yaml#outcomes`。

**包含**：VOMS 时间窗与旧 `estimated_delivery_date` 兼容语义；人工窗口优先级、真实变化判定、当前进程内幂等通知触发与原/新窗口契约；确定性 Notification Service 模拟；订单通知记录的关联保存、append-only 内容快照、`retainedUntil` 期限契约、权限查询及内部订单详情展示；客户 App 所需 API/契约验证。依据：`contract.yaml#scope.included`。

**明确不包含**：客户 App/小程序或真实 Notification Service 外部仓库实现；真实 Kafka、通知供应商、渠道选择、供应商交互/重试及生产通知基础设施；生产持久化/迁移、跨重启通知记录留存、三年留存执行/清理及跨重启幂等；历史单点日期的虚构时段；删除旧日期兼容；硬性发布日期、通知 SLA 或量化 KPI；把 500 在线用户首屏小于 1 秒、工作时段至少 99.9% 可用性当作本 WI 验收标准。依据：`contract.yaml#scope.excluded`、`contract.yaml#boundary.must_not_change`。

## 2. Contract 覆盖

| Criterion | 验证方式 | 结果 | 证据 |
|---|---|---|---|
| 1.1 | automated | ✅ pass | `test-plan.yaml#TC-V2-001`；`qa-report.md#QA-Round-v2` |
| 1.2 | automated | ✅ pass | `test-plan.yaml#TC-V2-002`；`qa-report.md#QA-Round-v2` |
| 1.3 | automated | ✅ pass | `test-plan.yaml#TC-V2-003`；`qa-report.md#QA-Round-v2` |
| 1.4 | automated | ✅ pass | `test-plan.yaml#TC-V2-004`；`qa-report.md#QA-Round-v2` |
| 1.5 | automated | ✅ pass | `test-plan.yaml#TC-V2-005`；`qa-report.md#QA-Round-v2` |
| 2.1 | automated | ✅ pass | `test-plan.yaml#TC-V2-006`；`qa-report.md#QA-Round-v2` |
| 2.2 | automated | ✅ pass | `test-plan.yaml#TC-V2-007`；`qa-report.md#QA-Round-v2` |
| 2.3 | automated | ✅ pass | `test-plan.yaml#TC-V2-008`；`qa-report.md#QA-Round-v2` |
| 2.4 | automated | ✅ pass | `test-plan.yaml#TC-V2-009`；`qa-report.md#QA-Round-v2` |
| 2.5 | automated | ✅ pass | `test-plan.yaml#TC-V2-010`；`qa-report.md#QA-Round-v2` |
| 2.6 | automated | ✅ pass | `test-plan.yaml#TC-V2-011`；`qa-report.md#QA-Round-v2` |
| 3.1 | automated | ✅ pass | `test-plan.yaml#TC-V2-012`；`qa-report.md#QA-Round-v2` |
| 3.2 | automated | ✅ pass | `test-plan.yaml#TC-V2-013`；`qa-report.md#QA-Round-v2` |
| 3.3 | automated | ✅ pass | `test-plan.yaml#TC-V2-014`；`qa-report.md#QA-Round-v2` |
| 3.4 | automated | ✅ pass | `test-plan.yaml#TC-V2-015`；`qa-report.md#QA-Round-v2` |
| 3.5 | automated | ✅ pass | `test-plan.yaml#TC-V2-016`；`qa-report.md#QA-Round-v2` |
| 3.6 | automated | ✅ pass | `test-plan.yaml#TC-V2-017`；`qa-report.md#QA-Round-v2` |

17/17 criteria 均有自动化验证方式与结果；无未覆盖 criterion。依据：`contract.yaml#criteria`、`test-plan.yaml#results`、`build-evidence.md#2`。

## 3. 接口兼容

- 破坏性变更：无。新时间窗字段与旧 `estimated_delivery_date` 在兼容期并存；历史只有日期时不虚构时段。
- 受影响的消费方：VOMS API、客户 App 契约消费方、内部订单详情，以及确定性 Notification Service 模拟；真实外部仓库未改动。
- 迁移要求：本 WI 不执行生产数据迁移；旧日期路径继续可用。移除旧字段或接入真实外部接口必须另行批准。

依据：`contract.yaml#design.impact.interfaces`、`contract.yaml#criteria-1.4-1.5`、`build-evidence.md#1`。

## 4. 安全与隐私

- 是否触及认证：否。
- 是否触及权限：是；沿用 `viewAuditTrail`，授权展示由 criterion 3.3 通过，无权限拒绝与不泄露由 criterion 3.4 通过。
- 是否触及个人数据：未新增数据类别；通知内容快照与订单关联仍受既有权限边界控制。
- 是否触及密钥：否。
- 相关检查结果：criteria 3.3/3.4 自动化通过，QA Evidence Assurance 七项有结论；范围检查 0 violations / 0 boundary findings。依据：`qa-report.md#QA-Round-v2`、`test-plan.yaml#TC-V2-014`、`test-plan.yaml#TC-V2-015`、`change-scope.yaml#v2`。

## 5. QA 结果

Contract v2 独立验收为 17/17 criteria pass、0 product failure、0 blocked；Build Evidence Assurance 七项通过。依据：`qa-report.md#QA-Round-v2`、`test-plan.yaml#results`。

**回归**：选择依据是相对 `origin/main` 的交付实现触及共享订单模型、公共 API、权限响应与订单详情 UI。Backend 113/113 pass，Frontend unit 25/25 pass，Frontend production build pass。功能 browser 默认 `fullyParallel` 首跑出现 13 个由共享可变内存服务引发的超时/状态污染错误，唯一串行重跑 19/19 pass，仍记为 flaky；截图辅助 browser 为 4/5，唯一失败是旧 locator `Change Delivery Date` 与实际 `Change Delivery Window` 不匹配，归因 `test`。因此不得表述 browser/screenshot 全量回归全绿。依据：`test-plan.yaml#regression_set`、`qa-report.md#QA-Round-v2-回归`。

**按风险选择**：已覆盖正常、异常、边界、兼容与安全；有意不做性能、恢复和运维准备测试，因为 500/<1s、生产跨重启能力及 99.9% 被 approved Contract v2 明确列为非阻断目标环境风险或范围外能力。依据：`test-plan.yaml#risk_based_selection`。

## 6. 已知例外

| 问题 | 严重度 | 为什么可接受 | owner |
|---|---|---|---|
| QA-DEBT-001：功能 browser 默认 fullyParallel 受共享内存状态污染，串行重跑 19/19 | medium | 已归因 `test` 且串行证据完整；是否带债发布由 Release Authority 决定 | jaden（QA） |
| QA-DEBT-002：截图辅助用例仍使用旧按钮 locator，结果 4/5 | low | 已归因 `test`，不代表产品 criterion 失败；是否带债发布由 Release Authority 决定 | jaden（QA） |
| 500 在线用户下首屏小于 1 秒未验证 | medium | approved Contract v2 将其列为目标环境非阻断风险，不是 acceptance criterion | jaden（运维） |
| 工作时段至少 99.9% 可用性未验证 | medium | approved Contract v2 将其列为目标环境非阻断风险，不是 acceptance criterion 或新 SLA | jaden（运维） |
| 生产跨重启持久化及三年留存执行/清理未验证 | high | approved Contract v2 明确排除；当前仅证明 append-only 快照与 `retainedUntil` 期限契约 | jaden（架构、运维） |
| 跨重启幂等未验证 | high | approved Contract v2 明确排除；当前只证明当前进程内重复处理不二次触发 | jaden（架构、运维） |
| 真实客户 App、Notification Service、供应商与 Kafka 的跨仓/生产 E2E 未验证 | high | 外部仓库、真实供应商和生产通知基础设施均在 approved scope 外 | jaden（架构、运维） |
| OPS-MONITOR-001：发布后观察 24 小时，前 2 小时重点观察 | medium | Release Authority 已量化窗口、指标与响应人；须完整记录观察证据，异常升级 VOMS 开发 | jaden（运维） |

以上例外均保留原边界，不把范围外能力外推为已验证；jaden 已在 `gates/release.yml` 以业务负责人、运维角色具名接受这些关注项继续发布。

## 7. 部署与回退

- **部署方式**：由人按 approved Contract v2 执行分批兼容发布：先提供新时间窗/旧日期并存的数据契约与幂等通知/记录能力，再启用内部订单详情通知记录展示；本 Release 组装动作不合并、不部署。
- **回退方式**：停止新时间窗写入与窗口变更通知触发，恢复旧 `estimated_delivery_date` 路径并隐藏内部通知记录入口；已发送通知无法撤回，已形成审计记录不得删除或改写。
- **回退后数据状态**：已保存的 `startAt`/`endAt`、门店时区与逐渠道通知记录继续保留但由旧路径忽略；历史通知内容快照与已发通知是不可逆状态。

依据：`contract.yaml#release.strategy`、`contract.yaml#release.rollback`、`contract.yaml#release.rollback_data_state`。

## 8. 监控与支持准备

- 发布后观察什么指标、看多久：观察 24 小时，前 2 小时重点观察；跟踪真实窗口变更触发数、逐渠道发送记录数，以及首次赋值、no-op 和重复处理误触发数，并记录订单详情首屏耗时与工作时段可用性的目标环境证据状态。该观察条件列入 §6 与 `gates/release.yml#top_issues`。
- 异常时谁响应：jaden（运维）响应 VOMS 行为、记录与页面异常，并升级给 VOMS 开发；真实留存、渠道选择、供应商交互与重试按 Notification Service/持久化基础设施责任边界处理。

依据：`contract.yaml#release.monitoring`、`contract.yaml#release.support`。

## 9. 批准

`gates/release.yml`：jaden 于 2026-08-25T21:40:56Z 以业务负责人、运维角色作出 `Release with CONCERNS`，批准固定输入 `2d07c64278dcff3ef1f3e88eb5d97990014415d2` 与 approved Contract v2 的 task 范围进入主线；实际部署仍由人执行，本 Gate 不证明或授权范围外生产基础设施。
