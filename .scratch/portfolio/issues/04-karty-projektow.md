# 04: Karty projektów

**What to build:** Odwiedzający widzi na stronie głównej sekcję „Projekty” z trzema wyróżnionymi projektami (BH Cycling, Runnoter, Betgrid). Każda karta ma screenshot w ramce telefonu, krótki opis, technologie, okres aktywności i link do GitHuba. Pod kartami jest zwijana sekcja „Inne projekty” z Fiszkomaniakiem i Books Managerem.

**Blocked by:** 02

**Status:** resolved

- [ ] Kolekcja „Projekty” ze schematem: slug, nazwa, krótki opis, technologie, platformy, okres aktywności, link do repozytorium, screenshoty, opcjonalne nagranie, flaga „wyróżniony”, kolejność. Treść w PL i EN
- [ ] Wpisy dla wszystkich pięciu projektów. Screenshoty przeniesione z README repozytoriów
- [ ] Ramka telefonu zbudowana w CSS
- [ ] Trzy wyróżnione karty w ustalonej kolejności i zwijana sekcja „Inne projekty”, domyślnie zwinięta i dostępna z klawiatury
- [ ] Linki do GitHuba otwierają właściwe repozytoria
- [ ] Testy Playwright: trzy karty widoczne w obu językach, „Inne projekty” rozwija się, linki do GitHuba mają poprawne adresy

## Comments

- 2026-11-27: Implemented on `portfolio`. Author follow-ups: Betgrid screenshots (placeholder shown), verify AI-drafted card descriptions, Books Manager start date (11.2021 vs "since 2022"), confirm BH Cycling screenshots may be published (repo is all-rights-reserved).
- 2026-11-27: Author confirmed the Books Manager start date 11.2021.
