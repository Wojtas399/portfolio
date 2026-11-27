// The visitor's language choice, remembered across visits in localStorage.
import type { Locale } from './locales';

export const preferredLocaleKey = 'preferred-locale';

export function saveLocale(locale: Locale): void {
  try {
    localStorage.setItem(preferredLocaleKey, locale);
  } catch {
    // Storage blocked (privacy settings, some in-app browsers): the choice is not remembered.
  }
}
