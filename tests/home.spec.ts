import { expect, test } from '@playwright/test';

test('English home page shows the author name and role', async ({ page }) => {
  await page.goto('en/');

  await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
  // The experience timeline repeats the role further down, so look in the hero.
  await expect(page.getByRole('region', { name: 'Wojciech Piekielny' }).getByText('Mobile Developer')).toBeVisible();
});
