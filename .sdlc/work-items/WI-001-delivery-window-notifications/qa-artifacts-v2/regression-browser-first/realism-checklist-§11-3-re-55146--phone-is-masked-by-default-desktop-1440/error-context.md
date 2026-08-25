# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> §11.3 realism checklist >> 11 — customer phone is masked by default
- Location: tests/e2e/realism-checklist.spec.ts:220:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator:  getByText(/\d{3}\*{4}\d{4}/).first()
Expected: visible
Received: undefined

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByText(/\d{3}\*{4}\d{4}/).first()
  - Protocol error (Runtime.callFunctionOn): Internal server error, session closed.

```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - generic [ref=f1e3]:
    - banner [ref=f1e4]:
      - generic [ref=f1e5]:
        - button "Collapse sidebar" [ref=f1e6] [cursor=pointer]
        - link "VOMS — Vehicle Order Management" [ref=f1e9] [cursor=pointer]:
          - /url: /orders
          - generic [ref=f1e10]: VOMS
          - generic [ref=f1e12]: Vehicle Order Management
      - search [ref=f1e14]:
        - generic [ref=f1e15]: Search orders
        - generic [ref=f1e16]:
          - textbox "Search orders" [ref=f1e19]:
            - /placeholder: Search order no. / customer name / VIN
          - generic [ref=f1e20]: /
        - paragraph [ref=f1e21]: Global search is not connected in this demo environment. Use Order Management to query orders.
      - generic [ref=f1e22]:
        - button "Shanghai Pudong Delivery Center" [ref=f1e24] [cursor=pointer]
        - button "Notifications, 3 unread" [ref=f1e30] [cursor=pointer]:
          - generic [ref=f1e33]: "3"
        - generic "Help" [ref=f1e35]
        - button "Zhang Li Delivery Advisor" [ref=f1e40] [cursor=pointer]:
          - generic [ref=f1e41]: ZL
          - generic [ref=f1e42]:
            - generic [ref=f1e43]: Zhang Li
            - generic [ref=f1e44]: Delivery Advisor
    - complementary [ref=f1e47]:
      - navigation "Main navigation" [ref=f1e48]:
        - list [ref=f1e49]:
          - listitem [ref=f1e50]:
            - link "Workbench" [ref=f1e51] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=f1e55]:
            - button "Leads & Opportunities" [ref=f1e56] [cursor=pointer]
          - listitem [ref=f1e62]:
            - button "Sales Orders" [expanded] [ref=f1e63] [cursor=pointer]
            - list [ref=f1e69]:
              - listitem [ref=f1e70]:
                - link "Order Management" [ref=f1e71] [cursor=pointer]:
                  - /url: /orders
              - listitem [ref=f1e74]:
                - generic [ref=f1e76]:
                  - generic [ref=f1e77]: Order Approval
                  - generic [ref=f1e78]: "12"
              - listitem [ref=f1e79]:
                - generic [ref=f1e80]: Changes & Refunds
              - listitem [ref=f1e83]:
                - generic [ref=f1e84]: Order Templates
          - listitem [ref=f1e87]:
            - button "Customer Management" [ref=f1e88] [cursor=pointer]
          - listitem [ref=f1e94]:
            - button "Vehicles & Inventory" [ref=f1e95] [cursor=pointer]
          - listitem [ref=f1e101]:
            - button "Delivery Management 8" [ref=f1e102] [cursor=pointer]:
              - generic [ref=f1e105]: Delivery Management
              - generic [ref=f1e106]: "8"
          - listitem [ref=f1e109]:
            - button "Finance & Payments" [ref=f1e110] [cursor=pointer]
          - listitem [ref=f1e116]:
            - button "After-Sales & Service 5" [ref=f1e117] [cursor=pointer]:
              - generic [ref=f1e120]: After-Sales & Service
              - generic [ref=f1e121]: "5"
          - listitem [ref=f1e124]:
            - button "Marketing & Campaigns" [ref=f1e125] [cursor=pointer]
          - listitem [ref=f1e131]:
            - button "Notification Center" [ref=f1e132] [cursor=pointer]
          - listitem [ref=f1e138]:
            - button "Reports & Analytics" [ref=f1e139] [cursor=pointer]
          - listitem [ref=f1e145]:
            - button "System Management" [ref=f1e146] [cursor=pointer]
    - generic [ref=f1e152]:
      - navigation "Breadcrumb" [ref=f1e154]:
        - list [ref=f1e155]:
          - listitem [ref=f1e156]:
            - link "Home" [ref=f1e157] [cursor=pointer]:
              - /url: /workbench
          - listitem [ref=f1e158]:
            - generic [ref=f1e161]: Sales Orders
          - listitem [ref=f1e162]:
            - link "Order Management" [ref=f1e165] [cursor=pointer]:
              - /url: /orders
          - listitem [ref=f1e166]:
            - generic [ref=f1e169]: SO-2026-000850
      - main [ref=f1e170]:
        - generic [ref=f1e171]:
          - link "Back to Order Management" [ref=f1e172] [cursor=pointer]:
            - /url: /orders
          - generic [ref=f1e176]:
            - generic [ref=f1e177]:
              - generic [ref=f1e178]:
                - heading "SO-2026-000850" [level=1] [ref=f1e179]
                - generic [ref=f1e180]: Ready for Delivery
              - generic [ref=f1e181]:
                - generic [ref=f1e182]:
                  - term [ref=f1e183]: Customer
                  - definition [ref=f1e184]: Zhao Mengqi
                - generic [ref=f1e185]:
                  - term [ref=f1e186]: Model
                  - definition [ref=f1e187]: VT-2 Urban · Comfort
                - generic [ref=f1e188]:
                  - term [ref=f1e189]: Delivery Advisor
                  - definition [ref=f1e190]: Zhang Li
                - generic [ref=f1e191]:
                  - term [ref=f1e192]: Ordered At
                  - definition [ref=f1e193]: 2026-06-27 16:54
            - generic [ref=f1e194]:
              - button "Change Delivery Window" [ref=f1e195] [cursor=pointer]
              - button "Add Remark" [ref=f1e198] [cursor=pointer]
              - generic [ref=f1e202]:
                - button "Print Order" [disabled]
          - generic [ref=f1e203]:
            - tablist "Order detail sections" [ref=f1e204]:
              - tab "Basic Information" [active] [selected] [ref=f1e205] [cursor=pointer]
              - tab "Vehicle Configuration" [ref=f1e206] [cursor=pointer]
              - tab "Payment Information" [ref=f1e207] [cursor=pointer]
              - tab "Delivery Information" [ref=f1e208] [cursor=pointer]
              - tab "Notification Records" [ref=f1e209] [cursor=pointer]
              - tab "Audit Trail" [ref=f1e210] [cursor=pointer]
            - tabpanel "Basic Information" [ref=f1e211]:
              - generic [ref=f1e212]:
                - generic [ref=f1e213]:
                  - heading "Customer" [level=3] [ref=f1e216]
                  - generic [ref=f1e218]:
                    - generic [ref=f1e219]:
                      - term [ref=f1e220]: Name
                      - definition [ref=f1e221]: Zhao Mengqi
                    - generic [ref=f1e222]:
                      - term [ref=f1e223]: Customer ID
                      - definition [ref=f1e224]: C-684419
                    - generic [ref=f1e225]:
                      - term [ref=f1e226]: Phone
                      - definition [ref=f1e227]:
                        - generic [ref=f1e229]:
                          - generic [ref=f1e230]: 138****1718
                          - button "Reveal full phone number" [ref=f1e231] [cursor=pointer]
                    - generic [ref=f1e234]:
                      - term [ref=f1e235]: ID Document
                      - definition [ref=f1e236]: National ID
                    - generic [ref=f1e237]:
                      - term [ref=f1e238]: ID Number
                      - definition [ref=f1e239]: 440***********5530
                - generic [ref=f1e240]:
                  - heading "Order Origin" [level=3] [ref=f1e243]
                  - generic [ref=f1e245]:
                    - generic [ref=f1e246]:
                      - term [ref=f1e247]: Order Type
                      - definition [ref=f1e248]: Individual
                    - generic [ref=f1e249]:
                      - term [ref=f1e250]: Source Channel
                      - definition [ref=f1e251]: Mobile App
                    - generic [ref=f1e252]:
                      - term [ref=f1e253]: Sales Consultant
                      - definition [ref=f1e254]: Wu Jiaming
                    - generic [ref=f1e255]:
                      - term [ref=f1e256]: Delivery Advisor
                      - definition [ref=f1e257]: Zhang Li
                    - generic [ref=f1e258]:
                      - term [ref=f1e259]: Delivery Store
                      - definition [ref=f1e260]:
                        - text: Shanghai Pudong Delivery Center
                        - generic [ref=f1e261]: Shanghai · GMT+8
                - generic [ref=f1e262]:
                  - heading "Remark" [level=3] [ref=f1e265]
                  - generic [ref=f1e266]:
                    - paragraph [ref=f1e267]: Handover to be filmed for the store's social channel.
                    - paragraph [ref=f1e268]: Created by Wu Jiaming on 2026-06-27 16:54 · Last updated by Zhang Li on 2026-07-11 09:35
  - status
```

# Test source

```ts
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
  179 |       await expect(panel).toBeVisible();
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
> 231 |     await expect(page.getByText(/\d{3}\*{4}\d{4}/).first()).toBeVisible();
      |                                                             ^ Error: expect(locator).toBeVisible() failed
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
  280 |     await expect(panel).toContainText('EMAIL');
  281 |     await expect(panel).toContainText(/changed from morning to afternoon/i);
  282 |     await expect(panel).toContainText(/retained for 3 years/i);
  283 |   });
  284 | });
  285 | 
  286 | test.describe('QA Contract v1 acceptance', () => {
  287 |   test('authorized order detail shows actual per-channel notification snapshots', async ({ page }) => {
  288 |     const orderNo = 'SO-2026-000850';
  289 |     const unique = Date.now();
  290 |     const initial = {
  291 |       startAt: '2026-09-20T09:00:00+08:00',
  292 |       endAt: '2026-09-20T11:00:00+08:00',
  293 |       storeTimezone: 'Asia/Shanghai',
  294 |       source: 'MANUAL',
  295 |       changeId: `qa-browser-initial-${unique}`,
  296 |       reason: 'CUSTOMER_REQUEST',
  297 |     };
  298 |     const changed = {
  299 |       ...initial,
  300 |       startAt: '2026-09-20T14:00:00+08:00',
  301 |       endAt: '2026-09-20T16:00:00+08:00',
  302 |       changeId: `qa-browser-change-${unique}`,
  303 |     };
  304 | 
  305 |     const first = await page.request.patch(`/api/orders/${orderNo}/delivery-window`, { data: initial });
  306 |     expect(first.ok()).toBeTruthy();
  307 |     const second = await page.request.patch(`/api/orders/${orderNo}/delivery-window`, { data: changed });
  308 |     expect(second.ok()).toBeTruthy();
  309 | 
  310 |     await page.goto(`/orders/${orderNo}`);
  311 |     await page.getByRole('tab', { name: 'Notification Records' }).click();
  312 |     const panel = page.getByRole('tabpanel');
  313 |     await expect(panel.getByText('EMAIL', { exact: true })).toBeVisible();
  314 |     await expect(panel.getByText('SMS', { exact: true })).toBeVisible();
  315 |     await expect(panel).toContainText('2026-09-20T09:00+08:00');
  316 |     await expect(panel).toContainText('2026-09-20T14:00+08:00');
  317 |     await expect(panel).toContainText(/retained for 3 years/i);
  318 |   });
  319 | 
  320 |   test('historical date is shown without an invented time window', async ({ page }) => {
  321 |     const listResponse = await page.request.get('/api/orders?page=1&pageSize=20');
  322 |     expect(listResponse.ok()).toBeTruthy();
  323 |     const list = await listResponse.json();
  324 |     const historical = list.items.find(
  325 |       (item: { orderNo: string; estimatedDeliveryDate: string | null }) =>
  326 |         item.orderNo !== 'SO-2026-000850' && item.estimatedDeliveryDate !== null,
  327 |     );
  328 |     expect(historical).toBeTruthy();
  329 | 
  330 |     await page.goto(`/orders/${historical.orderNo}`);
  331 |     await page.getByRole('tab', { name: 'Delivery Information' }).click();
```