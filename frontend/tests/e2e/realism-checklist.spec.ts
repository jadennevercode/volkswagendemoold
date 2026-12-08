import { test, expect, type Page } from '@playwright/test';

/**
 * PRD §11.3 — the realism checklist, as assertions.
 *
 * Every item in that list is something a viewer notices within seconds if it
 * is wrong. Human spot-checking misses them precisely because they are boring,
 * so each one is graded here instead.
 */

const PLACEHOLDER_TOOLTIP = 'This module is not available in the demo environment';

/** Fails the test on any console error, including ones nobody looked at. */
async function guardConsole(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    // React Router emits future-flag advisories that are not defects.
    if (message.text().includes('React Router Future Flag')) return;
    errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return errors;
}

test.describe('§11.3 realism checklist', () => {
  test('1 — twelve modules render, placeholders are greyed and inert', async ({ page }) => {
    await page.goto('/orders');
    const nav = page.getByRole('navigation').first();

    const moduleHeaders = nav.locator('[data-nav-module]');
    await expect(moduleHeaders).toHaveCount(12);

    // Children only exist in the DOM while their module is expanded, so open
    // every module before counting.
    const headerCount = await moduleHeaders.count();
    for (let index = 0; index < headerCount; index += 1) {
      const header = moduleHeaders.nth(index);
      if ((await header.getAttribute('aria-expanded')) === 'false') await header.click();
    }

    const placeholders = nav.locator('[data-nav-status="placeholder"]');
    // 48 second-level items, exactly one of which is real.
    expect(await placeholders.count()).toBe(47);

    // No placeholder may be a link or carry an href — that is the tell.
    await expect(nav.locator('[data-nav-status="placeholder"] a')).toHaveCount(0);
    await expect(nav.locator('a[data-nav-status="placeholder"]')).toHaveCount(0);
    await expect(nav.locator('[data-nav-status="placeholder"][href]')).toHaveCount(0);

    const sample = placeholders.first();
    await expect(sample).toHaveCSS('cursor', 'not-allowed');
    const opacity = await sample.evaluate((node) => Number(getComputedStyle(node).opacity));
    expect(opacity).toBeLessThanOrEqual(0.5);
  });

  test('1b — placeholder tooltip appears after the 400ms dwell, positioned on the item', async ({
    page,
  }) => {
    await page.goto('/orders');
    const target = page.locator('[data-nav-status="placeholder"]').first();

    // Drive the pointer directly and time it here. `hover()` performs
    // scroll-into-view and actionability checks first, so part of the dwell can
    // elapse before it returns — which makes "assert nothing after 150ms" race
    // the harness rather than test the component.
    const box = (await target.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const startedAt = Date.now();

    const tooltip = page.getByRole('tooltip');
    await expect(tooltip).toContainText(PLACEHOLDER_TOOLTIP, { timeout: 3000 });
    const dwell = Date.now() - startedAt;

    // The pause is what makes the tooltip feel native rather than twitchy.
    expect(dwell, `tooltip appeared after ${dwell}ms, expected a ~400ms dwell`).toBeGreaterThan(300);

    // Regression guard: a `display:contents` anchor once pinned every tooltip
    // to the viewport origin, so it must land beside the item it describes.
    const tooltipBox = (await tooltip.boundingBox())!;
    expect(tooltipBox.x).toBeGreaterThan(box.x);
    expect(Math.abs(tooltipBox.y - box.y)).toBeLessThan(60);
  });

  test('2 — placeholder top-level modules still expand their children', async ({ page }) => {
    await page.goto('/orders');
    const header = page.locator('[data-nav-module="delivery"]');
    const children = page.locator('[data-nav-parent="delivery"]');

    await expect(children).toHaveCount(0);
    await header.click();
    await expect(children).toHaveCount(5);
    await header.click();
    await expect(children).toHaveCount(0);
  });

  test('3 — pending-work badges 12 / 8 / 5 are retained on inert items', async ({ page }) => {
    await page.goto('/orders');

    for (const [moduleId, expected] of [
      ['delivery', '8'],
      ['aftersales', '5'],
    ] as const) {
      await page.locator(`[data-nav-module="${moduleId}"]`).click();
      await expect(page.locator(`[data-nav-parent="${moduleId}"]`).getByText(expected, { exact: true }).first()).toBeVisible();
    }

    // Sales Orders starts expanded, so its badge is already on screen.
    await expect(
      page.locator('[data-nav-parent="sales-orders"]').getByText('12', { exact: true }).first(),
    ).toBeVisible();
  });

  test('4 — store switcher, notification bell and user menu all open', async ({ page }) => {
    await page.goto('/orders');

    // Each panel is asserted by its contents — the store the user is NOT in,
    // a real notification, and the role switcher — rather than by a role
    // attribute, so the test survives a change of popover implementation.
    await page.getByRole('button', { name: /delivery center/i }).click();
    await expect(page.getByText(/munich sendling/i).first()).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: /notifications, \d+ unread/i }).click();
    await expect(page.getByText(/notification/i).first()).toBeVisible();
    const bellPanelText = await page.locator('body').innerText();
    expect(bellPanelText.length).toBeGreaterThan(0);
    await page.keyboard.press('Escape');

    await page.getByRole('button', { name: /zhang li/i }).click();
    await expect(page.getByRole('button', { name: /regional manager/i })).toBeVisible();
  });

  test('5 — breadcrumbs follow the route and include the order number', async ({ page }) => {
    await page.goto('/orders');
    const crumbs = page.locator('[data-testid="breadcrumbs"]');
    await expect(crumbs).toContainText('Order Management');

    await page.locator('table tbody tr a').first().click();
    await expect(page).toHaveURL(/\/orders\/SO-\d{4}-\d{6}/);
    await expect(crumbs).toContainText(/SO-\d{4}-\d{6}/);
  });

  test('6 — sidebar collapses to icon mode and keeps its badges', async ({ page }) => {
    await page.goto('/orders');
    const sidebar = page.locator('[data-testid="sidebar"]');
    const expandedWidth = (await sidebar.boundingBox())!.width;

    await page.getByRole('button', { name: /collapse|expand sidebar/i }).click();
    const collapsedWidth = (await sidebar.boundingBox())!.width;
    expect(collapsedWidth).toBeLessThan(expandedWidth);
    expect(collapsedWidth).toBeLessThanOrEqual(72);

    // Badges must survive the collapse — PRD §4.3 calls them the cheapest
    // signal that the system has real users.
    await expect(sidebar.locator('[data-badge]').first()).toBeVisible();
  });

  test('7 — list paginates and the visible total is at least 60', async ({ page }) => {
    await page.goto('/orders');
    await expect(page.locator('table tbody tr').first()).toBeVisible();

    const summary = page.getByText(/of\s+\d+\s+orders/i).first();
    const total = Number((await summary.textContent())!.match(/of\s+(\d+)/i)![1]);
    expect(total).toBeGreaterThanOrEqual(60);

    await page.getByRole('button', { name: 'Page 4' }).click();
    await expect(page.locator('table tbody tr').first()).toBeVisible();
    await expect(page).toHaveURL(/page=4/);
  });

  test('8 — all six detail tabs carry real content', async ({ page }) => {
    await page.goto('/orders/SO-2026-000850');

    const tabs = ['Basic Information', 'Vehicle Configuration', 'Payment Information', 'Delivery Information', 'Notification Records', 'Audit Trail'];
    for (const name of tabs) {
      await page.getByRole('tab', { name }).click();
      const panel = page.getByRole('tabpanel');
      await expect(panel).toBeVisible();
      // "Real content" means measurably more than a heading.
      const text = (await panel.innerText()).trim();
      expect(text.length, `${name} tab looks empty`).toBeGreaterThan(120);
      await expect(panel).not.toContainText(/lorem ipsum|coming soon|under development/i);
    }
  });

  test('9 — no alert/confirm dialogs exist anywhere on the real path', async ({ page }) => {
    let dialogFired = false;
    page.on('dialog', async (dialog) => {
      dialogFired = true;
      await dialog.dismiss();
    });

    await page.goto('/orders');
    // Click every placeholder and disabled affordance we can reach.
    const inert = page.locator('[data-nav-status="placeholder"]');
    const count = Math.min(await inert.count(), 12);
    for (let index = 0; index < count; index += 1) {
      await inert.nth(index).click({ force: true, timeout: 2000 }).catch(() => {});
    }
    await page.goto('/orders/SO-2026-000850');
    await page.getByRole('button', { name: /print order/i }).click({ force: true }).catch(() => {});

    expect(dialogFired, 'a native alert/confirm dialog was triggered').toBe(false);
    await expect(page.getByText(/feature (is )?(in|under) development|coming soon/i)).toHaveCount(0);
  });

  test('10 — the list shows a loading skeleton before rows arrive', async ({ page }) => {
    // Hold the response open so the skeleton is observable regardless of speed.
    await page.route('**/api/orders?*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 600));
      await route.continue();
    });

    await page.goto('/orders');
    await expect(page.locator('[aria-busy="true"]').first()).toBeVisible();
    await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 10_000 });
  });

  test('11 — customer phone is masked by default', async ({ page }) => {
    await page.goto('/orders');
    // The list column shows only the last four digits (PRD §5.1.3), rendered
    // with leading dots. No full number may appear in the table.
    const tableText = await page.locator('table tbody').first().innerText();
    expect(tableText).toMatch(/[·•*]{3,}\d{4}/);
    expect(tableText, 'a full phone number leaked into the list').not.toMatch(/\b\d{9,}\b/);

    // The detail page uses the §7.3 mask shape.
    await page.goto('/orders/SO-2026-000850');
    await page.getByRole('tab', { name: 'Basic Information' }).click();
    await expect(page.getByText(/\d{3}\*{4}\d{4}/).first()).toBeVisible();
  });
});

test.describe('V1.1 delivery windows and notification records', () => {
  test('window dialog requires explicit offsets, IANA zone and reason', async ({ page }) => {
    await page.goto('/orders/SO-2026-000681');
    await page.getByRole('button', { name: /change delivery window/i }).click();

    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: /review change/i }).click();
    await expect(dialog).toContainText(/explicit utc offset/i);
    await expect(dialog).toContainText(/iana timezone/i);
    await expect(dialog).toContainText(/change reason is required/i);
    await expect(dialog.getByRole('button', { name: /confirm change/i })).toHaveCount(0);
  });

  test('legacy date stays visible as date known and time pending', async ({ page }) => {
    await page.goto('/orders/SO-2026-000681');
    await page.getByRole('tab', { name: 'Delivery Information' }).click();

    const panel = page.getByRole('tabpanel');
    await expect(panel.getByText(/^\d{4}-\d{2}-\d{2}$/).first()).toBeVisible();
    await expect(panel).toContainText(/date known, time pending/i);
  });

  test('notification tab renders immutable per-channel content snapshots', async ({ page }) => {
    await page.route('**/api/orders/SO-2026-000681', async (route) => {
      const response = await route.fetch();
      const body = await response.json();
      body.order.deliveryWindow = {
        startAt: '2026-09-20T09:00+08:00',
        endAt: '2026-09-20T11:00+08:00',
        storeTimezone: 'Asia/Shanghai',
      };
      body.notifications = [{
        recordId: 'NOTIF-e2e-1',
        orderId: body.order.orderId,
        changeId: 'e2e-change',
        channel: 'EMAIL',
        sentAt: '2026-08-25T18:00:00Z',
        content: 'Order delivery window changed from morning to afternoon.',
        retainedUntil: '2029-08-25T18:00:00Z',
      }];
      await route.fulfill({ response, json: body });
    });
    await page.goto('/orders/SO-2026-000681');
    await page.getByRole('tab', { name: /notification records/i }).click();
    const panel = page.getByRole('tabpanel');
    await expect(panel).toContainText('EMAIL');
    await expect(panel).toContainText(/changed from morning to afternoon/i);
    await expect(panel).toContainText(/retained for 3 years/i);
  });
});

test.describe('QA Contract v1 acceptance', () => {
  test('authorized order detail shows actual per-channel notification snapshots', async ({ page }) => {
    const orderNo = 'SO-2026-000681';
    const unique = Date.now();
    const initial = {
      startAt: '2026-09-20T09:00:00+08:00',
      endAt: '2026-09-20T11:00:00+08:00',
      storeTimezone: 'Asia/Shanghai',
      source: 'MANUAL',
      changeId: `qa-browser-initial-${unique}`,
      reason: 'CUSTOMER_REQUEST',
    };
    const changed = {
      ...initial,
      startAt: '2026-09-20T14:00:00+08:00',
      endAt: '2026-09-20T16:00:00+08:00',
      changeId: `qa-browser-change-${unique}`,
    };

    const first = await page.request.patch(`/api/orders/${orderNo}/delivery-window`, { data: initial });
    expect(first.ok()).toBeTruthy();
    const second = await page.request.patch(`/api/orders/${orderNo}/delivery-window`, { data: changed });
    expect(second.ok()).toBeTruthy();

    await page.goto(`/orders/${orderNo}`);
    await page.getByRole('tab', { name: 'Notification Records' }).click();
    const panel = page.getByRole('tabpanel');
    await expect(panel.getByText('EMAIL', { exact: true })).toBeVisible();
    await expect(panel.getByText('SMS', { exact: true })).toBeVisible();
    await expect(panel).toContainText('2026-09-20T09:00+08:00');
    await expect(panel).toContainText('2026-09-20T14:00+08:00');
    await expect(panel).toContainText(/retained for 3 years/i);
  });

  test('historical date is shown without an invented time window', async ({ page }) => {
    const listResponse = await page.request.get('/api/orders?page=1&pageSize=20');
    expect(listResponse.ok()).toBeTruthy();
    const list = await listResponse.json();
    const historical = list.items.find(
      (item: { orderNo: string; estimatedDeliveryDate: string | null }) =>
        item.orderNo !== 'SO-2026-000681' && item.estimatedDeliveryDate !== null,
    );
    expect(historical).toBeTruthy();

    await page.goto(`/orders/${historical.orderNo}`);
    await page.getByRole('tab', { name: 'Delivery Information' }).click();
    const panel = page.getByRole('tabpanel');
    await expect(panel).toContainText(/date known, time pending/i);
    await expect(panel).not.toContainText(/09:00\s*[–-]\s*17:00/);
  });
});

test.describe('permission scope is enforced, not merely hidden', () => {
  test('switching to Regional Manager changes the visible order set', async ({ page }) => {
    await page.goto('/orders');
    const readTotal = async () => {
      const text = await page.getByText(/of\s+\d+\s+orders/i).first().textContent();
      return Number(text!.match(/of\s+(\d+)/i)![1]);
    };
    const asAdvisor = await readTotal();

    await page.getByRole('button', { name: /zhang li/i }).click();
    await page.getByRole('button', { name: /regional manager/i }).click();

    await expect
      .poll(readTotal, { timeout: 10_000 })
      .not.toBe(asAdvisor);
  });
});

test.describe('layout integrity', () => {
  test('the page body never scrolls horizontally', async ({ page }) => {
    const errors = await guardConsole(page);

    for (const path of ['/orders', '/orders/SO-2026-000850', '/workbench']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} overflows horizontally`).toBeLessThanOrEqual(0);
    }

    expect(errors, `console errors: ${errors.join(' | ')}`).toHaveLength(0);
  });
});

test.describe('WI-002 delivery appointment dashboard', () => {
  test('at-risk tile comes first, and a tile opens a labelled list whose total equals its count', async ({
    page,
  }) => {
    await page.goto('/workbench');
    const tiles = page.getByRole('link', { name: /Open the matching orders/ });
    await expect(tiles.first()).toHaveAccessibleName(/^At-risk \/ overdue: \d+\./);

    const firstName = (await tiles.first().getAttribute('aria-label')) ?? '';
    const count = Number(/: (\d+)\. Open/.exec(firstName)?.[1]);
    expect(Number.isFinite(count)).toBe(true);

    await tiles.first().click();
    await expect(page).toHaveURL(/appointment=at_risk_or_overdue/);
    await expect(page.getByRole('status').filter({ hasText: 'Filtered by' })).toContainText(
      'At-risk / overdue',
    );
    await expect(page.getByRole('status').filter({ hasText: 'Filtered by' })).toContainText(
      new RegExp(`· ${count} orders?`),
    );
  });

  test('opening an order from a filtered list and going back keeps the filter and label', async ({ page }) => {
    await page.goto('/orders?appointment=confirmed');
    const status = page.getByRole('status').filter({ hasText: 'Filtered by' });
    await expect(status).toContainText('Confirmed appointments');
    await page.locator('table tbody tr').first().click();
    await expect(page).toHaveURL(/\/orders\/SO-2026-\d+$/);
    await page.getByRole('link', { name: /Back to Order Management/ }).click();
    await expect(page).toHaveURL(/appointment=confirmed/);
    await expect(page.getByRole('status').filter({ hasText: 'Filtered by' })).toContainText(
      'Confirmed appointments',
    );
  });
});
