import { defineMiddleware } from 'astro:middleware';
import { rootUrl } from '../site.config';

// Every link to another site, in components and in Markdown alike, opens in a new tab, so the portfolio
// stays open behind it. Links within the site (case studies, sections, the language switcher) stay in the tab.
const externalLink = /<a\b(?=[^>]*\shref="https?:\/\/)(?![^>]*\starget=)[^>]*>/g;

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.startsWith('text/html')) {
    return response;
  }
  const html = (await response.text()).replace(externalLink, (tag) =>
    tag.includes(`href="${rootUrl}`) ? tag : `${tag.slice(0, -1)} target="_blank" rel="noopener noreferrer">`,
  );
  return new Response(html, response);
});
