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
  }),
});

const yearMonth = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Expected a month as YYYY-MM');

// A project's slug is its file name: projects/<locale>/<slug>.md.
// The Markdown body of a featured project is its case study.
const projects = defineCollection({
  loader: localizedGlob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      summary: z.string().min(1),
      technologies: z.array(z.string().min(1)).min(1),
      platforms: z.array(z.enum(['Android', 'iOS', 'Web'])).min(1),
      // Months of the first and last commit; no end means the project is still active.
      period: z
        .object({ start: yearMonth, end: yearMonth.optional() })
        .refine(({ start, end }) => !end || end >= start, 'period.end is before period.start'),
      repo: z.url(),
      // The first screenshot is the one on the project card. None yet means the card shows a placeholder.
      screenshots: z.array(
        z.object({
          src: image(),
          alt: z.string().min(1),
          // Older READMEs ship screenshots with an iPhone already drawn around them; those get no CSS frame.
          includesDeviceFrame: z.boolean().default(false),
        }),
      ),
      // A short screen recording: video file under public/, path relative to the site root.
      recording: z.object({ src: z.string().min(1), poster: image() }).optional(),
      featured: z.boolean(),
      // Position among the featured projects, or among the other projects.
      order: z.number().int(),
    }),
});

export const collections = { profile, projects };
