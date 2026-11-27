import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { cloudflareAnalyticsToken, rootUrl } from '../site.config';

function locs(xml: string): string[] {
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc!);
}

// Path relative to the Playwright baseURL, e.g. "en/".
function toSitePath(publishedUrl: string): string {
  expect(publishedUrl.startsWith(rootUrl), `${publishedUrl} is under ${rootUrl}`).toBe(true);
  return publishedUrl.slice(rootUrl.length);
}

async function sitemapPages(request: APIRequestContext): Promise<string[]> {
  const index = await request.get('sitemap-index.xml');
  expect(index.ok(), 'sitemap-index.xml exists').toBe(true);

  const pages: string[] = [];
  for (const sitemap of locs(await index.text())) {
    const response = await request.get(toSitePath(sitemap));
    expect(response.ok(), `${sitemap} exists`).toBe(true);
    pages.push(...locs(await response.text()).map(toSitePath));
  }
  return pages;
}

// Every HTML page reachable from the English home page through links and
// hreflang alternates. The site root is left out: it only picks a language.
async function reachablePages(page: Page): Promise<string[]> {
  const root = new URL(test.info().project.use.baseURL!);
  const seen = new Set<string>(['en/']);
  const queue = ['en/'];

  while (queue.length > 0) {
    const path = queue.shift()!;
    const response = await page.goto(path);
    expect(response?.ok(), `${path} loads`).toBe(true);

    const hrefs = await page
      .locator('a[href], link[rel="alternate"][hreflang]')
      .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));

    for (const href of hrefs) {
      const url = new URL(href);
      if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) continue;
      const linked = url.pathname.slice(root.pathname.length);
      const isPage = linked.endsWith('/');
      if (!isPage || linked === '' || seen.has(linked)) continue;
      seen.add(linked);
      queue.push(linked);
    }
  }
  return [...seen].sort();
}

test('the sitemap lists every page a visitor can reach, in every language', async ({ page, request }) => {
  const sitemap = await sitemapPages(request);

  expect(sitemap).toEqual(expect.arrayContaining(await reachablePages(page)));
});

test('robots.txt points search engines to the sitemap', async ({ request }) => {
  const robots = await request.get('robots.txt');

  expect(robots.ok(), 'robots.txt exists').toBe(true);
  expect(await robots.text()).toContain(`Sitemap: ${rootUrl}sitemap-index.xml`);
});

// Unique within a language: a page and its translation are alternates (hreflang), so they may share a title,
// such as the author's name and LinkedIn role, which stays in English.
test('every page in the sitemap has a title and description of its own in its language', async ({ page, request }) => {
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();

  for (const path of await sitemapPages(request)) {
    await page.goto(path);
    const lang = path.split('/')[0];
    const title = (await page.title()).trim();
    const description = await page.evaluate(
      () => document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() ?? '',
    );

    expect(title, `${path} has a title`).not.toBe('');
    expect(description, `${path} has a description`).not.toBe('');
    expect(titles.get(`${lang} ${title}`), `title "${title}" of ${path} is unique`).toBeUndefined();
    expect(descriptions.get(`${lang} ${description}`), `description of ${path} is unique`).toBeUndefined();
    titles.set(`${lang} ${title}`, path);
    descriptions.set(`${lang} ${description}`, path);
  }
});

for (const lang of ['en', 'pl']) {
  test(`the /${lang}/ home page is titled with the author's name and role, as on LinkedIn`, async ({ page }) => {
    await page.goto(`${lang}/`);

    await expect(page).toHaveTitle('Wojciech Piekielny · Mobile Developer');
  });
}

const analyticsBeacon = 'script[src="https://static.cloudflareinsights.com/beacon.min.js"]';

test('with an analytics token, every page loads the Cloudflare Web Analytics beacon', async ({ page, request }) => {
  test.skip(!cloudflareAnalyticsToken, 'no cloudflareAnalyticsToken in site.config.ts');

  for (const path of await sitemapPages(request)) {
    await page.goto(path);
    const beacons = await page
      .locator(analyticsBeacon)
      .evaluateAll((scripts) => scripts.map((script) => script.getAttribute('data-cf-beacon') ?? ''));

    expect(beacons.map((beacon) => JSON.parse(beacon).token), `${path} loads the beacon once`).toEqual([
      cloudflareAnalyticsToken,
    ]);
  }

  // The root redirects to a language page at once; that page counts the visit.
  const root = await request.get('');
  expect(await root.text(), 'the root has no beacon').not.toContain('static.cloudflareinsights.com');
});

test('without an analytics token, pages load no analytics', async ({ page, request }) => {
  test.skip(!!cloudflareAnalyticsToken, 'cloudflareAnalyticsToken is set in site.config.ts');

  for (const path of await sitemapPages(request)) {
    await page.goto(path);
    await expect(page.locator(analyticsBeacon), `${path} has no beacon`).toHaveCount(0);
  }
});

test('visiting the site sets no cookies, so there is no consent banner to show', async ({ page, request, context }) => {
  for (const path of await sitemapPages(request)) {
    await page.goto(path);
  }

  expect(await context.cookies()).toEqual([]);
});
