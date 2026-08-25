# Build Evidence — WI-001 交付时间窗与变更通知

- 对应 contract 版本：1
- 对应 change-scope 版本：1
- 提交范围：`b110381^..5a58d2f`

## 1. 变更摘要

在保留 `estimated_delivery_date` 读取兼容的同时新增带显式偏移的 `startAt/endAt` 与 IANA 门店时区契约；人工窗口持续权威，APS 只有显式释放后才能覆盖。真实旧窗到新窗通过 `changeId` 幂等处理，并由无外部副作用的确定性 Notification Service 模拟生成 EMAIL/SMS 逐渠道结果；VOMS append-only 保存内容快照与三年留存截止时间。内部订单详情新增交付窗口编辑和受既有 `viewAuditTrail` 控制的 Notification Records 标签页，未新增客户 App、权限、Kafka、供应商或数据库迁移。

## 2. 需求与标准映射

| 变更 | 文件 | 对应 Criterion | 适用标准 |
|---|---|---|---|
| 带偏移窗口、IANA 时区、旧日期并存与历史时段未知 | `backend/app/domain/models.py`, `backend/app/repositories/order_repo.py`, `backend/app/services/order_service.py`, `backend/app/api/orders.py` | 1.1, 1.2, 1.3, 1.4, 1.5 | `contract.yaml#R1`, `contract.yaml#TD2` |
| 人工优先、真实变化、首次/no-op/重复抑制与原新窗口事件内容 | `backend/app/services/order_service.py`, `backend/app/repositories/notification_repo.py` | 2.1, 2.2, 2.3, 2.4, 2.5, 2.6 | `contract.yaml#R2`, `contract.yaml#TD3` |
| 确定性逐渠道模拟与 append-only 内容快照 | `backend/app/services/notification_service.py`, `backend/app/repositories/store.py`, `backend/app/repositories/notification_repo.py` | 3.1, 3.2, 3.5 | `contract.yaml#TD4`, `contract.yaml#TD5` |
| 复用 viewAuditTrail 的通知记录读取与内部展示 | `backend/app/services/order_service.py`, `frontend/src/components/orders/tabs/NotificationRecordsTab.tsx`, `frontend/src/pages/OrderDetailPage.tsx` | 3.3, 3.4, 3.5 | `contract.yaml#TD5`, `.sdlc/config.yaml#protected_paths` |
| 内部窗口编辑、兼容呈现与浏览器回归 | `frontend/src/components/orders/ChangeDeliveryDateDialog.tsx`, `frontend/src/components/orders/tabs/DeliveryInformationTab.tsx`, `frontend/tests/e2e/realism-checklist.spec.ts` | 1.3, 1.4, 2.1, 3.3, 4.1 | `contract.yaml#design`, `.sdlc/config.yaml#test_policy` |
| 后端 API 自测 | `backend/tests/test_orders_api.py` | 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.4, 3.5 | `contract.yaml#criteria` |

## 3. 未执行事项

| Criterion | 为什么没做 | 后续安排 |
|---|---|---|
| 4.1 | Build 仅完成单浏览器功能/首屏回归；已批准范围内没有 500 并发用户负载工具或观测接入，未声称完成容量验证 | QA 用独立负载意图验证 500 在线用户与 1 秒首屏基线 |
| 4.2 | Contract 明确为 manual，Build 自测不能替代运维可用性口径 | QA/Release 由 jaden 按工作时段 99.9% 口径具名验证 |

## 4. 工具与测试结果

| 检查 | 命令 | 结果 |
|---|---|---|
| 后端首次启动 | `uv run pytest` | 未启动：pytest 位于 dev extra；随后改用项目声明命令 |
| 后端全量单元/API | `uv run --extra dev pytest` | 103 passed；1 条第三方 Starlette/httpx 弃用 warning |
| 前端首次启动 | `npm test`; `npm run build` | 未启动：node_modules 尚未物化，vitest/tsc 不存在 |
| 前端依赖物化 | `npm ci` | 成功；按 lockfile 安装，lockfile 无变更 |
| 前端单元 | `npm test` | 2 files、25 tests passed |
| 前端生产构建 | `npm run build` | 92 modules transformed；成功；越界生成的 tsbuildinfo 已删除 |
| 浏览器 V1.1 初次并发 | `npx playwright test ... --grep "V1.1" --project desktop-1440` | 3 workers 均在 page load 超时，未进入断言 |
| 浏览器 V1.1 串行 | 同上并加 `--workers=1 --timeout=60000` | 3 passed |
| 浏览器标签页 | `npx playwright test ... --grep "all six detail tabs" --project desktop-1440 --workers=1 --timeout=60000` | 1 passed |

上述均为 Build 自证，不替代独立 QA。

## 5. 需要重点复核的风险

| 风险 | 位置 | 建议怎么验 |
|---|---|---|
| 幂等键与通知记录当前保存在进程内存；重启后的持久幂等与真实三年存储未由本 demo 证明 | `backend/app/repositories/store.py`, `backend/app/repositories/notification_repo.py` | QA 将 3.5 区分为 append-only/留存语义与跨重启持久性；若要求真实持久性，先走 Amendment/范围扩大引入获批存储方案 |
| 固定 EMAIL/SMS 是确定性模拟，不代表真实 Notification Service 的渠道选择、供应商交互或重试 | `backend/app/services/notification_service.py` | QA 只验证 VOMS 契约和逐渠道结果，不把模拟结果外推为真实供应商 E2E |
| APS 与人工来源共用现有变更权限，未新增机器身份或权限模型 | `backend/app/api/orders.py`, `backend/app/services/order_service.py` | 架构复核是否符合“本仓库确定性模拟”边界；真实 APS 接入前必须单独设计认证授权 |
| 首次三 worker 浏览器运行受本机加载性能影响超时；串行功能用例通过 | `frontend/tests/e2e/realism-checklist.spec.ts` | QA 在稳定环境重跑多 viewport/并发矩阵，不降低断言或从实现改写期望 |
| criteria 4.1/4.2 尚未完成独立容量与可用性验证 | `contract.yaml#4.1`, `contract.yaml#4.2` | QA/Release 按第 3 节安排验证 |

Lesson 候选：`boundary_stop` 显示 `tsc -b` 的 `tsconfig.tsbuildinfo` 未被 scope checker 识别为可清理构建缓存，已登记 `.sdlc/lessons/LP-001-tsbuildinfo-scope-exemption/lesson.md`；未修改任何模板、脚本或 Skill。
