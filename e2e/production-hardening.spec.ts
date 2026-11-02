import { expect, test } from 'playwright/test';

test('health endpoint exposes service checks', async ({ request }) => {
  const response = await request.get('/health');
  expect([200, 503]).toContain(response.status());
  const payload = await response.json();
  expect(payload.version).toBeTruthy();
  expect(Array.isArray(payload.checks)).toBe(true);
});

test('pricing page is publicly reachable', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.getByRole('heading', { name: /StartupPilot AI Pricing/i })).toBeVisible();
});
