# 03: Hero ze zdjęciem i paletą

**What to build:** Odwiedzający w obu językach widzi dopracowany hero w ciemnym motywie: neutralne zdjęcie w zaokrąglonej ramce z cyjanowym obramowaniem, imię i nazwisko, linię „Mobile Developer · React Native & Flutter”, zdanie o ciągłości od 2022 roku i obecnym pracodawcy oraz przyciski „Projekty” i „Kontakt”. Strona dobrze wygląda na telefonie.

**Blocked by:** 02

**Status:** resolved

- [ ] Tokeny palety w jednym miejscu: tło w granacie, powierzchnie w niebieskim, akcent w cyjanie, tekst jasny. Kontrast spełnia WCAG AA
- [ ] Wyłącznie ciemny motyw, z jawnie ustawionym tłem strony
- [ ] Zdjęcie optymalizowane komponentem obrazów Astro (AVIF/WebP, kilka rozmiarów) z tekstem alternatywnym w obu językach
- [ ] Hero w obu językach z treścią z kolekcji „Profil”. Bez liczby lat doświadczenia
- [ ] Przyciski „Projekty” i „Kontakt” prowadzą do kotwic sekcji
- [ ] Strona ma jeden `h1`
- [ ] Testy Playwright: hero widoczny w obu językach, brak poziomego przewijania przy szerokości 375 px
- [ ] Zdjęcie dostarcza autor (HITL)

## Comments

- 2026-11-27: Code done on `portfolio`. Author: replace `src/assets/profile/portrait.jpg`, confirm palette hex values in `src/styles/global.css`, approve hero sentence, confirm name form (Wojciech vs Wojtek).
- 2026-11-27: Author confirmed the name form "Wojciech Piekielny". Hero sentence now says "since 2021" to match Books Manager (11.2021).
- 2026-11-29: Author provided the portrait; `src/assets/profile/portrait.jpg` replaced (square crop, 874×874). Remaining: confirm palette hex values in `src/styles/global.css`.
- 2026-11-29: Author accepted the palette. Done.
