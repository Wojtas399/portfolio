import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** How opaque an element looks: its own opacity times that of every element it sits in. */
function shownOpacity(locator: Locator) {
  return locator.evaluate((element) => {
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    return opacity;
  });
}

/** How opaque the faintest part of an element looks: the element itself or any element inside it. */
function faintestPart(locator: Locator) {
  return locator.evaluate((element) => {
    const opacity = (element: Element) => {
      let opacity = 1;
      for (let node: Element | null = element; node; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      return opacity;
    };
    return Math.min(opacity(element), ...[...element.querySelectorAll('*')].map(opacity));
  });
}

/**
 * The text and images of the page's main content that take up space, in document order: a short
 * description of each, whether it fits in the viewport (or covers it) and whether it looks fully opaque.
 */
function content(page: Page) {
  return page.locator('main').evaluate((main) => {
    const opacity = (element: Element) => {
      let opacity = 1;
      for (let node: Element | null = element; node; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      return opacity;
    };
    return [...main.querySelectorAll('h1, h2, h3, p, li, dt, dd, a, summary, img')]
      .filter((element) => element.getClientRects().length > 0)
      .map((element) => {
        const { top, bottom } = element.getBoundingClientRect();
        return {
          description: `${element.tagName.toLowerCase()} "${(element.textContent || element.getAttribute('alt') || '').trim().slice(0, 40)}"`,
          inView: (top >= 0 && bottom <= window.innerHeight) || (top <= 0 && bottom >= window.innerHeight),
          shown: opacity(element) === 1,
        };
      });
  });
}

/** Scrolls the page at once to `y` and waits until a frame at that position has been drawn. */
async function scrollToY(page: Page, y: number) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
  // Scroll-driven styles catch up when a frame is drawn. A screenshot waits for one, also without
  // JavaScript (requestAnimationFrame callbacks never run then).
  await page.screenshot({ clip: { x: 0, y: 0, width: 1, height: 1 } });
}

for (const lang of ['en', 'pl']) {
  test.describe(`/${lang}/ for a visitor who prefers reduced motion`, () => {
    test.use({ reducedMotion: 'reduce' });

    test('shows all content at once, without animations', async ({ page }) => {
      await page.goto(`${lang}/`);

      const hidden = (await content(page)).filter(({ shown }) => !shown).map(({ description }) => description);
      expect(hidden).toEqual([]);
      expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    });
  });

  test.describe(`/${lang}/ without JavaScript`, () => {
    test.use({ javaScriptEnabled: false });

    test('shows every piece of content fully as the visitor scrolls through the page', async ({ page }) => {
      await page.goto(`${lang}/`);
      // Expand the collapsed parts ("Other projects"), so their content is checked too.
      for (const summary of await page.locator('main summary').all()) {
        await summary.click();
      }
      // They slide open, so the page reaches its full height once that has finished.
      await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished)));
      const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

      const seen = new Set<number>();
      let descriptions: string[] = [];
      for (let y = 0; ; y = Math.min(y + 40, maxScroll)) {
        await scrollToY(page, y);
        const items = await content(page);
        items.forEach(({ inView, shown }, index) => inView && shown && seen.add(index));
        descriptions = items.map(({ description }) => description);
        if (y === maxScroll) break;
      }

      expect(descriptions.filter((_, index) => !seen.has(index))).toEqual([]);
    });
  });
}

test('content further down the home page fades in once the visitor scrolls to it', async ({ page }) => {
  await page.goto('en/');
  const heading = page.getByRole('heading', { level: 2, name: 'Contact' });

  await expect.poll(() => faintestPart(heading)).toBeLessThan(1);

  await heading.scrollIntoViewIfNeeded();
  await expect.poll(() => faintestPart(heading)).toBe(1);
});

test('the project cards side by side appear one after another', async ({ page }) => {
  await page.goto('en/');
  const cards = page.getByRole('region', { name: 'Projects' }).getByRole('article');
  await expect(cards).toHaveCount(3);

  await cards.first().scrollIntoViewIfNeeded();
  await expect
    .poll(
      async () => {
        const [first, second, third] = await Promise.all([0, 1, 2].map((index) => shownOpacity(cards.nth(index))));
        return first > second && second > third;
      },
      { message: 'each card is less faded in than the one before it', intervals: [50] },
    )
    .toBe(true);

  for (const index of [0, 1, 2]) {
    await expect.poll(() => shownOpacity(cards.nth(index))).toBe(1);
  }
});
