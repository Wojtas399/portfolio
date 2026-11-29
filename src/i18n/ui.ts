// Interface text (labels, buttons, section headings), one dictionary per language.
// English defines the keys; every other language must translate all of them, or `astro check` fails the build.
import type { Locale } from './locales';

const en = {
  'languageSwitcher.label': 'Language',
  'hero.projects': 'Projects',
  'hero.contact': 'Contact',
  'period.present': 'present',
  'projects.label': 'selected work',
  'projects.heading': 'Projects',
  'projects.other': 'Other projects',
  'projects.technologies': 'Technologies',
  'projects.platforms': 'Platforms',
  'projects.period': 'Active',
  'projects.repoLink': 'Code on GitHub',
  'projects.screenshotsPending': 'Screenshots coming soon',
  'experience.label': 'career',
  'experience.heading': 'Experience',
  'experience.technologies': 'Technologies',
  'experience.education': 'Education',
  'contact.label': 'let’s talk',
  'contact.heading': 'Contact',
  'contact.lead': 'Want to talk about a role or a project? Write to me or find me on LinkedIn and GitHub.',
  'contact.email': 'E-mail',
  'contact.cv': 'View CV',
  'contact.cvDownload': 'Download CV',
  'cv.title': 'CV',
  'cv.description': 'CV with commercial experience, projects, education and contact details, ready to print on A4.',
  'howIWork.label': 'process',
  'howIWork.heading': 'How I work',
  'howIWork.caseStudyLink': 'Read the BH Cycling case study',
  'caseStudy.cardLink': 'Read the case study ({minutes} min)',
  'caseStudy.label': 'Case study',
  'caseStudy.readingTime': '{minutes} min read',
  'caseStudy.tldr': 'TL;DR',
  'caseStudy.highlights': 'Outcomes',
  'caseStudy.title': '{project} case study',
  'caseStudy.back': 'Back to projects',
  'caseStudy.screenshots': 'Screenshots',
  'caseStudy.recording': 'Screen recording of {project}',
  'caseStudy.contents': 'On this page',
  'caseStudy.problem': 'Problem',
  'caseStudy.decisions': 'Key decisions',
  'caseStudy.hardestProblem': 'The hardest problem',
  'caseStudy.quality': 'Quality',
  'caseStudy.differently': 'What I’d do differently today',
  'caseStudy.architecture': 'Architecture diagram',
} as const;

export type UiKey = keyof typeof en;

const pl: Record<UiKey, string> = {
  'languageSwitcher.label': 'Język',
  'hero.projects': 'Projekty',
  'hero.contact': 'Kontakt',
  'period.present': 'obecnie',
  'projects.label': 'wybrane prace',
  'projects.heading': 'Projekty',
  'projects.other': 'Inne projekty',
  'projects.technologies': 'Technologie',
  'projects.platforms': 'Platformy',
  'projects.period': 'Okres aktywności',
  'projects.repoLink': 'Kod na GitHubie',
  'projects.screenshotsPending': 'Screenshoty wkrótce',
  'experience.label': 'kariera',
  'experience.heading': 'Doświadczenie',
  'experience.technologies': 'Technologie',
  'experience.education': 'Wykształcenie',
  'contact.label': 'porozmawiajmy',
  'contact.heading': 'Kontakt',
  'contact.lead': 'Chcesz porozmawiać o roli lub projekcie? Napisz do mnie albo znajdź mnie na LinkedInie i GitHubie.',
  'contact.email': 'E-mail',
  'contact.cv': 'Zobacz CV',
  'contact.cvDownload': 'Pobierz CV',
  'cv.title': 'CV',
  'cv.description': 'CV z doświadczeniem komercyjnym, projektami, wykształceniem i danymi kontaktowymi, gotowe do druku na A4.',
  'howIWork.label': 'proces',
  'howIWork.heading': 'Jak pracuję',
  'howIWork.caseStudyLink': 'Przeczytaj case study BH Cycling',
  'caseStudy.cardLink': 'Przeczytaj case study ({minutes} min)',
  'caseStudy.label': 'Case study',
  'caseStudy.readingTime': '{minutes} min czytania',
  'caseStudy.tldr': 'W skrócie',
  'caseStudy.highlights': 'Efekty',
  'caseStudy.title': 'Case study {project}',
  'caseStudy.back': 'Wróć do projektów',
  'caseStudy.screenshots': 'Screenshoty',
  'caseStudy.recording': 'Nagranie ekranu aplikacji {project}',
  'caseStudy.contents': 'Na tej stronie',
  'caseStudy.problem': 'Problem',
  'caseStudy.decisions': 'Kluczowe decyzje',
  'caseStudy.hardestProblem': 'Najtrudniejszy problem',
  'caseStudy.quality': 'Jakość',
  'caseStudy.differently': 'Co zrobiłbym dziś inaczej',
  'caseStudy.architecture': 'Diagram architektury',
};

const dictionaries: Record<Locale, Record<UiKey, string>> = { en, pl };

/**
 * The text of a key in one language. A `{name}` placeholder takes `params.name`:
 * `t('caseStudy.title', { project: 'Runnoter' })`. A missing value fails the build.
 */
export function useTranslations(locale: Locale): (key: UiKey, params?: Record<string, string>) => string {
  return (key, params = {}) =>
    dictionaries[locale][key].replace(/\{(\w+)\}/g, (_, name: string) => {
      const value = params[name];
      if (value === undefined) {
        throw new Error(`UI text "${key}" (${locale}) needs a value for {${name}}.`);
      }
      return value;
    });
}

/** Each language's name in that language, as shown in the language switcher. */
export const languageNames: Record<Locale, string> = {
  en: 'English',
  pl: 'Polski',
};
