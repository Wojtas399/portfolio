import type { CollectionEntry } from 'astro:content';
import { getLocalizedEntries, sharedId } from '../i18n/content';
import { defaultLocale, locales } from '../i18n/locales';
import type { Locale } from '../i18n/locales';

export type Project = CollectionEntry<'projects'>;

/** Featured projects and the other ones, each group in its set order. */
export async function getProjects(locale: Locale): Promise<{ featured: Project[]; other: Project[] }> {
  await assertLanguageVersionsAgree();
  const projects = (await getLocalizedEntries('projects', locale)).sort((a, b) => a.data.order - b.data.order);
  return {
    featured: projects.filter((project) => project.data.featured),
    other: projects.filter((project) => !project.data.featured),
  };
}

// Every language version repeats the project's facts; the build fails when a translation drifts from English.
async function assertLanguageVersionsAgree(): Promise<void> {
  const factsById = new Map((await getLocalizedEntries('projects', defaultLocale)).map((p) => [sharedId(p), facts(p)]));
  for (const locale of locales) {
    for (const project of await getLocalizedEntries('projects', locale)) {
      if (facts(project) !== factsById.get(sharedId(project))) {
        throw new Error(
          `Project "${project.id}" differs from its ${defaultLocale} version in more than the translated text ` +
            '(summary, screenshot alt, recording file with its captions, case study with its highlights). Keep every other field the same in every language.',
        );
      }
    }
  }
}

function facts({ data }: Project): string {
  return JSON.stringify({
    name: data.name,
    technologies: data.technologies,
    platforms: data.platforms,
    period: data.period,
    repo: data.repo,
    screenshots: data.screenshots.map(({ src, includesDeviceFrame }) => [imageShape(src), includesDeviceFrame]),
    // A recording may carry captions, so each language can point at its own video file.
    recording: data.recording && [imageShape(data.recording.poster), data.recording.includesDeviceFrame],
    featured: data.featured,
    order: data.order,
  });
}

// Reading an image's `src` would make Astro publish the unoptimized original, so images compare by shape.
function imageShape({ width, height, format }: ImageMetadata): string {
  return `${width}x${height}.${format}`;
}
