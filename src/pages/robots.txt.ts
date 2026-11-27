import type { APIRoute } from 'astro';
import { rootUrl } from '../../site.config';

// Crawlers read robots.txt only at the domain root, so this starts to count
// once the custom domain is connected.
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${rootUrl}sitemap-index.xml\n`);
