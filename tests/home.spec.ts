import { expect, test } from '@playwright/test';

test('English home page shows the author name and role', async ({ page }) => {
  await page.goto('en/');

  await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
  // The hero comes first; the experience timeline repeats the role further down.
  await expect(page.getByText('Mobile Developer').first()).toBeVisible();
});
