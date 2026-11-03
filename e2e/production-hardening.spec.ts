import { expect, test } from 'playwright/test';

test('health endpoint exposes service checks', async ({ request }) => {
  const response = await request.get('/health');
  expect([200, 503]).toContain(response.status());
  const payload = await response.json();
  expect(payload.version).toBeTruthy();
  expect(Array.isArray(payload.checks)).toBe(true);
});

test('pricing route returns a not-found response and public navigation has no pricing link', async ({ page }) => {
  const response = await page.goto('/pricing');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();

  await page.goto('/');
  await expect(page.locator('a[href="/pricing"]')).toHaveCount(0);
  await expect(page.locator('a[href="#features"]')).toHaveCount(2);
  await expect(page.locator('a[href="#how-it-works"]')).toHaveCount(2);
  await expect(page.locator('a[href="#faq"]')).toHaveCount(2);

  await page.locator('footer a[href="#features"]').click();
  await expect(page).toHaveURL(/#features$/);
});

test('email and password are the only public login methods', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Password', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('Continue with Google')).toHaveCount(0);

  await page.goto('/signup');
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Password', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
  await expect(page.getByText('Continue with Google')).toHaveCount(0);
});

test('protected routes redirect unauthenticated visitors to login', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard/);
});

test('recovery and logout routes remain available', async ({ page }) => {
  await page.goto('/forgot-password');
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send reset link' })).toBeVisible();

  await page.goto('/reset-password');
  await expect(page.getByRole('textbox', { name: 'New password' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Update password' })).toBeVisible();

  await page.goto('/auth/logout');
  await expect(page).toHaveURL(/\/login$/);
});
