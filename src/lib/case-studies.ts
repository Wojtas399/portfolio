import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../i18n/locales';

// A featured project's case study is the Markdown body of its Projects entry,
// src/content/projects/<locale>/<slug>.md, published at /<locale>/projects/<slug>/.
const projectSources = import.meta.glob<string>('/src/content/projects/*/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function hasBody(source: string): boolean {
  return source.replace(/^---\r?\n[\s\S]*?\r?\n---/, '').trim() !== '';
}

/** Link to a project's case study in one language, or undefined while it has none. */
export function caseStudyHref(locale: Locale, slug: string): string | undefined {
  const source = projectSources[`/src/content/projects/${locale}/${slug}.md`];
  return source !== undefined && hasBody(source) ? getRelativeLocaleUrl(locale, `projects/${slug}/`) : undefined;
}
