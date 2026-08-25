# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> §11.3 realism checklist >> 1b — placeholder tooltip appears after the 400ms dwell, positioned on the item
- Location: tests/e2e/realism-checklist.spec.ts:57:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('tooltip')
Expected substring: "This module is not available in the demo environment"
Timeout: 3000ms
Error: element(s) not found

Call log:
  - Expect "toContainText" with timeout 3000ms
  - waiting for getByRole('tooltip')

```

```yaml
- banner:
  - button "Collapse sidebar"
  - link "VOMS — Vehicle Order Management":
    - /url: /orders
    - text: VOMS Vehicle Order Management
  - search:
    - text: Search orders
    - textbox "Search orders":
      - /placeholder: Search order no. / customer name / VIN
    - text: /
    - paragraph: Global search is not connected in this demo environment. Use Order Management to query orders.
  - button "Shanghai Pudong Delivery Center"
  - button "Notifications, 3 unread": "3"
  - button "Zhang Li Delivery Advisor"
- complementary:
  - navigation "Main navigation":
    - list:
      - listitem:
        - link "Workbench":
          - /url: /workbench
      - listitem:
        - button "Leads & Opportunities"
      - listitem:
        - button "Sales Orders" [expanded]
        - list:
          - listitem:
            - link "Order Management":
              - /url: /orders
          - listitem: Order Approval 12
          - listitem: Changes & Refunds
          - listitem: Order Templates
      - listitem:
        - button "Customer Management"
      - listitem:
        - button "Vehicles & Inventory"
      - listitem:
        - button "Delivery Management 8"
      - listitem:
        - button "Finance & Payments"
      - listitem:
        - button "After-Sales & Service 5"
      - listitem:
        - button "Marketing & Campaigns"
      - listitem:
        - button "Notification Center"
      - listitem:
        - button "Reports & Analytics"
      - listitem:
        - button "System Management"
- navigation "Breadcrumb":
  - list:
    - listitem:
      - link "Home":
        - /url: /workbench
    - listitem: Sales Orders
    - listitem: Order Management
- main:
  - heading "Order Management" [level=1]
  - paragraph: 72 orders · own orders · 43 pending delivery · 5 overdue
  - form "Order search":
    - text: Order No.
    - textbox "Order No.":
      - /placeholder: SO-2026-000123
    - paragraph: Partial match supported
    - text: Customer Name
    - textbox "Customer Name":
      - /placeholder: Name
    - text: Customer Phone
    - textbox "Customer Phone":
      - /placeholder: "6721"
    - paragraph: Last 4 digits are enough
    - text: Order Status
    - button "Order status": Any status
    - button "More filters"
    - button "Export" [disabled]
    - button "Reset" [disabled]
    - button "Search"
  - tablist "Saved order views":
    - tab "All (72)" [selected]
    - tab "Pending Delivery (43)"
    - tab "Delivering This Week (10)"
    - tab "Overdue (5)"
    - tab "Mine (72)"
  - tabpanel "All (72)":
    - table:
      - rowgroup:
        - row "Order No. Customer Model & Configuration Status Estimated Delivery Date Delivery Store Delivery Advisor Ordered At Actions":
          - columnheader "Order No."
          - columnheader "Customer"
          - columnheader "Model & Configuration"
          - columnheader "Status"
          - columnheader "Estimated Delivery Date"
          - columnheader "Delivery Store"
          - columnheader "Delivery Advisor"
          - columnheader "Ordered At"
          - columnheader "Actions"
      - rowgroup:
        - row "Order SO-2026-001308, Feng Lanxin":
          - cell "SO-2026-001308":
            - link "SO-2026-001308":
              - /url: /orders/SO-2026-001308
          - cell "Feng Lanxin ····3236"
          - 'cell "Exterior colour: Storm Grey XD-3 Standard Essential"': XD-3 Standard Essential
          - cell "Deposit Paid"
          - cell "—"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-08-02 15:27"
          - cell "Open details for SO-2026-001308 Add a remark to SO-2026-001308":
            - button "Open details for SO-2026-001308": Details
            - button "Add a remark to SO-2026-001308": Remark
        - row "Order SO-2026-001246, Feng Lanxin":
          - cell "SO-2026-001246":
            - link "SO-2026-001246":
              - /url: /orders/SO-2026-001246
          - cell "Feng Lanxin ····0468"
          - 'cell "Exterior colour: Dune Beige VT-2 Urban Essential"': VT-2 Urban Essential
          - cell "Locked"
          - cell "2026-09-07"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-29 18:00"
          - cell "Open details for SO-2026-001246 Add a remark to SO-2026-001246":
            - button "Open details for SO-2026-001246": Details
            - button "Add a remark to SO-2026-001246": Remark
        - row "Order SO-2026-001253, Xie Lingfei":
          - cell "SO-2026-001253":
            - link "SO-2026-001253":
              - /url: /orders/SO-2026-001253
          - cell "Xie Lingfei ····4482"
          - 'cell "Exterior colour: Atlantic Blue XC-7 Long Range Style"': XC-7 Long Range Style
          - cell "In Production"
          - cell "2026-09-19"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-29 11:00"
          - cell "Open details for SO-2026-001253 Add a remark to SO-2026-001253":
            - button "Open details for SO-2026-001253": Details
            - button "Add a remark to SO-2026-001253": Remark
        - row "Order SO-2026-001227, Deng Shuhang":
          - cell "SO-2026-001227":
            - link "SO-2026-001227":
              - /url: /orders/SO-2026-001227
          - cell "Deng Shuhang ····4210"
          - 'cell "Exterior colour: Storm Grey XC-7 Long Range Launch Edition"': XC-7 Long Range Launch Edition
          - cell "Locked"
          - cell "2026-10-01"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-28 19:40"
          - cell "Open details for SO-2026-001227 Add a remark to SO-2026-001227":
            - button "Open details for SO-2026-001227": Details
            - button "Add a remark to SO-2026-001227": Remark
        - row "Order SO-2026-001234, Fang Junhui":
          - cell "SO-2026-001234":
            - link "SO-2026-001234":
              - /url: /orders/SO-2026-001234
          - cell "Fang Junhui ····4400"
          - 'cell "Exterior colour: Storm Grey XE-5 Executive Business Plus"': XE-5 Executive Business Plus
          - cell "Locked"
          - cell "2026-09-20"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-28 16:44"
          - cell "Open details for SO-2026-001234 Add a remark to SO-2026-001234":
            - button "Open details for SO-2026-001234": Details
            - button "Add a remark to SO-2026-001234": Remark
        - row "Order SO-2026-001242, Ma Tianyou":
          - cell "SO-2026-001242":
            - link "SO-2026-001242":
              - /url: /orders/SO-2026-001242
          - cell "Ma Tianyou ····4424"
          - 'cell "Exterior colour: Moonstone Silver VT-2 Urban Comfort"': VT-2 Urban Comfort
          - cell "In Production"
          - cell "2026-09-25"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-28 09:31"
          - cell "Open details for SO-2026-001242 Add a remark to SO-2026-001242":
            - button "Open details for SO-2026-001242": Details
            - button "Add a remark to SO-2026-001242": Remark
        - row "Order SO-2026-001199, He Jingwen":
          - cell "SO-2026-001199":
            - link "SO-2026-001199":
              - /url: /orders/SO-2026-001199
          - cell "He Jingwen ····5795"
          - 'cell "Exterior colour: Sage Green XC-7 Long Range Comfort"': XC-7 Long Range Comfort
          - cell "Off Production Line"
          - cell "2026-08-24"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-24 16:26"
          - cell "Open details for SO-2026-001199 Add a remark to SO-2026-001199":
            - button "Open details for SO-2026-001199": Details
            - button "Add a remark to SO-2026-001199": Remark
        - row "Order SO-2026-001177, Sun Peiqi":
          - cell "SO-2026-001177":
            - link "SO-2026-001177":
              - /url: /orders/SO-2026-001177
          - cell "Sun Peiqi ····3778"
          - 'cell "Exterior colour: Obsidian Black XC-7 Performance AWD Launch Edition"': XC-7 Performance AWD Launch Edition
          - cell "Deposit Paid"
          - cell "—"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-23 13:46"
          - cell "Open details for SO-2026-001177 Add a remark to SO-2026-001177":
            - button "Open details for SO-2026-001177": Details
            - button "Add a remark to SO-2026-001177": Remark
        - row "Order SO-2026-001164, Cao Yuxuan":
          - cell "SO-2026-001164":
            - link "SO-2026-001164":
              - /url: /orders/SO-2026-001164
          - cell "Cao Yuxuan ····1524"
          - 'cell "Exterior colour: Glacier White XC-7 Long Range Comfort"': XC-7 Long Range Comfort
          - cell "Locked"
          - cell "2026-09-12"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-21 15:53"
          - cell "Open details for SO-2026-001164 Add a remark to SO-2026-001164":
            - button "Open details for SO-2026-001164": Details
            - button "Add a remark to SO-2026-001164": Remark
        - row "Order SO-2026-001165, Li Xiuying":
          - cell "SO-2026-001165":
            - link "SO-2026-001165":
              - /url: /orders/SO-2026-001165
          - cell "Li Xiuying ····5303"
          - 'cell "Exterior colour: Glacier White XE-5 Executive Business Plus"': XE-5 Executive Business Plus
          - cell "In Transit"
          - cell "2026-08-19"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-21 14:30"
          - cell "Open details for SO-2026-001165 Add a remark to SO-2026-001165":
            - button "Open details for SO-2026-001165": Details
            - button "Add a remark to SO-2026-001165": Remark
        - row "Order SO-2026-001155, Luo Chenxi":
          - cell "SO-2026-001155":
            - link "SO-2026-001155":
              - /url: /orders/SO-2026-001155
          - cell "Luo Chenxi ····9222"
          - 'cell "Exterior colour: Dune Beige VT-2 Urban Pro Comfort"': VT-2 Urban Pro Comfort
          - cell "In Production"
          - cell "2026-09-07"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-20 11:17"
          - cell "Open details for SO-2026-001155 Add a remark to SO-2026-001155":
            - button "Open details for SO-2026-001155": Details
            - button "Add a remark to SO-2026-001155": Remark
        - row "Order SO-2026-001144, Tang Weiqi":
          - cell "SO-2026-001144":
            - link "SO-2026-001144":
              - /url: /orders/SO-2026-001144
          - cell "Tang Weiqi ····6383"
          - 'cell "Exterior colour: Moonstone Silver VT-2 Urban Comfort"': VT-2 Urban Comfort
          - cell "Off Production Line"
          - cell "2026-08-21"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-18 15:02"
          - cell "Open details for SO-2026-001144 Add a remark to SO-2026-001144":
            - button "Open details for SO-2026-001144": Details
            - button "Add a remark to SO-2026-001144": Remark
        - row "Order SO-2026-001109, Huang Bowen":
          - cell "SO-2026-001109":
            - link "SO-2026-001109":
              - /url: /orders/SO-2026-001109
          - cell "Huang Bowen ····1189"
          - 'cell "Exterior colour: Sage Green VT-2 Urban Comfort"': VT-2 Urban Comfort
          - cell "Off Production Line"
          - cell "2026-09-03"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-16 16:23"
          - cell "Open details for SO-2026-001109 Add a remark to SO-2026-001109":
            - button "Open details for SO-2026-001109": Details
            - button "Add a remark to SO-2026-001109": Remark
        - row "Order SO-2026-001065, Hongtu Technology Group":
          - cell "SO-2026-001065":
            - link "SO-2026-001065":
              - /url: /orders/SO-2026-001065
          - cell "Hongtu Technology Group ····8721"
          - 'cell "Exterior colour: Dune Beige VT-2 Urban Essential"': VT-2 Urban Essential
          - cell "In Production"
          - cell "2026-09-07"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-13 15:32"
          - cell "Open details for SO-2026-001065 Add a remark to SO-2026-001065":
            - button "Open details for SO-2026-001065": Details
            - button "Add a remark to SO-2026-001065": Remark
        - row "Order SO-2026-001052, Yuanhe Logistics Co., Ltd.":
          - cell "SO-2026-001052":
            - link "SO-2026-001052":
              - /url: /orders/SO-2026-001052
          - cell "Yuanhe Logistics Co., Ltd. ····2756"
          - 'cell "Exterior colour: Sage Green VT-2 Urban Pro Style"': VT-2 Urban Pro Style
          - cell "In Transit"
          - cell "2026-08-07"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-12 09:42"
          - cell "Open details for SO-2026-001052 Add a remark to SO-2026-001052":
            - button "Open details for SO-2026-001052": Details
            - button "Add a remark to SO-2026-001052": Remark
        - row "Order SO-2026-001035, Shen Ruoyu":
          - cell "SO-2026-001035":
            - link "SO-2026-001035":
              - /url: /orders/SO-2026-001035
          - cell "Shen Ruoyu ····0046"
          - 'cell "Exterior colour: Sienna Red XC-7 Performance AWD Style"': XC-7 Performance AWD Style
          - cell "In Production"
          - cell "2026-09-28"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-11 16:49"
          - cell "Open details for SO-2026-001035 Add a remark to SO-2026-001035":
            - button "Open details for SO-2026-001035": Details
            - button "Add a remark to SO-2026-001035": Remark
        - row "Order SO-2026-001023, Luo Chenxi":
          - cell "SO-2026-001023":
            - link "SO-2026-001023":
              - /url: /orders/SO-2026-001023
          - cell "Luo Chenxi ····4957"
          - 'cell "Exterior colour: Sienna Red XC-7 Performance AWD Launch Edition"': XC-7 Performance AWD Launch Edition
          - cell "Off Production Line"
          - cell "2026-08-24"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-10 19:13"
          - cell "Open details for SO-2026-001023 Add a remark to SO-2026-001023":
            - button "Open details for SO-2026-001023": Details
            - button "Add a remark to SO-2026-001023": Remark
        - row "Order SO-2026-000974, Zhou Xinyi":
          - cell "SO-2026-000974":
            - link "SO-2026-000974":
              - /url: /orders/SO-2026-000974
          - cell "Zhou Xinyi ····9170"
          - 'cell "Exterior colour: Glacier White XE-5 Executive Plus Signature"': XE-5 Executive Plus Signature
          - cell "In Transit"
          - cell "2026-08-13"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-07 10:13"
          - cell "Open details for SO-2026-000974 Add a remark to SO-2026-000974":
            - button "Open details for SO-2026-000974": Details
            - button "Add a remark to SO-2026-000974": Remark
        - row "Order SO-2026-000944, Qian Zhiyuan":
          - cell "SO-2026-000944":
            - link "SO-2026-000944":
              - /url: /orders/SO-2026-000944
          - cell "Qian Zhiyuan ····9410"
          - 'cell "Exterior colour: Glacier White VT-2 Urban Pro Style"': VT-2 Urban Pro Style
          - cell "Off Production Line"
          - cell "2026-08-27"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-05 19:20"
          - cell "Open details for SO-2026-000944 Add a remark to SO-2026-000944":
            - button "Open details for SO-2026-000944": Details
            - button "Add a remark to SO-2026-000944": Remark
        - row "Order SO-2026-000949, Xie Lingfei":
          - cell "SO-2026-000949":
            - link "SO-2026-000949":
              - /url: /orders/SO-2026-000949
          - cell "Xie Lingfei ····3939"
          - 'cell "Exterior colour: Sage Green VT-2 Urban Comfort"': VT-2 Urban Comfort
          - cell "In Transit"
          - cell "2026-08-17"
          - cell "Shanghai Pudong Delivery Center"
          - cell "Zhang Li"
          - cell "2026-07-05 18:21"
          - cell "Open details for SO-2026-000949 Add a remark to SO-2026-000949":
            - button "Open details for SO-2026-000949": Details
            - button "Add a remark to SO-2026-000949": Remark
    - paragraph: Showing 1–20 of 72 orders
    - button "Rows per page": 20 / page
    - navigation "Pagination":
      - button "Previous page" [disabled]
      - button "Page 1": "1"
      - button "Page 2": "2"
      - button "Page 3": "3"
      - button "Page 4": "4"
      - button "Next page"
- status
- tooltip "This module is not available in the demo environment"
```

# Test source

```ts
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | 
  3   | /**
  4   |  * PRD §11.3 — the realism checklist, as assertions.
  5   |  *
  6   |  * Every item in that list is something a viewer notices within seconds if it
  7   |  * is wrong. Human spot-checking misses them precisely because they are boring,
  8   |  * so each one is graded here instead.
  9   |  */
  10  | 
  11  | const PLACEHOLDER_TOOLTIP = 'This module is not available in the demo environment';
  12  | 
  13  | /** Fails the test on any console error, including ones nobody looked at. */
  14  | async function guardConsole(page: Page): Promise<string[]> {
  15  |   const errors: string[] = [];
  16  |   page.on('console', (message) => {
  17  |     if (message.type() !== 'error') return;
  18  |     // React Router emits future-flag advisories that are not defects.
  19  |     if (message.text().includes('React Router Future Flag')) return;
  20  |     errors.push(message.text());
  21  |   });
  22  |   page.on('pageerror', (error) => errors.push(String(error)));
  23  |   return errors;
  24  | }
  25  | 
  26  | test.describe('§11.3 realism checklist', () => {
  27  |   test('1 — twelve modules render, placeholders are greyed and inert', async ({ page }) => {
  28  |     await page.goto('/orders');
  29  |     const nav = page.getByRole('navigation').first();
  30  | 
  31  |     const moduleHeaders = nav.locator('[data-nav-module]');
  32  |     await expect(moduleHeaders).toHaveCount(12);
  33  | 
  34  |     // Children only exist in the DOM while their module is expanded, so open
  35  |     // every module before counting.
  36  |     const headerCount = await moduleHeaders.count();
  37  |     for (let index = 0; index < headerCount; index += 1) {
  38  |       const header = moduleHeaders.nth(index);
  39  |       if ((await header.getAttribute('aria-expanded')) === 'false') await header.click();
  40  |     }
  41  | 
  42  |     const placeholders = nav.locator('[data-nav-status="placeholder"]');
  43  |     // 48 second-level items, exactly one of which is real.
  44  |     expect(await placeholders.count()).toBe(47);
  45  | 
  46  |     // No placeholder may be a link or carry an href — that is the tell.
  47  |     await expect(nav.locator('[data-nav-status="placeholder"] a')).toHaveCount(0);
  48  |     await expect(nav.locator('a[data-nav-status="placeholder"]')).toHaveCount(0);
  49  |     await expect(nav.locator('[data-nav-status="placeholder"][href]')).toHaveCount(0);
  50  | 
  51  |     const sample = placeholders.first();
  52  |     await expect(sample).toHaveCSS('cursor', 'not-allowed');
  53  |     const opacity = await sample.evaluate((node) => Number(getComputedStyle(node).opacity));
  54  |     expect(opacity).toBeLessThanOrEqual(0.5);
  55  |   });
  56  | 
  57  |   test('1b — placeholder tooltip appears after the 400ms dwell, positioned on the item', async ({
  58  |     page,
  59  |   }) => {
  60  |     await page.goto('/orders');
  61  |     const target = page.locator('[data-nav-status="placeholder"]').first();
  62  | 
  63  |     // Drive the pointer directly and time it here. `hover()` performs
  64  |     // scroll-into-view and actionability checks first, so part of the dwell can
  65  |     // elapse before it returns — which makes "assert nothing after 150ms" race
  66  |     // the harness rather than test the component.
  67  |     const box = (await target.boundingBox())!;
  68  |     await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  69  |     const startedAt = Date.now();
  70  | 
  71  |     const tooltip = page.getByRole('tooltip');
> 72  |     await expect(tooltip).toContainText(PLACEHOLDER_TOOLTIP, { timeout: 3000 });
      |                           ^ Error: expect(locator).toContainText(expected) failed
  73  |     const dwell = Date.now() - startedAt;
  74  | 
  75  |     // The pause is what makes the tooltip feel native rather than twitchy.
  76  |     expect(dwell, `tooltip appeared after ${dwell}ms, expected a ~400ms dwell`).toBeGreaterThan(300);
  77  | 
  78  |     // Regression guard: a `display:contents` anchor once pinned every tooltip
  79  |     // to the viewport origin, so it must land beside the item it describes.
  80  |     const tooltipBox = (await tooltip.boundingBox())!;
  81  |     expect(tooltipBox.x).toBeGreaterThan(box.x);
  82  |     expect(Math.abs(tooltipBox.y - box.y)).toBeLessThan(60);
  83  |   });
  84  | 
  85  |   test('2 — placeholder top-level modules still expand their children', async ({ page }) => {
  86  |     await page.goto('/orders');
  87  |     const header = page.locator('[data-nav-module="delivery"]');
  88  |     const children = page.locator('[data-nav-parent="delivery"]');
  89  | 
  90  |     await expect(children).toHaveCount(0);
  91  |     await header.click();
  92  |     await expect(children).toHaveCount(5);
  93  |     await header.click();
  94  |     await expect(children).toHaveCount(0);
  95  |   });
  96  | 
  97  |   test('3 — pending-work badges 12 / 8 / 5 are retained on inert items', async ({ page }) => {
  98  |     await page.goto('/orders');
  99  | 
  100 |     for (const [moduleId, expected] of [
  101 |       ['delivery', '8'],
  102 |       ['aftersales', '5'],
  103 |     ] as const) {
  104 |       await page.locator(`[data-nav-module="${moduleId}"]`).click();
  105 |       await expect(page.locator(`[data-nav-parent="${moduleId}"]`).getByText(expected, { exact: true }).first()).toBeVisible();
  106 |     }
  107 | 
  108 |     // Sales Orders starts expanded, so its badge is already on screen.
  109 |     await expect(
  110 |       page.locator('[data-nav-parent="sales-orders"]').getByText('12', { exact: true }).first(),
  111 |     ).toBeVisible();
  112 |   });
  113 | 
  114 |   test('4 — store switcher, notification bell and user menu all open', async ({ page }) => {
  115 |     await page.goto('/orders');
  116 | 
  117 |     // Each panel is asserted by its contents — the store the user is NOT in,
  118 |     // a real notification, and the role switcher — rather than by a role
  119 |     // attribute, so the test survives a change of popover implementation.
  120 |     await page.getByRole('button', { name: /delivery center/i }).click();
  121 |     await expect(page.getByText(/munich sendling/i).first()).toBeVisible();
  122 |     await page.keyboard.press('Escape');
  123 | 
  124 |     await page.getByRole('button', { name: /notifications, \d+ unread/i }).click();
  125 |     await expect(page.getByText(/notification/i).first()).toBeVisible();
  126 |     const bellPanelText = await page.locator('body').innerText();
  127 |     expect(bellPanelText.length).toBeGreaterThan(0);
  128 |     await page.keyboard.press('Escape');
  129 | 
  130 |     await page.getByRole('button', { name: /zhang li/i }).click();
  131 |     await expect(page.getByRole('button', { name: /regional manager/i })).toBeVisible();
  132 |   });
  133 | 
  134 |   test('5 — breadcrumbs follow the route and include the order number', async ({ page }) => {
  135 |     await page.goto('/orders');
  136 |     const crumbs = page.locator('[data-testid="breadcrumbs"]');
  137 |     await expect(crumbs).toContainText('Order Management');
  138 | 
  139 |     await page.locator('table tbody tr a').first().click();
  140 |     await expect(page).toHaveURL(/\/orders\/SO-\d{4}-\d{6}/);
  141 |     await expect(crumbs).toContainText(/SO-\d{4}-\d{6}/);
  142 |   });
  143 | 
  144 |   test('6 — sidebar collapses to icon mode and keeps its badges', async ({ page }) => {
  145 |     await page.goto('/orders');
  146 |     const sidebar = page.locator('[data-testid="sidebar"]');
  147 |     const expandedWidth = (await sidebar.boundingBox())!.width;
  148 | 
  149 |     await page.getByRole('button', { name: /collapse|expand sidebar/i }).click();
  150 |     const collapsedWidth = (await sidebar.boundingBox())!.width;
  151 |     expect(collapsedWidth).toBeLessThan(expandedWidth);
  152 |     expect(collapsedWidth).toBeLessThanOrEqual(72);
  153 | 
  154 |     // Badges must survive the collapse — PRD §4.3 calls them the cheapest
  155 |     // signal that the system has real users.
  156 |     await expect(sidebar.locator('[data-badge]').first()).toBeVisible();
  157 |   });
  158 | 
  159 |   test('7 — list paginates and the visible total is at least 60', async ({ page }) => {
  160 |     await page.goto('/orders');
  161 |     await expect(page.locator('table tbody tr').first()).toBeVisible();
  162 | 
  163 |     const summary = page.getByText(/of\s+\d+\s+orders/i).first();
  164 |     const total = Number((await summary.textContent())!.match(/of\s+(\d+)/i)![1]);
  165 |     expect(total).toBeGreaterThanOrEqual(60);
  166 | 
  167 |     await page.getByRole('button', { name: 'Page 4' }).click();
  168 |     await expect(page.locator('table tbody tr').first()).toBeVisible();
  169 |     await expect(page).toHaveURL(/page=4/);
  170 |   });
  171 | 
  172 |   test('8 — all six detail tabs carry real content', async ({ page }) => {
```