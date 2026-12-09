# Exploration Record — WI-003 Plant schedule conflicts with promised delivery windows

- Work Item: WI-003
- Updated: 2026-12-08
- Lane: full
- Evidence: live run of the application at the business date 2026-08-03, backend code read, screenshots (see `review/screenshots/`).

## 1. Confirmed facts

| # | Fact | Source |
|---|---|---|
| F1 | A plant-schedule (APS) window write is refused when the order's window is manual and the write does not carry `releaseManualOverride`. The caller gets HTTP 422 "The manual delivery window remains authoritative until it is explicitly released." | `backend/app/services/order_service.py:170-173`; reproduced live on SO-2026-001165 |
| F2 | The refusal happens before `audit.record(...)` is called, so no audit entry, notification record or conflict record is written. After the refused push the order still had 6 audit entries and the same window; the Audit Trail tab shows nothing about it. | `order_service.py:170-190`; `review/screenshots/current-audit-trail.png` |
| F3 | The only trace is the 422 returned to the caller (the APS integration). Whether the real nightly job logs or retries it is outside this repository. | `backend/app/api/orders.py:41-57` |
| F4 | The protection applies only to windows written with source MANUAL (`manual_override = source == "MANUAL"`). All 8 seeded confirmed windows are APS-sourced with `manualOverride=false`, so today an APS push replaces them without objection, writes an `APS_SYNC` audit entry and sends a change notice. | `backend/app/repositories/order_repo.py:98`; API query of the 8 confirmed orders |
| F5 | The APS write carries a delivery window (start, end, timezone). It carries no separate "car reaches the store" date. The order's `estimatedArrivalDate` is never updated by a window write. | `ChangeDeliveryWindowRequest` in `backend/app/domain/models.py:320-328`; `apply_delivery_window` |
| F6 | A real change to an existing window sends one notice on two channels (EMAIL and SMS) with text "Order … delivery window changed from … to …", stored as immutable records visible on the Notification Records tab to roles with audit permission. A first window assignment or an identical re-send sends nothing. | `backend/app/services/notification_service.py`; `order_service.py:176-203`; `NotificationRecordsTab.tsx` |
| F7 | Changing a window requires a reason from five fixed values (Production Reschedule, Logistics Delay, Customs Hold, Customer Request, Dealer Adjustment) and an optional remark. | `GET /api/dictionaries` (`changeReasons`); `ChangeDeliveryDateDialog.tsx` |
| F8 | Workbench shows four delivery tiles built from one shared rule set: Confirmed appointments, Date-only bookings, At-risk / overdue, Unnotified reschedules. Each tile drills into the order list. At the first look: 8, 35, 9 (5 overdue, 4 at risk), 5. There is no conflict tile, and no age or backlog measure. | `delivery_dashboard.py`; `current-workbench.png` |
| F9 | Roles: Delivery Advisor (own orders, can change windows), Delivery Operations Supervisor (own store, all permissions), Regional Manager (own region, read-only, cannot change windows). There is no role called "store manager". | `backend/app/domain/permissions.py:60-95` |
| F10 | The nightly APS run is a full sync that re-sends current values for every order. | `KNOWN-LIMITATIONS.md` L5, `backend/app/seed/history.py:149` (PRD §7.2 R2) |
| F11 | The Saturday Pudong case can be reproduced: advisor Zhang Li sets Sat 15 Aug 10:00–12:00 on in-transit order SO-2026-001165 (badge MANUAL OVERRIDE); an APS push for Mon 17 Aug is refused; the order keeps showing Saturday and the Unnotified tile stays at 5. | live run, `current-delivery-window.png`, `current-audit-trail.png` |

## 2. Clarifications (from intake, owner jaden, 2026-12-08)

| # | Question | Conclusion | Effect |
|---|---|---|---|
| C1 | What counts as a conflict | The plant date puts the car at the store later than the day before the window starts (Saturday 10:00 needs the car by Friday). | Rule is date-based in the store's timezone, relative to the window start. |
| C2 | Who sees it | The advisor who agreed the window owns it; the store manager sees all and can hand a conflict to someone else. | Needs an owner on each conflict. |
| C3 | Urgency | Sort by time left; flag inside 48 h; unmissable inside 24 h. | Sorting and two thresholds. |
| C4 | Plant date moves again | A different date reopens the conflict; the same date does not. | Needs the last-seen plant date on the conflict. |
| C5 | Keep the promise | Reason list (expedited / customer accepts later delivery / plant date wrong) plus "Other" with a mandatory note. | Validation rule. |
| C6 | Old in the backlog | Count in working days; more than one working day stands out. | Needs a working-day calendar (see Q5). |

## 3. Assumptions

| # | Assumption | Basis | If wrong |
|---|---|---|---|
| A1 | "Customer-agreed window" means a window written with source MANUAL. | The only protected state in code (F4). | If APS-sourced windows also count, most seeded windows become candidates and the 8 confirmed orders are the wrong sample. |
| A2 | The nightly full sync will re-present every conflicting plant date the first night after release, so no back-fill is needed. | F10 | If it does not, conflicts hidden before release stay hidden until the plant changes the date again. |
| A3 | The plant's "car at store" date can be derived from the pushed window or supplied beside it. | F5 is silent on this. | If APS cannot send it, an integration change is needed and would fall under "changing the plant schedule" or a new interface; needs explicit approval. |
| A4 | Orders already at the store, delivered or cancelled cannot be in conflict. | Window changes are blocked once an order is read-only (`is_read_only`). | A late push for an arrived car would raise noise. |
| A5 | Customers receive the same notice whichever way a window is changed. | F6 | Wording or channel could differ for a conflict-driven move. |

## 4. Conflicts between sources

| # | Conflict | Source A | Source B | Handling |
|---|---|---|---|---|
| X1 | The request says plant updates are "turned away" for windows "we promised", but all seeded windows are unprotected and accepted silently. | Request VGCS-38 | F4 | Demo data does not show the problem on its own; a manual window must be created first (done for F11). Owner to confirm A1. |
| X2 | The request names a "store manager"; the system has no such role. | Request | F9 | Open as Q4. |

## 5. Open questions (decisions for the business owner)

| # | Question | Why it matters | Owner |
|---|---|---|---|
| Q1 | Which date is "the plant date" compared to the window? (the pushed window start, or an arrival date the plant sends) | Without it C1 cannot be applied (F5, A3). | jaden |
| Q2 | Which windows count as customer-agreed? | A1 | jaden |
| Q3 | Should every refused push be kept as a record, and appear in the order history? | F2 | jaden |
| Q4 | Who is the "store manager" in VOMS terms? | F9, C2 | jaden |
| Q5 | Which calendar defines working days for the backlog age? | C6 | jaden |
| Q6 | Moving the customer: reuse today's notice and reason list unchanged? And does keeping the promise notify anyone? | F6, F7 | jaden |
| Q7 | Where do advisors see conflicts each morning? | F8 | jaden |

## 6. Coverage Map

| Dimension | Status | Conclusion |
|---|---|---|
| Outcome & value | Confirmed | No customer arrives for a window the plant had ruled out; advisors drop side spreadsheets. Not measured today: no data on how often (not checked). |
| Stakeholder & journey | Confirmed | Advisor (own orders), supervisor (store), regional manager (read-only), customer (notice). Journey walked in the findings page. |
| Scope & behavior | Assumed | Detect, decide (move / keep), backlog, history. Out: changing the plant schedule, automatic moves. A1 open. |
| Data & semantics | Open | Q1, Q2, Q5. |
| Integration & compatibility | Assumed | Existing window endpoint, notice service and APS write reused; A3 open. |
| Architecture & NFR | Not applicable at this stage | Left to Contract. |
| Security & compliance | Confirmed | Audit and notification data already limited to roles with audit permission; conflict data should follow the same rule. |
| Operations & SLA | Open | Thresholds from C3; nightly timing from A2. |
| Acceptance & rollout | Open | Starts with next nightly sync (A2) if owner agrees. |
| Constraints & decisions | Confirmed | V1.0 limitations stay documented; this item changes the window-conflict behavior only. |

## 7. Owner decisions on the open questions (jaden, issue 01a25964, comment 01a25970)

All seven questions in section 5 are closed. Recorded from the human comment, not inferred.

| # | Decision | Effect on scope |
|---|---|---|
| Q1 | Do not change what the plant sends. The start of the plant's new window is treated as the day the car reaches the store. If that day is not at least one day before the customer's window day, it is a conflict. Refine later if the plant sends a real arrival date. | Closes A3: no interface change. Conflict when plant window start date >= customer window start date (store timezone). Example: customer Sat 15 Aug; plant start Fri 14 Aug is fine; Sat 15 Aug or later is a conflict. |
| Q2 | Advisor-set (manual) windows only. Plant-set windows already notify the customer today. | Closes A1. |
| Q3 | Keep every refused update and show it in the order history. The same plant date repeated night after night is one entry, not many. | Entry only when the date differs from the last recorded one. |
| Q4 | Store manager = Delivery Operations Supervisor, who can act and reassign. Regional Manager can look, not act. | No new role. |
| Q5 | Working days are Monday to Friday; holidays later. | Closes C6 calendar. |
| Q6 | Reuse today's customer notice and the five change reasons unchanged. Keeping the promise sends nothing to the customer. | No new notice. |
| Q7 | A Workbench tile that opens the list, like the existing tiles. The tile also states how many conflicts are inside 24 hours. | Tile shows total and inside-24h count. |

Additional requirement (demo evidence, carried to Contract): the working result must be shown on realistic Pudong orders like Zhang Li's, with a handful of conflicts at different urgency levels (not one), so the seed data needs several advisor-set windows with refused plant updates, spread across beyond-48h, inside-48h and inside-24h. Contract must say how seeding respects the documented V1.0 limitations and the deterministic seed.

Still unverified: A2 (the nightly full sync resends every date), A4, A5; how often this happens in production; side-spreadsheet use. Carry A2 and A4 into Contract as stated assumptions.
