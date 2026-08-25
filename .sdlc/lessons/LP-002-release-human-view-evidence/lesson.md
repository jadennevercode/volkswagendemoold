---
id: LP-002
status: approve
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
| baseline / 候选版确定性结果 | `baseline-results.json`、`candidate-results.json` |

**发生了什么**：WI-001 的完整 Release 预检为 `31 PASS / 4 CONCERNS / 0 FAIL`，Evidence Case §4–§8 已完整记录权限触及、两个 QA 债务、browser flaky、截图 4/5、多个未验证边界与未量化监控窗口；但固定版本的 `render_review.py release` 不读取 `evidence-case.md`，也不读取 `test-plan.yaml#regression_set.results`，生成结果仍为“可以放行 / 没有需要你现在决策的事项”。Release 因禁止手改生成 HTML 而正确停止在人工决定之前。

**为什么值得沉淀**：这不是 VOMS 项目语义，而是通用 Release renderer 的确定性输入缺口。两个独立场景均复现同一根因：风险 Evidence Case 存在时被静默忽略，Evidence Case 缺失时也不阻塞。换项目仍成立；baseline 会犯错，因为当前函数没有读取该文件的代码路径。每个使用该 renderer 的后续 Release 都可能把已组装风险静默降格为“无决策事项”。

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
target_version: "sha256:a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25"
adoption_scope: all
```

目标安装包不含 `.git` 元数据，无法诚实填写不存在的 git commit；因此用当前目标文件 SHA-256 作为不可歧义的批准对象。候选内容版本为 `sha256:4942543f20767548583d8525fe66be4571437e397a1c8ad080b42499b8a93ba8`，发布前必须再次核对旧 hash 精确命中。

**变更摘要**：只修改现有 `render_review.py` 的 `release` 路径：读取并原样转义呈现 Evidence Case §4–§8；从安全/隐私触及、`regression_set` 非 pass、已知例外与未量化监控生成明确风险决策项；Evidence Case 缺失或 §4–§8 不完整时 fail-closed。Contract、QA、Explore、Status renderer 的调用接口与代码路径不改，不修改 Evidence Case 模板、Release HTML 或 Gate。

三条选型提醒：

- baseline 检验：没有候选逻辑时，baseline 已在两个场景稳定 false-pass；确有确定性工具缺口。
- 跨项目检验：缺口取决于通用 Release 产物关系，不依赖 VOMS 技术栈，不能落为 `project-doc`。
- 该判断是文件/字段存在性、固定章节与状态词表的确定性读取，应由 `tool` 承担，不让每次 Release 靠人记住手工比对。

## 3. Validate — 边界在哪里

**适用范围**：所有调用 `sdlc-core/scripts/render_review.py release` 生成 Release Human View 的 full/quick lane；renderer 必须以已组装的 `evidence-case.md` 为风险事实输入，并同时呈报 `test-plan.yaml#regression_set.results` 的非 pass 状态。它只组织判断材料，不替 Release Authority 接受风险或签 Gate。

**反例**：完整 Evidence Case §4–§8 明确无认证/权限/个人数据触及、回归全部 pass、无已知例外，且监控窗口已量化时，renderer 应继续输出“可以放行 / 没有需要你现在决策的事项”，不能因为“存在 Evidence Case”本身制造 CONCERNS。Contract、QA、Explore、Status Human View 也不适用本规则。

| 历史案例 | 应用这条经验会怎样 |
|---|---|
| `WI-RISK-real-release`（真实 WI-001 产物回放） | baseline false-pass 且遗漏风险；候选版输出有条件放行、4 类风险决策项，并原样呈现 §4–§8 |
| `WI-MISSING-no-evidence-case`（独立缺失输入场景） | baseline false-pass；候选版因风险事实输入缺失而不可放行 |
| `WI-CLEAN-no-concerns`（难负例） | baseline 与候选版均保持 pass；候选版不制造决策项 |

**Validation 六项**（主规格 §08）——逐项给结论，不适用的写"不适用 + 理由"：

| 检查 | 结论 |
|---|---|
| 结构校验：**改动后的资产**本身格式合法（YAML 可解析 / `check_suite.py` 通过） | 候选脚本 `compile(..., "exec")` 通过；安装包未携带 `tools/check_suite.py`，已改用该 tool 自身固定样例全跑（5/5）验证。Publish 后对真实目标再次做语法与同组回归。 |
| 依赖解析：引用这份资产的地方是否都还成立（`grep -rn` 引用点） | 已核对 `sdlc-core/SKILL.md`、`templates/contract.yaml`、`scripts/sdlc_audit.py`、`references/objects.md` 的引用；CLI、输出文件名与其他 view 不变，无需改第二处资产。 |
| 权限检查：谁有资格批准，以及改动后**谁被允许使用** | `.sdlc/config.yaml#phase_review.learn` 要求 `架构`，角色映射唯一具名真人为 `jaden`；`adoption_scope: all`，批准后所有安装该套件并调用 release renderer 的项目都可使用。 |
| 样例 / 反例：至少一个正例、一个反例 | 正例：真实风险 Evidence Case、缺失 Evidence Case 两种 false-pass。反例：完整干净 Evidence Case，候选版仍 pass 且 0 决策项。 |
| 场景运行：拿 2–3 个历史 WI 回放 | 固定三场景已运行：真实 WI-001 回放 + 缺失输入场景 + 干净难负例；没有场景依赖手改 Release HTML。 |
| 回归结果：改动前后跑同一组用例，结果对比 | baseline 4/4：复现风险遗漏与缺失输入 false-pass，同时干净场景 pass。候选 5/5：真实风险→conditional 且呈现 §4–§8/非 pass 回归；缺失输入→block；干净场景→pass。详见两个 JSON 结果文件。 |

固定回归集在看到候选效果前已锁定为三场景；候选只在 LP 目录中验证，尚未修改目标资产。

## 4. Approve — 批准

- Gate 文件：尚不存在；等待具名 `lesson-approval`
- 批准人：等待 jaden（架构）显式确认
- **批准的目标版本**：`sha256:a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25`
- **生效范围**：`all`（之后所有调用该 Release renderer 的工作）
- 收益：Release Authority 不再被 false-pass Human View 隐藏已组装风险；Evidence Case 缺失时机械停止。
- 风险：固定章节/短语解析可能误判非标准 Evidence Case；用干净负例、完整性检查和原文呈现限制风险，且不重写证据语义。
- 适用范围确认：只改 Release renderer 的风险呈报；不改变 QA/Contract 判定，不批准 Release，不代签 Gate。

## 5. Publish — 发布

- 修改的文件：等待批准后仅修改 `sdlc-core/scripts/render_review.py`
- git commit：安装包无 `.git`；发布后记录新 SHA-256，并在本项目提交 LP 记录作为审计 ref
- 生效时间：等待批准
- **采用范围**：`all`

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
| 下一次包含 CONCERNS 的 Release 呈报 | 检查 Human View 是否列出与 Evidence Case 对应的风险类别，且 Authority 不需打开原始文件才能识别决策项 | 等待发布后观察 |
| 下一次干净 Release 呈报 | 检查 renderer 是否仍为 pass 且不制造伪风险 | 等待发布后观察 |

效果不好可以回滚（恢复旧内容 hash + 在此记录）。**回滚不删 LP 文件**——被推翻的经验和从未存在的经验是两回事，后来人需要知道这条路试过了。

沉淀不是终点，能被推翻才说明这个机制是活的。

同类改动**被撤销两次**，要质疑的就不是这条经验，而是判断这类经验的方式。
