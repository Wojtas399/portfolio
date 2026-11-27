import { defineConfig } from 'astro/config';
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
  vite: {
    plugins: [tailwindcss()],
  },
});
