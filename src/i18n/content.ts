import { getCollection, getEntry } from 'astro:content';
import type { CollectionEntry, CollectionKey } from 'astro:content';
import type { Locale } from './locales';

// Read side of localizedGlob(): entry ids are `<locale>/<id>`.

/** All entries of a collection in one language. */
export function getLocalizedEntries<C extends CollectionKey>(
  collection: C,
  locale: Locale,
): Promise<CollectionEntry<C>[]> {
  return getCollection(collection, (entry) => entry.id.startsWith(`${locale}/`));
}

/** One entry in one language. Throws when it does not exist. */
export async function getLocalizedEntry<C extends CollectionKey>(
  collection: C,
  locale: Locale,
  id: string,
): Promise<CollectionEntry<C>> {
  const entry = await getEntry(collection, `${locale}/${id}`);
  if (!entry) {
    throw new Error(`Missing "${id}" in collection "${collection}" for locale "${locale}"`);
  }
  // getEntry's conditional return type does not narrow for a generic collection.
  return entry as CollectionEntry<C>;
}

/** The language-independent id shared by all language versions of an entry. */
export function sharedId(entry: { id: string }): string {
  return entry.id.slice(entry.id.indexOf('/') + 1);
}
