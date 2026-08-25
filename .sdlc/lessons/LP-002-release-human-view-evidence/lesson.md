---
id: LP-002
status: rejected
created: 2026-08-25
source_work_item: WI-001
---

# LP-002 — Release Human View 必须消费 Evidence Case 风险证据

<!--
编辑权限：learn 环节拥有本文件。
六阶段闭环：Observe → Classify → Validate → Approve → Publish → Observe again
硬约束：未拿到 gates/lesson-approval.yml（PASS + 具名 approved_by）之前，
不得修改任何模板、清单或 Skill 文件。

一次成功不等于普遍规律。未经验证就固化的"经验"会污染之后所有工作，
而且极难回溯——因为它看起来和真正的规律一模一样。
-->

## 1. Observe — 观察到了什么

**来源证据**：

| 证据 | 引用 |
|---|---|
| 本轮 Release 机械阻断、固定输入与渲染器版本 | `sources/release-blocker.md#机械复现` |
| 已组装的 Release Evidence Case | `sources/evidence-case.md#4-安全与隐私` 至 `#8-监控与支持准备` |
| 固定回归场景与反例 | `sources/release-blocker.md#独立场景` |
| baseline / 被拒候选版确定性结果 | `baseline-results.json`、`candidate-results.json` |
| 具名拒绝与现行精确基线 | `sources/approval-rejection.md` |
| 现行版本三场景复验 | `current-results.json` |
| 发布 / 审批竞态、对象与范围对账 | `sources/race-reconciliation.md` |

**发生了什么**：WI-001 的完整 Release 预检为 `31 PASS / 4 CONCERNS / 0 FAIL`，Evidence Case §4–§8 已完整记录权限触及、两个 QA 债务、browser flaky、截图 4/5、多个未验证边界与未量化监控窗口；旧固定版本的 `render_review.py release` 不读取 `evidence-case.md`，也不读取 `test-plan.yaml#regression_set.results`，生成结果仍为“可以放行 / 没有需要你现在决策的事项”。之后现行版本已经能生成 conditional Human View 并呈现 Evidence Case，但组合反例显示：存在已知例外时，首屏决策列表不会再追加独立的非 pass 回归项。

**为什么值得沉淀**：这不是 VOMS 项目语义，而是通用 Release renderer 的确定性决策材料完整性要求。旧 baseline 会静默忽略全部 Evidence Case；现行版修复了该主缺口，但仍可能把非 pass 回归折叠到详情/KPI 而不进入首屏决策列表。换项目仍成立：每个使用该 renderer 的后续 Release 都需要让不同来源的关注项并存，而不是互相覆盖。

## 2. Classify — 该更新什么

**七类目标**（对应主规格 §16 Classify 的判断维度）：

| target_kind | 落点 | 影响半径 |
|---|---|---|
| `project-doc` | 项目内文档 / `.sdlc/` | 仅本项目 |
| `template` | `sdlc-core/templates/*` | 之后所有同类产物 |
| `checklist` | 某个 reference 里的检查清单 | 之后所有走该清单的环节 |
| `policy` | `config.yaml` 的 `protected_paths` / `data_policy` / `test_policy`，或 `redlines.md` | 之后所有工作的边界 |
| `eval` | `evals/` 下的用例与判据 | 之后所有 Skill 变更的验证基准 |
| `tool` | `sdlc-core/scripts/*` | 之后所有调用该脚本的环节 |
| `skill` | 某个 `SKILL.md` 或 `references/*` | 静默影响每一次执行，最难回溯 |

```yaml
target_kind: tool
target_path: "sdlc-core/scripts/render_review.py"
new_asset: false
target_version: null
adoption_scope: all
```

Classify 结论仍为现有 `tool`、全局采用；但当前没有可请求批准的版本对象。第一次批准对象 `sha256:a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25` 已过期，候选 `sha256:4942543f20767548583d8525fe66be4571437e397a1c8ad080b42499b8a93ba8` 已被具名拒绝。复验基线固定为源提交 `634e5e9f1dc79510993a2d3e38219fea52886c7d`、文件 `sha256:e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`、Enact Skill `sdlc-core/649a5ba1-0eff-4d11-a857-791107b2fcc3`；它因组合断言失败而未被提升为新的 `target_version`。

**变更摘要**：需要沉淀的规则是：Release 首屏决策材料必须同时消费已知例外与 `regression_set` 非 pass，二者不得互斥；Evidence Case 缺失或 §4–§8 不完整时 fail-closed。审计更正后，互斥分支归属于当前已发布实现，不归属于第一次候选；第一次候选仍因批准对象过期、且不等同于现行资产而被拒。本轮只验证并记录，不修改或覆盖现行资产、Release HTML、Evidence Case 或 Gate。

三条选型提醒：

- baseline 检验：没有候选逻辑时，baseline 已在两个场景稳定 false-pass；确有确定性工具缺口。
- 跨项目检验：缺口取决于通用 Release 产物关系，不依赖 VOMS 技术栈，不能落为 `project-doc`。
- 该判断是文件/字段存在性、固定章节与状态词表的确定性读取，应由 `tool` 承担，不让每次 Release 靠人记住手工比对。

## 3. Validate — 边界在哪里

**适用范围**：所有调用 `sdlc-core/scripts/render_review.py release` 生成 Release Human View 的 full/quick lane；renderer 必须以已组装的 `evidence-case.md` 为风险事实输入，并同时呈报 `test-plan.yaml#regression_set.results` 的非 pass 状态。它只组织判断材料，不替 Release Authority 接受风险或签 Gate。

**反例**：完整 Evidence Case §4–§8 明确无认证/权限/个人数据触及、回归全部 pass、无已知例外，且监控窗口已量化时，renderer 应继续输出“可以放行 / 没有需要你现在决策的事项”，不能因为“存在 Evidence Case”本身制造 CONCERNS。Contract、QA、Explore、Status Human View 也不适用本规则。

| 历史案例 | 应用这条经验会怎样 |
|---|---|
| `WI-RISK-real-release`（真实 WI-001 产物回放，已知例外与两项非 pass 回归同时存在） | 现行版输出 conditional 并原样呈现 §4–§8；已知例外进入首屏决策列表，但两项非 pass 回归未同时进入，组合断言失败 |
| `WI-MISSING-no-evidence-case`（独立缺失输入场景） | 现行版因风险事实输入缺失而不可放行，通过 |
| `WI-CLEAN-no-concerns`（难负例） | 现行版保持 pass 且不制造决策项，通过 |

**Validation 六项**（主规格 §08）——逐项给结论，不适用的写"不适用 + 理由"：

| 检查 | 结论 |
|---|---|
| 结构校验：**改动后的资产**本身格式合法（YAML 可解析 / `check_suite.py` 通过） | 现行文件 SHA-256 精确命中 `e1f32b…`，`python3 -m py_compile` 通过；三场景均可生成 HTML。第一次候选的 5/5 结果仅属历史证据，已因断言不完整而拒绝。 |
| 依赖解析：引用这份资产的地方是否都还成立（`grep -rn` 引用点） | 已核对 `sdlc-core/SKILL.md`、`templates/contract.yaml`、`scripts/sdlc_audit.py`、`references/objects.md` 的引用；CLI、输出文件名与其他 view 不变，无需改第二处资产。 |
| 权限检查：谁有资格批准，以及改动后**谁被允许使用** | `.sdlc/config.yaml#phase_review.learn` 要求 `架构`，角色映射唯一具名真人为 `jaden`；`adoption_scope: all`，批准后所有安装该套件并调用 release renderer 的项目都可使用。 |
| 样例 / 反例：至少一个正例、一个反例 | 风险正例同时含 2 条已知例外与 2 条非 pass 回归；反例为完整干净 Evidence Case；另有 Evidence Case 缺失的 fail-closed 场景。 |
| 场景运行：拿 2–3 个历史 WI 回放 | 同一固定三场景已对现行精确版本运行；没有手改 Release HTML。新增断言只精确检查风险场景里两类关注是否同时进入首屏 `<ol class="decisions">`。 |
| 回归结果：改动前后跑同一组用例，结果对比 | 现行版 `6/7`：compile、conditional、原文证据、已知例外决策项、干净反例、缺失输入均通过；“非 pass 回归与已知例外同时进入决策列表”失败。详见 `current-results.json`。 |

固定回归集仍为原三场景；本次只补足拒绝意见要求的组合判据，没有增加第四个场景。现行目标资产全程只读，未修改或覆盖。

## 4. Approve — 批准

- Gate 文件：不存在；拒绝不生成 `lesson-approval.yml`
- 具名决定：jaden（架构），`2026-08-25`，评论 `01a03ae2-0508-7e01-a2a5-ac5aab0ed9c5`
- 决定：**rejected**
- 被拒批准对象：旧目标 `sha256:a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25` + 候选 `sha256:4942543f20767548583d8525fe66be4571437e397a1c8ad080b42499b8a93ba8`
- 拒绝理由（已更正）：批准对象已过期，旧候选不等同于现行资产，不能直接覆盖。`2026-08-25T21:50:24Z` 的具名审计更正确认“已知例外存在时不追加独立回归关注项”的条件分支属于**现行已发布版本**，不属于旧候选。
- 现行复验结论：`634e5e9…` / `e1f32b…` 为 `6/7`，因此没有新的批准对象，也不重新请求 Lesson Approval。
- 范围对账：当前 Release 的具名决定只覆盖 VOMS / approved Contract v2，落盘为 `publish_scope: task`；LP-002 的 `adoption_scope: all` 没有得到明确肯定，Release 决定不得复用为 Lesson Approval。
- 时序对账：Enact Skill 于 `2026-08-25T21:30:04Z` 发布，LP-002 请求于 `2026-08-25T21:43:02Z` 发出，不能倒签发布前 Gate；仍不存在 `gates/lesson-approval.yml`。
- 重新进入：从 `634e5e9…` / `e1f32b…` 建立最小新候选，同一三场景达到 `7/7`、锁定新候选 hash 后，才可用固定话术请求 jaden（架构）明确批准 `scope: all`。

## 5. Publish — 发布

- 修改的文件：无；现行 `sdlc-core/scripts/render_review.py` 未被本轮修改或覆盖
- 已存在的外部发布版本：源提交 `634e5e9f1dc79510993a2d3e38219fea52886c7d`，文件 SHA-256 `e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`，Enact Skill `649a5ba1-0eff-4d11-a857-791107b2fcc3`，发布时间 `2026-08-25T21:30:04Z`
- LP 发布：未发生；拒绝状态不得事后把已存在资产冒充为经 Lesson Approval 发布
- **采用范围**：未批准

**只有在 §4 拿到有效批准之后才能填这一节。**

### 发布类型

| 类型 | 什么时候用 | 怎么做 |
|---|---|---|
| 新建（`new_asset: true`） | 现有资产里放不下这条经验 | 建文件 + 在上级导航里加入口，否则没人会读到它 |
| 修订（Amend） | 已发布的经验需要调整边界或措辞，**结论仍然成立** | 直接改 + commit 引用原 LP 编号，**不必重开一条 LP** |
| 废弃（Deprecate） | 结论不再成立 | 移除或标注失效，在原 LP 的 §6 记录废弃理由与时间 |

区分 Amend 与新 LP 的判据：**结论变了就是新 LP，只是说得更准确就是 Amend。**
不做这个区分的话，每次微调都要走一遍完整六阶段，成本高到没人愿意维护已发布的经验。

## 6. Observe again — 效果

| 观察时间 | 效果 | 结论 |
|---|---|---|
| 本次现行版组合回放 | 已知例外与非 pass 回归同时存在时，前者进入首屏决策列表，后者只在 KPI / Evidence 详情可见 | 规则仍需修复；当前提案 rejected |
| 后续新候选 | 必须用同一三场景达到 7/7，尤其是两类关注项同时进入决策列表 | 通过后才能建立新批准对象 |
| 竞态对账 | 发布早于审批请求；Release `task` 授权与 Lesson `all` 授权不等价 | 不补 Gate、不回填 LP 发布；等待合格新候选与明确全局批准 |

效果不好可以回滚（恢复旧内容 hash + 在此记录）。**回滚不删 LP 文件**——被推翻的经验和从未存在的经验是两回事，后来人需要知道这条路试过了。

沉淀不是终点，能被推翻才说明这个机制是活的。

同类改动**被撤销两次**，要质疑的就不是这条经验，而是判断这类经验的方式。
