# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> §11.3 realism checklist >> 8 — all six detail tabs carry real content
- Location: tests/e2e/realism-checklist.spec.ts:172:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator:  getByRole('tabpanel')
Expected: visible
Received: undefined

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByRole('tabpanel')
  - Protocol error (Runtime.callFunctionOn): Internal server error, session closed.

```

# Page snapshot

```yaml
- generic [ref=e1]:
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
              - generic [ref=e181]:
                - generic [ref=e182]:
                  - term [ref=e183]: Customer
                  - definition [ref=e184]: Zhao Mengqi
                - generic [ref=e185]:
                  - term [ref=e186]: Model
                  - definition [ref=e187]: VT-2 Urban · Comfort
                - generic [ref=e188]:
                  - term [ref=e189]: Delivery Advisor
                  - definition [ref=e190]: Zhang Li
                - generic [ref=e191]:
                  - term [ref=e192]: Ordered At
                  - definition [ref=e193]: 2026-06-27 16:54
            - generic [ref=e194]:
              - button "Change Delivery Window" [ref=e195] [cursor=pointer]
              - button "Add Remark" [ref=e198] [cursor=pointer]
              - generic [ref=e202]:
                - button "Print Order" [disabled]
          - generic [ref=e203]:
            - tablist "Order detail sections" [ref=e204]:
              - tab "Basic Information" [ref=e205] [cursor=pointer]
              - tab "Vehicle Configuration" [ref=e206] [cursor=pointer]
              - tab "Payment Information" [ref=e207] [cursor=pointer]
              - tab "Delivery Information" [active] [selected] [ref=e208] [cursor=pointer]
              - tab "Notification Records" [ref=e209] [cursor=pointer]
              - tab "Audit Trail" [ref=e210] [cursor=pointer]
            - tabpanel "Delivery Information" [ref=e211]:
              - generic [ref=e212]:
                - generic [ref=e213]:
                  - generic [ref=e214]:
                    - heading "Delivery Schedule" [level=3] [ref=e216]
                    - button "Change Window" [ref=e218] [cursor=pointer]
                  - generic [ref=e222]:
                    - generic [ref=e223]:
                      - paragraph [ref=e224]: Delivery Window
                      - paragraph [ref=e225]: 2026-08-06
                      - paragraph [ref=e226]:
                        - text: 6 Aug 2026 · date known, time pending
                        - generic [ref=e227]: · Overdue by 19 days. The estimated delivery date has passed and the order has not been delivered.
                    - generic [ref=e229]:
                      - generic [ref=e230]:
                        - term [ref=e231]: Source
                        - definition [ref=e232]:
                          - text: APS scheduling system
                          - generic [ref=e233]: Pushed by APS and refreshed on the nightly full sync.
                      - generic [ref=e234]:
                        - term [ref=e235]: Delivery Store
                        - definition [ref=e236]:
                          - text: Shanghai Pudong Delivery Center
                          - generic [ref=e237]: Shanghai · GMT+8
                          - generic [ref=e238]: Legacy date retained for compatibility; no historical time is inferred.
                      - generic [ref=e239]:
                        - term [ref=e240]: Actual Delivery
                        - definition [ref=e241]: Not yet delivered
                - generic [ref=e242]:
                  - generic [ref=e243]:
                    - heading "Vehicle & Production" [level=3] [ref=e246]
                    - generic [ref=e248]:
                      - generic [ref=e249]:
                        - term [ref=e250]: VIN
                        - definition [ref=e251]: LSVAU2180S0551914
                      - generic [ref=e252]:
                        - term [ref=e253]: Production Status
                        - definition [ref=e254]: Off Production Line
                      - generic [ref=e255]:
                        - term [ref=e256]: Off-Line Date
                        - definition [ref=e257]: 2026-07-11
                  - generic [ref=e258]:
                    - heading "Logistics" [level=3] [ref=e261]
                    - generic [ref=e263]:
                      - generic [ref=e264]:
                        - term [ref=e265]: Logistics Status
                        - definition [ref=e266]: Arrived at Store
                      - generic [ref=e267]:
                        - term [ref=e268]: Current Location
                        - definition [ref=e269]: Shanghai Pudong Delivery Center
                      - generic [ref=e270]:
                        - term [ref=e271]: Estimated Arrival
                        - definition [ref=e272]: 2026-07-31
                - generic [ref=e273]:
                  - generic [ref=e274]:
                    - heading "Registration & Insurance" [level=3] [ref=e277]
                    - generic [ref=e279]:
                      - generic [ref=e280]:
                        - term [ref=e281]: Licence Plate City
                        - definition [ref=e282]: Shanghai
                      - generic [ref=e283]:
                        - term [ref=e284]: Insurance
                        - definition [ref=e285]:
                          - generic [ref=e286]:
                            - generic [ref=e287]: Purchased
                            - generic [ref=e288]: Ping An
                  - generic [ref=e289]:
                    - generic [ref=e291]:
                      - heading "Tracking Nodes" [level=3] [ref=e292]
                      - paragraph [ref=e293]: 5 recorded
                    - list [ref=e295]:
                      - listitem [ref=e297]:
                        - paragraph [ref=e299]: Off Production Line
                        - paragraph [ref=e300]:
                          - text: 2026-07-11 10:36 · Anting Assembly Plant
                          - generic [ref=e301]: · via VMS
                      - listitem [ref=e302]:
                        - paragraph [ref=e304]: Production Scheduled
                        - paragraph [ref=e305]:
                          - text: 2026-07-11 15:42 · Anting Assembly Plant
                          - generic [ref=e306]: · via APS
                      - listitem [ref=e307]:
                        - paragraph [ref=e309]: Shipped
                        - paragraph [ref=e310]:
                          - text: 2026-07-13 13:13 · Shanghai Pudong Delivery Center
                          - generic [ref=e311]: · via VMS
                      - listitem [ref=e312]:
                        - paragraph [ref=e314]: Arrived at Store
                        - paragraph [ref=e315]:
                          - text: 2026-07-31 17:45 · Shanghai Pudong Delivery Center
                          - generic [ref=e316]: · via VMS
                      - listitem [ref=e317]:
                        - paragraph [ref=e319]: PDI Completed
                        - paragraph [ref=e320]:
                          - text: 2026-08-01 14:42 · Shanghai Pudong Delivery Center
                          - generic [ref=e321]: · via DMS
                - paragraph [ref=e322]:
                  - generic [ref=e325]: A real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records.
  - status
```

# Test source

```ts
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
  173 |     await page.goto('/orders/SO-2026-000850');
  174 | 
  175 |     const tabs = ['Basic Information', 'Vehicle Configuration', 'Payment Information', 'Delivery Information', 'Notification Records', 'Audit Trail'];
  176 |     for (const name of tabs) {
  177 |       await page.getByRole('tab', { name }).click();
  178 |       const panel = page.getByRole('tabpanel');
> 179 |       await expect(panel).toBeVisible();
      |                           ^ Error: expect(locator).toBeVisible() failed
  180 |       // "Real content" means measurably more than a heading.
  181 |       const text = (await panel.innerText()).trim();
  182 |       expect(text.length, `${name} tab looks empty`).toBeGreaterThan(120);
  183 |       await expect(panel).not.toContainText(/lorem ipsum|coming soon|under development/i);
  184 |     }
  185 |   });
  186 | 
  187 |   test('9 — no alert/confirm dialogs exist anywhere on the real path', async ({ page }) => {
  188 |     let dialogFired = false;
  189 |     page.on('dialog', async (dialog) => {
  190 |       dialogFired = true;
  191 |       await dialog.dismiss();
  192 |     });
  193 | 
  194 |     await page.goto('/orders');
  195 |     // Click every placeholder and disabled affordance we can reach.
  196 |     const inert = page.locator('[data-nav-status="placeholder"]');
  197 |     const count = Math.min(await inert.count(), 12);
  198 |     for (let index = 0; index < count; index += 1) {
  199 |       await inert.nth(index).click({ force: true, timeout: 2000 }).catch(() => {});
  200 |     }
  201 |     await page.goto('/orders/SO-2026-000850');
  202 |     await page.getByRole('button', { name: /print order/i }).click({ force: true }).catch(() => {});
  203 | 
  204 |     expect(dialogFired, 'a native alert/confirm dialog was triggered').toBe(false);
  205 |     await expect(page.getByText(/feature (is )?(in|under) development|coming soon/i)).toHaveCount(0);
  206 |   });
  207 | 
  208 |   test('10 — the list shows a loading skeleton before rows arrive', async ({ page }) => {
  209 |     // Hold the response open so the skeleton is observable regardless of speed.
  210 |     await page.route('**/api/orders?*', async (route) => {
  211 |       await new Promise((resolve) => setTimeout(resolve, 600));
  212 |       await route.continue();
  213 |     });
  214 | 
  215 |     await page.goto('/orders');
  216 |     await expect(page.locator('[aria-busy="true"]').first()).toBeVisible();
  217 |     await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 10_000 });
  218 |   });
  219 | 
  220 |   test('11 — customer phone is masked by default', async ({ page }) => {
  221 |     await page.goto('/orders');
  222 |     // The list column shows only the last four digits (PRD §5.1.3), rendered
  223 |     // with leading dots. No full number may appear in the table.
  224 |     const tableText = await page.locator('table tbody').first().innerText();
  225 |     expect(tableText).toMatch(/[·•*]{3,}\d{4}/);
  226 |     expect(tableText, 'a full phone number leaked into the list').not.toMatch(/\b\d{9,}\b/);
  227 | 
  228 |     // The detail page uses the §7.3 mask shape.
  229 |     await page.goto('/orders/SO-2026-000850');
  230 |     await page.getByRole('tab', { name: 'Basic Information' }).click();
  231 |     await expect(page.getByText(/\d{3}\*{4}\d{4}/).first()).toBeVisible();
  232 |   });
  233 | });
  234 | 
  235 | test.describe('V1.1 delivery windows and notification records', () => {
  236 |   test('window dialog requires explicit offsets, IANA zone and reason', async ({ page }) => {
  237 |     await page.goto('/orders/SO-2026-000850');
  238 |     await page.getByRole('button', { name: /change delivery window/i }).click();
  239 | 
  240 |     const dialog = page.getByRole('dialog');
  241 |     await dialog.getByRole('button', { name: /review change/i }).click();
  242 |     await expect(dialog).toContainText(/explicit utc offset/i);
  243 |     await expect(dialog).toContainText(/iana timezone/i);
  244 |     await expect(dialog).toContainText(/change reason is required/i);
  245 |     await expect(dialog.getByRole('button', { name: /confirm change/i })).toHaveCount(0);
  246 |   });
  247 | 
  248 |   test('legacy date stays visible as date known and time pending', async ({ page }) => {
  249 |     await page.goto('/orders/SO-2026-000850');
  250 |     await page.getByRole('tab', { name: 'Delivery Information' }).click();
  251 | 
  252 |     const panel = page.getByRole('tabpanel');
  253 |     await expect(panel.getByText(/^\d{4}-\d{2}-\d{2}$/).first()).toBeVisible();
  254 |     await expect(panel).toContainText(/date known, time pending/i);
  255 |   });
  256 | 
  257 |   test('notification tab renders immutable per-channel content snapshots', async ({ page }) => {
  258 |     await page.route('**/api/orders/SO-2026-000850', async (route) => {
  259 |       const response = await route.fetch();
  260 |       const body = await response.json();
  261 |       body.order.deliveryWindow = {
  262 |         startAt: '2026-09-20T09:00+08:00',
  263 |         endAt: '2026-09-20T11:00+08:00',
  264 |         storeTimezone: 'Asia/Shanghai',
  265 |       };
  266 |       body.notifications = [{
  267 |         recordId: 'NOTIF-e2e-1',
  268 |         orderId: body.order.orderId,
  269 |         changeId: 'e2e-change',
  270 |         channel: 'EMAIL',
  271 |         sentAt: '2026-08-25T18:00:00Z',
  272 |         content: 'Order delivery window changed from morning to afternoon.',
  273 |         retainedUntil: '2029-08-25T18:00:00Z',
  274 |       }];
  275 |       await route.fulfill({ response, json: body });
  276 |     });
  277 |     await page.goto('/orders/SO-2026-000850');
  278 |     await page.getByRole('tab', { name: /notification records/i }).click();
  279 |     const panel = page.getByRole('tabpanel');
```