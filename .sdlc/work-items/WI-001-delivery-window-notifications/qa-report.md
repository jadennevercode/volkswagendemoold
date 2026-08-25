# QA Report — WI-001 交付时间窗与变更通知

- 对应 contract 版本：2（approved by jaden；当前规范入口）
- Test Intent 冻结时间：2026-08-25T20:07:50Z
- 报告时间：2026-08-25T20:30:56Z；QA 阶段评审：2026-08-25T20:36:47Z `ok`
- 被测 revision：`55ecda6a1d5818090f89e1a84665984516f78e8c`
- 当前规范结论：见下文 `QA Round v2 — AMD-001 后独立全量复验`；17/17 criteria pass、0 product failure、0 blocked。`QA-DEBT-001/002` 与全部未验证边界仍为强制披露项；本报告不作 Release 决定。

## 历史：QA Round v1（已被 AMD-001 / Contract v2 supersede）

以下 v1 报告按原结论保留用于审计，不是当前规范 QA 入口，也不计入 Contract v2 的 17 条验收结论。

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

---

## QA Round v2 — AMD-001 后独立全量复验

- 对应 contract 版本：2（approved by jaden）
- Test Intent 冻结时间：2026-08-25T20:07:50Z
- 报告时间：2026-08-25T20:30:56Z
- 被测 revision：`55ecda6a1d5818090f89e1a84665984516f78e8c`
- 隔离声明：本轮 17 条 Test Intent 只从 approved Contract v2 重新派生；冻结前未读取 v2 实现、Build Evidence、v1 Test Intent 或旧 QA 结果。v1 结论仅作为不可改写历史，不计入本轮结果。

### Test Intent 呈报

17/17 criteria 均有新 Test Intent，`unverifiable=[]`：

| Criterion | Test Intent | 冻结预期摘要 |
|---|---|---|
| 1.1 | TI-V2-001 | startAt/endAt 均带显式 UTC 偏移 |
| 1.2 | TI-V2-002 | 已确定窗口关联门店 IANA 时区 |
| 1.3 | TI-V2-003 | 客户侧 API 返回足以展示窗口的三项数据 |
| 1.4 | TI-V2-004 | 历史旧日期保持“日期已知、时段待定”，不伪造时段 |
| 1.5 | TI-V2-005 | 兼容期内旧日期与新窗口契约并存 |
| 2.1 | TI-V2-006 | 未解除时人工窗口保持权威，APS 不覆盖 |
| 2.2 | TI-V2-007 | 权威真实变化恰好触发一次通知 |
| 2.3 | TI-V2-008 | 通知触发包含原窗口与新窗口 |
| 2.4 | TI-V2-009 | 首次赋值不通知 |
| 2.5 | TI-V2-010 | 规范化 no-op 不通知 |
| 2.6 | TI-V2-011 | 当前进程内重复处理不产生第二次触发 |
| 3.1 | TI-V2-012 | 确定性模拟返回逐渠道、时间、实际内容快照 |
| 3.2 | TI-V2-013 | VOMS 按订单关联并保存逐渠道记录 |
| 3.3 | TI-V2-014 | 授权内部用户在订单详情看到记录 |
| 3.4 | TI-V2-015 | 无 viewAuditTrail 时拒绝并不泄露记录 |
| 3.5 | TI-V2-016 | 更新/删除被拒绝，已存渠道/时间/内容快照不变 |
| 3.6 | TI-V2-017 | retainedUntil 不早于 sentAt 三周年 |

### 工作线一：常规验证

| 执行类别 | 用例 / criteria | 结果 | 原始证据 |
|---|---:|---|---|
| fast | 3 个独立用例 / 7 条 criteria | ✅ 3/3；7/7 criteria pass | `qa-artifacts-v2/qa-fast.xml` |
| integration | 3 个独立用例 / 9 条 criteria | ✅ 3/3；9/9 criteria pass | `qa-artifacts-v2/qa-integration.xml` |
| browser | 1 个独立用例 / 1 条 criterion | ✅ 1/1 pass | `qa-artifacts-v2/qa-browser.xml` |
| 总计 | 7 个独立用例 / 17 条 criteria | ✅ 17 pass / 0 fail / 0 blocked | `test-plan.yaml#results` |

criteria 3.5 只判断当前仓库的 append-only 内容快照；3.6 只判断期限契约。结果不外推为生产跨重启持久化、留存执行/清理、跨重启幂等、真实供应商或 Kafka E2E。500 用户首屏与 99.9% 可用性按 Contract v2 仅作为非阻断发布就绪风险，不计入本轮 17 条 acceptance criteria。

### 回归

| 批次 | 结果 | 说明 |
|---|---|---|
| Backend 全量 | ✅ 113/113 pass | 新增 6 个 QA v2 用例；0 failure |
| Frontend unit | ✅ 25/25 pass | 0 failure |
| Frontend production build | ✅ pass | TypeScript + Vite；92 modules；生成的 `tsconfig.tsbuildinfo` 已清理 |
| 功能性 browser desktop-1440 | ⚠️ flaky（test） | 默认 fullyParallel 首跑共享可变内存服务，出现 13 个超时/状态污染错误；唯一允许的 `--workers=1` 重跑 19/19 pass。按规则不改判 pass。 |
| 截图辅助 browser desktop-1440 | ❌ 4 pass / 1 fail（test） | `screenshots.spec.ts:27` 仍定位旧文案 “Change Delivery Date”；页面实际语义按钮为 Contract v2 的 “Change Delivery Window”。两轮稳定复现；该文件不在 QA 写白名单，未越界修复。 |

### 失败归因与 Flaky

| 用例 | 现象 | 归因 | 后续 |
|---|---|---|---|
| RG-V2-BROWSER | 并行首跑 13 个功能错误，串行重跑 19/19 通过 | test / flaky | 共享内存 demo 的 browser suite 不应 fullyParallel；后续范围批准后固化串行调度。独立 criterion browser 用例本轮稳定 1/1。 |
| RG-V2-SCREENSHOTS | 旧按钮 locator 两轮超时；DOM snapshot 显示 “Change Delivery Window” 按钮存在 | test | 后续范围批准后把截图辅助 locator 更新为当前语义；不修改冻结预期，不开产品 DEF。 |

没有 requirement、design 或 implementation failure；没有产品 DEF/AMD。

### 工作线二：Evidence Assurance

| 检查项 | 结果 | 说明 |
|---|---|---|
| 每条 criterion 都有对应变更或明确的未执行说明 | ✅ pass | Build coverage 原件为 17/17、0 failures；未执行事项明确为无遗漏 criterion，边界项另列。 |
| 变更与 criterion 的映射真实成立（抽查 diff） | ✅ pass | 抽查 1.1/2.1/3.3 的既有实现绑定成立；v2 diff 的 3.5/3.6 只改契约测试，业务实现保持不变，与 Build 声明一致。 |
| 无越界修改（`check_scope.py`） | ✅ pass | 基于 `fac06e3e6f4b558cbbbdbeb8416d4a558618cf47`：1 个业务测试文件、0 violations、0 boundary findings；构建生成的 scope 外 tsbuildinfo 已立即清理后复验。 |
| 无未声明的工具动作 | ✅ pass | Build 事件中的 pytest/npm/browser/scope/coverage 均落在批准的本地 test/build 类别；未见 deploy/push/publish/network-write/db-migrate。 |
| build-evidence 的“未执行事项”与实际一致 | ✅ pass | 生产持久化、外部集成、目标环境 KPI 均未实现且未被宣称完成；Build 未跑生产构建的说明与原件一致，QA 独立构建不追补 Build 历史。 |
| Evidence Event 链条完整，无断点 | ✅ pass | scope approval → file_modified/commit → 6 个 command_run output refs → Build Evidence → jaden Gate PASS → Verifying 状态完整。 |
| 抽验 `output_refs` 原始 trace | ✅ pass | SHA-256 清单 6/6 OK；抽验 backend 107/107、browser 4/4、scope 1/0/0 与 Build coverage 17/17 均与事件 notes 相符。 |

### 结论

- 建议状态：**有条件通过，保持 Verifying，等待 jaden（QA）阶段评审**。
- 产品验收：Contract v2 的 17/17 criteria 独立通过，0 product failure / 0 blocked。
- 条件：保留并显式接受两个 test-only 遗留——功能浏览器批次的共享状态并行 flaky，以及截图辅助 locator 过期；它们不改变 v2 产品 criterion 结果，但不能被静默记为全量回归全绿。
- Release readiness 风险：500 在线首屏、99.9% 可用性、生产持久化/留存执行、真实供应商/Kafka 仍未验证；按 v2 均非本 WI acceptance criterion，Release 必须如实呈报。
- **本报告不做 Release 决定**。QA 阶段评审后才交给 sdlc-release 组装 Evidence Case。

### QA 阶段评审

- 2026-08-25T20:36:47Z，jaden（QA）具名评审：**ok**。
- 接受 Contract v2 独立 QA 结论：17/17 criteria pass、0 product failure、0 blocked；Evidence Assurance 七项通过；backend 113/113、frontend unit 25/25、production build 成功。
- `QA-DEBT-001`：共享内存服务下 fullyParallel 的状态污染 flaky；`QA-DEBT-002`：截图辅助用例仍使用旧按钮 locator。两项均为本次非产品阻塞测试债务，必须进入 Release Evidence Case，且不得把全量 browser/screenshot 回归表述为全绿。
- 500/<1s、99.9%、生产跨重启持久化与留存执行、跨重启幂等、真实供应商/Kafka 均未验证且不属于 approved Contract v2 的本 WI acceptance criteria；Release 必须保留这些非阻断风险与边界，不得外推为已交付能力。
- QA 证据已获阶段评审；WI 保持 `Verifying`。本记录不创建 Release Gate、不作 Release 决定。
