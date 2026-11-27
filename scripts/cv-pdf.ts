// Prints the built CV page of every language to PDF, into dist/, so the deploy publishes the PDFs with the site.
// Runs after `astro build` (`npm run build` runs both). Chromium loads the pages from dist/ at their published
// address, so nothing reaches the network (the analytics beacon is blocked) and relative links lead to the live site.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { rootUrl } from '../site.config.ts';
import { locales } from '../src/i18n/locales.ts';
import { cvPdfPath } from '../src/lib/cv-pdf.ts';

const dist = join(import.meta.dirname, '..', 'dist');
const rootPath = new URL(rootUrl).pathname;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(rootUrl)) {
      return route.abort();
    }
    const path = decodeURIComponent(url.pathname.slice(rootPath.length));
    const file = join(dist, path === '' || path.endsWith('/') ? `${path}index.html` : path);
    return existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
  });

  for (const locale of locales) {
    const response = await page.goto(`${rootUrl}${locale}/cv/`);
    if (response?.status() !== 200) {
      throw new Error(`No CV page for ${locale} in dist/: run astro build first.`);
    }
    const pdf = cvPdfPath(locale);
    // The page size and margins come from the CV's print styles (A4). Tagged: readers and ATS get the structure.
    await page.pdf({ path: join(dist, pdf), preferCSSPageSize: true, tagged: true });
    console.log(`CV printed to dist/${pdf}`);
  }
} finally {
  await browser.close();
}
