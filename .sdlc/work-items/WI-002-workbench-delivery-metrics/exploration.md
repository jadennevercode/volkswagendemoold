# Exploration Record — WI-002 Workbench 交付承诺看板

- Work Item：WI-002
- 更新时间：2026-12-07
- lane：full
- 状态：Exploring（owner=jaden）

> 本记录只收敛“已知 / 未知 / 假设”，不定 API 形状、不写 contract、不写实现。
> 四个指标的精确定义与可对账口径是本次最大的不确定项，见 §5 的 Q1–Q4。

## 1. 已确认事实

**权威来源**：本次需求的四个指标、交互与访问规则以 Enact issue #1 原文为准；交接说明来自 SDLC Orchestrator 的本轮评论。仓库内未见 BRD 或指标口径文档，PRD §4.3 只描述 Workbench 的骨架空态，未定义这四个指标（见 F21）。

| # | 事实 | 来源 |
|---|---|---|
| F1 | 需求原文：四个指标（Confirmed appointments / Date-only bookings / Unnotified reschedules / At-risk overdue）、点击数字进对应筛选订单列表、详情数字=列表总数、无 audit 权限看不到 reschedule/notification 指标、整页只读、数据范围限登录用户门店/区域、页面不出现客户联系方式、交付物为可对账截图。 | Enact issue #1 描述（source_revision 18）；Orchestrator 本轮评论 |
| F2 | Workbench 当前是 PRD §4.3 规定的骨架空态：4 张 KPI 卡（Orders This Month / Pending Delivery / Delivering This Week / Delivery Achievement Rate）、2 个图表占位、“Live data is not connected” 浮层；导航状态 `skeleton`，路由 `/workbench` 可达。 | `frontend/src/pages/WorkbenchPage.tsx:10-45,74,101`、`frontend/src/data/navigation.ts:55-59`、`docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:144-145` |
| F3 | DEMO-CONTRACT 声明“唯一真实路由是 `/orders → /orders/:orderNo`”，Workbench 标注 `skeleton ◐`；本 WI 要把它变成真实看板，将改变这份契约（也改变 README “one genuinely interactive path” 的表述）。 | `docs/DEMO-CONTRACT.md:243-263`、`README.md:14-17` |
| F4 | 订单数据范围在服务端 repository 层按角色注入：`OWN_ORDERS / OWN_STORE / OWN_REGION / ALL`；`visible_orders(identity)` 先于检索、计数、分页，UI 不负责隐藏。 | `backend/app/repositories/order_repo.py:33-66`、`backend/app/services/order_service.py:62-77`、`backend/app/domain/permissions.py:21-50` |
| F5 | 角色→范围：Sales Consultant / Delivery Advisor = own orders；Customer Service / Operations Supervisor = own store；Regional Manager = own region；System Admin = all。默认 persona 是 Delivery Advisor（Zhang Li，own orders，72 单）。 | `backend/app/domain/permissions.py:54-92`、`backend/app/seed/personas.py:35-53`、`docs/DEMO-CONTRACT.md:62-92,119-124` |
| F6 | 权限矩阵的键是 `view_audit_trail`，并不存在名为 “audit” 的权限；Sales Consultant 无此权限，其余五角色有。 | `backend/app/domain/permissions.py:34,55-92`、`docs/DEMO-CONTRACT.md:74-89` |
| F7 | 服务端已对无 `view_audit_trail` 的角色在订单详情中置空 `logs` 与 `notifications`（服务端隐藏，而非 UI 隐藏）。 | `backend/app/services/order_service.py:234-247` |
| F8 | `GET /orders` 支持 5 个 quick filter：`all / pending_delivery / this_week / overdue / mine`；`quickFilterCounts` 在服务端同一个 scoped+searched 集合上计算，并随列表响应返回。 | `backend/app/domain/enums.py`（`class QuickFilter`）、`backend/app/services/order_query.py:125-145`、`backend/app/services/order_service.py:62-77`、`frontend/src/lib/types.ts:126-131` |
| F9 | 现有 `overdue` = pending-delivery 状态 + `estimated_delivery_date < DEMO_TODAY`；`this_week` = 非 delivered + `DEMO_TODAY <= eta <= DEMO_TODAY + 6`。服务端“今天”固定为 `DEMO_TODAY = 2026-08-03`。 | `backend/app/services/order_query.py:109-122`、`backend/app/seed/lifecycle.py:20` |
| F10 | 前端 `deliverySignal` 用浏览器真实时间 `new Date()` 判断逾期与临期，与服务端 `DEMO_TODAY` 不是同一时点；同一订单的列表计数与详情徽标可能不一致。 | `frontend/src/components/orders/orderRules.ts:30-65`、`backend/app/seed/lifecycle.py:20` |
| F11 | 交付时间窗 `delivery_window`（`startAt/endAt` + 门店 IANA 时区）由 WI-001 引入，只有通过 `PATCH /orders/{orderNo}/delivery-window` 接受后才存在；seed 生成器不设置该字段，因此种子数据中**所有订单 `delivery_window = null`**。 | `backend/app/domain/models.py:110-116`、`backend/app/seed/generator.py:249-260`、`backend/app/services/order_service.py:125-175` |
| F12 | WI-001 已批准契约要求历史单点日期保持“日期已知、时段待定”，并明确排除“为历史单点日期回填固定营业时段或任何未经确认的精确时间”。 | `.sdlc/work-items/WI-001-delivery-window-notifications/contract-v2.yaml:44-48,129,158-159` |
| F13 | 人工改期 `PATCH /delivery-date` 写 `DELIVERY_DATE_CHANGED` 审计日志但不发任何通知（V1.0-LIMITATION L3）；种子中 `manual_override` 订单会生成 `DELIVERY_DATE_CHANGED` 日志；APS 每晚 `APS_SYNC` 会覆盖日期（L5）。 | `backend/app/services/order_service.py:87-123`、`backend/app/seed/history.py:151,164-175`、`KNOWN-LIMITATIONS.md:47-61,79-90` |
| F14 | `NotificationRecord` 只在交付窗口真实变化（旧窗→新窗）时产生，首次赋值与 no-op 不产生；记录只含渠道、发送时间、内容快照、`retainedUntil`，不含客户联系方式。 | `backend/app/services/order_service.py:145-175`、`backend/app/services/notification_service.py:9-40`、`.sdlc/work-items/WI-001-delivery-window-notifications/contract-v2.yaml` criteria 2.2-2.5 |
| F15 | 订单列表展示 `customerPhoneMasked`（`····{phoneTail}`）；完整号码需 `view_full_phone` 且经 `POST /reveal-phone` 审计揭示；Workbench 当前不显示任何客户信息。 | `backend/app/domain/models.py:150-166`（`OrderListItem`）、`frontend/src/components/orders/OrderTable.tsx:135-137`、`backend/app/services/order_service.py:177-190`、`frontend/src/pages/WorkbenchPage.tsx` |
| F16 | 整个应用是内存存储，启动时按固定 seed 重建，260 单、6 门店；“今天”固定，数据每次运行一致，无持久化。 | `README.md:38-42,59`、`backend/app/repositories/store.py:67-72`、`backend/app/seed/generator.py:41-44,60-72` |
| F17 | WI-001 已 Completed，其交付时间窗/通知语义属 released 记忆层（contract v2 `status: approved`）。 | `.sdlc/work-items/WI-001-delivery-window-notifications/work-item.yaml`（status Completed）、`contract-v2.yaml`（status approved） |
| F18 | LP-001（status observe）记录前端 `tsc -b` 生成 `frontend/tsconfig.tsbuildinfo` 触发 build scope boundary stop；属 experimentation 档经验提示，非事实。 | `.sdlc/lessons/LP-001-tsbuildinfo-scope-exemption/lesson.md` |
| F19 | 6 门店、4 区域；区域经理 persona 位于 APAC South（深圳），该区域含深圳+新加坡两店，因此 “own region” 明显宽于 “own store”。 | `backend/app/seed/catalog.py:39-70`、`backend/app/seed/personas.py:44-50` |
| F20 | 后端测试把 quick filter 的计数行为与 `overdue` 语义固定为既有契约；`test_masking.py` 固定 `QuickFilter` 恰为 5 个值。改动共享枚举会影响这些测试与前端 `Record<QuickFilter, number>` 类型。 | `backend/tests/test_orders_api.py:98-110`、`backend/tests/test_masking.py:44-52`、`frontend/src/lib/types.ts:126-131` |
| F21 | 无仓库外权威材料：意图来源是 Enact issue #1 与 Orchestrator 交接；术语/口径在 PRD 与 DEMO-CONTRACT；既有约束在 WI-001 approved contract v2 与 KNOWN-LIMITATIONS。四个指标的定义不在 PRD 中（`grep -i "confirmed|appointment|unnotified|date-only"` 无命中）。 | `docs/` 全文检索、issue #1、本仓库 `KNOWN-LIMITATIONS.md` |

## 2. 澄清结论

本轮没有收到新的、由人给出的答案；Q1–Q4 仍是未决（见 §5）。下列是已发布的既有结论（released 记忆层），本 WI 直接继承，不重新问：

| # | 问题 | 结论 | 影响 |
|---|---|---|---|
| C1 | 交付时间窗与历史单点日期的语义（WI-001 已批准） | 时间窗 = 带显式偏移的 `startAt/endAt` + 门店 IANA 时区；历史只有日期的订单保持“日期已知、时段待定”，禁止回填时段。 | “Confirmed appointment” 只能来自 `delivery_window`；不能把 `estimated_delivery_date` 当作已确认时段。 |
| C2 | 通知记录的产生与可见性（WI-001 已批准） | 只对权威源接受的“旧窗→新窗”真实变化产生恰好一次通知；首次赋值/重复写入不通知；记录受 `view_audit_trail` 控制。 | “Unnotified reschedule” 必须与这套通知语义对齐；无 audit 权限者本来就看不到通知记录。 |
| C3 | 客户联系方式默认处理 | 完整号码需 `view_full_phone` 并经审计揭示；列表只显示掩码号。 | Workbench 不新增任何联系方式展示；`view_full_phone` 与本 WI 无关。 |

## 3. 假设（Assumptions）

以下默认值在未获答复前先采用，Contract 阶段必须逐条确认或关闭。

| # | 假设 | 依据 | 如果错了会怎样 |
|---|---|---|---|
| A1 | 四个指标都按服务端 `visible_orders(identity)` 的同一范围计数（own/store/region/all 按角色矩阵），不额外放宽或收紧；默认 persona 是 Delivery Advisor，演示截图为“本人 72 单”范围。 | F4、F5、issue“数据范围限登录用户门店/区域”与现有服务端强制一致；且只有同范围才能“详情=列表”。 | 若业务要求所有角色至少按门店看，则 own-orders 角色在 Workbench 与列表视野不一致，需要改权限或新增聚合端点，属 scope 扩大。 |
| A2 | “Confirmed appointment” = pending-delivery 订单中 `delivery_window != null`；“Date-only booking” = 同一 population 中有 `estimated_delivery_date` 且 `delivery_window == null` 的订单。 | F11、F12；issue 用“confirmed time slot”对“only a date but no specific time”。 | 若 confirmed 被理解为“日期已确认”而非“时段已确认”，两指标会重叠，不再是互补划分，口径要重写。 |
| A3 | 因为 F11/F12，种子数据中 confirmed = 0；本单不通过 seed 回填时间窗。 | F11、F12、C1。 | 若演示需要非零 confirmed，必须走 WI-001 Amendment 或明确接受“为演示订单伪造已确认时段”，属 scope 扩大。 |
| A4 | “Unnotified reschedule” 按订单计：pending-delivery 订单中，存在人工改期事件（`DELIVERY_DATE_CHANGED` 日志，或 `manual_override` 且有日期）且该订单没有任何交付窗口通知记录；APS `APS_SYNC` 不单独计为 reschedule。 | F13、F14、L3/L4。 | 若按事件计、把 APS 覆盖计入、或把范围扩到已交付订单，数字与下钻谓词都会变。 |
| A5 | “At-risk / overdue” = 现有 `overdue`（pending + `eta < DEMO_TODAY`）∪（`DEMO_TODAY <= eta <= DEMO_TODAY+6` 且 `delivery_window == null`）；“7 days”沿用现有 `this_week` 的 7 个日历日（含今天）。 | F9。 | 若改为滚动 7 天或含第 8 天，边界订单数量变化，需与列表过滤同步改。 |
| A6 | 指标与下钻列表使用同一服务端时钟 `DEMO_TODAY` 与同一谓词；“same time point”以一次响应内的计数 + 同谓词下钻实现；不保证用户在两次操作之间改数据时的一致性（演示为内存静态数据）。 | F9、F10、F16；issue“同过滤器、同时点”。 | 若要求跨请求强一致快照，需要服务端返回快照版本或缓存计数；且前端 `deliverySignal` 的实时时钟偏差需单独处理。 |
| A7 | 无 `view_audit_trail` 的用户（当前仅 Sales Consultant）不显示、且服务端不返回 “Unnotified reschedules” 指标；采用“整体隐藏/省略”而非显示 0。 | F6、F7；issue“must not see”。 | 若要求显示为 0 或禁用态，仍泄露“存在该指标”的信息，且实现不同。 |
| A8 | “整页只读”指 Workbench 页面本身只做 GET、无任何写操作控件；数字下钻复用既有订单列表/详情，既有页面已有的写操作属于原页面能力，不在本单新增。 | issue“entire page is read-only”、F2。 | 若下钻列表也必须只读，需要为订单列表增加只读模式，scope 扩大。 |
| A9 | “客户联系方式不得出现”指 Workbench 页面不渲染任何电话（含掩码）、证件号、邮箱、地址；下钻列表既有的掩码手机号展示属既有页面，不在本单改动。 | F15、issue“on the page”。 | 若约束覆盖整条下钻链路，则订单列表需隐藏手机号列或更严脱敏，scope 扩大。 |
| A10 | 四个指标由同一套服务端谓词提供，且下钻列表能表达同一谓词；具体是在 `GET /orders` 增加指标参数还是新增指标端点，留给 Contract 决定。 | F8、F20；issue“详情数字=列表总数”。 | 若复用现有 5 个 quick filter 无法表达 confirmed/date-only/unnotified/at-risk，“可对账”不成立。 |
| A11 | 交付验收 = 同一次运行、同一 persona 下的 Workbench 截图 + 四个下钻列表的 `total` 对账；不要求自动化对账脚本。 | issue deliverable、Orchestrator 交接。 | 若要求自动对账/回归，需要额外实现 E2E 断言与测试资产。 |

## 4. 冲突

| # | 冲突内容 | 来源 A | 来源 B | 处置 |
|---|---|---|---|---|
| X1 | PRD §4.3 与 DEMO-CONTRACT §7 规定 Workbench 是骨架空态、唯一真实路由是 `/orders`；issue #1 要求把 Workbench 做成真实看板。 | `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md:144-145`、`docs/DEMO-CONTRACT.md:243-263`、`README.md:14-17` | issue #1 | 以 issue #1 为本次权威需求，覆盖“Workbench 仅骨架”的演示壳规则；Contract 需决定是否同步更新 PRD §4.3 / DEMO-CONTRACT §7 / README 的“one live path”表述（见 Q5 之外的默认 A8，以及 §5 备注）。 |
| X2 | issue 说数据范围“门店或区域”，但现有后端对 Sales/Delivery Advisor 是 own-orders（更窄），默认 persona 正是 Delivery Advisor。 | issue #1 | F4、F5 | 建议沿用现有服务端范围（A1），并在 Contract 写明“store/region 是上限而非每角色固定粒度”；报 Q4。 |
| X3 | “Numbers in the order detail view must match the list totals” 有两种读法：(a) 卡片数字 = 下钻列表 `total`；(b) 订单详情页显示的任何数字 = 列表 `total`。订单详情页当前没有汇总数字。 | issue #1 | `frontend/src/pages/OrderDetailPage.tsx`（无汇总数字） | 按 (a) 解读（A6/A10）；若实为 (b)，需要新定义详情页数字，scope 不同。 |
| X4 | 服务端 `overdue` 用 `DEMO_TODAY = 2026-08-03`，前端 `deliverySignal` 用浏览器真实 today（当前为 2026-12-07）；同一订单的列表计数与详情徽标可能不一致。 | F9、`backend/app/services/order_query.py:109-122` | F10、`frontend/src/components/orders/orderRules.ts:30-65` | 指标与下钻统一用服务端 `DEMO_TODAY`（A6）；前端徽标的既有偏差不属本单，但验收“同名同数”时需说明。 |
| X5 | issue 说“reschedule or notification metrics”（复数），但四个指标里只有一个 reschedule 指标、没有独立 notification 指标。 | issue #1 | F1 的四指标列表 | 按“与改期/通知记录相关的指标”理解为 Unnotified reschedules（A7）；若原意是两张卡，需要补第二个通知指标，scope 扩大。 |
| X6 | 种子数据 `delivery_window` 全为 null（F11），与“Confirmed appointments 应展示有意义数字”的直觉冲突；WI-001 1.4 又禁止回填历史时段。 | F11、F12 | issue #1（“How many pending deliveries have a confirmed time slot”） | 接受 confirmed=0（A3、Q1-A），或走 Amendment/明确伪造演示数据（Q1-B）。 |
| X7 | 掩码手机号是否算“customer contact details”：列表显示掩码号（F15），issue 说“任何位置不出现”。 | issue #1 | F15、`frontend/src/components/orders/OrderTable.tsx:135-137` | 按“页面 = Workbench”解读（A9）；若指全链路，列表需改，属 scope 扩大。 |

## 5. 未决问题

### 提问议程（本轮 4 题，按影响面排序）

1. **Q1** Confirmed / Date-only 的定义与“种子数据 confirmed=0”的处理——影响四个数字、是否扩 seed、截图证明什么。
2. **Q2** Unnotified reschedule 的计数单位与事件范围——影响该指标数字与下钻谓词。
3. **Q3** 无 audit 权限时隐藏哪些指标、隐藏还是置 0——影响安全行为、布局与可观察角色。
4. **Q4** 数据范围粒度（沿用 own/store/region 还是强制门店）——影响默认 persona 的截图范围与是否改权限。

以下默认值已在 §3 先行采用，Contract 前需确认或关闭：A2/A3（Q1）、A4（Q2）、A7（Q3）、A1（Q4）。A8/A9（只读与联系方式边界、X1 文档同步）本轮未单独提问，按默认执行；若与预期不符，请在 Contract 前指出。

### Q1 — “Confirmed appointment” 的定义，以及种子数据为 0 怎么办

**为什么问**：F11 显示种子数据没有任何 `delivery_window`，所以按最忠实的定义，演示首屏 confirmed 会是 0；这直接决定四个指标的数字、是否需要动 seed/数据模型（可能触碰 WI-001 1.4 的禁令）。
- **A（推荐）**：confirmed = pending-delivery 中 `delivery_window != null`；date-only = 同 population 有日期且无窗口。接受首屏 confirmed=0，截图如实呈现“没有已确认时段”。风险：0 可能被误读为功能未接通。
- **B**：为部分订单 seed “已确认时段”。风险：与 WI-001 1.4 / exclusion 冲突，需要 Amendment，且改变“历史时段保持未知”的演示叙事。
- **C**：把 confirmed 重新定义为“有日期且非 manual_override”（不是时段）。风险：与 date-only 重叠，指标不再互补，不建议。
- **标记未决**：留给业务负责人/owner 判断。
- 建议 owner：jaden（WI owner，兼业务负责人）。

### Q2 — “Unnotified reschedule” 的计数单位与范围

**为什么问**：F13/F14 决定了“改期”与“已通知”在数据里不是一个事件，选择不同口径会得到不同数字，且下钻过滤的可表达性不同。
- **A（推荐）**：按订单计；pending-delivery 中存在人工改期事件（`DELIVERY_DATE_CHANGED` 或 `manual_override` 且有日期）且没有任何交付窗口通知记录；APS `APS_SYNC` 不计。
- **B**：同上，但所有范围内订单（含已交付）都计。风险：历史已交付订单会抬高数字，但“未通知”对已交付订单意义较弱。
- **C**：只看最近一次改期事件是否被通知（更精确）。风险：实现与下钻谓词更复杂，且需要事件级关联。
- **D**：按事件计而非按订单计。风险：与 issue“rescheduled deliveries”（deliveries=订单）不一致，不建议。
- **标记未决**：留给业务负责人/owner 判断。
- 建议 owner：jaden。

### Q3 — 无 audit 权限时隐藏哪些指标、怎么隐藏

**为什么问**：F6/F7 显示权限键是 `view_audit_trail`，无此权限的只有 Sales Consultant；issue 说“must not see the reschedule or notification metrics”，但四指标里只有一个 reschedule 指标。
- **A（推荐）**：audit 权限 = `view_audit_trail`；只隐藏 “Unnotified reschedules”；服务端省略该字段/计数，前端不渲染该卡。
- **B**：同时隐藏 “Confirmed appointments”（若把“与客户确认”也视为通知相关）。风险：会削弱看板主指标，且与 issue 的“reschedule or notification”措辞不完全吻合。
- **C**：显示为 0 或禁用态并加锁。风险：仍泄露“存在该指标”的信息，与“must not see”不符，不建议。
- **标记未决**：留给业务负责人/owner 判断。
- 建议 owner：jaden（兼安全/合规视角）。

### Q4 — 数据范围粒度

**为什么问**：issue 说“门店或区域”，但 F5 显示默认 persona（Delivery Advisor）是 own-orders；如果强制门店，Workbench 与列表的“同过滤器”对账就需要同时放宽列表权限。
- **A（推荐）**：沿用现有服务端 `visible_orders(identity)`（own/store/region/all）；默认 persona 截图显示本人 72 单；“门店/区域”是具备该范围角色的上限，不是所有角色的下限。
- **B**：Workbench 强制按门店聚合所有角色。风险：own-orders 角色在 Workbench 看到的范围大于其在列表能看到的范围，“详情=列表”要么不成立，要么必须同时改列表权限。
- **C**：Workbench 增加门店/区域选择器，在当前范围内收窄。风险：新增 UI 与状态，超出 issue 的最小要求。
- **标记未决**：留给业务负责人/owner 判断。
- 建议 owner：jaden。

### 本轮未问、按默认假设处理

- A8 只读边界：Workbench 只读，下钻复用既有列表（含既有写操作能力）。若要求下钻也只读，请在 Contract 前指出。
- A9 联系方式边界：Workbench 不显示任何联系方式；下钻列表的掩码手机号属既有页面。若要求全链路隐藏，需改订单列表。
- X1 文档同步：PRD §4.3 / DEMO-CONTRACT §7 / README 的“Workbench 骨架 / 唯一真实路由”表述与本 WI 冲突，Contract 需决定是否同步更新。

本次未发现可交给 sdlc-learn 的重复性 Lesson 候选（`LP-001` 的前端 `tsbuildinfo` 经验已按 experimentation 档记为提示，不重复提出）。

## 6. Coverage Map

| 维度 | 状态 | 结论 / 理由 |
|---|---|---|
| Outcome & value | 有假设 | 目标清楚：回答“交付承诺是否被兑现”，用四个指标 + 可对账截图验收（A11）。量化业务 KPI 与上线时点没有，属演示需求。风险集中在指标口径（Q1/Q2）。 |
| Stakeholder & journey | 已确认 | 主要使用者是 Delivery Advisor / Operations Supervisor / Customer Service / Regional Manager；Sales Consultant 因无 audit 权限看到更少（F5/F6）。无外部消费方；下钻进入既有订单列表/详情。 |
| Scope & behavior | 有假设 | 包含：Workbench 真实看板、四指标、下钻、权限隐藏、服务端范围、只读、无联系方式。排除：改 seed/时间窗回填（除非 Q1-B）、新增页面、写操作、外部集成。异常：0 值、空范围、无权限、数据在两次操作间变化（A6）。 |
| Data & semantics | 未决 | 四个指标的定义与 population 是本次核心风险：confirmed/date-only 依赖 `delivery_window`（种子全空），unnotified 依赖审计+通知语义，at-risk 依赖 `DEMO_TODAY` 与 7 天窗口。Q1/Q2 未答。 |
| Integration & compatibility | 有假设 | 只消费既有 `GET /session`、`GET /orders`（及可能的指标端点）；新增下钻谓词会触及 `GET /orders` 参数或新端点（A10）。QuickFilter 是共享枚举/前端 `Record` 类型（F20），直接加值有兼容成本，倾向新增指标参数而非改枚举。无外部消费方。 |
| Architecture & NFR | 已确认 | 内存存储、260 单、计数为 O(n)，无新依赖、无异步、无 N+1 风险；既有 300–600ms 演示延迟（`docs/DEMO-CONTRACT.md:196`）。本 WI 不新增性能/可用性 acceptance criterion。 |
| Security & compliance | 未决 | 权限隐藏必须服务端做（F7），键是 `view_audit_trail`（F6）；无 audit 权限的角色不能看到改期/通知指标（A7、Q3）。联系方式不出现（A9）。聚合计数在用户自身范围内，不新增 PII。 |
| Operations & SLA | 不适用 | 理由：只读 GET 页面 + 内存演示数据，无持久化、无写状态、无后台任务；回退 = 回滚部署即可完全撤销，无数据迁移；不新增需要值守的东西。既有演示延迟沿用。 |
| Acceptance & rollout | 有假设 | 验收 = 同一 persona/时点下 Workbench 截图 + 四个下钻列表 `total` 对账（A11）；可自动化的部分是“指标计数 = 同谓词列表 total”的测试，视觉部分由 owner 人工确认。演示环境，无灰度/分批。 |
| Constraints & decisions | 未决 | Q1–Q4 待 owner 拍板；X1 文档冲突待 Contract 决定；无外部依赖、无硬性日期。Q 数量（4）本身是收敛信号：核心都在“指标口径 + 权限 + 范围”。 |

状态取值：`已确认` / `有假设` / `未决` / `不适用`
