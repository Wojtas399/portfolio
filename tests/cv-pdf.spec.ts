import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { basePath } from '../site.config';
import { readPdf } from './support/pdf';

// Both languages give the one CV, designed in Canva and kept in public/cv/.
const downloads = [
  { lang: 'en', section: 'Contact', link: 'Download CV' },
  { lang: 'pl', section: 'Kontakt', link: 'Pobierz CV' },
];

for (const { lang, section, link } of downloads) {
  test(`/${lang}/ Download CV downloads the CV as a PDF from a fixed address`, async ({ page }) => {
    await page.goto(`${lang}/`);
    const downloading = page.waitForEvent('download');
    await page.getByRole('region', { name: section }).getByRole('link', { name: link }).click();
    const download = await downloading;

    // Recruiters and e-mails link to this address directly, so it must not change.
    expect(new URL(download.url()).pathname).toBe(`${basePath}/cv/wojciech-piekielny-cv.pdf`);
    expect(download.suggestedFilename()).toBe('wojciech-piekielny-cv.pdf');
    const pdf = await readFile(await download.path());
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
  });
}

test('the CV is text that can be selected and copied, as ATS systems read it', async ({ request }) => {
  const response = await request.get('cv/wojciech-piekielny-cv.pdf');
  expect(response.headers()['content-type']).toBe('application/pdf');
  const { text } = await readPdf(await response.body());
  expect(text.toLowerCase()).toContain('mobile developer');
  expect(text).toContain('Professional experience');
});
