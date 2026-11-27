# 01: Szkielet z działającym wdrożeniem

**What to build:** Odwiedzający wchodzi na stronę opublikowaną na GitHub Pages i widzi angielską stronę główną z imieniem, nazwiskiem i rolą autora. Każdy push na gałąź główną automatycznie buduje stronę, uruchamia testy i publikuje ją dopiero wtedy, gdy testy przejdą. To tracer bullet przez wszystkie warstwy: repozytorium, kolekcję treści „Profil” walidowaną schematem, stronę, test Playwright, CI i hosting.

**Blocked by:** None (can start immediately)

**Status:** ready-for-human

- [ ] Projekt Astro z TypeScriptem w trybie strict i Tailwind CSS, w repozytorium git z publicznym repo na GitHubie
- [ ] Kolekcja treści „Profil” ze schematem Zod (imię i nazwisko, rola). Brak wymaganego pola przerywa build
- [ ] Strona `/en/` wyświetla imię, nazwisko i rolę pobrane z kolekcji
- [ ] Playwright uruchamiany na zbudowanej stronie (build + preview) z pierwszym testem: strona główna pokazuje imię i rolę
- [ ] GitHub Actions: build → testy Playwright → publikacja na GitHub Pages (oficjalna akcja Astro). Czerwone testy blokują publikację
- [ ] Strona jest dostępna pod adresem `github.io`
- [ ] README repozytorium opisuje uruchomienie lokalne i testy

## Comments

- 2026-11-27: Implemented on branch `portfolio`. Remaining: merge `portfolio` into `main` to trigger the first Pages deploy and confirm the site at https://wojtas399.github.io/portfolio/.
