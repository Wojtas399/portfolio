import { glob } from 'astro/loaders';
import type { Loader } from 'astro/loaders';
import { locales } from './locales';

// Loader for collections whose entries exist once per language, laid out as
// `<base>/<locale>/<id>.<ext>` (e.g. projects/en/bh-cycling.md, projects/pl/bh-cycling.md).
// Entry ids are `<locale>/<id>`; the shared `<id>` links the language versions.
// Fails the build when an entry is missing in any language or sits outside a locale folder.
export function localizedGlob(options: { pattern: string; base: string }): Loader {
  const inner = glob({
    ...options,
    // Always derive the id from the path, so a `slug` field in the data cannot break the pairing.
    generateId: ({ entry }) => entry.replace(/\.[^/.]+$/, '').replace(/\/index$/, ''),
  });

  return {
    name: 'localized-glob',
    load: async (context) => {
      await inner.load(context);
      const problems = findParityProblems(context.store.keys());
      if (problems.length > 0) {
        throw new Error(
          `Collection "${context.collection}" (${options.base}) is not available in every language:\n` +
            problems.map((problem) => `  - ${problem}`).join('\n'),
        );
      }
    },
  };
}

function findParityProblems(ids: string[]): string[] {
  const problems: string[] = [];
  const localesById = new Map<string, Set<string>>();

  for (const fullId of ids) {
    const [locale, ...rest] = fullId.split('/');
    const id = rest.join('/');
    if (!id || !(locales as readonly string[]).includes(locale)) {
      problems.push(`"${fullId}" is not inside a locale folder (${locales.join(', ')})`);
      continue;
    }
    localesById.set(id, (localesById.get(id) ?? new Set()).add(locale));
  }

  for (const [id, present] of localesById) {
    const missing = locales.filter((locale) => !present.has(locale));
    if (missing.length > 0) {
      problems.push(`"${id}" has no ${missing.join(', ')} version`);
    }
  }
  return problems;
}
