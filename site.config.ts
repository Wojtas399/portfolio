// The custom domain the site is published at, e.g. 'example.dev'. While it is
// null, GitHub Pages serves the site at https://wojtas399.github.io/portfolio/.
// Connecting a domain takes more than this line: see "Custom domain" in README.md.
const customDomain: string | null = null;

export const siteUrl = customDomain ? `https://${customDomain}` : 'https://wojtas399.github.io';
export const basePath = customDomain ? '' : '/portfolio';
// The published address of the site root, e.g. https://wojtas399.github.io/portfolio/
export const rootUrl = `${siteUrl}${basePath}/`;

// Cloudflare Web Analytics site token (Cloudflare dashboard → Web Analytics →
// Manage site). Pages load the cookie-free beacon only when it is set.
export const cloudflareAnalyticsToken: string | null = null;
