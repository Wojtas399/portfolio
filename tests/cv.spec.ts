import { expect, test } from '@playwright/test';
import { publishedRoot } from './support/site';

// A4 in PDF points (1/72 in): 210 × 297 mm.
const a4 = { width: 595.28, height: 841.89 };

/** Width and height of every page in a PDF, in points. */
function pageSizes(pdf: Buffer): { width: number; height: number }[] {
  return [...pdf.toString('latin1').matchAll(/\/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)\s*\]/g)].map(
    ([, width, height]) => ({ width: Number(width), height: Number(height) }),
  );
}

const repositories = {
  'BH Cycling': 'https://github.com/Wojtas399/bh-cycling-app',
  Runnoter: 'https://github.com/Wojtas399/runnoter',
  Betgrid: 'https://github.com/Wojtas399/betgrid',
  Fiszkomaniak: 'https://github.com/Wojtas399/fiszkomaniak',
  'Books Manager': 'https://github.com/Wojtas399/books_manager',
};

// Companies, roles and dates as on the author's LinkedIn, newest first.
const cvs = [
  {
    lang: 'en',
    experience: {
      heading: 'Experience',
      entries: [
        { company: 'Droids On Roids', role: 'Mobile Developer', period: 'Oct 2025 – present' },
        { company: 'Gotiva', role: 'React & Flutter Developer', period: 'Mar 2025 – Oct 2025' },
        { company: 'Synergity', role: 'Junior Flutter Engineer', period: 'Jan 2023 – Feb 2023' },
      ],
    },
    projects: { heading: 'Projects', periods: { 'BH Cycling': 'May 2026 – present', Runnoter: 'Mar 2023 – Jan 2024' } },
    education: { heading: 'Education', text: 'Bachelor of Science: Computer Science and Measurement Systems, University of Wrocław, 2020–2024' },
    contact: { email: 'E-mail', portfolio: 'Portfolio' },
    homeLink: { section: 'Contact', name: 'View CV' },
  },
  {
    lang: 'pl',
    experience: {
      heading: 'Doświadczenie',
      entries: [
        { company: 'Droids On Roids', role: 'Mobile Developer', period: 'paź 2025 – obecnie' },
        { company: 'Gotiva', role: 'React & Flutter Developer', period: 'mar 2025 – paź 2025' },
        { company: 'Synergity', role: 'Junior Flutter Engineer', period: 'sty 2023 – lut 2023' },
      ],
    },
    projects: { heading: 'Projekty', periods: { 'BH Cycling': 'maj 2026 – obecnie', Runnoter: 'mar 2023 – sty 2024' } },
    education: { heading: 'Wykształcenie', text: 'Inżynier, Informatyka Stosowana i Systemy Pomiarowe, Uniwersytet Wrocławski, 2020–2024' },
    contact: { email: 'E-mail', portfolio: 'Portfolio' },
    homeLink: { section: 'Kontakt', name: 'Zobacz CV' },
  },
];

for (const { lang, experience, projects, education, contact, homeLink } of cvs) {
  test.describe(`/${lang}/cv/`, () => {
    test('opens from the contact section of the home page in the same language', async ({ page }) => {
      await page.goto(`${lang}/`);
      await page.getByRole('region', { name: homeLink.section }).getByRole('link', { name: homeLink.name }).click();

      await expect(page).toHaveURL(new RegExp(`/${lang}/cv/$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wojciech Piekielny');
    });

    test('is the CV in that language, headed by the author name', async ({ page }) => {
      const response = await page.goto(`${lang}/cv/`);

      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wojciech Piekielny');
      await expect(page.getByText('Mobile Developer · React Native & Flutter')).toBeVisible();
    });

    test('lists the experience, newest first', async ({ page }) => {
      await page.goto(`${lang}/cv/`);

      const section = page.getByRole('region', { name: experience.heading });
      await expect(section.getByRole('heading', { level: 3 })).toHaveText(
        experience.entries.map(({ company }) => company),
      );
      for (const { company, role, period } of experience.entries) {
        const entry = section.getByRole('listitem').filter({ has: page.getByRole('heading', { name: company }) });
        await expect(entry).toContainText(role);
        await expect(entry).toContainText(period);
      }
    });

    test('lists every project, featured first, with its period and repository', async ({ page }) => {
      await page.goto(`${lang}/cv/`);

      const section = page.getByRole('region', { name: projects.heading });
      await expect(section.getByRole('heading', { level: 3 })).toHaveText(Object.keys(repositories));
      for (const [name, repository] of Object.entries(repositories)) {
        const entry = section.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
        await expect(entry.getByRole('link'), name).toHaveAttribute('href', repository);
      }
      for (const [name, period] of Object.entries(projects.periods)) {
        const entry = section.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
        await expect(entry, name).toContainText(period);
      }
    });

    test('shows education in one line', async ({ page }) => {
      await page.goto(`${lang}/cv/`);

      await expect(page.getByRole('region', { name: education.heading })).toContainText(education.text);
    });

    test('gives e-mail, LinkedIn, GitHub and a tagged link to the portfolio in that language', async ({ page }) => {
      await page.goto(`${lang}/cv/`);

      const main = page.getByRole('main');
      await expect(main.getByRole('link', { name: new RegExp(`^${contact.email}`) })).toHaveAttribute(
        'href',
        /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/,
      );
      await expect(main.getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute(
        'href',
        'https://www.linkedin.com/in/wojtek-piekielny-357243200/',
      );
      await expect(main.getByRole('link', { name: /^GitHub/ })).toHaveAttribute('href', 'https://github.com/Wojtas399');
      // Absolute, so it still works from the printed PDF, and tagged so the visit counts as coming from the CV.
      await expect(main.getByRole('link', { name: new RegExp(`^${contact.portfolio}`) })).toHaveAttribute(
        'href',
        `${publishedRoot}${lang}/?ref=cv`,
      );
    });

    test('is plain text, with nothing shown as an image', async ({ page }) => {
      await page.goto(`${lang}/cv/`);

      await expect(page.locator('img, svg, canvas, picture, video')).toHaveCount(0);
    });

    test('printed, leaves out the navigation and keeps the whole CV', async ({ page }) => {
      await page.goto(`${lang}/cv/`);
      await page.emulateMedia({ media: 'print' });

      await expect(page.getByRole('banner')).toBeHidden();
      await expect(page.getByRole('navigation')).toBeHidden();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      for (const heading of [experience.heading, projects.heading, education.heading]) {
        await expect(page.getByRole('region', { name: heading })).toBeVisible();
      }
    });

    test('prints on A4 pages', async ({ page }) => {
      await page.goto(`${lang}/cv/`);
      // preferCSSPageSize: the page size comes from the CV's print styles, not from the printer settings.
      const sizes = pageSizes(await page.pdf({ preferCSSPageSize: true }));

      expect(sizes.length).toBeGreaterThan(0);
      for (const { width, height } of sizes) {
        expect(width).toBeCloseTo(a4.width, 0);
        expect(height).toBeCloseTo(a4.height, 0);
      }
    });
  });
}
