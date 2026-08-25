# LP-002 第一次 Lesson Approval 拒绝与现行基线

- 决定评论：`01a03ae2-0508-7e01-a2a5-ac5aab0ed9c5`
- 具名决定人：jaden（架构）
- 决定：rejected
- 被拒目标：`sha256:a0e5a7b143ba4d2a699bd547f4a5cfcec81095c7d887fc4dcfc3609c2ef18f25`
- 被拒候选：`sha256:4942543f20767548583d8525fe66be4571437e397a1c8ad080b42499b8a93ba8`

拒绝保留 LP-002 的 Observe / Classify 结论，但不批准旧版本或候选。`2026-08-25T21:50:24Z`，jaden（架构）更正了第一次拒绝说明中的 diff 归属：在已知例外存在时不把 `regression_set` 非 pass 同时追加到首屏决策列表的条件分支存在于**当前已发布版本**，不是旧候选。原拒绝仍有效，因为旧批准对象已经过期、旧候选不等同于现行资产，不能直接覆盖。

## 现行精确基线

- 源套件提交：`634e5e9f1dc79510993a2d3e38219fea52886c7d`
- `render_review.py` SHA-256：`sha256:e1f32b131dc4fcfba52ceef7e14d37f3835fa6347c3c68ed65d99aa7a7b3850a`
- Enact Skill：`sdlc-core/649a5ba1-0eff-4d11-a857-791107b2fcc3`
- Enact Skill `updated_at`：`2026-08-25T21:30:04Z`

本轮本地哈希复核精确命中；Enact Skill 查询也确认该 ID 为当前 `sdlc-core`。现行目标文件只读，没有修改或覆盖。

## 三场景组合反例

同一固定三场景运行结果为 `6/7`。唯一失败：`WI-RISK-real-release` 同时存在 QA-DEBT-001/002 与 RG-V2-BROWSER / RG-V2-SCREENSHOTS 非 pass 时，首屏 `<ol class="decisions">` 含两条已知例外，但不含两条独立回归关注项。完整机器结果见 `../current-results.json`。

因此当前版本只能作为新候选的精确 baseline，不能作为一个已通过 Validate 的新批准对象。重新请求 `scope: all` 之前，必须从它产生新的最小候选并使同一三场景达到 `7/7`。
