# Contract v1 不可改写历史

本目录保存 Contract v1 被 AMD-001 / approved Contract v2 supersede 时的原始治理输入，不是当前标准入口。

- `contract.yaml`：v1 的完整冻结快照；`approved_by=jaden`、`approved_at=2026-08-25T17:46:49Z`，状态为 `superseded`。
- `change-scope.yaml`：v1 的具名批准文件级范围完整快照；仅供审计，不构成 v2 写入授权。
- `ledger.md`：Build 基于 v1 形成的原始执行账本，内容未改写。
- `test-plan.yaml`：QA 基于 v1 独立冻结的原始 Test Intent 与 15 pass / 1 fail / 2 blocked 结果，内容未改写；不得作为 v2 QA 结果复用。

当前规范入口是同级目录的 `../../contract.yaml`，其内容与 approved `../../contract-v2.yaml` 一致。Gate 的 v1→v2 决定历史仍由 `../../gates/contract-approval.yml` 只增不减地保存；AMD 原文仍在 `../../amendments/AMD-001.md`。
