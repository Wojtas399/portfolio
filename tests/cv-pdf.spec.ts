import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { basePath } from '../site.config';
import { readPdf } from './support/pdf';
import { publishedRoot } from './support/site';

// A4 in PDF points (1/72 in): 210 × 297 mm.
const a4 = { width: 595.28, height: 841.89 };

// What the CV says in each language, as on the CV page (tests/cv.spec.ts).
const downloads = [
  {
    lang: 'en',
    section: 'Contact',
    link: 'Download CV',
    text: ['Experience', 'Oct 2025 – present', 'Projects', 'Education', 'University of Wrocław, 2020–2024'],
  },
  {
    lang: 'pl',
    section: 'Kontakt',
    link: 'Pobierz CV',
    text: ['Doświadczenie', 'paź 2025 – obecnie', 'Projekty', 'Wykształcenie', 'Uniwersytet Wrocławski, 2020–2024'],
  },
];

for (const { lang, section, link, text } of downloads) {
  test.describe(`/${lang}/ Download CV`, () => {
    test('downloads the CV of that language as a PDF from a fixed address', async ({ page }) => {
      await page.goto(`${lang}/`);
      const downloading = page.waitForEvent('download');
      await page.getByRole('region', { name: section }).getByRole('link', { name: link }).click();
      const download = await downloading;

      // Recruiters and e-mails link to this address directly, so it must not change.
      expect(new URL(download.url()).pathname).toBe(`${basePath}/${lang}/cv/wojciech-piekielny-cv-${lang}.pdf`);
      expect(download.suggestedFilename()).toBe(`wojciech-piekielny-cv-${lang}.pdf`);
      const pdf = await readFile(await download.path());
      expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    });

    test('is the CV in that language, as text that can be selected and copied', async ({ request }) => {
      const response = await request.get(`${lang}/cv/wojciech-piekielny-cv-${lang}.pdf`);
      expect(response.headers()['content-type']).toBe('application/pdf');

      // Whole words, as ATS systems and copy-paste need them. Case aside: the CV sets its section headings in capitals.
      const pdf = (await readPdf(await response.body())).text.toLowerCase();
      for (const expected of ['Wojciech Piekielny', 'Mobile Developer · React Native & Flutter', ...text]) {
        expect(pdf).toContain(expected.toLowerCase());
      }
    });

    test('is printed on A4, with links that open the published site', async ({ request }) => {
      const response = await request.get(`${lang}/cv/wojciech-piekielny-cv-${lang}.pdf`);
      const { pages, links } = await readPdf(await response.body());

      expect(pages.length).toBeGreaterThan(0);
      for (const { width, height } of pages) {
        expect(width).toBeCloseTo(a4.width, 0);
        expect(height).toBeCloseTo(a4.height, 0);
      }
      expect(links).toContain(`${publishedRoot}${lang}/?ref=cv`);
    });
  });
}
