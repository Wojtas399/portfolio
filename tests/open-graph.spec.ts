import { expect, test, type Page } from '@playwright/test';
import { crawlSite, publishedRoot, sitePath } from './support/site';

// Run without JavaScript, so the site root shows its language links instead of redirecting,
// as it does for the crawlers that build link previews.
test.use({ javaScriptEnabled: false });

async function meta(page: Page, key: string): Promise<string> {
  const values = await page
    .locator(`meta[property="${key}"], meta[name="${key}"]`)
    .evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content')?.trim() ?? ''));
  expect(values, `${page.url()} has exactly one ${key}`).toHaveLength(1);
  return values[0]!;
}

function pngSize(png: Buffer): { width: number; height: number } {
  expect(png.subarray(1, 4).toString('latin1'), 'the image is a PNG').toBe('PNG');
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}

test('every page has Open Graph and Twitter Card tags with a preview image that exists', async ({ page, request }) => {
  for (const path of await crawlSite(page)) {
    await page.goto(path);
    const image = await meta(page, 'og:image');

    expect(await meta(page, 'og:title'), `${path} og:title`).toBe(await page.title());
    expect(await meta(page, 'og:description'), `${path} og:description`).toBe(
      await page.locator('meta[name="description"]').getAttribute('content'),
    );
    // The page's own address, without tracking parameters such as ?ref=cv.
    expect(await meta(page, 'og:url'), `${path} og:url`).toBe(`${publishedRoot}${path.replace(/[?#].*/, '')}`);
    expect(image.startsWith(publishedRoot), `${path} og:image ${image} is an absolute URL of the site`).toBe(true);
    expect(await meta(page, 'twitter:card'), `${path} twitter:card`).toBe('summary_large_image');
    expect(await meta(page, 'twitter:image'), `${path} twitter:image`).toBe(image);

    const response = await request.get(sitePath(image, page.url())!);
    expect(response.ok(), `${path}: ${image} exists`).toBe(true);
    expect(response.headers()['content-type']).toBe('image/png');
    expect(pngSize(await response.body()), `${path}: ${image} has the size link previews expect`).toEqual({
      width: 1200,
      height: 630,
    });
  }
});

async function previewImage(page: Page, path: string): Promise<string> {
  await page.goto(path);
  return sitePath(await meta(page, 'og:image'), page.url())!;
}

test('the home page and every case study, in each language, have a preview image of their own', async ({ page }) => {
  const pages = await crawlSite(page);
  const caseStudies = pages.filter((path) => /^[a-z]{2}\/projects\/[^/]+\/$/.test(path));
  expect(caseStudies.length, 'the site has case studies').toBeGreaterThan(0);

  const images = new Map<string, string>();
  for (const path of ['en/', 'pl/', ...caseStudies]) {
    const image = await previewImage(page, path);
    expect(images.get(image), `${path} shares its preview image ${image} with ${images.get(image)}`).toBeUndefined();
    images.set(image, path);
  }

  // Other pages show the home page's image in their language.
  for (const path of pages.filter((path) => /^[a-z]{2}\/cv\/$/.test(path))) {
    expect(await previewImage(page, path), `${path} preview image`).toBe(await previewImage(page, path.slice(0, 3)));
  }
  expect(await previewImage(page, ''), 'the site root preview image').toBe(await previewImage(page, 'en/'));
});

test.describe('with JavaScript', () => {
  test.use({ javaScriptEnabled: true });

  test('preview images use the site palette: its background and an accent stripe', async ({ page }) => {
    for (const path of ['en/', 'pl/projects/bh-cycling/']) {
      const image = await previewImage(page, path);
      const colors = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [img.naturalWidth, img.naturalHeight];
        const context = canvas.getContext('2d')!;
        context.drawImage(img, 0, 0);
        const pixel = (x: number, y: number) => {
          const [r, g, b] = context.getImageData(x, y, 1, 1).data;
          return `rgb(${r}, ${g}, ${b})`;
        };
        const accent = document.createElement('span');
        accent.style.color = 'var(--color-accent)';
        document.body.append(accent);
        return {
          pageBackground: getComputedStyle(document.documentElement).backgroundColor,
          pageAccent: getComputedStyle(accent).color,
          imageCorner: pixel(canvas.width - 1, canvas.height - 1),
          imageLeftEdge: pixel(2, canvas.height / 2),
        };
      }, new URL(image, test.info().project.use.baseURL).href);

      expect(colors.imageCorner, `${image} background`).toBe(colors.pageBackground);
      expect(colors.imageLeftEdge, `${image} stripe on the left`).toBe(colors.pageAccent);
    }
  });
});
