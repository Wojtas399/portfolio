import { getRelativeLocaleUrl } from 'astro:i18n';
import { sharedId } from '../i18n/content';
import { defaultLocale, locales } from '../i18n/locales';
import { parsePageUrl } from '../i18n/routing';
import { useTranslations } from '../i18n/ui';
import { caseStudyHref, getCaseStudies } from './case-studies';
import { getProfile } from './profile';

// Link previews: the image LinkedIn and messengers show for a shared link (og:image).
// Each language's home page and every case study get an image of their own, drawn at build time
// by src/pages/og/[...image].ts; the other pages (CV, the site root) show their language's home image.

/** The text drawn on a preview image: a title and the lines under it. */
export interface Preview {
  title: string;
  lines: string[];
}

/** astro-og-canvas draws every image at this size. */
export const previewSize = { width: 1200, height: 630 };

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Every preview image, by the pathname of the page it is for, e.g. '/portfolio/pl/projects/bh-cycling/'. */
export async function getPreviews(): Promise<Map<string, Preview>> {
  const previews = new Map<string, Preview>();
  for (const locale of locales) {
    const t = useTranslations(locale);
    const profile = await getProfile(locale);
    previews.set(getRelativeLocaleUrl(locale), { title: profile.name, lines: [profile.headline, profile.intro] });

    for (const project of await getCaseStudies(locale)) {
      const href = await caseStudyHref(locale, sharedId(project));
      if (href) {
        previews.set(href, {
          title: project.data.name,
          lines: [project.data.summary, `${t('caseStudy.label')} · ${profile.name}`],
        });
      }
    }
  }
  return previews;
}

/** Where a page's preview image is published, relative to the site root: 'og/pl/projects/bh-cycling.png'. */
export function previewFile(pagePathname: string): string {
  return `og/${pagePathname.slice(base.length).replace(/\/$/, '')}.png`;
}

/** The preview shown for a page: its own, else its language's home page one. */
export async function previewFor(pageUrl: URL): Promise<{ file: string; preview: Preview }> {
  const previews = await getPreviews();
  const own = previews.has(pageUrl.pathname)
    ? pageUrl.pathname
    : getRelativeLocaleUrl(parsePageUrl(pageUrl).locale ?? defaultLocale);
  return { file: previewFile(own), preview: previews.get(own)! };
}
