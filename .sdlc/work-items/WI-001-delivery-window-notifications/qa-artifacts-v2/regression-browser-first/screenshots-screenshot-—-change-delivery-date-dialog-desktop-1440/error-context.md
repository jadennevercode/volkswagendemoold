# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: screenshots.spec.ts >> screenshot — change delivery date dialog
- Location: tests/e2e/screenshots.spec.ts:25:1

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: /change delivery date/i })

```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e3]:
    - banner [ref=e4]:
      - generic [ref=e5]:
        - button "Collapse sidebar" [ref=e6] [cursor=pointer]
        - link "VOMS — Vehicle Order Management" [ref=e9] [cursor=pointer]:
          - /url: /orders
          - generic [ref=e10]: VOMS
          - generic [ref=e12]: Vehicle Order Management
      - search [ref=e14]:
        - generic [ref=e15]: Search orders
        - generic [ref=e16]:
          - textbox "Search orders" [ref=e19]:
            - /placeholder: Search order no. / customer name / VIN
          - generic [ref=e20]: /
        - paragraph [ref=e21]: Global search is not connected in this demo environment. Use Order Management to query orders.
      - generic [ref=e22]:
        - button "Shanghai Pudong Delivery Center" [ref=e24] [cursor=pointer]
        - button "Notifications, 3 unread" [ref=e30] [cursor=pointer]:
          - generic [ref=e33]: "3"
        - generic "Help" [ref=e35]
        - button "Zhang Li Delivery Advisor" [ref=e40] [cursor=pointer]:
          - generic [ref=e41]: ZL
          - generic [ref=e42]:
            - generic [ref=e43]: Zhang Li
            - generic [ref=e44]: Delivery Advisor
    - complementary [ref=e47]:
      - navigation "Main navigation" [ref=e48]:
        - list [ref=e49]:
          - listitem [ref=e50]:
            - link "Workbench" [ref=e51] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=e55]:
            - button "Leads & Opportunities" [ref=e56] [cursor=pointer]
          - listitem [ref=e62]:
            - button "Sales Orders" [expanded] [ref=e63] [cursor=pointer]
            - list [ref=e69]:
              - listitem [ref=e70]:
                - link "Order Management" [ref=e71] [cursor=pointer]:
                  - /url: /orders
              - listitem [ref=e74]:
                - generic [ref=e76]:
                  - generic [ref=e77]: Order Approval
                  - generic [ref=e78]: "12"
              - listitem [ref=e79]:
                - generic [ref=e80]: Changes & Refunds
              - listitem [ref=e83]:
                - generic [ref=e84]: Order Templates
          - listitem [ref=e87]:
            - button "Customer Management" [ref=e88] [cursor=pointer]
          - listitem [ref=e94]:
            - button "Vehicles & Inventory" [ref=e95] [cursor=pointer]
          - listitem [ref=e101]:
            - button "Delivery Management 8" [ref=e102] [cursor=pointer]:
              - generic [ref=e105]: Delivery Management
              - generic [ref=e106]: "8"
          - listitem [ref=e109]:
            - button "Finance & Payments" [ref=e110] [cursor=pointer]
          - listitem [ref=e116]:
            - button "After-Sales & Service 5" [ref=e117] [cursor=pointer]:
              - generic [ref=e120]: After-Sales & Service
              - generic [ref=e121]: "5"
          - listitem [ref=e124]:
            - button "Marketing & Campaigns" [ref=e125] [cursor=pointer]
          - listitem [ref=e131]:
            - button "Notification Center" [ref=e132] [cursor=pointer]
          - listitem [ref=e138]:
            - button "Reports & Analytics" [ref=e139] [cursor=pointer]
          - listitem [ref=e145]:
            - button "System Management" [ref=e146] [cursor=pointer]
    - generic [ref=e152]:
      - navigation "Breadcrumb" [ref=e154]:
        - list [ref=e155]:
          - listitem [ref=e156]:
            - link "Home" [ref=e157] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=e158]:
            - generic [ref=e161]: Sales Orders
          - listitem [ref=e162]:
            - link "Order Management" [ref=e165] [cursor=pointer]:
              - /url: /orders
          - listitem [ref=e166]:
            - generic [ref=e169]: SO-2026-000850
      - main [ref=e170]:
        - generic [ref=e171]:
          - link "Back to Order Management" [ref=e172] [cursor=pointer]:
            - /url: /orders
          - generic [ref=e176]:
            - generic [ref=e177]:
              - generic [ref=e178]:
                - heading "SO-2026-000850" [level=1] [ref=e179]
                - generic [ref=e180]: Ready for Delivery
                - generic [ref=e181]: Manual override
              - generic [ref=e184]:
                - generic [ref=e185]:
                  - term [ref=e186]: Customer
                  - definition [ref=e187]: Zhao Mengqi
                - generic [ref=e188]:
                  - term [ref=e189]: Model
                  - definition [ref=e190]: VT-2 Urban · Comfort
                - generic [ref=e191]:
                  - term [ref=e192]: Delivery Advisor
                  - definition [ref=e193]: Zhang Li
                - generic [ref=e194]:
                  - term [ref=e195]: Ordered At
                  - definition [ref=e196]: 2026-06-27 16:54
            - generic [ref=e197]:
              - button "Change Delivery Window" [ref=e198] [cursor=pointer]
              - button "Add Remark" [ref=e201] [cursor=pointer]
              - generic [ref=e205]:
                - button "Print Order" [disabled]
          - generic [ref=e206]:
            - tablist "Order detail sections" [ref=e207]:
              - tab "Basic Information" [selected] [ref=e208] [cursor=pointer]
              - tab "Vehicle Configuration" [ref=e209] [cursor=pointer]
              - tab "Payment Information" [ref=e210] [cursor=pointer]
              - tab "Delivery Information" [ref=e211] [cursor=pointer]
              - tab "Notification Records" [ref=e212] [cursor=pointer]
              - tab "Audit Trail" [ref=e213] [cursor=pointer]
            - tabpanel "Basic Information" [ref=e214]:
              - generic [ref=e215]:
                - generic [ref=e216]:
                  - heading "Customer" [level=3] [ref=e219]
                  - generic [ref=e221]:
                    - generic [ref=e222]:
                      - term [ref=e223]: Name
                      - definition [ref=e224]: Zhao Mengqi
                    - generic [ref=e225]:
                      - term [ref=e226]: Customer ID
                      - definition [ref=e227]: C-684419
                    - generic [ref=e228]:
                      - term [ref=e229]: Phone
                      - definition [ref=e230]:
                        - generic [ref=e232]:
                          - generic [ref=e233]: 138****1718
                          - button "Reveal full phone number" [ref=e234] [cursor=pointer]
                    - generic [ref=e237]:
                      - term [ref=e238]: ID Document
                      - definition [ref=e239]: National ID
                    - generic [ref=e240]:
                      - term [ref=e241]: ID Number
                      - definition [ref=e242]: 440***********5530
                - generic [ref=e243]:
                  - heading "Order Origin" [level=3] [ref=e246]
                  - generic [ref=e248]:
                    - generic [ref=e249]:
                      - term [ref=e250]: Order Type
                      - definition [ref=e251]: Individual
                    - generic [ref=e252]:
                      - term [ref=e253]: Source Channel
                      - definition [ref=e254]: Mobile App
                    - generic [ref=e255]:
                      - term [ref=e256]: Sales Consultant
                      - definition [ref=e257]: Wu Jiaming
                    - generic [ref=e258]:
                      - term [ref=e259]: Delivery Advisor
                      - definition [ref=e260]: Zhang Li
                    - generic [ref=e261]:
                      - term [ref=e262]: Delivery Store
                      - definition [ref=e263]:
                        - text: Shanghai Pudong Delivery Center
                        - generic [ref=e264]: Shanghai · GMT+8
                - generic [ref=e265]:
                  - heading "Remark" [level=3] [ref=e268]
                  - generic [ref=e269]:
                    - paragraph [ref=e270]: Handover to be filmed for the store's social channel.
                    - paragraph [ref=e271]: Created by Wu Jiaming on 2026-06-27 16:54 · Last updated by Zhang Li on 2026-08-03 20:00
  - status
```

# Test source

```ts
  1  | import { test } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * Captures the demo surfaces for visual review. Not assertions — these exist so
  5  |  * a human can look at what actually ships, at the resolutions the PRD targets.
  6  |  */
  7  | 
  8  | const SHOTS = [
  9  |   { name: 'order-list', path: '/orders' },
  10 |   { name: 'order-detail', path: '/orders/SO-2026-000850' },
  11 |   { name: 'workbench', path: '/workbench' },
  12 | ];
  13 | 
  14 | for (const shot of SHOTS) {
  15 |   test(`screenshot — ${shot.name}`, async ({ page }, testInfo) => {
  16 |     await page.goto(shot.path);
  17 |     await page.waitForLoadState('networkidle');
  18 |     await page.screenshot({
  19 |       path: `screenshots/${shot.name}-${testInfo.project.name}.png`,
  20 |       fullPage: false,
  21 |     });
  22 |   });
  23 | }
  24 | 
  25 | test('screenshot — change delivery date dialog', async ({ page }, testInfo) => {
  26 |   await page.goto('/orders/SO-2026-000850');
> 27 |   await page.getByRole('button', { name: /change delivery date/i }).click();
     |                                                                     ^ Error: locator.click: Test timeout of 30000ms exceeded.
  28 |   await page.getByRole('dialog').waitFor();
  29 |   await page.screenshot({ path: `screenshots/change-date-${testInfo.project.name}.png` });
  30 | });
  31 | 
  32 | test('screenshot — sidebar expanded with placeholder tooltip', async ({ page }, testInfo) => {
  33 |   await page.goto('/orders');
  34 |   await page.locator('[data-nav-module="delivery"]').click();
  35 |   const target = page.locator('[data-nav-parent="delivery"]').first();
  36 |   const box = (await target.boundingBox())!;
  37 |   await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  38 |   await page.getByRole('tooltip').waitFor();
  39 |   await page.screenshot({ path: `screenshots/sidebar-tooltip-${testInfo.project.name}.png` });
  40 | });
  41 | 
```