# Portfolio

Bilingual (PL/EN) static portfolio site built with Astro, hosted on GitHub Pages.

Live: https://wojtas399.github.io/portfolio/

Spec: [.scratch/portfolio/spec.md](.scratch/portfolio/spec.md)

## Requirements

Node 24 (see `.nvmrc`) and npm.

## Run locally

```sh
npm ci
npx playwright install chromium   # once: the build prints the CV to PDF with it
npm run dev       # dev server at http://localhost:4321/portfolio/
npm run build     # type-check (astro check), build to dist/ and print the CV PDFs into it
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

- `src/content/profile/<locale>/profile.yaml`: name and role, the home page description
  for search engines, the hero's positioning line (`headline`) and sentence (`intro`),
  the photo's alt text, contact links (e-mail, LinkedIn, GitHub), education, and the
  text of the "How I work" section.
- `src/content/experience/<locale>/<company>.yaml`: one entry per job in the
  experience timeline (company, role, form of cooperation, `start`/`end` as `YYYY-MM`,
  no `end` for the current job, description, technologies), shown newest first.
- `src/content/projects/<locale>/<slug>.md`: projects on the home page. Featured ones
  (`featured: true`) get a large card, the rest sit under "Other projects"; `order` sorts
  each group. Screenshots live in `src/assets/projects/<slug>/`, and the first one is shown
  on the card. Mark screenshots that already show a phone around the app with
  `includesDeviceFrame: true`; the others get a phone frame drawn in CSS. The Markdown body
  of a featured project is its case study. Only `summary`, screenshot `alt` texts,
  `highlights` and the body are translated: the build fails when any other field differs
  between languages.

### Case studies

Writing the Markdown body of a featured project, in both languages, publishes its case study
at `/<locale>/projects/<slug>/` and adds a "Read the case study" link to its card. No code
changes are needed. The page opens with a TL;DR box, on the first screen: the project's
technologies, period and platforms, three or four `highlights` (concrete outcomes) and the
repository link. The card link and the page show
the reading time, counted at build time from the body's words without the diagram, at 200
words a minute, rounded up. Keep the body short enough to skim: the tests cap BH Cycling at
1000 words and the other case studies at 850, diagram not counted. The build fails when:

- a case study exists in one language only;
- a case study has no `highlights` in its frontmatter, or `highlights` is not
  three or four items;
- a project that isn't featured has a body;
- the body's `##` sections are not exactly, in this order: Problem, Key decisions,
  The hardest problem, Quality, What I'd do differently today, Architecture diagram (in
  Polish: Problem, Kluczowe decyzje, Najtrudniejszy problem, Jakość, Co zrobiłbym dziś
  inaczej, Diagram architektury). The titles come from `src/i18n/ui.ts` (`caseStudy.*`).
  Use `###` inside a section; the page's only `#` heading is the project name;
- the last section has no inline `<svg>` diagram.

Draw the diagram as an inline `<svg role="img">` inside `<figure class="diagram">`, with a
`<title>` (its name must contain "architecture" / "architektura") and a `<desc>` that says
the same in words. Keep the figure free of blank lines, or Markdown ends the HTML block
early. The page colors the SVG through classes, so give it no colors of its own:
`group` (dashed frame), `box` (a part of the system), `external` (a service the project
doesn't own), `edge` (an arrow line, with `marker-end` pointing at a marker whose path is
`arrowhead`), and on `<text>`: none for a title, `note` for a smaller muted line,
`group-label` for a frame's label. Keep the `viewBox` about 340 units wide and text at the
default sizes, so labels stay at least 12 px on a 375 px phone (`tests/case-study.spec.ts`
checks size and contrast). `src/content/projects/en/bh-cycling.md` is the example.

The hero photo is `src/assets/profile/portrait.jpg` (now a placeholder). Replace it with a
JPEG of the same name, at least 576 × 576 px; the build crops it to a square and serves
AVIF and WebP in several sizes.

Interface text (labels, buttons, section headings) lives in `src/i18n/ui.ts`.
Add a key to the English dictionary and `astro check` fails until Polish has it too.

### Screen recordings

A project's `recording` (`src`: the video's path under `public/`; `poster`: an image in
`src/assets/`) shows as the first, larger phone in its case study's screenshot strip. Give it the
same values in both language files, unless the video carries captions: then each language points at its
own video and poster of the same size. It plays muted, in a loop, only for visitors who don't ask
for reduced motion; with reduced motion, or without JavaScript, it waits on its poster, and its
controls show either way. `tests/recording.spec.ts` lists the projects that have one.

A recording that already draws its own phones (a promo video rather than a raw screen capture) sets
`includesDeviceFrame: true` and gets rounded corners instead of the CSS phone, like a screenshot with the
same flag.

BH Cycling's recording is a 20 s promo video in 9:16 with captions: `bh-cycling.mp4` and
`recording-poster.jpg` in Polish, `bh-cycling-en.mp4` and `recording-poster-en.jpg` in English. To
replace a recording, keep its file names (the Projects entry needs no change):

1. For a raw screen capture, record 15–30 s of the app from the iOS Simulator: `xcrun simctl io booted recordVideo --codec=h264 recording.mov`,
   Ctrl+C stops it. `xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100` tidies the status bar first.
2. Compress it to an H.264 MP4 (every browser plays it, iOS Safari included) without sound, 960 px
   tall, about twice the size it's shown at. Aim for 1–2 MB; if it comes out larger, raise `-crf`
   (30, 32) or trim it with `-t`.

   ```sh
   ffmpeg -i recording.mov -an -vf "scale=-2:960:flags=lanczos,fps=30" \
     -c:v libx264 -profile:v high -preset slow -crf 28 -pix_fmt yuv420p \
     -movflags +faststart public/recordings/bh-cycling.mp4
   ```

3. Take a frame as the poster. The first frame avoids a jump when playback starts; BH Cycling uses its
   last frame (the logo), because its first one is nearly black:

   ```sh
   ffmpeg -sseof -0.5 -i public/recordings/bh-cycling.mp4 -frames:v 1 -q:v 2 -update 1 -y src/assets/projects/bh-cycling/recording-poster.jpg
   ```

## Colors

The site has a dark theme only. Its palette (navy background, blue surfaces, cyan accent,
light text) is defined once, as Tailwind theme tokens in `src/styles/global.css`: use
`bg-canvas`, `bg-surface`, `text-fg`, `text-fg-muted`, `text-accent` and friends rather than
Tailwind's default colors. A test checks every page for WCAG AA text contrast.

The CV is dark on screen too. Printed, and in its PDF, it is dark text on white paper: its
stylesheet, `src/styles/cv.css`, gives the same token names paper values in `@media print`.

## Scroll animations

Content fades in and slides up a little as it scrolls into view. Opt an element in with an
attribute (the CSS lives in `src/styles/global.css`):

- `data-reveal`: the element reveals on its own (a heading, a paragraph, a list item).
- `data-reveal-stagger="2"` or `"3"` on a grid: each child reveals, the children of a row one
  after another. The value is the number of columns in the widest layout.

Don't nest them (fades multiply), and leave out the first screen and anything that grows when
opened, such as a `<details>` (put the attribute on its `<summary>`). The scroll position drives
the animation (CSS `animation-timeline: view()`), so it works without JavaScript. Browsers without
scroll-driven animations and visitors who prefer reduced motion see all content at once.

## CV

`/en/cv/` and `/pl/cv/` show the CV as a web page, linked from the contact section of the
home page. It is built from the same Profile, Experience and Projects entries as the home
page, so updating them updates the CV too. It is one column of plain text (no images), so
ATS systems read it in order. Printed, it fills A4 pages without the header, and no
experience or project entry is split between pages. Its link to the portfolio carries
`?ref=cv` and is absolute, so it still works in a PDF.

"Download CV" in the contact section gives the PDF of the page's language, at a fixed
address you can also link to directly: `/en/cv/wojciech-piekielny-cv-en.pdf` and
`/pl/cv/wojciech-piekielny-cv-pl.pdf` (under the site root). The PDFs are not in the
repository: `npm run build` prints them from the built CV pages with Playwright's Chromium
(`npm run cv:pdf`, `scripts/cv-pdf.ts`), so every deploy publishes a PDF that matches the
page. Their text can be selected and copied, which is also how ATS systems read them.

## Languages

Pages live under `/en/` and `/pl/`. The site root `/` picks one: the choice saved
by the header language switcher, else the browser language (`pl*` → Polish,
anything else → English). Without JavaScript it shows links to both versions.
Every page declares `hreflang` alternates for both languages and `x-default` (English).

## Deployment

`.github/workflows/ci.yml` builds and tests every pull request and every push
to `main` and `portfolio`. Both the tests and the deploy build with `npm run build`,
so the tested output includes the CV PDFs. On `main`, once tests pass, the site is
built with the official Astro action and published to GitHub Pages. Failing tests
block the deploy.

The published URL and base path are set in `site.config.ts`.

## Search engines

- Every page passes its own title and description to `BaseLayout`, written in
  the page's language (`src/components/Seo.astro` renders them). They are unique
  within a language; a page and its translation may share a title, as the home
  pages do with the name and the role as on LinkedIn (`Mobile Developer`).
- Every page has Open Graph and Twitter Card tags, so a link shared on LinkedIn
  or in a messenger shows a preview card. Each language's home page and every
  case study get a preview image of their own, drawn at build time in the site
  palette by `src/pages/og/[...image].ts` (astro-og-canvas): the name and
  headline for the home page, the project name, summary and author for a case
  study. A new case study gets its image with no code changes. Other pages (the
  CV, the site root) show their language's home page image. The text comes from
  `src/lib/previews.ts`; the colors from `src/styles/global.css`. The images
  use Noto Sans from `src/assets/fonts/` (SIL Open Font License), because the
  default font has no Polish letters.
- `@astrojs/sitemap` writes `sitemap-index.xml` with every language page and
  its hreflang alternates. The root `/` is left out because it only redirects
  to a language.
- `robots.txt` points crawlers to the sitemap. Crawlers only read it at the
  domain root, so it starts to count once the custom domain is connected.
  After that, you can also submit `https://<domain>/sitemap-index.xml` in
  Google Search Console.

## Custom domain

The site is served at https://wojtas399.github.io/portfolio/ until a domain is
connected. These steps assume the domain is registered at Cloudflare, and they
use `example.dev` as a placeholder.

1. **DNS** (Cloudflare → the domain → DNS → Records). Set every record to
   **DNS only** (grey cloud), so that GitHub can issue the HTTPS certificate.

   | Type  | Name  | Content                |
   | ----- | ----- | ---------------------- |
   | A     | `@`   | `185.199.108.153`      |
   | A     | `@`   | `185.199.109.153`      |
   | A     | `@`   | `185.199.110.153`      |
   | A     | `@`   | `185.199.111.153`      |
   | AAAA  | `@`   | `2606:50c0:8000::153`  |
   | AAAA  | `@`   | `2606:50c0:8001::153`  |
   | AAAA  | `@`   | `2606:50c0:8002::153`  |
   | AAAA  | `@`   | `2606:50c0:8003::153`  |
   | CNAME | `www` | `wojtas399.github.io`  |

2. **Verify the domain** (recommended, guards against takeover): GitHub →
   your profile Settings → Pages → Add a domain, then add the TXT record it
   shows (`_github-pages-challenge-wojtas399`) in Cloudflare.
3. **Switch the site to the domain**, in one commit:
   - in `site.config.ts`, set `customDomain = 'example.dev'` (this sets the
     site URL and drops the `/portfolio` base path);
   - add `public/CNAME` containing just `example.dev`;
   - update the "Live" link at the top of this README.
4. **Connect it on GitHub**, right after that commit is deployed to `main`:
   repository Settings → Pages → Custom domain → `example.dev` → Save. Do steps
   3 and 4 back to back: in between, the deployed build expects the domain
   while GitHub still serves it under `/portfolio/`, so pages load without
   styles and links break. GitHub then redirects `www.example.dev` to
   `example.dev`.
5. **Enforce HTTPS**: tick Settings → Pages → Enforce HTTPS as soon as it is
   available ("It can take up to 24 hours before this option is available").
   `.dev` domains only work over HTTPS, so the site is not reachable on the
   domain until the certificate is issued.

The domain that counts is the one in the repository settings: "If you are
publishing from a custom GitHub Actions workflow, [...] any existing `CNAME`
file is ignored and is not required" ([GitHub docs](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)).
`public/CNAME` keeps the domain recorded in the repo, as Astro's deploy guide
recommends.

## Analytics

Cloudflare Web Analytics counts visits, pages and referrers without cookies or
browser storage, so the site shows no consent banner.

1. Cloudflare → Analytics & Logs → Web Analytics → Add a site → enter the
   custom domain (the token only works on that hostname, so connect the domain
   first). Because the DNS records are DNS only, Cloudflare offers a manual JS
   snippet.
2. Copy the token from the snippet (`data-cf-beacon='{"token": "…"}'`) into
   `cloudflareAnalyticsToken` in `site.config.ts` and push. The token is public
   (every page ships it), so it is fine to commit. Every page then loads the
   beacon, and the analytics tests check it.

Playwright runs block the beacon host, so test runs never reach the dashboard.

### Tracking where visitors come from (`?ref=`)

Tag links you share with their source: `https://example.dev/en/?ref=cv`,
`?ref=linkedin`, `?ref=email`. Use one lowercase word per channel and keep the
list stable.

Cloudflare Web Analytics does **not** record query strings ("Cloudflare Web
Analytics do not log query strings to avoid collecting potentially sensitive
data", [FAQ](https://developers.cloudflare.com/web-analytics/faq/)), and it
does not support UTM parameters. The `ref` value therefore does not show up in
the dashboard. What it shows is the Referer: clicks from LinkedIn appear as a
LinkedIn host, while clicks from a PDF CV or most messengers arrive with no
referrer. Telling those channels apart needs a decision beyond this setup (for
example, one landing path per channel, or a different cookie-free analytics
tool).
