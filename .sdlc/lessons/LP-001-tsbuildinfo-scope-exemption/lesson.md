---
id: LP-001
status: observe
created: 2026-08-25
source_work_item: WI-001
---

# LP-001 — TypeScript 增量构建缓存触发范围误报

## 1. Observe — 观察到了什么

**来源证据**：

| 证据 | 引用 |
|---|---|
| Build 范围停止事件 | `WI-001-delivery-window-notifications/evidence.jsonl#boundary_stop-2026-08-25T18:20:00Z` |
| 本轮边界处置 | `WI-001-delivery-window-notifications/ledger.md#边界事件` |

**发生了什么**：在 `build` 命令类别已获批准、前端源文件均处于 write 白名单时，`tsc -b` 自动生成未跟踪的 `frontend/tsconfig.tsbuildinfo`。`check_scope.py` 没有把它归入 generated artifacts，而按 outside-whitelist 拦截。本轮删除了该纯缓存，没有扩大范围。

**为什么值得沉淀**：TypeScript project references 的生产构建会重复生成 `*.tsbuildinfo`；如果检查器不区分这类可重建缓存与需评审的 lockfile/迁移文件，之后每个同类 Build 都会产生无业务价值的 boundary stop。当前仅登记一次观察，是否修改检查器豁免仍需 sdlc-learn 分类、验证与具名 Lesson Approval。
