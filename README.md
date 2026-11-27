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
```

## Content

Site content lives in Astro content collections under `src/content/`,
validated by Zod schemas in `src/content.config.ts`. A missing or invalid
field fails the build.

- `src/content/profile/<locale>.yaml`: name and role shown on the home page.

## Deployment

`.github/workflows/ci.yml` builds and tests every pull request and every push
to `main` and `portfolio`. On `main`, once tests pass, the site is built with
the official Astro action and published to GitHub Pages. Failing tests block
the deploy.

The published URL and base path are set in `site.config.ts`.
