import { expect, test } from '@playwright/test';

// Add a project here once its Projects entry has a `recording`, with each language's video file.
const recordings = [{ slug: 'bh-cycling', name: 'BH Cycling', files: { en: 'bh-cycling-en.mp4', pl: 'bh-cycling.mp4' } }];

const languages = [
  { lang: 'en' as const, strip: 'Screenshots', label: (name: string) => `Screen recording of ${name}` },
  { lang: 'pl' as const, strip: 'Screenshoty', label: (name: string) => `Nagranie ekranu aplikacji ${name}` },
];

for (const { lang, strip, label } of languages) {
  for (const { slug, name, files } of recordings) {
    test(`the ${lang} ${name} case study shows the screen recording, muted, in a loop, next to the screenshots`, async ({ page }) => {
      await page.goto(`${lang}/projects/${slug}/`);
      const video = page.getByRole('main').getByLabel(label(name));

      await expect(video).toBeVisible();
      await expect(video).toHaveJSProperty('muted', true);
      await expect(video).toHaveJSProperty('loop', true);
      await expect(video).toHaveAttribute('playsinline');
      await expect(video).toHaveAttribute('poster', /.+/);
      await expect(page.getByRole('list', { name: strip }).getByLabel(label(name))).toHaveCount(1);

      const src = await video.evaluate((element: HTMLVideoElement) => element.src);
      // A recording with captions has a video per language.
      expect(new URL(src).pathname.split('/').pop()).toBe(files[lang]);
      const file = await page.request.get(src);
      expect(file.ok()).toBe(true);
      expect(file.headers()['content-type']).toBe('video/mp4');
    });
  }
}

for (const viewport of [
  { width: 375, height: 812 },
  { width: 1280, height: 720 },
]) {
  test.describe(`on a ${viewport.width} px wide screen`, () => {
    test.use({ viewport });

    for (const { slug, name } of recordings) {
      test(`the ${name} recording is large enough for its play and full screen controls, and leads the screenshots`, async ({
        page,
      }) => {
        await page.goto(`en/projects/${slug}/`);
        const strip = page.getByRole('list', { name: 'Screenshots' });
        const video = strip.getByLabel(`Screen recording of ${name}`);

        // Below about 220 px Chrome's built-in controls drop the play and full screen buttons.
        expect((await video.boundingBox())!.width).toBeGreaterThanOrEqual(220);
        // Scrolled to its start, the strip shows its first item whole, also when it overflows.
        const firstItemShown = await strip.evaluate((list) => {
          list.scrollLeft = 0;
          return list.firstElementChild!.getBoundingClientRect().left >= list.getBoundingClientRect().left;
        });
        expect(firstItemShown).toBe(true);
        await expect(strip.getByRole('listitem').first().getByLabel(`Screen recording of ${name}`)).toHaveCount(1);
      });
    }
  });
}

test.describe('for a visitor who doesn’t mind motion', () => {
  test.use({ reducedMotion: 'no-preference' });

  for (const { slug, name } of recordings) {
    test(`the ${name} recording plays on its own`, async ({ page }) => {
      await page.goto(`en/projects/${slug}/`);
      const video = page.getByRole('main').getByLabel(`Screen recording of ${name}`);

      await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0.5);
      await expect(video).toHaveJSProperty('paused', false);
    });
  }
});

for (const { visitor, options } of [
  { visitor: 'who prefers reduced motion', options: { reducedMotion: 'reduce' as const } },
  { visitor: 'without JavaScript', options: { javaScriptEnabled: false } },
]) {
  test.describe(`for a visitor ${visitor}`, () => {
    test.use(options);

    for (const { slug, name } of recordings) {
      test(`the ${name} recording waits on its poster, with controls to play it`, async ({ page }) => {
        await page.goto(`en/projects/${slug}/`);
        await page.waitForLoadState('load');
        const video = page.getByRole('main').getByLabel(`Screen recording of ${name}`);

        await expect(video).not.toHaveAttribute('autoplay');
        await expect(video).toHaveJSProperty('controls', true);
        // Long enough for playback to have started if it were going to (see the test above).
        await page.waitForTimeout(1500);
        await expect(video).toHaveJSProperty('paused', true);
        await expect(video).toHaveJSProperty('currentTime', 0);

        const poster = await page.request.get(await video.evaluate((element: HTMLVideoElement) => element.poster));
        expect(poster.ok()).toBe(true);
        expect(poster.headers()['content-type']).toMatch(/^image\//);
      });
    }
  });
}
