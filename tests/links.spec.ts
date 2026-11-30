import { expect, test } from '@playwright/test';
import { crawlSite, publishedRoot } from './support/site';

test('links to other sites open in a new tab, links within the site in the same one', async ({ page }) => {
  const paths = await crawlSite(page);
  let external = 0;
  for (const path of paths) {
    await page.goto(path);
    for (const link of await page.locator('a[href]').all()) {
      const href = (await link.getAttribute('href'))!;
      const leavesSite = /^https?:\/\//.test(href) && !href.startsWith(publishedRoot);
      external += Number(leavesSite);
      if (leavesSite) {
        await expect(link, `${href} on /${path}`).toHaveAttribute('target', '_blank');
        await expect(link, `${href} on /${path}`).toHaveAttribute('rel', 'noopener noreferrer');
      } else {
        await expect(link, `${href} on /${path}`).not.toHaveAttribute('target', '_blank');
      }
    }
  }
  expect(external).toBeGreaterThan(0);
});
