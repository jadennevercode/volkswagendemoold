# LP-002 发布 / 审批竞态对账

## 已发布对象

- 源套件提交（jaden 具名声明）：`634e5e9f1dc79510993a2d3e38219fea52886c7d`
- Enact Skill：`sdlc-core/649a5ba1-0eff-4d11-a857-791107b2fcc3`
- Enact Skill `updated_at`：`2026-08-25T21:30:04Z`
- Enact 中 `scripts/render_review.py` SHA-256：`e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`
- 本地物化文件 SHA-256：`e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`

Enact Skill 内容与本地物化文件逐字哈希一致；本轮只读核验，没有 refresh、update、import 或目标文件写入。

## 时序

| 时间（UTC） | 事件 | 审计 ref |
|---|---|---|
| `2026-08-25T21:30:04Z` | Enact Skill / renderer 已发布 | `sdlc-core/649a5ba1-0eff-4d11-a857-791107b2fcc3` |
| `2026-08-25T21:31:01Z` | jaden 声明该版本用于当前 Release 重跑 | 评论 `01a03ad5-70c3-702a-92fe-6ee688db96cd` |
| `2026-08-25T21:40:56Z` | jaden 作出当前 WI 的 `Release with CONCERNS` 决定 | 评论 `01a03ade-841f-7148-bcef-4c5155a275bc` |
| `2026-08-25T21:43:02Z` | LP-002 才发出 `scope: all` 的 Lesson Approval 请求 | 评论 `01a03ae0-6ea4-7afe-b500-75ef18cd034d` |
| `2026-08-25T21:44:46Z` | jaden（架构）明确拒绝该 Lesson Approval | 评论 `01a03ae2-0508-7e01-a2a5-ac5aab0ed9c5` |
| `2026-08-25T21:50:24Z` | jaden 更正 diff 归属；拒绝决定继续有效 | 评论 `01a03ae7-2dd5-7681-bcf7-c6882fb48e77` |
| `2026-08-25T21:54:58Z` | jaden 明确要求以后续最小新候选 `7/7` 后再请求 `scope: all` | 评论 `01a03aeb-5bac-7a45-93fd-089fd57188e6` |

发布比 Lesson Approval 请求早 `12m58s`。不能用后续表述倒签发布前 Gate，也不能把已经发生的 Enact 发布记录成经 LP-002 批准的 Publish。

## 批准对象与范围

| 决定 | 对象 | 范围 | 是否覆盖 LP-002 |
|---|---|---|---|
| 当前 Release 使用新版 Human View / `Release with CONCERNS` | VOMS WI-001、approved Contract v2 与当前 Release 证据 | `publish_scope: task` | 否；这是 Release Gate，不是 Lesson Gate |
| LP-002 第一次 Lesson Approval 请求 | 旧目标 `a0e5…`、旧候选 `494254…` | `adoption_scope: all` | 被 jaden 明确 rejected |
| 现行 Enact Skill | `634e5e9…` / `e1f32b…` | 已发布事实，不等于批准 | 无有效 Lesson Gate；三场景为 `6/7` |

结论：没有任何具名肯定同时覆盖现行精确版本、`scope: all` 与 Lesson Approval 语义；`gates/lesson-approval.yml` 必须继续不存在。

## 重新进入条件

基于现行 `634e5e9…` / `e1f32b…` 只在 LP 工作区形成最小新候选，使非 pass regression concerns 无条件与 known-exception concerns 并存；固定三场景达到 `7/7`，锁定新候选 SHA-256，再明确向 jaden（架构）请求 `scope: all` Lesson Approval。批准只能授权后续发布，不能追认 `2026-08-25T21:30:04Z` 已发生的发布。
