# VOMS — Vehicle Order Management System

Demo build of a vehicle manufacturer's sales order management platform, at the
**V1.0 baseline** described in
`docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md`.

The product surface is English. The interface is a white console with navy
structure and a single interactive blue.

---

## What this is

A believable enterprise system with **one** genuinely interactive path:

```
Sales Orders → Order Management → Order list → Order detail
```

The other eleven top-level modules exist, expand, carry pending-work badges and
behave like a system someone actually uses — but they do not navigate. That is
deliberate and specified in PRD §4.3.

The demo's argument lives in what the system *cannot* do. Before changing
anything, read **[KNOWN-LIMITATIONS.md](KNOWN-LIMITATIONS.md)** — the missing
delivery window, the absent timezone, the silent date change and the
unprovable notification are the point, not defects.

---

## Running it

Requirements: Node 20+, [uv](https://docs.astral.sh/uv/), Python 3.11+.

```bash
npm install          # root tooling
npm run setup        # frontend deps + backend virtualenv
npm run dev          # API on :8000, web on :5173
```

Open <http://localhost:5173>. Data is generated in memory from a fixed seed at
start-up, so every run shows the same 260 orders.

### Other commands

| Command | Purpose |
|---|---|
| `npm run test:api` | Backend pytest suite with coverage |
| `npm run test:web` | Frontend unit tests |
| `npm run test:e2e` | Playwright, including the PRD §11.3 realism checklist |
| `npm run typecheck` | TypeScript, no emit |
| `npm run build` | Production frontend build |

---

## Layout

```
backend/           FastAPI order service, in-memory store
  app/domain/      enums, models, state machine, permission matrix
  app/seed/        deterministic catalogue and order generator
  app/services/    order operations, masking, audit
  app/repositories/ data access — this is where permission scope is enforced
frontend/          React + Vite + Tailwind single-page app
  src/data/        navigation.ts — the whole information architecture
  src/components/  ui/ primitives · shell/ chrome · orders/ the real screens
  src/styles/      tokens.css — the only place colours are defined
docs/              PRD and the shared build contract
```

---

## Conventions worth knowing

- **Design tokens are law.** Colours, type, spacing and motion live in
  `frontend/src/styles/tokens.css` and are exposed through Tailwind's semantic
  names (`ink`, `line`, `interactive`, `navy`, …). No hex values elsewhere.
- **Navigation has one source.** `frontend/src/data/navigation.ts` drives the
  sidebar, the breadcrumbs and the placeholder behaviour.
- **Data scope is server-side.** The repository layer filters by role and
  ownership before anything is counted or paginated; the UI never hides rows it
  was given.
- **Dates are strings.** `estimatedDeliveryDate` is a naive `YYYY-MM-DD` and is
  rendered verbatim. See L1/L2 in KNOWN-LIMITATIONS.md before touching it.
- **No `alert()`, no "coming soon", no 404s.** Feedback is toasts and inline
  states. PRD §4.3 treats the alternatives as an immediate tell.

The full inter-module agreement — API shapes, enum labels, role matrix,
reference data, placeholder rules — is in
**[docs/DEMO-CONTRACT.md](docs/DEMO-CONTRACT.md)**.
