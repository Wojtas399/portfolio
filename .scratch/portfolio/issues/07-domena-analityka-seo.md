# 07: Własna domena, analityka i podstawy SEO

**What to build:** Strona działa pod własną domeną `.dev` z HTTPS. Autor widzi w Cloudflare Web Analytics liczbę odwiedzin, odwiedzane podstrony i źródła ruchu (także z parametru `?ref=`), a odwiedzający nie widzi żadnego banera cookies. Wyszukiwarki dostają mapę strony i unikalne tytuły oraz opisy.

**Blocked by:** 01, zakup domeny przez autora (HITL)

**Status:** ready-for-human

- [ ] Domena podpięta pod GitHub Pages (rekordy DNS i CNAME) z wymuszonym HTTPS
- [ ] Konfiguracja Astro (adres strony) wskazuje na własną domenę
- [ ] Skrypt Cloudflare Web Analytics na wszystkich stronach, bez cookies
- [ ] Mapa strony z oficjalnej integracji Astro, obejmująca obie wersje językowe
- [ ] Każda strona ma unikalny tytuł i opis w swoim języku
- [ ] Testy Playwright: każda strona ma tytuł i opis, mapa strony istnieje

## Comments

- 2026-11-27: Sitemap, titles/descriptions, token-gated analytics on `portfolio`. Author: buy domain, DNS + `customDomain` in `site.config.ts` + `public/CNAME`, enforce HTTPS, analytics token (README). Decision needed: Cloudflare Web Analytics does not log query strings, so `?ref=` is not visible (US 48).
- 2026-11-27: Author decision: keep Cloudflare Web Analytics and accept that `?ref=` is not visible in the dashboard (source is read from the Referer only). `?ref=cv` links stay as harmless tags.
