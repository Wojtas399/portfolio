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
        degree: z.string().min(1).optional(),
        start: z.number().int(),
        end: z.number().int(),
      }),
      howIWork: z.object({
        intro: z.string().min(1),
        practices: z.array(z.object({ title: z.string().min(1), text: z.string().min(1) })).min(1),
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
      // A short recording of the app: video file under public/, path relative to the site root.
      recording: z
        .object({
          src: z.string().min(1),
          poster: image(),
          // A promo video that draws its own phones gets no CSS frame, only rounded corners.
          includesDeviceFrame: z.boolean().default(false),
        })
        .optional(),
      // A case study's TL;DR: three or four outcomes. Required once the case study is written.
      highlights: z.array(z.string().min(1)).min(3).max(4).optional(),
      featured: z.boolean(),
      // Position among the featured projects, or among the other projects.
      order: z.number().int(),
    }),
});

export const collections = { profile, experience, projects };
