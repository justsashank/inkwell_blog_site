import { test, expect } from '@playwright/test';

test('reader can sign in and open the reading feed', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email address').fill('mira@example.com');
  await page.getByLabel('Password').fill('InkwellDemo!2026');
  await page.getByRole('button', { name: /sign in/i }).click();
  await expect(page.getByRole('heading', { name: 'A little space to think.' })).toBeVisible();
});

test('signed-in writer can create a draft', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email address').fill('mira@example.com');
  await page.getByLabel('Password').fill('InkwellDemo!2026');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.getByRole('link', { name: /write/i }).click();
  await page.getByLabel('Story title').fill('A note from the test suite');
  await page.locator('.tiptap-content').click();
  await page.locator('.tiptap-content').fill('A small, meaningful note written by an automated browser test.');
  await expect(page.getByText(/saved/i)).toBeVisible({ timeout: 10_000 });
});
