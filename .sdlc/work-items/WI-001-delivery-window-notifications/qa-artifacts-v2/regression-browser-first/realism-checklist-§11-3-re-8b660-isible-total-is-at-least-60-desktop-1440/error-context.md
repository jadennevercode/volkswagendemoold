# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: realism-checklist.spec.ts >> §11.3 realism checklist >> 7 — list paginates and the visible total is at least 60
- Location: tests/e2e/realism-checklist.spec.ts:159:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator:  locator('table tbody tr').first()
Expected: visible
Received: undefined

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('table tbody tr').first()
  - Protocol error (Runtime.evaluate): Internal server error, session closed.

```

# Test source

```ts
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
  72  |     await expect(tooltip).toContainText(PLACEHOLDER_TOOLTIP, { timeout: 3000 });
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
> 161 |     await expect(page.locator('table tbody tr').first()).toBeVisible();
      |                                                          ^ Error: expect(locator).toBeVisible() failed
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
  254 |     await expect(panel).toContainText(/date known, time pending/i);
  255 |   });
  256 | 
  257 |   test('notification tab renders immutable per-channel content snapshots', async ({ page }) => {
  258 |     await page.route('**/api/orders/SO-2026-000850', async (route) => {
  259 |       const response = await route.fetch();
  260 |       const body = await response.json();
  261 |       body.order.deliveryWindow = {
```