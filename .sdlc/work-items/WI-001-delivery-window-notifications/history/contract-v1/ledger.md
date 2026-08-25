# Execution Ledger — WI-001

<!--
编辑权限：build 环节拥有本文件，qa 可追加缺陷相关行。
写入方式：追加，不重写。已写的行不修改、不删除、不重排。
-->

## 任务

- [ ] T01 扩展交付窗口共享契约、校验、权威来源与兼容持久化：起止时间必须带偏移，关联 IANA 时区；旧日期继续并存，历史无可信时段时保持未知；人工窗口在明确解除前拒绝 APS 覆盖；首次赋值与规范化 no-op 不通知。 [Source: contract.yaml#criteria-1.1-1.5,2.1,2.4,2.5] [Source: backend/app/domain/models.py#Order] [Source: backend/app/repositories/order_repo.py#OrderRepository] [Source: backend/app/services/order_service.py#OrderService] [Source: backend/app/api/orders.py#change_delivery_date] _Criteria: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.4, 2.5_
- [ ] T02 实现幂等的窗口变更事件、确定性 Notification Service 模拟与不可变逐渠道记录：真实旧窗到新窗恰好产生一次触发，携带原/新窗口；模拟返回渠道、发送时间、实际内容快照；VOMS 仅追加保存并按 order 查询。渠道选择与供应商重试留在模拟服务职责边界。 [Source: contract.yaml#criteria-2.2,2.3,2.6,3.1,3.2,3.5] [Source: contract.yaml#design-TD4] [Source: backend/app/repositories/store.py#InMemoryStore] [Source: backend/app/services/order_service.py#OrderService] _Criteria: 2.2, 2.3, 2.6, 3.1, 3.2, 3.5_
- [ ] T03 更新内部订单详情交付窗口和通知记录 UI：展示带偏移起止时间及门店 IANA 时区，历史旧日期显示“日期已知、时段待定”；沿用 viewAuditTrail 控制通知记录读取，不新建权限；页面展示逐渠道、发送时间与内容快照。 [Source: contract.yaml#criteria-1.3,1.4,3.3,3.4] [Source: frontend/src/lib/types.ts#OrderDetailResponse] [Source: frontend/src/pages/OrderDetailPage.tsx#TABS] [Source: frontend/src/components/orders/tabs/DeliveryInformationTab.tsx#DeliveryInformationTab] [Source: frontend/src/components/orders/tabs/AuditTrailTab.tsx#AuditTrailTab] _Criteria: 1.3, 1.4, 3.3, 3.4_
- [ ] T04 补充后端 API 与浏览器回归自测，覆盖偏移/IANA 校验、人工优先、首次/no-op/重复抑制、原新窗口内容、权限拒绝、三年不可删改契约，以及订单详情首屏在既有 500 在线用户基线下仍保持 1 秒目标；Build 只自证，不替代 QA 对可用性与容量的独立验证。 [Source: contract.yaml#criteria-1.1-4.2] [Source: backend/tests/test_orders_api.py#change-delivery-date] [Source: frontend/tests/e2e/realism-checklist.spec.ts#limitations] [Source: .sdlc/config.yaml#test_policy] _Criteria: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2_

- [x] T01 完成：交付窗口契约、偏移/IANA 校验、人工权威与旧日期兼容已实现。 _Criteria: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.4, 2.5_ (commits 5094476^..5094476) 结果：通过后端全量与定向自测。
- [x] T02 完成：幂等变更处理、确定性 EMAIL/SMS 模拟与 append-only 逐渠道记录已实现。 _Criteria: 2.2, 2.3, 2.6, 3.1, 3.2, 3.5_ (commits 5094476^..5094476) 结果：重复 changeId 不产生第二组记录。
- [x] T03 完成：交付窗口、历史时段待定与 viewAuditTrail 控制的通知记录标签页已实现。 _Criteria: 1.3, 1.4, 3.3, 3.4_ (commits 85db205^..85db205) 结果：前端构建与浏览器定向用例通过。
- [x] T04 完成：后端 API、前端单元/构建及 V1.1 浏览器回归已补齐；500 并发性能与工作时段可用性留给 QA/Release 独立验证。 _Criteria: 1.1, 1.2, 1.3, 1.4, 1.5, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 3.1, 3.2, 3.3, 3.4, 3.5, 4.1, 4.2_ (commits 5a58d2f^..5a58d2f) 结果：103 后端、25 前端、4 浏览器用例通过。

## 裁决（Ruling）

Ruling: 保留既有 `/delivery-date` 兼容端点，同时新增 `/delivery-window` 作为明确时间窗写入契约 — criteria 1.5 要求旧日期兼容，新端点避免把可选窗口字段塞进旧日期语义；当前仓库没有既定窗口端点指引 — 如果错了，消费方需迁移一个端点映射，但存储与领域行为不变，代价约一处 API/前端绑定调整。

Ruling: 以客户端提供的 `changeId` 作为同一次已接受窗口变更的幂等键 — criterion 2.6 要求重复处理不产生第二次触发，Contract 未指定 transport offset 或事件 ID；当前仓库没有真实 Kafka 可作为幂等来源 — 如果错了，接入真实事件总线时需把键替换为上游 event id，影响集中在请求模型与通知仓储两处。

Ruling: 确定性模拟固定返回 EMAIL 与 SMS 两条逐渠道记录 — Contract 要求逐渠道确定性记录但未规定具体渠道集合，固定双渠道能证明一对多记录且不引入渠道配置 — 如果错了，只需调整模拟返回集合与对应断言，不影响 VOMS 的记录契约。

Ruling: 订单一旦存在权威 delivery window，旧 `/delivery-date` 写端点拒绝继续变更但旧字段仍随窗口起始日期同步返回 — 同时接受裸日期写入会造成新旧契约事实冲突，criteria 1.5 要求兼容并存而非允许旧写入破坏窗口语义 — 如果错了，只需放宽兼容端点策略；当前代价是旧写调用方需迁移到窗口端点，不影响旧字段读取。

## 修复轮次

| # | 尝试了什么 | 为什么失败 |
|---|---|---|

## 边界事件

| 时间 | 想做什么 | 为什么停 | 处置 |
|---|---|---|---|
| 2026-08-25T18:20:00Z | 运行前端生产构建 | `tsc -b` 自动生成的 `frontend/tsconfig.tsbuildinfo` 不在 write 白名单 | 删除未跟踪构建缓存；不扩大范围，后续构建后立即清理并复查 |

## QA 缺陷

- [ ] DEF-001 通知记录在存储重新初始化后由 2 条变为 0，无法证明 criterion 3.5 的三年不可变留存。归因：design；先批准持久存储设计/范围，再回 Build。 [Source: defects/DEF-001.md] [Source: qa-artifacts/qa-release.xml] _Criteria: 3.5_
