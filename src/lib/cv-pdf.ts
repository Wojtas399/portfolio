import type { Locale } from '../i18n/locales';

/**
 * Where the CV of a language is published as a PDF, relative to the site root.
 * A fixed address, since people link to it directly. `npm run cv:pdf` prints it there after the build.
 */
export function cvPdfPath(locale: Locale): string {
  return `${locale}/cv/wojciech-piekielny-cv-${locale}.pdf`;
}
