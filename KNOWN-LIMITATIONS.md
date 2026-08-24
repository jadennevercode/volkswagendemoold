# Known Limitations — V1.0 Baseline

**These are not bugs. Do not fix them.**

This demo reproduces the VOMS system *as it ran before the V1.1 change*. The
whole point of the walkthrough is that a competent-looking enterprise system
can still fail its users in specific, expensive ways. Every limitation below is
documented in the PRD (§7.2, §8, §10) and is deliberately preserved in code,
marked with `V1.0-LIMITATION` comments at each site.

If you "improve" any of these, the demo loses its argument.

---

## L1 — Delivery date is a single point, with no time of day

`estimatedDeliveryDate` is a bare `YYYY-MM-DD` string. There is no hour, no
minute, no delivery window.

**Consequence shown in the demo:** the customer knows the day but not when to
turn up. They arrive to a closed bay or a queue; the store's reception load
spikes unpredictably.

**Where it lives:** `backend/app/domain/models.py` (typed `str`, not `date`),
`frontend/src/lib/format.ts` (`formatDeliveryDate` returns the raw string).

**Why it's tempting to fix:** every date library wants to parse it.
**Why we don't:** parsing invents precision the V1.0 contract never had.

---

## L2 — No timezone concept anywhere

The date carries no timezone and is never converted. Stores span GMT+1 to
GMT+10, and the store's timezone is displayed as inert metadata only.

**Consequence shown in the demo:** a Munich order and a Sydney order showing
`2026-09-12` do not mean the same instant, and nothing in the system says so.
Cross-region customers see a date that is wrong for them.

**Where it lives:** `backend/app/seed/catalog.py` (timezone is a display label),
the Delivery Information tab (shows the label next to the store, converts
nothing).

---

## L3 — Changing the delivery date notifies nobody

`PATCH /api/orders/{orderNo}/delivery-date` updates the record, sets
`manualOverride`, and writes an audit entry. It emits **no** event, **no**
message, **no** push.

**Consequence shown in the demo:** the delivery advisor must call every affected
customer by hand — the PRD cites 20+ calls a day — and the ones they miss find
out on the day.

**Where it lives:** `backend/app/services/order_service.py`, at the explicit
comment marking PRD §7.2 R6. The change dialog states this plainly to the
operator rather than hiding it.

---

## L4 — There is no way to prove a customer was told

Notification Service exists in V1.0 but is wired only to `OrderConfirmed` and
`VehicleOffLine`, and its send records live in its own internal logs. VOMS has
**no order-level notification history** — no tab, no endpoint, no screen.

**Consequence shown in the demo:** when a customer says "nobody told me", the
service agent has nothing to check. The complaint is settled by paying out,
because the company cannot show otherwise.

**Where it lives:** the absence itself. The Notification Center module is a
placeholder in the sidebar; the order detail has five tabs and none of them is
a notification record. That gap is the exhibit.

---

## L5 — The nightly APS sync overwrites manual edits

APS pushes a full sync each night and overwrites the existing value. A manual
override survives only until the next run.

**Consequence shown in the demo:** advisors stop trusting the field, and start
keeping their real dates in a private spreadsheet.

**Where it lives:** seeded `APS_SYNC` entries appear in the audit trail on some
orders, immediately after a manual `DELIVERY_DATE_CHANGED` — visible evidence of
an edit being clobbered.

---

## Demo boundaries (separate from the above)

These are scope decisions, not narrative flaws:

- **One real path only:** `Sales Orders → Order Management → List → Detail`.
  The other 11 modules are intentionally inert per PRD §4.3.
- **In-memory store.** Data is regenerated deterministically at start-up from a
  fixed seed, so every run of the demo shows the same orders.
- **Role switching without authentication.** The user menu switches identity
  directly. Data scope is still enforced server-side, exactly as the permission
  matrix specifies — only the login step is skipped.
- **PC-only layout,** per PRD §9 (minimum 1366×768).
