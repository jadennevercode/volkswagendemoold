# LP-003 重新进入依据

## 具名指令

- 决定人：jaden（架构）
- Enact 评论：`01a03aeb-5bac-7a45-93fd-089fd57188e6`
- 日期：`2026-08-25`
- 决定：LP-002 的 `rejected` 历史保持不变，按现有 Lesson 规则建立新的可审批候选；批准前不得修改源套件或 Enact Skill。

## 固定批准对象

- 唯一修改目标：`sdlc-core/scripts/render_review.py`
- 源提交基线：`634e5e9f1dc79510993a2d3e38219fea52886c7d`
- 文件基线：`sha256:e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`
- 规则：每个 `regression_set.results` 非 pass 都追加为独立 concern，不得以 known exceptions 是否为空为条件。
- 保持：Evidence Case §4–§8、fail-closed、干净反例行为。
- 验证：同一固定三场景必须 `7/7`，另跑 Python compile、suite check、10 个 Skill quick validation。
- 批准范围：明确请求 `scope: all`。

## 旧拒绝记录的 diff 归属更正

LP-002 首次候选 `sha256:4942543f…` 因批准对象过期且不等同于现行资产而被拒绝。组合断言中的互斥分支 `if not concerns` 属于当前已发布实现 `sha256:e1f32b…`，不是 LP-002 首次候选新增的 diff。本次候选从该现行精确基线出发，仅删除这一条件，不覆盖或复用旧候选。
