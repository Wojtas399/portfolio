import { expect, test } from '@playwright/test';

// Hero buttons and other pages link to the home page sections by these anchors.
const anchors = [
  { path: 'en/#projects', heading: 'Projects' },
  { path: 'en/#experience', heading: 'Experience' },
  { path: 'en/#contact', heading: 'Contact' },
  { path: 'pl/#projects', heading: 'Projekty' },
  { path: 'pl/#experience', heading: 'Doświadczenie' },
  { path: 'pl/#contact', heading: 'Kontakt' },
];

for (const { path, heading } of anchors) {
  test(`/${path} scrolls to the ${heading} section`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole('heading', { level: 2, name: heading })).toBeInViewport();
  });
}

const sectionOrder = [
  { lang: 'en', headings: ['Projects', 'Experience', 'How I work', 'Contact'] },
  { lang: 'pl', headings: ['Projekty', 'Doświadczenie', 'Jak pracuję', 'Kontakt'] },
];

for (const { lang, headings } of sectionOrder) {
  test(`/${lang}/ shows the sections in order: ${headings.join(', ')}`, async ({ page }) => {
    await page.goto(`${lang}/`);

    await expect(page.getByRole('heading', { level: 2 })).toHaveText(headings);
  });
}
