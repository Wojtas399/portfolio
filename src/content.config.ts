import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One file per language, named after its locale: profile/en.yaml -> entry id "en".
const profile = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/profile' }),
  schema: z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    // One or two sentences about the author: the home page description in search results.
    description: z.string().min(1),
  }),
});

export const collections = { profile };
