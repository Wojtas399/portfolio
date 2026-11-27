import { getEntry } from 'astro:content';

export async function getProfile(locale: string) {
  const entry = await getEntry('profile', locale);
  if (!entry) {
    throw new Error(`Missing profile for locale "${locale}" in src/content/profile/`);
  }
  return entry.data;
}
