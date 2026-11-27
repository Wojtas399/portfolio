// Draws the link preview images (src/lib/previews.ts) at build time: /og/<locale>.png for the home
// pages, /og/<locale>/projects/<slug>.png for case studies. A new case study gets its image with no
// changes here.
import { OGImageRoute } from 'astro-og-canvas';
import palette from '../../styles/global.css?raw';
import { getPreviews, previewFile } from '../../lib/previews';
import type { Preview } from '../../lib/previews';

type RGBColor = [number, number, number];

// The site's palette tokens, read from the one place they are defined.
function color(token: string): RGBColor {
  const hex = palette.match(new RegExp(`--color-${token}:\\s*#([0-9a-f]{6});`, 'i'))?.[1];
  if (!hex) {
    throw new Error(`Open Graph images: src/styles/global.css has no --color-${token} written as #rrggbb`);
  }
  return [0, 2, 4].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as RGBColor;
}

// The default font has Latin glyphs only (no ą, ę, ł, ż…) and is downloaded at build time;
// these files cover Polish. Paths are relative to the project root.
const fonts = ['./src/assets/fonts/NotoSans-Regular.ttf', './src/assets/fonts/NotoSans-Bold.ttf'];

export const { getStaticPaths, GET } = await OGImageRoute<Preview>({
  pages: Object.fromEntries(await getPreviews()),
  getSlug: (pagePathname) => previewFile(pagePathname).slice('og/'.length),
  getImageOptions: (_pagePathname, { title, lines }) => ({
    title,
    description: lines.join('\n\n'),
    fonts,
    bgGradient: [color('canvas')],
    border: { color: color('accent'), width: 16, side: 'inline-start' },
    padding: 72,
    font: {
      title: { families: ['Noto Sans'], weight: 'Bold', size: 88, lineHeight: 1.1, color: color('fg') },
      description: { families: ['Noto Sans'], size: 40, lineHeight: 1.35, color: color('fg-muted') },
    },
  }),
});
