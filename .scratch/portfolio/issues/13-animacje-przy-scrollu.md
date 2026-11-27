# 13: Animacje przy scrollu

**What to build:** Przy przewijaniu kolejne sekcje i elementy subtelnie pojawiają się z lekkim przesunięciem, a karty projektów wjeżdżają jedna po drugiej. Osoby z włączoną redukcją ruchu i przeglądarki bez obsługi animacji widzą całą treść od razu.

**Blocked by:** 04, 06

**Status:** resolved

- [ ] Animacje natywnym CSS (`animation-timeline: view()`) jako stopniowe ulepszenie albo lekkim `IntersectionObserver`, bez ciężkich bibliotek
- [ ] Kolejne karty projektów pojawiają się z opóźnieniem
- [ ] Przy `prefers-reduced-motion: reduce` brak animacji
- [ ] Stan początkowy treści jest widoczny, więc brak animacji lub JS nigdy jej nie ukrywa
- [ ] Testy Playwright: przy emulowanym `reduce` i przy wyłączonym JavaScripcie cała treść strony głównej jest widoczna

## Comments

- 2026-11-27: Implemented on `portfolio`.
