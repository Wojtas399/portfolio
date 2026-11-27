import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const languages = [
  {
    lang: 'en',
    heading: 'Projects',
    otherProjects: 'Other projects',
    repoLink: 'Code on GitHub',
    screenshotsPending: 'Screenshots coming soon',
    periods: { 'BH Cycling': 'May 2026 – present', Runnoter: 'Mar 2023 – Jan 2024', Betgrid: 'Feb 2024 – May 2025' },
  },
  {
    lang: 'pl',
    heading: 'Projekty',
    otherProjects: 'Inne projekty',
    repoLink: 'Kod na GitHubie',
    screenshotsPending: 'Screenshoty wkrótce',
    periods: { 'BH Cycling': 'maj 2026 – obecnie', Runnoter: 'mar 2023 – sty 2024', Betgrid: 'lut 2024 – maj 2025' },
  },
];

const repositories = {
  'BH Cycling': 'https://github.com/Wojtas399/bh-cycling-app',
  Runnoter: 'https://github.com/Wojtas399/runnoter',
  Betgrid: 'https://github.com/Wojtas399/betgrid',
  Fiszkomaniak: 'https://github.com/Wojtas399/fiszkomaniak',
  'Books Manager': 'https://github.com/Wojtas399/books_manager',
};

function projectsSection(page: Page, heading: string) {
  return page.getByRole('region', { name: heading, exact: true });
}

for (const { lang, heading, otherProjects, repoLink, screenshotsPending, periods } of languages) {
  test.describe(`${lang} home page`, () => {
    test('shows the three featured projects in order', async ({ page }) => {
      await page.goto(`${lang}/`);

      const projects = projectsSection(page, heading);
      await expect(projects.getByRole('heading', { level: 2 })).toHaveText(heading);
      await expect(projects.getByRole('article')).toHaveCount(3);
      await expect(projects.getByRole('article').getByRole('heading', { level: 3 })).toHaveText([
        'BH Cycling',
        'Runnoter',
        'Betgrid',
      ]);
    });

    test('keeps the other projects collapsed until opened with the keyboard', async ({ page }) => {
      await page.goto(`${lang}/`);
      const projects = projectsSection(page, heading);
      const fiszkomaniak = projects.getByRole('heading', { level: 3, name: 'Fiszkomaniak' });
      const booksManager = projects.getByRole('heading', { level: 3, name: 'Books Manager' });

      await expect(fiszkomaniak).toBeHidden();
      await expect(booksManager).toBeHidden();

      const toggle = projects.getByText(otherProjects, { exact: true });
      await toggle.focus();
      await expect(toggle).toBeFocused();
      await page.keyboard.press('Enter');

      await expect(fiszkomaniak).toBeVisible();
      await expect(booksManager).toBeVisible();
    });

    test('links every project to its GitHub repository', async ({ page }) => {
      await page.goto(`${lang}/`);
      const projects = projectsSection(page, heading);
      await projects.getByText(otherProjects, { exact: true }).click();

      for (const [name, repository] of Object.entries(repositories)) {
        const card = projects.getByRole('article', { name, exact: true });
        await expect(card.getByRole('link', { name: repoLink }), name).toHaveAttribute('href', repository);
      }
    });

    test('featured cards show the app, its technologies and when it was built', async ({ page }) => {
      await page.goto(`${lang}/`);
      const projects = projectsSection(page, heading);

      for (const [name, period] of Object.entries(periods)) {
        await expect(projects.getByRole('article', { name, exact: true }), name).toContainText(period);
      }
      const bhCycling = projects.getByRole('article', { name: 'BH Cycling', exact: true });
      await expect(bhCycling.getByRole('img')).toBeVisible();
      await expect(bhCycling.getByRole('listitem').filter({ hasText: 'React Native' })).toBeVisible();
      await expect(projects.getByRole('article', { name: 'Runnoter', exact: true }).getByRole('img')).toBeVisible();
      await expect(projects.getByRole('article', { name: 'Betgrid', exact: true })).toContainText(screenshotsPending);
    });
  });
}

test('a link to #projects scrolls to the Projects section', async ({ page }) => {
  await page.goto('en/#projects');

  await expect(page.getByRole('heading', { level: 2, name: 'Projects' })).toBeInViewport();
});

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('the projects section fits the screen without horizontal scrolling', async ({ page }) => {
    await page.goto('en/');
    await page.getByText('Other projects', { exact: true }).click();
    await expect(page.getByRole('heading', { level: 3, name: 'Books Manager' })).toBeVisible();

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  });
});
