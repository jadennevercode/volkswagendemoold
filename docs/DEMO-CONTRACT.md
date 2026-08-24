# VOMS Demo — Shared Build Contract

> Binding spec for all implementation work. Source of truth is
> `docs/文档一_VOMS整车销售订单管理系统_产品需求文档_V1.0.md`.
> This file resolves that document into concrete English terminology, API shapes
> and design tokens so that independently-built parts fit together.

**Scope: V1.0 baseline only.** The documented pain points (§10 P1–P5) are
*features of the demo narrative*, not bugs. Do not fix them. See
`KNOWN-LIMITATIONS.md`.

---

## 1. Product language

UI is **English**. Business data is **multi-region** (APAC + Europe).
Never render Chinese in the UI.

---

## 2. Terminology — canonical English

### 2.1 Order status (`orderStatus`)

| Code | English label | Badge tone |
|---|---|---|
| `DRAFT` | Draft | neutral |
| `DEPOSITED` | Deposit Paid | info |
| `LOCKED` | Locked | info |
| `IN_PRODUCTION` | In Production | progress |
| `OFF_LINE` | Off Production Line | progress |
| `IN_TRANSIT` | In Transit | progress |
| `READY_FOR_DELIVERY` | Ready for Delivery | attention |
| `DELIVERED` | Delivered | success |
| `COMPLETED` | Completed | muted-success |
| `CANCELLED` | Cancelled | danger |

### 2.2 Delivery date change reason (`changeReason`)

| Code | English label |
|---|---|
| `PRODUCTION_RESCHEDULE` | Production Reschedule |
| `LOGISTICS_DELAY` | Logistics Delay |
| `CUSTOMS_HOLD` | Customs Hold |
| `CUSTOMER_REQUEST` | Customer Request |
| `DEALER_ADJUST` | Dealer Adjustment |

### 2.3 Other enums

| Field | Codes → labels |
|---|---|
| `orderType` | `INDIVIDUAL` Individual · `CORPORATE` Corporate · `KEY_ACCOUNT` Key Account |
| `sourceChannel` | `STORE` Store · `WEBSITE` Website · `APP` Mobile App · `LIVESTREAM` Livestream · `REFERRAL` Referral |
| `productionStatus` | `NOT_SCHEDULED` Not Scheduled · `SCHEDULED` Scheduled · `IN_PRODUCTION` In Production · `OFF_LINE` Off Production Line |
| `logisticsStatus` | `NOT_SHIPPED` Not Shipped · `IN_TRANSIT` In Transit · `ARRIVED` Arrived at Store |
| `paymentMethod` | `FULL_PAYMENT` Full Payment · `INSTALLMENT` Installment |
| `customerIdType` | `ID_CARD` National ID · `PASSPORT` Passport · `BUSINESS_LICENSE` Business License |
| `paymentType` | `DEPOSIT` Deposit · `BALANCE` Balance · `OTHER` Other |
| `trackingNodeType` | `SCHEDULED` Production Scheduled · `OFF_LINE` Off Production Line · `SHIPPED` Shipped · `ARRIVED` Arrived at Store · `PDI` PDI Completed |
| `operationType` | `ORDER_CREATED` · `STATUS_CHANGED` · `DELIVERY_DATE_CHANGED` · `REMARK_ADDED` · `PAYMENT_RECEIVED` · `VIN_ASSIGNED` · `SENSITIVE_FIELD_VIEWED` · `APS_SYNC` |

### 2.4 Roles

| Code | Label | Order list scope |
|---|---|---|
| `SALES_CONSULTANT` | Sales Consultant | own orders |
| `DELIVERY_ADVISOR` | Delivery Advisor | own orders |
| `CUSTOMER_SERVICE` | Customer Service | all orders in own store |
| `OPERATIONS_SUPERVISOR` | Delivery Operations Supervisor | own store |
| `REGIONAL_MANAGER` | Regional Manager | own region |
| `SYSTEM_ADMIN` | System Administrator | all |

Permission matrix per PRD §2.2 — enforced **server-side in the repository
layer**, never by hiding UI only.

| Permission key | SALES | DELIV | CS | OPS | RM | ADMIN |
|---|---|---|---|---|---|---|
| `viewOrderDetail` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `viewFullPhone` | ✓ | ✓ | ✓ | ✓ | ✕ | ✓ |
| `createOrder` | ✓ | ✕ | ✕ | ✓ | ✕ | ✓ |
| `changeDeliveryDate` | ✕ | ✓ | ✕ | ✓ | ✕ | ✓ |
| `cancelOrder` | ✕ | ✕ | ✕ | ✓ | ✕ | ✓ |
| `addRemark` | ✓ | ✓ | ✓ | ✓ | ✕ | ✓ |
| `exportOrders` | ✕ | ✕ | ✕ | ✓ | ✓ | ✓ |
| `viewAuditTrail` | ✕ | ✓ | ✓ | ✓ | ✓ | ✓ |

**Default demo persona:** `Zhang Li` — Delivery Advisor, Shanghai Pudong
Delivery Center. A role switcher lives in the user menu.

---

## 3. Reference data

### 3.1 Stores (6, multi-region)

| id | name | region | city | tz label (display only) |
|---|---|---|---|---|
| `ST-SHA-01` | Shanghai Pudong Delivery Center | APAC East | Shanghai | GMT+8 |
| `ST-SZX-01` | Shenzhen Nanshan Delivery Center | APAC South | Shenzhen | GMT+8 |
| `ST-SIN-01` | Singapore East Coast Delivery Center | APAC South | Singapore | GMT+8 |
| `ST-MUC-01` | Munich Sendling Delivery Center | EMEA Central | Munich | GMT+1 |
| `ST-HAM-01` | Hamburg Nord Delivery Center | EMEA North | Hamburg | GMT+1 |
| `ST-SYD-01` | Sydney Alexandria Delivery Center | APAC Pacific | Sydney | GMT+10 |

> The timezone column is **display metadata only**. `estimatedDeliveryDate` is a
> naive `YYYY-MM-DD` string with no time and no timezone anywhere in the stack.
> That is PRD §10 P2 and it must remain observable.

### 3.2 Vehicle models (8, fictional but plausible)

`XC-7 Long Range` · `XC-7 Performance AWD` · `XD-3 Performance AWD` ·
`XD-3 Standard` · `XE-5 Executive` · `XE-5 Executive Plus` ·
`VT-2 Urban` · `VT-2 Urban Pro`

Model codes `XC7-LR`, `XC7-PA`, `XD3-PA`, `XD3-ST`, `XE5-EX`, `XE5-EP`,
`VT2-UR`, `VT2-UP`. Each carries exterior/interior colours (with hex swatches),
wheel options, option packages and a list price.

### 3.3 Volume

**260 orders across 6 stores.** `Zhang Li` owns **72** so that the default
persona still pages to page 4 at 20/page while §2.4 scoping stays literal.

---

## 4. API contract

Base URL `http://localhost:8000/api`. Identity carried by header
`X-Demo-Role` (role code). Absent → default persona.

| Method | Path | Purpose |
|---|---|---|
| GET | `/session` | current user, permissions, selectable roles |
| GET | `/dictionaries` | enums + stores + models + advisors for filter controls |
| GET | `/orders` | list, filter, paginate |
| GET | `/orders/{orderNo}` | detail bundle |
| PATCH | `/orders/{orderNo}/delivery-date` | change date (audited) |
| POST | `/orders/{orderNo}/remarks` | add remark (audited) |
| POST | `/orders/{orderNo}/reveal-phone` | unmask phone (audited) |

### 4.1 `GET /orders` query params

`orderNo`, `customerName`, `customerPhone` (last-4 supported),
`modelCodes` (repeatable), `statuses` (repeatable), `storeId`, `advisorId`,
`orderedFrom`, `orderedTo`, `etaFrom`, `etaTo`,
`quickFilter` ∈ `all|pending_delivery|this_week|overdue|mine`,
`page` (1-based), `pageSize` ∈ `20|50|100`, `sortBy`, `sortDir`.

Response:

```jsonc
{
  "items": [ /* OrderListItem */ ],
  "total": 72,
  "page": 1,
  "pageSize": 20,
  "quickFilterCounts": {
    "all": 72, "pending_delivery": 37, "this_week": 6, "overdue": 4, "mine": 72
  }
}
```

`OrderListItem`: `orderNo`, `customerName`, `customerPhoneMasked`,
`modelName`, `configurationName`, `exteriorColorName`, `exteriorColorHex`,
`orderStatus`, `estimatedDeliveryDate`, `dealerName`, `deliveryAdvisor`,
`createdAt`.

### 4.2 `GET /orders/{orderNo}` response

```jsonc
{
  "order":    { /* full Order per PRD §6.1, phone masked */ },
  "payments": [ /* PaymentRecord */ ],
  "logs":     [ /* OperationLog, newest first */ ],
  "trackingNodes": [ /* VehicleTrackingNode, chronological */ ],
  "permissions": { "changeDeliveryDate": true, "addRemark": true, "viewFullPhone": true }
}
```

### 4.3 `PATCH /orders/{orderNo}/delivery-date`

Body `{ "newDate": "2026-09-20", "reason": "LOGISTICS_DELAY", "remark": "..." }`

Rules: `reason` required (PRD §7.2 R4). Rejected with `409` when order is
`DELIVERED`/`COMPLETED`/`CANCELLED` (R5). Sets `manualOverride = true` (R3),
writes an `OperationLog` with `oldValue`/`newValue`, and
**emits no notification of any kind** (R6). Returns the same shape as 4.2.

### 4.4 Errors

`{ "error": { "code": "ORDER_LOCKED_FOR_EDIT", "message": "..." } }` with an
appropriate HTTP status. The UI surfaces these as toasts, never `alert()`.

### 4.5 Latency

Every response is delayed a random **300–600 ms** (PRD §5.3). Disabled when
env `VOMS_NO_LATENCY=1` so E2E stays fast and deterministic.

---

## 5. Design tokens

Defined once in `frontend/src/styles/tokens.css` and mapped into Tailwind.
Never hardcode a hex outside that file.

```
Canvas        #FFFFFF      Surface      #F7F9FC      Surface raised #FFFFFF
Border        #E4E9F0      Border strong #CBD5E4
Navy (brand)  #001E50      Navy soft    #0A2A63
Interactive   #0B5FD0      Interactive hover #0A54B8   Focus ring #0B5FD0 @ 35%
Accent cyan   #00A8E8
Text          #0B1B33      Text muted   #5A6B85       Text faint #8A98AC
Success #0F7B4F  Warning #B4690E  Danger #C0392B  Info #0B5FD0
```

- Type: `Inter` for UI; `JetBrains Mono` for order numbers, VIN, money, dates
  in tables. Both self-hosted, `font-display: swap`, one weight preloaded.
- Layering by **1px borders + surface tone**, not stacked shadows. Shadows are
  reserved for true overlays (modal, dropdown, tooltip, toast).
- Table row height **44px**. Section rhythm is deliberately uneven — filter
  panel is denser than detail panels.
- Animate `transform`/`opacity` only. Respect `prefers-reduced-motion`.
- Breakpoints **1366 / 1440 / 1920** only. PC-first; no mobile layout.

---

## 6. Placeholder behaviour — hard rules (PRD §4.3)

1. Placeholder menu items: `opacity: .45`, `cursor: not-allowed`, **no route
   change**, no href.
2. Tooltip after **400 ms** hover: `This module is not available in the demo environment`.
3. Placeholder **top-level** modules still expand/collapse their children.
4. Badges are preserved everywhere including icon-collapsed mode:
   Order Approval `12`, Delivery Tasks `8`, Service Tickets `5`.
5. **Forbidden:** `alert()`, "coming soon" dialogs, 404s, blank pages,
   Lorem ipsum, obviously fake data such as "Test Customer 001".

---

## 7. Navigation — 12 top-level modules

Single source of truth: `frontend/src/data/navigation.ts`.
Status legend: `live` ★ · `skeleton` ◐ · `placeholder` ○

1. **Workbench** ◐
2. **Leads & Opportunities** ○ — Lead Management · Test Drive Booking · Opportunity Follow-up · Loss Analysis
3. **Sales Orders** ★ — **Order Management ★** · Order Approval `12` ○ · Changes & Refunds ○ · Order Templates ○
4. **Customer Management** ○ — Customer Profiles · Customer Tags · Communication Records · Satisfaction Surveys
5. **Vehicles & Inventory** ○ — In-Stock Vehicles · In-Transit Vehicles · Model Configuration Library · Transfer Management · VIN Matching
6. **Delivery Management** ○ — Delivery Scheduling · Delivery Tasks `8` · PDI Inspection · Delivery Confirmation · Registration & Insurance
7. **Finance & Payments** ○ — Deposit Management · Balance Settlement · Installment Financing · Invoice Management · Financial Reconciliation
8. **After-Sales & Service** ○ — Service Tickets `5` · Maintenance Booking · Warranty & Claims · Roadside Assistance
9. **Marketing & Campaigns** ○ — Campaign Management · Promotions & Incentives · Channel Attribution · Content Assets
10. **Notification Center** ○ — Notification Templates · Sending Rules · Global Send Records · Channel Configuration
11. **Reports & Analytics** ○ — Sales Dashboard · Delivery Achievement Rate · Advisor Performance · Custom Reports
12. **System Management** ○ — Users & Roles · Permission Configuration · Store Management · Data Dictionary · Operation Logs

> PRD §4.2 lists 11 modules but states a total of 12. **Marketing & Campaigns**
> is added to reconcile the count; it is a standard OEM module and keeps the
> stated "12 top-level / 40+ second-level" volume claim true. Total second-level
> items: 48, of which exactly one (Order Management) is a real route.

Only real route: `/orders` → `/orders/:orderNo`.

---

## 8. File ownership during parallel build

| Agent | Owns |
|---|---|
| **A** | `backend/**` |
| **B** | `frontend/src/app/**`, `frontend/src/components/shell/**`, `frontend/src/components/workbench/**`, `frontend/src/pages/WorkbenchPage.tsx` |
| **C** | `frontend/src/components/orders/**`, `frontend/src/pages/OrderListPage.tsx`, `frontend/src/pages/OrderDetailPage.tsx`, `frontend/src/hooks/useOrders.ts` |
| **Lead** | `frontend/src/styles/**`, `frontend/src/components/ui/**`, `frontend/src/lib/**`, `frontend/src/data/**`, configs |

Agents must not edit files outside their column. Need something shared? Ask.
