import { expect, test } from '@playwright/test';
import { crawlSite, languageAlternates, sitePath } from './support/site';

const browserLanguages = [
  { locale: 'pl-PL', lands: 'pl' },
  { locale: 'en-US', lands: 'en' },
  { locale: 'de-DE', lands: 'en' },
];

for (const { locale, lands } of browserLanguages) {
  test.describe(`browser set to ${locale}`, () => {
    test.use({ locale });

    test(`opening the site root lands on /${lands}/`, async ({ page }) => {
      await page.goto('');

      await expect(page).toHaveURL(new RegExp(`/${lands}/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', lands);
      await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
    });
  });
}

const languageChoices = [
  { browser: 'en-US', from: 'en', linkName: 'Polski', to: 'pl' },
  { browser: 'pl-PL', from: 'pl', linkName: 'English', to: 'en' },
];

for (const { browser, from, linkName, to } of languageChoices) {
  test.describe(`browser set to ${browser}`, () => {
    test.use({ locale: browser });

    test(`choosing ${linkName} in the header wins over the browser language on the next visit`, async ({ page }) => {
      await page.goto(`${from}/`);
      await page.getByRole('banner').getByRole('link', { name: linkName }).click();

      await expect(page).toHaveURL(new RegExp(`/${to}/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', to);

      await page.goto('');
      await expect(page).toHaveURL(new RegExp(`/${to}/$`));
    });
  });
}

test.describe('browser that blocks storage', () => {
  test.use({ locale: 'pl-PL' });

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Storage is blocked', 'SecurityError');
        },
      });
    });
  });

  test('still lands on the browser language and can switch language', async ({ page }) => {
    await page.goto('');
    await expect(page).toHaveURL(/\/pl\/$/);

    await page.getByRole('banner').getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test.describe('browser without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the site root links to both language versions', async ({ page }) => {
    await page.goto('');

    await expect(page.getByRole('link', { name: 'English' })).toBeVisible();
    await page.getByRole('link', { name: 'Polski' }).click();

    await expect(page).toHaveURL(/\/pl\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
  });
});

test.describe('every page of the site', () => {
  test.use({ javaScriptEnabled: false });

  test('points search engines at its existing versions in both languages', async ({ page }) => {
    const paths = await crawlSite(page);
    expect(paths).toEqual(expect.arrayContaining(['', 'en/', 'pl/']));

    for (const path of paths) {
      await page.goto(path);
      const alternates = await languageAlternates(page);
      expect(Object.keys(alternates).sort(), `hreflang languages on /${path}`).toEqual(['en', 'pl', 'x-default']);

      for (const [hreflang, target] of Object.entries(alternates)) {
        expect(target, `hreflang="${hreflang}" on /${path} points outside the site`).toBeDefined();
        const response = await page.goto(target!);
        expect(response?.status(), `hreflang="${hreflang}" target /${target}`).toBe(200);
        await expect(page.locator('html')).toHaveAttribute('lang', hreflang === 'x-default' ? 'en' : hreflang);
        // A language version belongs to the same group of versions as the page linking to it.
        expect(await languageAlternates(page), `alternates of /${target}`).toEqual(alternates);
      }
    }
  });

  test('has a language switcher leading to the same page in the other language', async ({ page }) => {
    const localizedPaths = (await crawlSite(page)).filter((path) => /^(en|pl)\//.test(path));

    for (const path of localizedPaths) {
      await page.goto(path);
      const alternates = await languageAlternates(page);
      const current = path.slice(0, 2);

      for (const { code, name } of [
        { code: 'en', name: 'English' },
        { code: 'pl', name: 'Polski' },
      ]) {
        const link = page.getByRole('banner').getByRole('link', { name, exact: true });
        const href = await link.getAttribute('href');
        expect(sitePath(href!, page.url()), `${name} link on /${path}`).toBe(alternates[code]);
        if (code === current) {
          await expect(link).toHaveAttribute('aria-current', 'page');
        }
      }
    }
  });
});

test.describe('visitor following a tagged link', () => {
  test.use({ locale: 'pl-PL' });

  test('keeps the source tag after the site root picks the language', async ({ page }) => {
    await page.goto('?ref=cv');

    await expect(page).toHaveURL(/\/pl\/\?ref=cv$/);
  });
});
