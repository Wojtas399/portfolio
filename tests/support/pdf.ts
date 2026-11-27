import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

interface Pdf {
  /** The text a reader can select and copy, text runs joined by spaces, whitespace collapsed. */
  text: string;
  /** Width and height of every page, in points (1/72 in). */
  pages: { width: number; height: number }[];
  /** Addresses of the links a reader can click. */
  links: string[];
}

export async function readPdf(data: Buffer): Promise<Pdf> {
  const document = await getDocument({ data: new Uint8Array(data) }).promise;
  const runs: string[] = [];
  const pages: Pdf['pages'] = [];
  const links: string[] = [];
  for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    const [, , width, height] = page.view;
    pages.push({ width, height });
    for (const item of (await page.getTextContent()).items) {
      if ('str' in item) {
        runs.push(item.str);
      }
    }
    for (const annotation of await page.getAnnotations()) {
      if (annotation.subtype === 'Link' && annotation.url) {
        links.push(annotation.url);
      }
    }
  }
  return { text: runs.join(' ').replace(/\s+/g, ' '), pages, links };
}
