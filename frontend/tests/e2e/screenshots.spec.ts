import { test } from '@playwright/test';

/**
 * Captures the demo surfaces for visual review. Not assertions — these exist so
 * a human can look at what actually ships, at the resolutions the PRD targets.
 */

const SHOTS = [
  { name: 'order-list', path: '/orders' },
  { name: 'order-detail', path: '/orders/SO-2026-000850' },
  { name: 'workbench', path: '/workbench' },
];

for (const shot of SHOTS) {
  test(`screenshot — ${shot.name}`, async ({ page }, testInfo) => {
    await page.goto(shot.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: `screenshots/${shot.name}-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
}

test('screenshot — change delivery date dialog', async ({ page }, testInfo) => {
  await page.goto('/orders/SO-2026-000850');
  await page.getByRole('button', { name: /change delivery date/i }).click();
  await page.getByRole('dialog').waitFor();
  await page.screenshot({ path: `screenshots/change-date-${testInfo.project.name}.png` });
});

test('screenshot — sidebar expanded with placeholder tooltip', async ({ page }, testInfo) => {
  await page.goto('/orders');
  await page.locator('[data-nav-module="delivery"]').click();
  const target = page.locator('[data-nav-parent="delivery"]').first();
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.getByRole('tooltip').waitFor();
  await page.screenshot({ path: `screenshots/sidebar-tooltip-${testInfo.project.name}.png` });
});
