import { isLocale } from './locales';
import type { Locale } from './locales';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/**
 * Splits a page URL into its language and the path its language versions share:
 * /portfolio/pl/projects/bh-cycling/ -> { locale: 'pl', path: 'projects/bh-cycling/' }.
 * The site root has no locale.
 */
export function parsePageUrl(url: URL): { locale: Locale | undefined; path: string } {
  const withinSite = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : '';
  const [first = '', ...rest] = withinSite.split('/');
  return isLocale(first) ? { locale: first, path: rest.join('/') } : { locale: undefined, path: withinSite };
}
