import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// Every case study has the same sections, in this order (spec: Case study structure).
const languages = [
  {
    lang: 'en',
    sections: ['Problem', 'Key decisions', 'The hardest problem', 'Quality', 'What I’d do differently today', 'Architecture diagram'],
    projectsHeading: 'Projects',
    caseStudyLink: 'Read the case study',
    repoLink: 'Code on GitHub',
    backLink: 'Back to projects',
    readingTime: (minutes: number) => `${minutes} min read`,
    tldr: 'TL;DR',
    tldrTerms: ['Technologies', 'Active', 'Platforms'],
    outcomes: 'Outcomes',
    cardLinkWithTime: (minutes: number) => `Read the case study (${minutes} min)`,
  },
  {
    lang: 'pl',
    sections: ['Problem', 'Kluczowe decyzje', 'Najtrudniejszy problem', 'Jakość', 'Co zrobiłbym dziś inaczej', 'Diagram architektury'],
    projectsHeading: 'Projekty',
    caseStudyLink: 'Przeczytaj case study',
    repoLink: 'Kod na GitHubie',
    backLink: 'Wróć do projektów',
    readingTime: (minutes: number) => `${minutes} min czytania`,
    tldr: 'W skrócie',
    tldrTerms: ['Technologie', 'Okres aktywności', 'Platformy'],
    outcomes: 'Efekty',
    cardLinkWithTime: (minutes: number) => `Przeczytaj case study (${minutes} min)`,
  },
];

// Add a project here once its case study is written. maxWords keeps it skimmable (diagram not counted).
const caseStudies = [
  { slug: 'bh-cycling', name: 'BH Cycling', repo: 'https://github.com/Wojtas399/bh-cycling-app', maxWords: 1000, highlights: 3 },
  { slug: 'runnoter', name: 'Runnoter', repo: 'https://github.com/Wojtas399/runnoter', maxWords: 850, highlights: 4 },
  { slug: 'betgrid', name: 'Betgrid', repo: 'https://github.com/Wojtas399/betgrid', maxWords: 850, highlights: 3 },
];

// Reading time assumes 200 words a minute, rounded up.
const wordsPerMinute = 200;

/** The words a visitor reads in the case study's sections, the architecture diagram left out. */
function bodyWords(page: Page): Promise<number> {
  return page
    .getByRole('main')
    .getByRole('heading', { level: 2 })
    .first()
    .evaluate((heading) => {
      const body = heading.parentElement!.cloneNode(true) as Element;
      body.querySelectorAll('figure').forEach((figure) => figure.remove());
      return (body.textContent ?? '').split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
    });
}

for (const {
  lang,
  sections,
  projectsHeading,
  caseStudyLink,
  repoLink,
  backLink,
  readingTime,
  cardLinkWithTime,
  tldr,
  tldrTerms,
  outcomes,
} of languages) {
  for (const { slug, name, repo, maxWords, highlights: highlightCount } of caseStudies) {
    test.describe(`${lang} ${name} case study`, () => {
      test('has every section, in order', async ({ page }) => {
        await page.goto(`${lang}/projects/${slug}/`);

        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
        await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveText(sections);
      });

      test('opens from the project card on the home page', async ({ page }) => {
        await page.goto(`${lang}/`);
        const card = page.getByRole('region', { name: projectsHeading, exact: true }).getByRole('article', { name, exact: true });
        const link = card.getByRole('link', { name: caseStudyLink });
        // Cards slide in as they scroll into view, so a click that scrolls first can land where the link was a frame earlier.
        await link.scrollIntoViewIfNeeded();

        await link.click();

        await expect(page).toHaveURL(new RegExp(`/${lang}/projects/${slug}/$`));
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      });

      test('opens with a TL;DR that fits the first screen: stack, period, platforms, three outcomes and the code', async ({
        page,
      }) => {
        await page.goto(`${lang}/projects/${slug}/`);
        const summary = page.getByRole('main').getByRole('region', { name: tldr, exact: true });

        await expect(summary).toBeInViewport({ ratio: 1 });
        await expect(summary.getByRole('term')).toHaveText(tldrTerms);
        for (const definition of await summary.getByRole('definition').all()) {
          await expect(definition).not.toBeEmpty();
        }
        const highlights = summary.getByRole('list', { name: outcomes, exact: true }).getByRole('listitem');
        await expect(highlights).toHaveCount(highlightCount);
        for (const highlight of await highlights.all()) {
          await expect(highlight).not.toBeEmpty();
        }
        await expect(summary.getByRole('link', { name: repoLink })).toHaveAttribute('href', repo);
      });

      test(`stays short enough to skim: at most ${maxWords} words, the diagram aside`, async ({ page }) => {
        await page.goto(`${lang}/projects/${slug}/`);

        expect(await bodyWords(page)).toBeLessThanOrEqual(maxWords);
      });

      test('says how long it takes to read, the same on the page and on its card', async ({ page }) => {
        await page.goto(`${lang}/projects/${slug}/`);
        const minutes = Math.max(1, Math.ceil((await bodyWords(page)) / wordsPerMinute));

        await expect(page.getByRole('main').getByText(readingTime(minutes), { exact: true })).toBeVisible();

        await page.goto(`${lang}/`);
        const card = page.getByRole('region', { name: projectsHeading, exact: true }).getByRole('article', { name, exact: true });
        await expect(card.getByRole('link', { name: caseStudyLink })).toContainText(cardLinkWithTime(minutes));
      });

      test('links to the code on GitHub and back to the projects on the home page', async ({ page }) => {
        await page.goto(`${lang}/projects/${slug}/`);

        await expect(page.getByRole('main').getByRole('link', { name: repoLink }).first()).toHaveAttribute('href', repo);

        await page.getByRole('link', { name: backLink }).first().click();
        await expect(page).toHaveURL(new RegExp(`/${lang}/#projects$`));
        await expect(page.getByRole('heading', { level: 2, name: projectsHeading, exact: true })).toBeInViewport();
      });
    });
  }
}

const switches = [
  { from: 'en', linkName: 'Polski', to: 'pl', section: 'Kluczowe decyzje' },
  { from: 'pl', linkName: 'English', to: 'en', section: 'Key decisions' },
];

for (const { from, linkName, to, section } of switches) {
  for (const { slug, name } of caseStudies) {
    test(`switching from ${from} to ${linkName} on the ${name} case study opens the same case study`, async ({ page }) => {
      await page.goto(`${from}/projects/${slug}/`);

      await page.getByRole('banner').getByRole('link', { name: linkName }).click();

      await expect(page).toHaveURL(new RegExp(`/${to}/projects/${slug}/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', to);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(page.getByRole('heading', { level: 2, name: section })).toBeVisible();
    });
  }
}

test.describe('on a 375 px wide phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const { lang } of languages) {
    for (const { slug, name } of caseStudies) {
      test(`the ${lang} ${name} architecture diagram fits the screen, with labels large and contrasted enough to read`, async ({
        page,
      }) => {
        await page.goto(`${lang}/projects/${slug}/`);
        const diagram = page.getByRole('main').getByRole('img', { name: /archite/i });
        await diagram.scrollIntoViewIfNeeded();
        await expect(diagram).toBeVisible();

        const labels = await diagram.evaluate((svg) => {
          // A canvas turns any CSS color syntax into sRGB bytes.
          const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
          const luminance = (color: string) => {
            context.clearRect(0, 0, 1, 1);
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
            const linear = (channel: number) => {
              const c = channel / 255;
              return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            };
            return { value: 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!), opaque: a === 255 };
          };
          // The color painted right behind a point: the topmost filled shape, else the nearest opaque background.
          const backdropAt = (x: number, y: number, label: Element) => {
            for (const element of document.elementsFromPoint(x, y)) {
              if (element === label || label.contains(element)) continue;
              const style = getComputedStyle(element);
              const paint = element instanceof SVGElement ? (element === svg ? 'none' : style.fill) : style.backgroundColor;
              if (paint !== 'none' && luminance(paint).opaque) return luminance(paint).value;
            }
            return luminance(getComputedStyle(document.documentElement).backgroundColor).value;
          };
          const svgBox = svg.getBoundingClientRect();
          return [...svg.querySelectorAll('text')].map((label) => {
            const box = label.getBoundingClientRect();
            const text = luminance(getComputedStyle(label).fill).value;
            const backdrop = backdropAt(box.x + box.width / 2, box.y + box.height / 2, label);
            const [light, dark] = text > backdrop ? [text, backdrop] : [backdrop, text];
            return {
              text: label.textContent,
              fontSize: parseFloat(getComputedStyle(label).fontSize) * (svg as SVGSVGElement).getScreenCTM()!.a,
              contrast: (light + 0.05) / (dark + 0.05),
              insideDiagram: box.left >= svgBox.left && box.right <= svgBox.right,
            };
          });
        });

        const box = (await diagram.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(375);
        expect(labels.length).toBeGreaterThan(0);
        for (const label of labels) {
          expect(label.fontSize, `size of "${label.text}"`).toBeGreaterThanOrEqual(12);
          expect(label.contrast, `contrast of "${label.text}"`).toBeGreaterThanOrEqual(4.5);
          expect(label.insideDiagram, `"${label.text}" fits inside the diagram`).toBe(true);
        }
      });
    }
  }
});

test.describe('home page', () => {
  test('links only the projects with a written case study to one', async ({ page }) => {
    await page.goto('en/');

    const links = page.getByRole('link', { name: 'Read the case study' });
    await expect(links).toHaveCount(caseStudies.length);
    for (const [index, { slug }] of caseStudies.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', new RegExp(`/en/projects/${slug}/$`));
    }
  });
});
