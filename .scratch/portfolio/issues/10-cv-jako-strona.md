# 10: CV jako strona

**What to build:** Rekruter otwiera CV w swoim języku jako zwykłą stronę w przeglądarce. CV jest budowane z tych samych danych co portfolio (profil, doświadczenie, projekty), więc po aktualizacji treści w jednym miejscu zmienia się wszędzie. Układ jest jednokolumnowy, czytelny dla systemów ATS i gotowy do druku na A4.

**Blocked by:** 04, 06

**Status:** resolved

- [ ] Strony CV w obu językach generowane z kolekcji „Profil”, „Doświadczenie” i „Projekty”
- [ ] Jednokolumnowy układ z prawdziwym tekstem (bez treści w obrazkach)
- [ ] Style druku: format A4, sensowne łamanie stron, bez elementów nawigacji
- [ ] Link do CV ze strony głównej
- [ ] Testy Playwright: CV istnieje w obu językach i zawiera doświadczenie z kolekcji

## Comments

- 2026-11-27: Implemented on `portfolio`; CV is dark on screen, white paper in print/PDF (code review fix).
