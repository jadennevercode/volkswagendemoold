# Build Evidence — WI-001 交付时间窗与变更通知（Contract v2）

- 对应 contract 版本：2（approved，17 条 criteria）
- 对应 change-scope 版本：2（approved by jaden at 2026-08-25T19:44:10Z）
- 输入基线：`fac06e3e6f4b558cbbbdbeb8416d4a558618cf47`
- 提交范围：`68ada5b..Build Review HEAD`

## 1. 变更摘要

核验结果显示，基线中的 `NotificationRecord` 冻结模型、只暴露 append 的通知仓储，以及按日历三周年计算 `retainedUntil` 的模拟服务已经满足 Contract v2 criteria 3.5/3.6；因此未修改三个业务实现文件，也未制造业务 diff。唯一产品侧变更位于 `backend/tests/test_orders_api.py`：删除被 AMD-001 / Contract v2 supersede 的跨存储重新初始化断言，新增已保存记录的更新/删除请求拒绝、冻结快照不变，以及 `retainedUntil` 不早于 `sentAt` 三周年的契约对齐测试。

未触碰 `store.py`、API、前端、生产持久化/迁移、权限、Kafka、供应商或真实外部集成。本轮所有结果均是新的 Build 自测与原始 output refs，不复用 v1 Build Gate 或旧 QA 结论。

## 2. 需求与标准映射

| Criterion | 实现 / 测试位置 | 本轮可抽验证据 |
|---|---|---|
| 1.1, 1.2, 1.3 | `backend/app/domain/models.py`, `backend/tests/test_orders_api.py` | `build-artifacts-v2/backend-full.xml` |
| 1.4, 1.5 | `backend/tests/test_orders_api.py`, `frontend/tests/e2e/realism-checklist.spec.ts` | `build-artifacts-v2/backend-full.xml`, `build-artifacts-v2/browser-v2.xml` |
| 2.1 | `backend/app/services/order_service.py`, `backend/tests/test_orders_api.py` | `build-artifacts-v2/backend-full.xml` |
| 2.2, 2.3, 2.4, 2.5, 2.6 | `backend/app/services/order_service.py`, `backend/app/repositories/notification_repo.py`, `backend/tests/test_orders_api.py` | `build-artifacts-v2/backend-full.xml` |
| 3.1, 3.2 | `backend/app/services/notification_service.py`, `backend/app/repositories/notification_repo.py`, `backend/tests/test_orders_api.py` | `build-artifacts-v2/backend-full.xml` |
| 3.3, 3.4 | `backend/app/services/order_service.py`, `frontend/tests/e2e/realism-checklist.spec.ts` | `build-artifacts-v2/backend-full.xml`, `build-artifacts-v2/browser-v2.xml` |
| 3.5 | `backend/app/domain/models.py`, `backend/app/repositories/notification_repo.py`, `backend/tests/test_orders_api.py::test_saved_notification_records_reject_update_and_delete_requests` | `build-artifacts-v2/backend-v2-contract.xml`, `build-artifacts-v2/backend-full.xml` |
| 3.6 | `backend/app/services/notification_service.py`, `backend/tests/test_orders_api.py::test_real_window_change_notifies_each_channel_once_with_old_and_new_snapshots` | `build-artifacts-v2/backend-v2-contract.xml`, `build-artifacts-v2/backend-full.xml` |

对应标准：`contract.yaml#criteria`、`contract.yaml#TD1-TD5`、`change-scope.yaml#v2`。以上映射覆盖 approved Contract v2 的全部 17 条 criteria。

## 3. 未执行事项

17 条 acceptance criteria 均已纳入本轮自动化 Build 自测，没有未执行 criterion。

前端产品代码受 v2 scope 保护且本轮未变更，因此未执行会生成越界 `frontend/tsconfig.tsbuildinfo` 的生产构建；改以新的 25 项前端单元结果和 4 项受影响桌面浏览器结果验证未变行为。这不是 acceptance criterion 缺口，也不把历史 v1 构建或 QA 结果计入本轮结论。

## 4. 工具与测试结果

| 检查 | 命令摘要 | 结果 | 原始 output ref |
|---|---|---|---|
| superseded v1 基线断言 | 单独运行旧跨初始化测试 | 预期失败 1；证明该断言与 v2 边界冲突，随后删除，不计入 v2 失败 | `build-artifacts-v2/baseline-obsolete-v1.xml` |
| Contract v2 3.5/3.6 定向测试 | `pytest` 两个 v2 契约用例 | 2 passed | `build-artifacts-v2/backend-v2-contract.xml` |
| 后端全量回归 | `uv run --extra dev pytest` | 107 passed，0 failed；1 条第三方 Starlette/httpx 弃用 warning | `build-artifacts-v2/backend-full.xml` |
| 前端单元回归 | `npm test -- --reporter=junit` | 2 files、25 passed，0 failed | `build-artifacts-v2/frontend-unit.xml` |
| 受影响浏览器回归 | Playwright desktop-1440，1 worker，V1.1 + 六标签页 | 4 passed，0 failed | `build-artifacts-v2/browser-v2.xml` |
| 文件级范围检查 | `check_scope.py`，基线 `fac06e3` | 1 个业务变更文件、0 violations、0 boundary findings；三个业务文件 declared-but-unused，符合“不制造 diff”要求 | `build-artifacts-v2/scope-check.json` |
| 17 条 Build coverage | `coverage_stats.py --phase build` | 17/17 build covered、0 open decisions、0 failures | `build-artifacts-v2/coverage-build.json` |

六份通过态原始证据的 SHA-256 清单见 `build-artifacts-v2/manifest.sha256`；预期失败的 superseded v1 基线断言不纳入通过态清单。

上述均为 Build 自证，不替代独立 QA。

## 5. 需要重点复核的风险

| 风险 | 边界 | 建议怎么验 |
|---|---|---|
| 通知记录与幂等键仍为进程内 demo 语义 | Contract v2 明确排除跨重启持久化、留存执行和跨重启幂等；`retainedUntil` 只是期限契约 | 独立 QA 只验证 3.5 的当前进程 append-only 快照和 3.6 的期限下界；若引入真实存储，先走 Amendment / scope expansion |
| 固定 EMAIL/SMS 是确定性模拟 | 不代表真实渠道选择、供应商交互、重试或 Kafka | QA 不把本轮结果外推为真实供应商 E2E |
| 本轮没有业务实现 diff | 现有冻结模型、append-only 仓储和三周年计算已经满足 v2，按批准要求不为制造 diff 修改代码 | Build Review 重点复核测试是否准确体现 3.5/3.6，以及三个业务文件保持未变 |
| v1 Gate 与旧 QA 仍在审计历史中 | `gates/build-review.yml` 仍是 v1 决定，不是本轮批准；QA v1 的 DEF-001 由 Amendment 改写边界，不是 v2 QA 结果 | 本轮必须获得新的 Build Review，随后由 QA 从 Contract v2 独立重冻 17 条 Test Intent |
| 目标环境容量与可用性 | Contract v2 已将 500 用户首屏与 99.9% 可用性移出 acceptance criteria，作为非阻塞发布就绪风险 | QA/Release 可独立报告，但不得伪装成本轮 Build 已验证 |

本轮没有新增 Lesson 候选。
