import { expect, test } from '@playwright/test';

// Companies, roles and dates as on the author's LinkedIn, newest first.
const timelines = [
  {
    lang: 'en',
    heading: 'Experience',
    entries: [
      { company: 'Droids On Roids', role: 'Mobile Developer', period: 'Oct 2025 – present' },
      { company: 'Gotiva', role: 'React & Flutter Developer', period: 'Mar 2025 – Oct 2025' },
      { company: 'Synergity', role: 'Junior Flutter Engineer', period: 'Jan 2023 – Feb 2023' },
    ],
    education: 'Bachelor of Science: Computer Science and Measurement Systems, University of Wrocław, 2020–2024',
  },
  {
    lang: 'pl',
    heading: 'Doświadczenie',
    entries: [
      { company: 'Droids On Roids', role: 'Mobile Developer', period: 'paź 2025 – obecnie' },
      { company: 'Gotiva', role: 'React & Flutter Developer', period: 'mar 2025 – paź 2025' },
      { company: 'Synergity', role: 'Junior Flutter Engineer', period: 'sty 2023 – lut 2023' },
    ],
    education: 'Inżynier, Informatyka Stosowana i Systemy Pomiarowe, Uniwersytet Wrocławski, 2020–2024',
  },
];

for (const { lang, heading, entries, education } of timelines) {
  test.describe(`/${lang}/`, () => {
    test('shows the experience timeline, newest first', async ({ page }) => {
      await page.goto(`${lang}/`);

      const section = page.getByRole('region', { name: heading });
      await expect(section).toBeVisible();
      await expect(section.getByRole('heading', { level: 3 })).toHaveText(entries.map(({ company }) => company));

      for (const { company, role, period } of entries) {
        const entry = section.getByRole('listitem').filter({ has: page.getByRole('heading', { name: company }) });
        await expect(entry).toContainText(role);
        await expect(entry).toContainText(period);
      }
    });

    test('describes the current project as a React Native app under NDA', async ({ page }) => {
      await page.goto(`${lang}/`);

      const current = page
        .getByRole('region', { name: heading })
        .getByRole('listitem')
        .filter({ has: page.getByRole('heading', { name: 'Droids On Roids' }) });
      await expect(current).toContainText('React Native');
      await expect(current).toContainText('NDA');
    });

    test('shows education in one line', async ({ page }) => {
      await page.goto(`${lang}/`);

      await expect(page.getByRole('region', { name: heading }).getByText(education)).toBeVisible();
    });
  });
}
