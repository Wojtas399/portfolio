import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { crawlSite } from './support/site';

/** Relative luminance (WCAG) of an element's computed color property; alpha is reported separately. */
function colorOf(page: Page, selector: string, property: 'backgroundColor' | 'color') {
  return page.locator(selector).evaluate((element, property) => {
    // A canvas turns any CSS color syntax (rgb, oklch, …) into sRGB bytes.
    const context = document.createElement('canvas').getContext('2d')!;
    context.fillStyle = getComputedStyle(element)[property];
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    const linear = (channel: number) => {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return { luminance: 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b), alpha: a / 255 };
  }, property);
}

// The CV is dark on screen like every page, and dark text on white paper when printed.
const isCv = (path: string) => /(^|\/)cv\/$/.test(path);

test.describe('every page of the site', () => {
  // Without JavaScript the site root shows its language links instead of redirecting, so it gets checked too.
  test.use({ javaScriptEnabled: false });
  let paths: string[];

  test.beforeAll(async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    paths = await crawlSite(await context.newPage());
    await context.close();
    expect(paths).toEqual(expect.arrayContaining(['', 'en/', 'pl/']));
  });

  test.describe('in a browser that prefers a light theme', () => {
    test.use({ colorScheme: 'light' });

    test('stays dark, with light text on an opaque navy background', async ({ page }) => {
      for (const path of paths) {
        await page.goto(path);

        const background = await colorOf(page, 'html', 'backgroundColor');
        expect(background.alpha, `page background on /${path}`).toBe(1);
        expect(background.luminance, `page background on /${path}`).toBeLessThan(0.05);
        expect((await colorOf(page, 'body', 'color')).luminance, `text on /${path}`).toBeGreaterThan(0.7);
        await expect(page.locator('html'), `color-scheme on /${path}`).toHaveCSS('color-scheme', 'dark');
      }
    });
  });

  test.describe('printed, as the CV PDF is', () => {
    // axe needs JavaScript.
    test.use({ javaScriptEnabled: true, reducedMotion: 'reduce' });

    test('shows the CV as dark text on white paper, with WCAG AA contrast', async ({ page }) => {
      const cvPaths = paths.filter(isCv);
      expect(cvPaths).toEqual(['en/cv/', 'pl/cv/']);

      for (const path of cvPaths) {
        await page.goto(path);
        await page.emulateMedia({ media: 'print' });

        const background = await colorOf(page, 'html', 'backgroundColor');
        expect(background.alpha, `page background on /${path}`).toBe(1);
        expect(background.luminance, `page background on /${path}`).toBeGreaterThan(0.95);
        expect((await colorOf(page, 'body', 'color')).luminance, `text on /${path}`).toBeLessThan(0.05);
        await expect(page.locator('html'), `color-scheme on /${path}`).toHaveCSS('color-scheme', 'light');
        const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
        expect(violations, `contrast on printed /${path}`).toEqual([]);
      }
    });
  });

  test.describe('with JavaScript', () => {
    // axe needs JavaScript; the site root then redirects to a language version, which the loop covers anyway.
    // Reduced motion shows all content as it ends up: otherwise content still fading in as it scrolls
    // into view would be measured half transparent, and content below the fold not at all.
    test.use({ javaScriptEnabled: true, reducedMotion: 'reduce' });

    test('has text with WCAG AA contrast', async ({ page }) => {
      for (const path of paths.filter((path) => path !== '')) {
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
        expect(violations, `contrast on /${path}`).toEqual([]);
      }
    });
  });

  test('has exactly one top-level heading', async ({ page }) => {
    for (const path of paths) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }), `h1 on /${path}`).toHaveCount(1);
    }
  });

  test.describe('on a 375 px wide phone', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    test('does not scroll horizontally', async ({ page }) => {
      for (const path of paths) {
        await page.goto(path);
        const { scrollWidth, clientWidth } = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(scrollWidth, `width of /${path}`).toBeLessThanOrEqual(clientWidth);
      }
    });
  });
});
