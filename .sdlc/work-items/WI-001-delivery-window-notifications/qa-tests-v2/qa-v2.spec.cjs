const path = require('node:path');

const repoRoot = path.resolve(__dirname, '../../../..');
const { test, expect } = require(
  path.join(repoRoot, 'frontend/node_modules/@playwright/test'),
);

test('authorized order detail displays actual per-channel notification snapshots', async ({
  page,
}) => {
  const orderNo = 'SO-2026-000850';
  const unique = Date.now();
  const initial = {
    startAt: '2026-09-20T09:00:00+08:00',
    endAt: '2026-09-20T11:00:00+08:00',
    storeTimezone: 'Asia/Shanghai',
    source: 'MANUAL',
    changeId: `qa-v2-browser-initial-${unique}`,
    reason: 'CUSTOMER_REQUEST',
  };
  const changed = {
    ...initial,
    startAt: '2026-09-20T14:00:00+08:00',
    endAt: '2026-09-20T16:00:00+08:00',
    changeId: `qa-v2-browser-change-${unique}`,
  };

  const first = await page.request.patch(`/api/orders/${orderNo}/delivery-window`, {
    data: initial,
  });
  expect(first.ok()).toBeTruthy();
  const second = await page.request.patch(`/api/orders/${orderNo}/delivery-window`, {
    data: changed,
  });
  expect(second.ok()).toBeTruthy();

  await page.goto(`/orders/${orderNo}`);
  await page.getByRole('tab', { name: 'Notification Records' }).click();
  const panel = page.getByRole('tabpanel');
  await expect(panel.getByText('EMAIL', { exact: true })).toBeVisible();
  await expect(panel.getByText('SMS', { exact: true })).toBeVisible();
  await expect(panel).toContainText('2026-09-20T09:00+08:00');
  await expect(panel).toContainText('2026-09-20T14:00+08:00');
  await expect(panel).toContainText(/retain until/i);
});
