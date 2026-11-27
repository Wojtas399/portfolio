import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const linkedin = 'https://www.linkedin.com/in/wojtek-piekielny-357243200/';
const github = 'https://github.com/Wojtas399';

const sections = [
  { lang: 'en', heading: 'Contact' },
  { lang: 'pl', heading: 'Kontakt' },
];

async function contactLinks(page: Page, heading: string) {
  const section = page.getByRole('region', { name: heading });
  return {
    email: section.getByRole('link', { name: /^E-mail/ }),
    linkedin: section.getByRole('link', { name: /^LinkedIn/ }),
    github: section.getByRole('link', { name: /^GitHub/ }),
  };
}

for (const { lang, heading } of sections) {
  test(`/${lang}/ links to e-mail, LinkedIn and GitHub from the contact section`, async ({ page }) => {
    await page.goto(`${lang}/`);

    await expect(page.getByRole('region', { name: heading })).toBeVisible();
    const links = await contactLinks(page, heading);
    await expect(links.email).toHaveAttribute('href', /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/);
    await expect(links.linkedin).toHaveAttribute('href', linkedin);
    await expect(links.github).toHaveAttribute('href', github);
  });
}

test('both languages give the same e-mail address', async ({ page }) => {
  const hrefs = [];
  for (const { lang, heading } of sections) {
    await page.goto(`${lang}/`);
    hrefs.push(await (await contactLinks(page, heading)).email.getAttribute('href'));
  }

  expect(hrefs[1]).toBe(hrefs[0]);
});
