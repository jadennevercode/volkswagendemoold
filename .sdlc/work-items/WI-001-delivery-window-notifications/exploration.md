# Exploration Record — WI-001 交付时间窗与变更通知

- Work Item：WI-001
- 更新时间：2026-08-25
- lane：full

## 1. 已确认事实

| # | 事实 | 来源 |
|---|---|---|
| F1 | 当前交付承诺只有可空的 `estimated_delivery_date`，是无时分秒、无时区的 `YYYY-MM-DD` 字符串。 | `backend/app/domain/models.py:94-104`、`frontend/src/lib/types.ts:106-112` |
| F2 | 当前改期入口是 `PATCH /api/orders/{orderNo}/delivery-date`；请求只有新日期、原因和可选备注，成功后返回整个订单详情。 | `backend/app/api/orders.py:30-37`、`backend/app/domain/models.py:279-290` |
| F3 | 改期会校验权限和订单只读状态，记录旧值/新值与原因，设置 `manual_override`；当前不会发事件或客户通知。 | `backend/app/services/order_service.py:74-106`、`backend/app/repositories/order_repo.py:76-85` |
| F4 | 现有自动化测试把“写入旧值/新值”和“绝不产生通知”都固定为 V1.0 行为。 | `backend/tests/test_orders_api.py:206-236` |
| F5 | 产品文档把 Vehicle Delivery Service 定义为交付时间的唯一可写权威源；VOMS 订单服务、客户 App/小程序和 Notification Service 是消费方，事件通过 Kafka 分发。 | `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:76-87` |
| F6 | Notification Service 已支持 App 推送、短信、邮件，但当前只接 `OrderConfirmed`、`VehicleOffLine`；发送记录只在其内部日志中，VOMS 没有订单维度查询入口。 | `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:351-361` |
| F7 | 当前仓库的订单详情只有基本、车辆、支付、交付和操作日志五个内部 Tab；没有客户 App 页面、通知记录 Tab 或 Notification Service 实现。 | `frontend/src/pages/OrderDetailPage.tsx:21-27`、`frontend/src/pages/OrderDetailPage.tsx:159-190`、`KNOWN-LIMITATIONS.md:63-67` |
| F8 | 系统覆盖多时区门店，但门店时区目前只是展示标签，不参与日期转换；同一日期字符串在不同时区没有统一瞬时时义。 | `KNOWN-LIMITATIONS.md:32-43`、`frontend/src/components/orders/tabs/DeliveryInformationTab.tsx:98-110` |
| F9 | 现有基线要求详情页首屏小于 1 秒、工作时段可用性 99.9%、500 名内部用户在线；操作日志保留 3 年且不可删改。 | `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:365-375` |

## 2. 澄清结论

| # | 问题 | 结论 | 影响 |
|---|---|---|---|
| C1 | 当前仓库做到哪一层？ | jaden 选择 1A：当前仓库交付 VOMS 后端契约、事件/Notification Service 的确定性模拟和内部通知记录 UI；客户 App 通过 API/契约验证，不在本仓库新造。 | 排除新建客户应用和接入真实外部仓库；客户可见行为以契约验证。 |
| C2 | 时间窗与历史单点日期采用什么语义？ | jaden 选择 2A：保存带偏移的 `startAt`、`endAt` 和门店 IANA 时区；兼容期保留旧日期；历史记录保持“日期已知、时段待定”。 | 禁止用固定营业时段伪造历史承诺；跨区消费者获得明确时间语义。 |
| C3 | APS、人工窗口与通知如何联动？ | jaden 选择 3A：人工窗口持续优先至明确解除；权威源接受的旧窗→新窗恰好通知一次；首次赋值及规范化后相同的重复写入不通知。 | 关闭 APS/人工优先级冲突，并固定事件触发与幂等边界。 |

## 3. 假设（Assumptions）

| # | 假设 | 依据 | 如果错了会怎样 |
|---|---|---|---|
| A1 | Notification Service 继续负责渠道选择、供应商交互与重试；VOMS 只发布交付窗口变更并展示返回的逐渠道发送记录。 | 现有产品文档把模板渲染与多渠道推送归属 Notification Service（F5、F6）。 | VOMS 需要新增渠道配置、重试/幂等和供应商故障处置，架构与实现范围显著扩大。 |
| A2 | 订单通知记录沿用 `viewAuditTrail` 权限，并按现有不可删改审计口径保留 3 年；展示内容是实际发送内容的快照，不动态重渲染模板。 | 通知记录用于投诉举证，现有操作日志已有权限与 3 年留存基线（F9）。 | 可能向无权角色暴露客户消息，或因保留期/内容重渲染不一致导致无法举证。 |
| A3 | 本 WI 暂无硬性上线日期和量化业务 KPI；验收先聚焦时间窗可理解、变更通知可追踪及既有性能/可用性不退化。 | issue `due_date` 为空；现有资料只给出痛点和系统 NFR，没有目标数值。 | Contract 的验收与 rollout 可能缺少真实业务成功标准或错过外部时点。 |

## 4. 冲突

| # | 冲突内容 | 来源 A | 来源 B | 处置 |
|---|---|---|---|---|
| X1 | 目标要求“客户能看到时间窗”，但当前交付仓库没有客户 App/小程序实现，只有内部 VOMS Web。 | `work-item.yaml:10` | `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:78-83`、`frontend/src/pages/OrderDetailPage.tsx:21-27` | 已由 C1 处置：本仓库不新造客户 App，以 API/契约验证客户侧能力。 |
| X2 | APS 覆盖与人工优先级规则互相打架：同一规则表既说 APS 每日覆盖现有值，又说人工值优先；当前 UI 又提示夜间同步可能覆盖人工值。 | `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:334-339` | `frontend/src/components/orders/tabs/DeliveryInformationTab.tsx:87-92` | 已由 C3 处置：人工窗口持续优先至明确解除，只有权威源接受的真实变化进入通知链路。 |

## 5. 未决问题

Q1-Q3 已由 jaden 以 `1A 2A 3A` 全部关闭，结论见 §2；当前无 open decision，澄清标记数量为 0。

本次未发现可交给 sdlc-learn 的重复性 Lesson 候选。

## 6. Coverage Map

| 维度 | 状态 | 结论 / 理由 |
|---|---|---|
| Outcome & value | 有假设 | objective、owner 与现状痛点已确认；量化成功指标和上线时点暂按 A3。 |
| Stakeholder & journey | 已确认 | 客户查看并接收通知；交付顾问改期；客服/运营通过订单记录举证；现状依赖人工电话/微信。来源见 F5-F7 与产品文档痛点。 |
| Scope & behavior | 已确认 | C1 固定仓库边界；C3 固定人工优先、真实变化恰好一次、首次赋值与 no-op 不通知。 |
| Data & semantics | 已确认 | C2 固定带偏移起止时间 + IANA 时区；旧日期兼容且历史时段保持未知。 |
| Integration & compatibility | 已确认 | 本仓库覆盖 VOMS 契约、确定性外部服务模拟和内部记录 UI；客户 App 以 API/契约验证，不接真实外部仓库。 |
| Architecture & NFR | 有假设 | 既有性能/可用性基线沿用；通知异步职责暂按 A1，未引入新的具体技术决定。 |
| Security & compliance | 有假设 | 通知内容涉及客户沟通记录；权限、不可变性与留存暂按 A2。 |
| Operations & SLA | 有假设 | 既有工作时段 99.9% 沿用；发送重试/供应商故障暂归 Notification Service（A1），尚无独立通知 SLA。 |
| Acceptance & rollout | 有假设 | owner=jaden；功能验收和既有 NFR 不退化可验证，量化 KPI/发布日期暂按 A3。 |
| Constraints & decisions | 已确认 | 交付限定在当前仓库，不新造客户 App、不接真实外部仓库；Q1-Q3 均已由 jaden 收敛。 |

状态取值：`已确认` / `有假设` / `未决` / `不适用`
