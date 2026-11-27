# Portfolio

Bilingual (PL/EN) static portfolio site built with Astro, hosted on GitHub Pages.

Live: https://wojtas399.github.io/portfolio/

Spec: [.scratch/portfolio/spec.md](.scratch/portfolio/spec.md)

## Requirements

Node 24 (see `.nvmrc`) and npm.

## Run locally

```sh
npm ci
npm run dev       # dev server at http://localhost:4321/portfolio/
npm run build     # type-check (astro check) and build to dist/
npm run preview   # serve the built dist/
```

## Tests

End-to-end tests use Playwright against the built site, not the dev server.
`npm test` builds the site, starts `astro preview` on port 4322 and runs
everything in `tests/`.

```sh
npx playwright install chromium   # once, downloads the browser
npm test
npx playwright test --ui          # interactive runner
PREVIEW_PORT=4400 npm test        # another port, e.g. to run two checkouts at once
```

## Content

Site content lives in Astro content collections under `src/content/`,
validated by Zod schemas in `src/content.config.ts`. A missing or invalid
field fails the build.

Every collection has one file per language: `src/content/<collection>/<locale>/<id>.<ext>`.
Files with the same `<id>` are language versions of one entry. English is the
source of truth, Polish its translation. The build fails when an entry is
missing in either language (collections use `localizedGlob()` from
`src/i18n/localized-glob.ts`).

- `src/content/profile/<locale>/profile.yaml`: name, role, the hero's positioning line
  (`headline`) and sentence (`intro`), and the photo's alt text.

The hero photo is `src/assets/profile/portrait.jpg` (now a placeholder). Replace it with a
JPEG of the same name, at least 576 × 576 px; the build crops it to a square and serves
AVIF and WebP in several sizes.

Interface text (labels, buttons, section headings) lives in `src/i18n/ui.ts`.
Add a key to the English dictionary and `astro check` fails until Polish has it too.

## Colors

The site has a dark theme only. Its palette (navy background, blue surfaces, cyan accent,
light text) is defined once, as Tailwind theme tokens in `src/styles/global.css`: use
`bg-canvas`, `bg-surface`, `text-fg`, `text-fg-muted`, `text-accent` and friends rather than
Tailwind's default colors. A test checks every page for WCAG AA text contrast.

## Languages

Pages live under `/en/` and `/pl/`. The site root `/` picks one: the choice saved
by the header language switcher, else the browser language (`pl*` → Polish,
anything else → English). Without JavaScript it shows links to both versions.
Every page declares `hreflang` alternates for both languages and `x-default` (English).

## Deployment

`.github/workflows/ci.yml` builds and tests every pull request and every push
to `main` and `portfolio`. On `main`, once tests pass, the site is built with
the official Astro action and published to GitHub Pages. Failing tests block
the deploy.

The published URL and base path are set in `site.config.ts`.
