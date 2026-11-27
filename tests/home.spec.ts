import { expect, test } from '@playwright/test';

test('English home page shows the author name and role', async ({ page }) => {
  await page.goto('en/');

  await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
  await expect(page.getByText('Mobile Developer')).toBeVisible();
});

test('visitor opening the site root lands on the English home page', async ({ page }) => {
  await page.goto('');

  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
});
