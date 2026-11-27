import { getLocalizedEntry } from '../i18n/content';
import type { Locale } from '../i18n/locales';

export async function getProfile(locale: Locale) {
  const entry = await getLocalizedEntry('profile', locale, 'profile');
  return entry.data;
}
