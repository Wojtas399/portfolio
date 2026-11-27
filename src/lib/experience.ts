import { getLocalizedEntries } from '../i18n/content';
import type { Locale } from '../i18n/locales';

/** Experience entries in one language, newest first. */
export async function getExperience(locale: Locale) {
  const entries = await getLocalizedEntries('experience', locale);
  return entries.map((entry) => entry.data).sort((a, b) => b.start.localeCompare(a.start));
}

/** '2025-10' -> 'Oct 2025' (en), 'paź 2025' (pl). */
export function formatYearMonth(yearMonth: string, locale: Locale): string {
  const [year, month] = yearMonth.split('-').map(Number);
  return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, month - 1)),
  );
}
