# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> QA Contract v1 acceptance >> historical date is shown without an invented time window
- Location: tests/e2e/realism-checklist.spec.ts:320:3

# Error details

```
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('tabpanel')
Expected pattern: /date known, time pending/i
Received string:  "Delivery ScheduleChange WindowDelivery Window—Not yet scheduledSourceAPS scheduling systemPushed by APS and refreshed on the nightly full sync.Delivery StoreShanghai Pudong Delivery CenterShanghai · GMT+8Legacy date retained for compatibility; no historical time is inferred.Actual DeliveryNot yet deliveredVehicle & ProductionVINAssigned when the vehicle leaves the production lineProduction StatusNot ScheduledOff-Line DateNot off the line yetLogisticsLogistics StatusNot ShippedCurrent LocationNot in transitEstimated ArrivalNot scheduledRegistration & InsuranceLicence Plate CityShanghaiInsurancePurchasedChina Pacific InsuranceTracking Nodes0 recordedNo production or logistics events have been reported for this order.A real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records."
Timeout: 5000ms

Call log:
  - Expect "toContainText" with timeout 5000ms
  - waiting for getByRole('tabpanel')
    13 × locator resolved to <div tabindex="0" role="tabpanel" id="order-panel-delivery" aria-labelledby="order-tab-delivery" class="pt-4 focus-visible:outline-none">…</div>
       - unexpected value "Delivery ScheduleChange WindowDelivery Window—Not yet scheduledSourceAPS scheduling systemPushed by APS and refreshed on the nightly full sync.Delivery StoreShanghai Pudong Delivery CenterShanghai · GMT+8Legacy date retained for compatibility; no historical time is inferred.Actual DeliveryNot yet deliveredVehicle & ProductionVINAssigned when the vehicle leaves the production lineProduction StatusNot ScheduledOff-Line DateNot off the line yetLogisticsLogistics StatusNot ShippedCurrent LocationNot in transitEstimated ArrivalNot scheduledRegistration & InsuranceLicence Plate CityShanghaiInsurancePurchasedChina Pacific InsuranceTracking Nodes0 recordedNo production or logistics events have been reported for this order.A real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records."

```

```yaml
- tabpanel "Delivery Information":
  - heading "Delivery Schedule" [level=3]
  - button "Change Window"
  - paragraph: Delivery Window
  - paragraph: —
  - paragraph: Not yet scheduled
  - term: Source
  - definition: APS scheduling system Pushed by APS and refreshed on the nightly full sync.
  - term: Delivery Store
  - definition: Shanghai Pudong Delivery CenterShanghai · GMT+8 Legacy date retained for compatibility; no historical time is inferred.
  - term: Actual Delivery
  - definition: Not yet delivered
  - heading "Vehicle & Production" [level=3]
  - term: VIN
  - definition: Assigned when the vehicle leaves the production line
  - term: Production Status
  - definition: Not Scheduled
  - term: Off-Line Date
  - definition: Not off the line yet
  - heading "Logistics" [level=3]
  - term: Logistics Status
  - definition: Not Shipped
  - term: Current Location
  - definition: Not in transit
  - term: Estimated Arrival
  - definition: Not scheduled
  - heading "Registration & Insurance" [level=3]
  - term: Licence Plate City
  - definition: Shanghai
  - term: Insurance
  - definition: Purchased China Pacific Insurance
  - heading "Tracking Nodes" [level=3]
  - paragraph: 0 recorded
  - paragraph: No production or logistics events have been reported for this order.
  - paragraph: A real change to an existing authoritative window produces one idempotent notification trigger. Review its per-channel content snapshot in Notification Records.
```

# Test source

```ts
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
  324 |     const historical = list.items.find((item: { orderNo: string }) => item.orderNo !== 'SO-2026-000850');
  325 |     expect(historical).toBeTruthy();
  326 | 
  327 |     await page.goto(`/orders/${historical.orderNo}`);
  328 |     await page.getByRole('tab', { name: 'Delivery Information' }).click();
  329 |     const panel = page.getByRole('tabpanel');
> 330 |     await expect(panel).toContainText(/date known, time pending/i);
      |                         ^ Error: expect(locator).toContainText(expected) failed
  331 |     await expect(panel).not.toContainText(/09:00\s*[–-]\s*17:00/);
  332 |   });
  333 | });
  334 | 
  335 | test.describe('permission scope is enforced, not merely hidden', () => {
  336 |   test('switching to Regional Manager changes the visible order set', async ({ page }) => {
  337 |     await page.goto('/orders');
  338 |     const readTotal = async () => {
  339 |       const text = await page.getByText(/of\s+\d+\s+orders/i).first().textContent();
  340 |       return Number(text!.match(/of\s+(\d+)/i)![1]);
  341 |     };
  342 |     const asAdvisor = await readTotal();
  343 | 
  344 |     await page.getByRole('button', { name: /zhang li/i }).click();
  345 |     await page.getByRole('button', { name: /regional manager/i }).click();
  346 | 
  347 |     await expect
  348 |       .poll(readTotal, { timeout: 10_000 })
  349 |       .not.toBe(asAdvisor);
  350 |   });
  351 | });
  352 | 
  353 | test.describe('layout integrity', () => {
  354 |   test('the page body never scrolls horizontally', async ({ page }) => {
  355 |     const errors = await guardConsole(page);
  356 | 
  357 |     for (const path of ['/orders', '/orders/SO-2026-000850', '/workbench']) {
  358 |       await page.goto(path);
  359 |       await page.waitForLoadState('networkidle');
  360 |       const overflow = await page.evaluate(
  361 |         () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  362 |       );
  363 |       expect(overflow, `${path} overflows horizontally`).toBeLessThanOrEqual(0);
  364 |     }
  365 | 
  366 |     expect(errors, `console errors: ${errors.join(' | ')}`).toHaveLength(0);
  367 |   });
  368 | });
  369 | 
```