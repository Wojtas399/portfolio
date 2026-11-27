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
      contact: z.object({
        email: z.email(),
        linkedin: z.url(),
        github: z.url(),
      }),
      education: z.object({
        school: z.string().min(1),
        start: z.number().int(),
        end: z.number().int(),
      }),
      howIWork: z.object({
        intro: z.string().min(1),
        practices: z.array(z.object({ title: z.string().min(1), text: z.string().min(1) })).min(1),
        outro: z.string().min(1),
      }),
    }),
});

// Month precision, as on LinkedIn: '2025-10'.
const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected YYYY-MM');

const experience = defineCollection({
  loader: localizedGlob({ pattern: '**/*.yaml', base: './src/content/experience' }),
  schema: z
    .object({
      company: z.string().min(1),
      role: z.string().min(1),
      // Form of cooperation: full-time, contract, remote...
      employment: z.string().min(1),
      start: yearMonth,
      // No end: the current position.
      end: yearMonth.optional(),
      description: z.string().min(1),
      technologies: z.array(z.string().min(1)).min(1),
    })
    .refine(({ start, end }) => end === undefined || end >= start, { message: 'end is before start', path: ['end'] }),
});

export const collections = { profile, experience };
