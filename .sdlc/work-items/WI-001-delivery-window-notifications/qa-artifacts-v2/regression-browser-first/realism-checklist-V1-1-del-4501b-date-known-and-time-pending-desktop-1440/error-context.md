# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> V1.1 delivery windows and notification records >> legacy date stays visible as date known and time pending
- Location: tests/e2e/realism-checklist.spec.ts:248:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('tabpanel')
Expected pattern: /date known, time pending/i
Received string:  "Delivery ScheduleChange WindowDelivery Window2026-09-20 14:00 – 2026-09-20 16:00Asia/Shanghai · explicit offsets retained in the API contractSourceManual overrideSet by a delivery advisor. APS cannot overwrite it until the manual window is explicitly released.Delivery StoreShanghai Pudong Delivery CenterShanghai · GMT+8The window is associated with Asia/Shanghai.Actual DeliveryNot yet deliveredVehicle & ProductionVINLSVAU2180S0551914Production StatusOff Production LineOff-Line Date2026-07-11LogisticsLogistics StatusArrived at StoreCurrent LocationShanghai Pudong Delivery CenterEstimated Arrival2026-07-31Registration & InsuranceLicence Plate CityShanghaiInsurancePurchasedPing AnTracking Nodes5 recordedOff Production Line2026-07-11 10:36 · Anting Assembly Plant · via VMSProduction Scheduled2026-07-11 15:42 · Anting Assembly Plant · via APSShipped2026-07-13 13:13 · Shanghai Pudong Delivery Center · via VMSArrived at Store2026-07-31 17:45 · Shanghai Pudong Delivery Center · via VMSPDI Completed2026-08-01 14:42 · Shanghai Pudong Delivery Center · via DMSA real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records."
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for getByRole('tabpanel')
    9 × locator resolved to <div tabindex="0" role="tabpanel" id="order-panel-delivery" aria-labelledby="order-tab-delivery" class="pt-4 focus-visible:outline-none">…</div>
      - unexpected value "Delivery ScheduleChange WindowDelivery Window2026-09-20 14:00 – 2026-09-20 16:00Asia/Shanghai · explicit offsets retained in the API contractSourceManual overrideSet by a delivery advisor. APS cannot overwrite it until the manual window is explicitly released.Delivery StoreShanghai Pudong Delivery CenterShanghai · GMT+8The window is associated with Asia/Shanghai.Actual DeliveryNot yet deliveredVehicle & ProductionVINLSVAU2180S0551914Production StatusOff Production LineOff-Line Date2026-07-11LogisticsLogistics StatusArrived at StoreCurrent LocationShanghai Pudong Delivery CenterEstimated Arrival2026-07-31Registration & InsuranceLicence Plate CityShanghaiInsurancePurchasedPing AnTracking Nodes5 recordedOff Production Line2026-07-11 10:36 · Anting Assembly Plant · via VMSProduction Scheduled2026-07-11 15:42 · Anting Assembly Plant · via APSShipped2026-07-13 13:13 · Shanghai Pudong Delivery Center · via VMSArrived at Store2026-07-31 17:45 · Shanghai Pudong Delivery Center · via VMSPDI Completed2026-08-01 14:42 · Shanghai Pudong Delivery Center · via DMSA real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records."

```

```yaml
- tabpanel "Delivery Information":
  - heading "Delivery Schedule" [level=3]
  - button "Change Window"
  - paragraph: Delivery Window
  - paragraph: 2026-09-20 14:00 – 2026-09-20 16:00
  - paragraph: Asia/Shanghai · explicit offsets retained in the API contract
  - term: Source
  - definition: Manual override Set by a delivery advisor. APS cannot overwrite it until the manual window is explicitly released.
  - term: Delivery Store
  - definition: Shanghai Pudong Delivery CenterShanghai · GMT+8 The window is associated with Asia/Shanghai.
  - term: Actual Delivery
  - definition: Not yet delivered
  - heading "Vehicle & Production" [level=3]
  - term: VIN
  - definition: LSVAU2180S0551914
  - term: Production Status
  - definition: Off Production Line
  - term: Off-Line Date
  - definition: 2026-07-11
  - heading "Logistics" [level=3]
  - term: Logistics Status
  - definition: Arrived at Store
  - term: Current Location
  - definition: Shanghai Pudong Delivery Center
  - term: Estimated Arrival
  - definition: 2026-07-31
  - heading "Registration & Insurance" [level=3]
  - term: Licence Plate City
  - definition: Shanghai
  - term: Insurance
  - definition: Purchased Ping An
  - heading "Tracking Nodes" [level=3]
  - paragraph: 5 recorded
  - list:
    - listitem:
      - paragraph: Off Production Line
      - paragraph: 2026-07-11 10:36 · Anting Assembly Plant · via VMS
    - listitem:
      - paragraph: Production Scheduled
      - paragraph: 2026-07-11 15:42 · Anting Assembly Plant · via APS
    - listitem:
      - paragraph: Shipped
      - paragraph: 2026-07-13 13:13 · Shanghai Pudong Delivery Center · via VMS
    - listitem:
      - paragraph: Arrived at Store
      - paragraph: 2026-07-31 17:45 · Shanghai Pudong Delivery Center · via VMS
    - listitem:
      - paragraph: PDI Completed
      - paragraph: 2026-08-01 14:42 · Shanghai Pudong Delivery Center · via DMS
  - paragraph: A real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records.
```

# Test source

```ts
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
> 254 |     await expect(panel).toContainText(/date known, time pending/i);
      |                         ^ Error: expect(locator).toContainText(expected) failed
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
  332 |     const panel = page.getByRole('tabpanel');
  333 |     await expect(panel).toContainText(/date known, time pending/i);
  334 |     await expect(panel).not.toContainText(/09:00\s*[–-]\s*17:00/);
  335 |   });
  336 | });
  337 | 
  338 | test.describe('permission scope is enforced, not merely hidden', () => {
  339 |   test('switching to Regional Manager changes the visible order set', async ({ page }) => {
  340 |     await page.goto('/orders');
  341 |     const readTotal = async () => {
  342 |       const text = await page.getByText(/of\s+\d+\s+orders/i).first().textContent();
  343 |       return Number(text!.match(/of\s+(\d+)/i)![1]);
  344 |     };
  345 |     const asAdvisor = await readTotal();
  346 | 
  347 |     await page.getByRole('button', { name: /zhang li/i }).click();
  348 |     await page.getByRole('button', { name: /regional manager/i }).click();
  349 | 
  350 |     await expect
  351 |       .poll(readTotal, { timeout: 10_000 })
  352 |       .not.toBe(asAdvisor);
  353 |   });
  354 | });
```