import { expect, test } from '@playwright/test';

const heroes = [
  {
    path: 'en/',
    photoAlt: 'Portrait of Wojciech Piekielny',
    projects: 'Projects',
    contact: 'Contact',
    intro: "I've been building mobile apps since 2021. Today I work at Droids On Roids, developing a React Native app for a client.",
  },
  {
    path: 'pl/',
    photoAlt: 'Portret Wojciecha Piekielnego',
    projects: 'Projekty',
    contact: 'Kontakt',
    intro: 'Tworzę aplikacje mobilne od 2021 roku. Obecnie pracuję w Droids On Roids, gdzie rozwijam aplikację w React Native dla klienta.',
  },
];

// "2 years", "3+ years", "2 lata", "5 lat", "kilka lat".
const yearsCount = /(\d+\+?|kilka|several|few)\s*(years?|lata|lat)\b/i;

for (const hero of heroes) {
  test.describe(`hero on ${hero.path}`, () => {
    test('introduces the author, their stack and their current employer', async ({ page }) => {
      await page.goto(hero.path);

      await expect(page.getByRole('heading', { level: 1, name: 'Wojciech Piekielny' })).toBeVisible();
      await expect(page.getByText('Mobile Developer · React Native & Flutter', { exact: true })).toBeVisible();
      await expect(page.getByText(hero.intro, { exact: true })).toBeVisible();
    });

    test('shows the author photo in modern formats at several sizes', async ({ page }) => {
      await page.goto(hero.path);

      const photo = page.getByRole('img', { name: hero.photoAlt });
      await expect(photo).toBeVisible();
      const offered = await photo.evaluate((img) =>
        [...(img.closest('picture')?.querySelectorAll('source') ?? [])].map((source) => ({
          type: source.type,
          sizes: source.srcset.split(',').length,
        })),
      );
      expect(offered.map((source) => source.type)).toEqual(['image/avif', 'image/webp']);
      for (const source of offered) {
        expect(source.sizes).toBeGreaterThan(1);
      }
      await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.currentSrc)).toMatch(/\.avif$/);
    });

    test('leads to the projects and contact sections', async ({ page }) => {
      await page.goto(hero.path);

      const heroSection = page.getByRole('region', { name: 'Wojciech Piekielny' });
      await expect(heroSection.getByRole('link', { name: hero.projects, exact: true })).toHaveAttribute('href', '#projects');
      await expect(heroSection.getByRole('link', { name: hero.contact, exact: true })).toHaveAttribute('href', '#contact');
    });

    test('shows continuity instead of counting years of experience', async ({ page }) => {
      await page.goto(hero.path);

      await expect(page.getByRole('region', { name: 'Wojciech Piekielny' })).not.toContainText(yearsCount);
    });
  });
}
