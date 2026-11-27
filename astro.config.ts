import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { basePath, siteUrl } from './site.config';

export default defineConfig({
  site: siteUrl,
  base: basePath,
  i18n: {
    locales: ['en'],
    defaultLocale: 'en',
    routing: {
      prefixDefaultLocale: true,
    },
  },
  integrations: [
    sitemap({
      // The root only picks a language and redirects; search engines get the language pages.
      filter: (page) => page !== `${siteUrl}${basePath}/`,
      // Links each page to its other-language versions (hreflang) in the sitemap.
      i18n: { defaultLocale: 'en', locales: { en: 'en', pl: 'pl' } },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
