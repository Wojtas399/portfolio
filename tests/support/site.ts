import type { Page } from '@playwright/test';
import { basePath, siteUrl } from '../../site.config';

/** Root of the published site; absolute URLs in the pages (hreflang) start with it. */
export const publishedRoot = `${siteUrl}${basePath}/`;

/**
 * Maps a URL found in a page to a path the tests can open (relative to baseURL),
 * or undefined when it points outside the site.
 */
export function sitePath(href: string, pageUrl: string): string | undefined {
  if (href.startsWith(publishedRoot)) {
    return href.slice(publishedRoot.length);
  }
  const url = new URL(href, pageUrl);
  const root = new URL(`${basePath}/`, pageUrl);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) {
    return undefined;
  }
  return url.pathname.slice(root.pathname.length);
}

/**
 * Every HTML page reachable from the site root through links and hreflang alternates,
 * as paths relative to baseURL ('' is the root). Run with JavaScript disabled, so the
 * root shows its language links instead of redirecting.
 */
export async function crawlSite(page: Page): Promise<string[]> {
  const found = new Set<string>(['']);
  const queue = [''];

  for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
    // Checked before opening: opening a file such as the CV PDF starts a download instead.
    const response = await page.request.head(path);
    if (!response.headers()['content-type']?.includes('text/html')) {
      found.delete(path);
      continue;
    }
    await page.goto(path);
    const hrefs = await page
      .locator('a[href], link[rel="alternate"][href]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('href') ?? ''));
    for (const href of hrefs) {
      const target = sitePath(href, page.url());
      if (target !== undefined && !found.has(target)) {
        found.add(target);
        queue.push(target);
      }
    }
  }
  return [...found].sort();
}

/** The page's hreflang alternates: language code -> path relative to baseURL. */
export async function languageAlternates(page: Page): Promise<Record<string, string | undefined>> {
  const links = await page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((elements) =>
      elements.map((element) => [element.getAttribute('hreflang') ?? '', element.getAttribute('href') ?? ''] as const),
    );
  return Object.fromEntries(links.map(([hreflang, href]) => [hreflang, sitePath(href, page.url())]));
}
