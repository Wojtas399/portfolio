# 15: Nagranie BH Cycling

**What to build:** W case study BH Cycling tech lead widzi krótkie (15–30 s) nagranie działającej aplikacji w ramce telefonu, odtwarzane automatycznie bez dźwięku, które pokazuje płynność i główne przepływy.

**Blocked by:** 05

**Status:** resolved

- [ ] Nagranie z symulatora iOS dostarczone przez autora albo nagrane z uruchomionej aplikacji (HITL)
- [ ] Wideo skompresowane do rozmiaru odpowiedniego dla sieci, z obrazkiem zastępczym (plakatem)
- [ ] Autoodtwarzanie bez dźwięku, w pętli, w ramce telefonu
- [ ] Przy `prefers-reduced-motion: reduce` brak autoodtwarzania, widoczny plakat i kontrolki
- [ ] Testy Playwright: wideo jest na stronie case study i nie odtwarza się automatycznie przy `reduce`

## Comments

- 2026-11-27: Player and placeholder video on `portfolio`. Author: record real video and replace `public/recordings/bh-cycling.mp4` + poster (README "Screen recordings").
- 2026-11-29: Author provided a 20 s promo video (9:16, Polish captions). Shown in both languages without the CSS phone (`recording.includesDeviceFrame: true`), 540×960, 271 KB; poster is its last frame (logo). Done.
