# 15: Nagranie BH Cycling

**What to build:** W case study BH Cycling tech lead widzi krótkie (15–30 s) nagranie działającej aplikacji w ramce telefonu, odtwarzane automatycznie bez dźwięku, które pokazuje płynność i główne przepływy.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Nagranie z symulatora iOS dostarczone przez autora albo nagrane z uruchomionej aplikacji (HITL)
- [ ] Wideo skompresowane do rozmiaru odpowiedniego dla sieci, z obrazkiem zastępczym (plakatem)
- [ ] Autoodtwarzanie bez dźwięku, w pętli, w ramce telefonu
- [ ] Przy `prefers-reduced-motion: reduce` brak autoodtwarzania, widoczny plakat i kontrolki
- [ ] Testy Playwright: wideo jest na stronie case study i nie odtwarza się automatycznie przy `reduce`
