# 02: Dwie wersje językowe z wykrywaniem języka

**What to build:** Odwiedzający z przeglądarką ustawioną na polski trafia z adresu głównego na polską wersję strony, a każdy inny na angielską. Może ręcznie przełączyć język w nagłówku, a jego wybór jest zapamiętywany i wygrywa z językiem przeglądarki przy kolejnych wizytach. Każdy wpis treści istnieje w obu językach, inaczej build się nie udaje.

**Blocked by:** 01

**Status:** resolved

- [ ] Routing i18n Astro z prefiksami `/en/` i `/pl/`
- [ ] Słownik tekstów interfejsu dla każdego języka
- [ ] Treść kolekcji istnieje w obu językach, powiązana wspólnym identyfikatorem. Brak odpowiednika w drugim języku przerywa build
- [ ] Adres główny wybiera język: najpierw wybór zapisany w `localStorage`, potem `navigator.language` (prefiks `pl` → polski, wszystko inne → angielski). Dostęp do `localStorage` odporny na błędy
- [ ] Bez JavaScriptu adres główny pokazuje linki do obu wersji
- [ ] Przełącznik języka w nagłówku prowadzi do odpowiednika bieżącej strony i zapisuje wybór
- [ ] Każda strona ma `hreflang` dla obu wersji i `x-default`, a atrybut `lang` dokumentu odpowiada językowi
- [ ] Testy Playwright: `pl-PL` → `/pl/`, `en-US` i `de-DE` → `/en/`, wybór z przełącznika wygrywa po przeładowaniu, `hreflang` wskazuje na istniejące strony

## Comments

- 2026-11-27: Implemented on branch `portfolio`.
