import { expect, test } from '@playwright/test';

// The ticket asks the section to cover how AI-written code is kept in check: skills, review, tests and CI.
const versions = [
  {
    lang: 'en',
    heading: 'How I work',
    topics: [/AI/, /skills/i, /review/i, /tests/i, /\bCI\b/],
    caseStudyLink: 'Read the BH Cycling case study',
  },
  {
    lang: 'pl',
    heading: 'Jak pracuję',
    topics: [/AI/, /skill/i, /review/i, /test/i, /\bCI\b/],
    caseStudyLink: 'Przeczytaj case study BH Cycling',
  },
];

for (const { lang, heading, topics, caseStudyLink } of versions) {
  test.describe(`${lang} home page`, () => {
    test('has a How I work section on the AI workflow, with BH Cycling as the example', async ({ page }) => {
      await page.goto(`${lang}/`);

      const section = page.getByRole('region', { name: heading });
      await expect(section.getByRole('heading', { level: 2, name: heading })).toBeVisible();
      await expect(section).toContainText('BH Cycling');
      for (const topic of topics) {
        await expect(section).toContainText(topic);
      }
    });

    test('opens at the How I work section from a #how-i-work link', async ({ page }) => {
      await page.goto(`${lang}/#how-i-work`);

      await expect(page.locator(':target')).toHaveAccessibleName(heading);
    });

    test('links to the BH Cycling case study once it exists', async ({ page, request }) => {
      const caseStudyPath = `${lang}/projects/bh-cycling/`;
      const caseStudy = await request.get(caseStudyPath);
      await page.goto(`${lang}/`);
      const link = page.getByRole('region', { name: heading }).getByRole('link', { name: caseStudyLink });

      if (!caseStudy.ok()) {
        await expect(link).toHaveCount(0);
        return;
      }
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/${caseStudyPath}$`));
    });
  });
}
