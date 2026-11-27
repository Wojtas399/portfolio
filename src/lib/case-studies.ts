import { render } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import { getLocalizedEntries, getLocalizedEntry, sharedId } from '../i18n/content';
import { locales } from '../i18n/locales';
import type { Locale } from '../i18n/locales';
import { useTranslations } from '../i18n/ui';
import type { UiKey } from '../i18n/ui';
import type { Project } from './projects';

// A featured project's case study is the Markdown body of its Projects entry,
// src/content/projects/<locale>/<slug>.md, published at /<locale>/projects/<slug>/.
// A featured project with an empty body has no case study yet.

/** A project with its case study written, and the TL;DR its page opens with. */
export type CaseStudy = Project & { data: { role: string; highlights: string[] } };

/** The `##` sections every case study has, in this order. Their titles come from the UI dictionary. */
const sections = [
  'caseStudy.problem',
  'caseStudy.decisions',
  'caseStudy.hardestProblem',
  'caseStudy.quality',
  'caseStudy.differently',
  'caseStudy.architecture',
] as const satisfies readonly UiKey[];

const wordsPerMinute = 200;

/** Minutes a case study takes to read: the words of its body, without the architecture diagram, at 200 a minute. */
export function readingMinutes(project: Project): number {
  // The same text a browser shows: tags dropped, entities as one non-letter character (a no-break space as a space).
  const text = (project.rendered?.html ?? '')
    .replace(/<figure[\s\S]*?<\/figure>/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&(nbsp|#160|#xa0);/gi, ' ')
    .replace(/&[^;\s]+;/g, '_');
  const words = text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

function hasCaseStudy(project: Project): boolean {
  return project.data.featured && (project.body ?? '').trim() !== '';
}

function hasTldr(project: Project): project is CaseStudy {
  return project.data.role !== undefined && project.data.highlights !== undefined;
}

/** Link to a project's case study in one language, or undefined while it has none. */
export async function caseStudyHref(locale: Locale, slug: string): Promise<string | undefined> {
  const project = await getLocalizedEntry('projects', locale, slug);
  return hasCaseStudy(project) ? getRelativeLocaleUrl(locale, `projects/${slug}/`) : undefined;
}

/** The case studies in one language. Fails the build when any case study breaks the rules above. */
export async function getCaseStudies(locale: Locale): Promise<CaseStudy[]> {
  await assertCaseStudiesAreComplete();
  return (await getLocalizedEntries('projects', locale)).filter(hasCaseStudy).filter(hasTldr);
}

async function assertCaseStudiesAreComplete(): Promise<void> {
  const problems: string[] = [];
  const languagesById = new Map<string, Locale[]>();

  for (const locale of locales) {
    for (const project of await getLocalizedEntries('projects', locale)) {
      if (!project.data.featured) {
        if ((project.body ?? '').trim() !== '') {
          problems.push(`"${project.id}" has a Markdown body but is not featured; only featured projects have a case study`);
        }
        continue;
      }
      const languages = languagesById.get(sharedId(project)) ?? [];
      languagesById.set(sharedId(project), languages);
      if (hasCaseStudy(project)) {
        languages.push(locale);
        problems.push(...(await structureProblems(project, locale)));
      }
    }
  }

  for (const [id, languages] of languagesById) {
    if (languages.length > 0 && languages.length < locales.length) {
      problems.push(`"${id}" has a case study in ${languages.join(', ')} only; write it in ${locales.join(' and ')}`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Case studies are incomplete:\n${problems.map((problem) => `  - ${problem}`).join('\n')}`);
  }
}

async function structureProblems(project: Project, locale: Locale): Promise<string[]> {
  const t = useTranslations(locale);
  const expected = sections.map((key) => t(key));
  const { headings } = await render(project);
  const found = headings.filter(({ depth }) => depth === 2).map(({ text }) => text);
  const problems: string[] = [];

  if (!hasTldr(project)) {
    problems.push(`"${project.id}" needs a \`role\` and three \`highlights\` in its frontmatter, for the TL;DR its page opens with`);
  }
  if (headings.some(({ depth }) => depth === 1)) {
    problems.push(`"${project.id}" has a "#" heading; the page title is the project name, so sections start at "##"`);
  }
  if (JSON.stringify(found) !== JSON.stringify(expected)) {
    problems.push(
      `"${project.id}" must have exactly these "##" sections, in this order: ${expected.join(' → ')}. ` +
        `Found: ${found.join(' → ') || 'none'}`,
    );
  }
  const html = project.rendered?.html ?? '';
  if (!html.slice(html.lastIndexOf('<h2')).includes('<svg')) {
    problems.push(`"${project.id}" has no inline <svg> diagram in its "${expected.at(-1)}" section`);
  }
  return problems;
}
