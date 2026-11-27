// The site's languages. Imported by astro.config.ts, so keep this file free of astro: imports.
export const locales = ['en', 'pl'] as const;
export type Locale = (typeof locales)[number];

// English is the source of truth for content and the version shown when nothing else decides.
export const defaultLocale: Locale = 'en';

export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}
