import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { localizedGlob } from './i18n/localized-glob';

// Every collection uses localizedGlob(): one file per language under <collection>/<locale>/,
// and the build fails when any entry lacks a translation.
const profile = defineCollection({
  loader: localizedGlob({ pattern: '**/*.yaml', base: './src/content/profile' }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      role: z.string().min(1),
      // One or two sentences about the author: the home page description in search results.
      description: z.string().min(1),
      // Hero: positioning line and the sentence under it. No years-of-experience count.
      headline: z.string().min(1),
      intro: z.string().min(1),
      // Every language points at the same file; only the alt text is translated.
      photo: z.object({ src: image(), alt: z.string().min(1) }),
    }),
});

export const collections = { profile };
