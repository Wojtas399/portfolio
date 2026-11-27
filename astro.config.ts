import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { basePath, rootUrl, siteUrl } from './site.config';
import { defaultLocale, locales } from './src/i18n/locales';

export default defineConfig({
  site: siteUrl,
  base: basePath,
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: {
      prefixDefaultLocale: true,
      // The site root is our own language picker (src/pages/index.astro), not a redirect to English.
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      // The root only picks a language and redirects; search engines get the language pages.
      filter: (page) => page !== rootUrl,
      // Links each page to its other-language versions (hreflang) in the sitemap.
      i18n: { defaultLocale, locales: Object.fromEntries(locales.map((locale) => [locale, locale])) },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
