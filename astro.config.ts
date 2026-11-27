import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { basePath, siteUrl } from './site.config';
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
  vite: {
    plugins: [tailwindcss()],
  },
});
