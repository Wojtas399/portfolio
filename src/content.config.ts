import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { localizedGlob } from './i18n/localized-glob';

// Every collection uses localizedGlob(): one file per language under <collection>/<locale>/,
// and the build fails when any entry lacks a translation.
const profile = defineCollection({
  loader: localizedGlob({ pattern: '**/*.yaml', base: './src/content/profile' }),
  schema: z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    // One or two sentences about the author: the home page description in search results.
    description: z.string().min(1),
    howIWork: z.object({
      intro: z.string().min(1),
      practices: z.array(z.object({ title: z.string().min(1), text: z.string().min(1) })).min(1),
      outro: z.string().min(1),
    }),
  }),
});

export const collections = { profile };
