/** A link's address as readers see it: 'https://www.linkedin.com/in/name/?ref=cv' -> 'linkedin.com/in/name'. */
export function displayUrl(url: string): string {
  const { host, pathname } = new URL(url);
  return `${host.replace(/^www\./, '')}${pathname}`.replace(/\/$/, '');
}
