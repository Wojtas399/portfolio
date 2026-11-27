// Interface text (labels, buttons, section headings), one dictionary per language.
// English defines the keys; every other language must translate all of them, or `astro check` fails the build.
import type { Locale } from './locales';

const en = {
  'languageSwitcher.label': 'Language',
  'hero.projects': 'Projects',
  'hero.contact': 'Contact',
} as const;

export type UiKey = keyof typeof en;

const pl: Record<UiKey, string> = {
  'languageSwitcher.label': 'Język',
  'hero.projects': 'Projekty',
  'hero.contact': 'Kontakt',
};

const dictionaries: Record<Locale, Record<UiKey, string>> = { en, pl };

export function useTranslations(locale: Locale): (key: UiKey) => string {
  return (key) => dictionaries[locale][key];
}

/** Each language's name in that language, as shown in the language switcher. */
export const languageNames: Record<Locale, string> = {
  en: 'English',
  pl: 'Polski',
};
