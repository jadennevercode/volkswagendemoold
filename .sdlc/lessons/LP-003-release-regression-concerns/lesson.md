---
id: LP-003
status: observed
created: 2026-08-25
source_work_item: WI-001
---

# LP-003 — Release 决策材料必须并列呈现非 pass 回归

## 1. Observe — 观察到了什么

**来源证据**：

| 证据 | 引用 |
|---|---|
| LP-002 的拒绝、竞态和 diff 归属更正 | `../LP-002-release-human-view-evidence/lesson.md#4-approve--批准`、`../LP-002-release-human-view-evidence/evidence.jsonl` |
| 具名重新进入指令与固定批准对象 | `sources/reentry.md` |
| WI-001 实际 Evidence Case §4–§8 | `sources/evidence-case.md` |
| 同一三场景基线 / 候选结果 | `baseline-results.json`、`candidate-results.json` |
| 编译、套件与 10 Skill 快速校验 | `compile-results.json`、`suite-validation-results.json` |

**发生了什么**：当前已发布 renderer 能把 Evidence Case §4–§8、已知例外、权限触及与未验证边界带入 Release Human View，也能对缺失风险输入 fail-closed；但它只在 `concerns` 为空时追加 `regression_set.results` 的非 pass 项。WI-001 同时存在已知例外和两项非 pass 回归，因此已知例外进入首屏决策材料后，两项独立回归关注被条件分支折叠，固定回放为 `6/7`。

**为什么值得沉淀**：已知例外与回归失败是不同证据源，不能互相充当抑制条件。这个关系由通用 Release renderer 决定，不依赖 VOMS 业务语义；所有使用该工具的项目都需要确定性地看见两类关注项。

## 2. Classify — 该更新什么

```yaml
target_kind: tool
target_path: "sdlc-core/scripts/render_review.py"
new_asset: false
target_version: "634e5e9f1dc79510993a2d3e38219fea52886c7d"
adoption_scope: all
```

- 精确基线：源提交 `634e5e9f1dc79510993a2d3e38219fea52886c7d`；文件 `sha256:e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`。
- 精确候选：`sha256:8ddd45fff9429f6eedc9e011170e06d993df44cf2afdf366c4895b230f541aa6`。
- 唯一变更：删除包围 `for result in regression_non_pass` 的 `if not concerns` 条件；循环体、状态文本、anchor 和其他逻辑不变。见 `candidate.diff`。
- 不变接口：命令、参数、输出路径、HTML 结构、Evidence Case §4–§8、known exceptions、clean pass 与 missing-evidence fail-closed 行为均不变。
- 旧拒绝更正：互斥条件来自现行已发布基线，不是 LP-002 首次候选的新增 diff；LP-002 的 rejected 状态和历史批准对象保持不变。

目标类型为现有 `tool`，不是项目文档、模板、policy 或 skill 文本；采用范围请求 `all`，即批准后所有调用该 Release renderer 的项目。

## 3. Validate — 边界在哪里

**适用范围**：所有调用 `sdlc-core/scripts/render_review.py release` 的 full/quick lane。每个 `regression_set.results` 非 pass 项都必须独立追加 concern，即使 known exceptions 已经产生 concern。renderer 只组织决策材料，不替 Release Authority 接受风险或签 Gate。

**反例**：完整 Evidence Case §4–§8、无已知例外、回归全部 pass 时，输出仍应为 pass 且不制造决策项。Evidence Case 缺失时必须 block；其他 view 不受影响。

| 固定场景 | 候选结果 |
|---|---|
| `WI-RISK-real-release`：已知例外与两项非 pass 同时存在 | conditional；两类关注均进入首屏决策列表；§4–§8 原文保留 |
| `WI-MISSING-no-evidence-case`：缺失 Evidence Case | block；fail-closed 保持 |
| `WI-CLEAN-no-concerns`：完整干净反例 | pass；不制造 concern |

| 检查 | 结论 |
|---|---|
| 结构校验 | 候选与发布文件 Python `compile(..., "exec")` 均通过；源套件官方 `check_suite.py --skills-dir .claude/skills` 为 10 phases / 0 problems；发布后 LP-local suite check `5/5`。 |
| 依赖解析 | 发布后从 Enact 回读 10 个精确 SDLC Skill 包，frontmatter、引用路径与包内 Python 编译均通过；quick validation `10/10`。 |
| 权限检查 | `.sdlc/config.yaml#phase_review.learn` 的具名架构批准人是 jaden；本次明确请求 `adoption_scope: all`，不复用 Release 决定。 |
| 样例 / 反例 | 风险正例、clean 难负例、missing-evidence fail-closed 三场景均固定。 |
| 场景运行 | 同一 `regression.py` 对精确基线与候选运行；候选仅从 LP 工作区注入临时套件，没有写目标资产或手改 HTML。 |
| 回归结果 | 精确基线 `6/7`，唯一失败是非 pass 回归未与 known exceptions 并列；候选 `7/7`。 |

验证证据固定候选哈希为 `8ddd45fff9429f6eedc9e011170e06d993df44cf2afdf366c4895b230f541aa6`。套件检查通过 Enact 读取 10 个精确已发布包，在内存中只替换 core renderer 候选，再校验 frontmatter、引用路径及全部 Python 源；没有修改 Enact Skill。

## 4. Approve — 批准

- Gate 文件：`gates/lesson-approval.yml`，`gate: PASS`；`approved_by: jaden`，显式角色签署 `架构`，从项目根校验 `1 checked / 0 invalid`。
- 具名批准人：jaden（架构），`2026-08-25T22:11:24Z`，评论 `01a03afa-6896-77ef-a4f5-0c442b16343a`。
- 批准对象：候选 `sha256:8ddd45fff9429f6eedc9e011170e06d993df44cf2afdf366c4895b230f541aa6` 从基线 `634e5e9f1dc79510993a2d3e38219fea52886c7d` / `sha256:e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a` 发布到 `sdlc-core/scripts/render_review.py`。
- 生效范围：明确批准 `scope: all`；Gate 的受控 `publish_scope` 记为 `organization`，并保留 `adoption_scope: all`，适用于所有调用该 renderer 的项目。
- 收益：已知例外与非 pass 回归同时进入首屏决策材料，消除确定性遗漏。
- 风险 / 影响半径：所有 Release Human View 的 concern 列表可能增加；同一非 pass 项仍只追加一次，其他 view 和 Release Gate 权限不变。
- 回退：恢复源提交 `634e5e9f1dc79510993a2d3e38219fea52886c7d` 的文件内容 `sha256:e1f32b…`，重新运行同一 `7` 条断言、suite check 与 10 Skill quick validation，并在本 LP 的 Observe again 记录回退。

批准文字精确接受固定三场景 `6/7 → 7/7`、Python compile、suite check `5/5` 与 10 Skill quick validation `10/10`。该批准独立于当前 Release 的 `Release with CONCERNS` 决定。

## 5. Publish — 发布

- 修改的文件：源套件 `.claude/skills/sdlc-core/scripts/render_review.py`；语义目标仍为 `sdlc-core/scripts/render_review.py`，没有第二处资产改动。
- 源 git commit：`f47eae5a2f729cdf6f1e458a9ff820a2ace96b1c`。
- 文件 SHA-256：`8ddd45fff9429f6eedc9e011170e06d993df44cf2afdf366c4895b230f541aa6`，精确等于已批准候选。
- 生效时间：源提交 `2026-08-25T22:19:15Z`；Enact 文件更新 `2026-08-25T22:19:22Z`；Skill 父对象更新 `2026-08-25T22:20:53Z`。
- Enact ref：`sdlc-core/649a5ba1-0eff-4d11-a857-791107b2fcc3`；目标文件 ID `4f278132-e531-4a65-8e16-4f8c99e146cd`。
- **采用范围**：`all`；从此版本起所有调用该 Release renderer 的项目适用。
- 发布后验证：源文件与 Enact 回读文件均为固定三场景 `7/7`；Python compile PASS；源套件 10 phases / 0 problems；Enact suite check `5/5`、10 Skill quick validation `10/10`。详见 `publish-record.json`、`source-results.json`、`source-suite-results.json`、`post-publish-results.json` 与 `post-publish-suite-results.json`。
- Gate 校验更正：首次校验从源套件目录运行，未加载项目角色配置；发布后项目根复核要求显式 `架构` 签署。已依据同一具名批准评论补齐该机械字段并重验通过，批准人、对象、决定时间和 `scope: all` 均未改变；更正见 `evidence.jsonl`。

WI-001 Release Gate、产品代码、外部部署状态和 Release HTML 均未修改。

## 6. Observe again — 效果

| 观察时间 | 效果 | 结论 |
|---|---|---|
| 审批前固定回放 | 基线 `6/7`；候选 `7/7`，§4–§8、fail-closed 和 clean pass 保持 | 候选可进入具名 Lesson Approval |
| `2026-08-25T22:20:53Z` 发布后回放 | Enact 实际文件 `7/7`；known exceptions 与两项非 pass 回归同时进入首屏 decisions；clean / missing-evidence / §4–§8 断言保持 | 已发布并进入观察期 |
| 下一次真实 Release 同时出现两类 concern 时 | 检查是否各只出现一次、是否仍不改变 Release Authority 判断 | 若重复、遗漏或误判则按 §4 回退并提出 Amend / Deprecate |

若发布后出现重复 concern、错误条件放行或 clean 误报，立即按 §4 回退；LP 与证据保留，不删除历史。
