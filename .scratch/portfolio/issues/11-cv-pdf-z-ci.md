# 11: CV w PDF z CI

**What to build:** Rekruter klika „Pobierz CV” i dostaje PDF w swoim języku. PDF-y generują się automatycznie przy każdym wdrożeniu, więc nigdy nie są nieaktualne.

**Blocked by:** 10

**Status:** resolved

- [ ] Krok w GitHub Actions po buildzie drukuje strony CV w obu językach do PDF przy użyciu Playwright
- [ ] PDF-y trafiają do opublikowanego wyniku pod stałymi adresami
- [ ] Przycisk „Pobierz CV” w kontakcie prowadzi do PDF w bieżącym języku
- [ ] Tekst w PDF da się zaznaczyć i skopiować
- [ ] Testy Playwright: link „Pobierz CV” wskazuje na istniejący plik PDF w obu językach

## Comments

- 2026-11-27: Implemented on `portfolio`. Check published PDFs after the first deploy from `main` (Linux fonts).
