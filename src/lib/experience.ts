import { getLocalizedEntries } from '../i18n/content';
import type { Locale } from '../i18n/locales';

/** Experience entries in one language, newest first. */
export async function getExperience(locale: Locale) {
  const entries = await getLocalizedEntries('experience', locale);
  return entries.map((entry) => entry.data).sort((a, b) => b.start.localeCompare(a.start));
}
