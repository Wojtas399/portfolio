---
title: Portfolio programistyczne — strona internetowa
labels: [ready-for-agent]
status: open
---

## Problem Statement

Jestem Mobile Developerem z około dwoma latami doświadczenia komercyjnego (Droids On Roids — React Native, Gotiva — Flutter i React, Synergity — Flutter) oraz kilkoma dojrzałymi projektami własnymi rozwijanymi od 2022 roku. Moje kompetencje są na poziomie mid, ale zarabiam jak junior i chcę zmienić pracę.

Problem: nic, co dziś wysyłam rekruterom, tego nie pokazuje.

- CV w PDF jest nieaktualne — przedstawia mnie jako „Flutter developer” z dwumiesięcznym doświadczeniem z 2023 roku i nie wspomina o obecnej pracy w React Native.
- Sekcja „O mnie” na LinkedInie to ten sam przestarzały tekst.
- Stare portfolio na Wixie jest porzucone i nie pasuje do obecnego stacku.
- Moje projekty na GitHubie mają testy, CI i przemyślaną architekturę, ale tech lead musiałby sam przekopać repozytoria, żeby to zauważyć — a tego nie zrobi.
- Obecnego projektu komercyjnego nie mogę pokazać (NDA klienta).

W efekcie przy pierwszym przesiewie wyglądam na juniora, a tech lead nie ma gdzie zobaczyć, jak podejmuję decyzje techniczne.

## Solution

Dwujęzyczna (PL/EN), statyczna strona portfolio pod własną domeną, hostowana za darmo na GitHub Pages, która w kilka minut przekonuje tech leada i rekrutera, że pracuję samodzielnie na poziomie mid.

- Hero z neutralnym zdjęciem i jednoznacznym pozycjonowaniem: „Mobile Developer · React Native & Flutter”, z ciągłością od 2022 roku i obecnym pracodawcą — bez liczby lat.
- Trzy flagowe projekty (BH Cycling, Runnoter, Betgrid) jako pełne case studies opisujące problem, kluczowe decyzje, najtrudniejszy problem, dbałość o jakość, wnioski „co zrobiłbym dziś inaczej” i diagram architektury. Dwa starsze projekty w zwiniętej sekcji „Inne projekty”.
- Oś czasu doświadczenia z obecnym projektem opisanym anonimowo.
- Sekcja „Jak pracuję” pokazująca workflow z AI pod moją kontrolą jakości.
- Kontakt i CV do pobrania, generowane z tych samych danych co strona, więc nigdy więcej się nie rozjedzie.
- Polski dla przeglądarek z językiem polskim, angielski dla wszystkich innych, z ręcznym przełącznikiem.
- Ciemny motyw w palecie z mojego dotychczasowego CV (granat + cyjan) i subtelne animacje przy scrollu.
- Analityka bez cookies, dzięki której wiem, czy ktoś otwiera portfolio i skąd przychodzi.

## User Stories

### Pierwsze wrażenie

1. Jako rekruter, chcę w ciągu kilku sekund od wejścia zobaczyć imię, nazwisko, rolę i technologie kandydata, żebym wiedział, czy pasuje do oferty.
2. Jako rekruter, chcę zobaczyć zdjęcie kandydata, żebym mógł połączyć stronę z jego profilem na LinkedInie.
3. Jako rekruter, chcę widzieć obecnego pracodawcę kandydata w hero, żebym od razu ocenił jego doświadczenie komercyjne.
4. Jako rekruter, chcę mieć w hero przyciski prowadzące do projektów i kontaktu, żebym nie musiał szukać najważniejszych informacji.
5. Jako odwiedzający na telefonie, chcę, żeby strona wyglądała i działała dobrze na wąskim ekranie bez poziomego przewijania, bo linki z LinkedIna często otwieram na telefonie.
6. Jako odwiedzający, chcę, żeby strona ładowała się błyskawicznie, żebym nie zamknął jej przed obejrzeniem.

### Język

7. Jako odwiedzający z przeglądarką ustawioną na język polski, chcę automatycznie zobaczyć polską wersję strony, żebym czytał w swoim języku.
8. Jako odwiedzający z przeglądarką w dowolnym innym języku, chcę automatycznie zobaczyć wersję angielską, żebym rozumiał treść.
9. Jako odwiedzający, chcę przełączyć język ręcznie w nagłówku, żebym mógł przeczytać drugą wersję.
10. Jako odwiedzający, który ręcznie wybrał język, chcę, żeby strona zapamiętała mój wybór przy kolejnych wizytach, żeby automatyczne wykrywanie go nie nadpisywało.
11. Jako odwiedzający, który przełącza język na podstronie case study, chcę trafić na to samo case study w drugim języku, a nie na stronę główną.
12. Jako wyszukiwarka, chcę mieć oznaczone wersje językowe każdej strony, żebym pokazywał użytkownikom właściwą wersję w wynikach.
13. Jako odwiedzający z wyłączonym JavaScriptem, chcę mimo to dotrzeć do treści w jednym z języków, żeby strona nie była pusta.

### Projekty

14. Jako tech lead, chcę zobaczyć na stronie głównej trzy wyróżnione projekty jako karty ze screenshotem, krótkim opisem i technologiami, żebym szybko wybrał, który chcę zgłębić.
15. Jako tech lead, chcę z karty projektu przejść do pełnego case study, żebym zrozumiał, jak kandydat myśli.
16. Jako tech lead, chcę z karty i z case study przejść do repozytorium na GitHubie, żebym mógł ocenić jakość kodu.
17. Jako tech lead, chcę w case study przeczytać, jaki problem rozwiązuje aplikacja i dla kogo, żebym rozumiał kontekst decyzji.
18. Jako tech lead, chcę w case study przeczytać o kluczowych decyzjach architektonicznych wraz z odrzuconymi alternatywami, żebym ocenił, czy kandydat rozumie kompromisy.
19. Jako tech lead, chcę przeczytać o najtrudniejszym problemie technicznym w projekcie i jego rozwiązaniu, żebym ocenił samodzielność kandydata.
20. Jako tech lead, chcę przeczytać, jak kandydat dba o jakość (testy, CI, review), żebym ocenił, czy dostarcza kod gotowy na produkcję.
21. Jako tech lead, chcę przeczytać, co kandydat zrobiłby dziś inaczej, żebym ocenił jego dojrzałość i zdolność do refleksji.
22. Jako tech lead, chcę zobaczyć diagram architektury projektu, żebym w kilka sekund zrozumiał strukturę bez czytania kodu.
23. Jako tech lead, chcę zobaczyć screenshoty aplikacji w ramce telefonu, żebym wiedział, jak wygląda produkt.
24. Jako tech lead, chcę zobaczyć krótkie nagranie działania BH Cycling, żebym ocenił płynność i przepływy w aplikacji.
25. Jako tech lead, chcę rozwinąć sekcję „Inne projekty” ze starszymi projektami, żebym zobaczył historię rozwoju kandydata, nie rozpraszając się nimi domyślnie.
26. Jako tech lead, chcę widzieć daty lub okres aktywności projektów, żebym widział ciągłość pracy kandydata od 2022 roku.

### Doświadczenie

27. Jako rekruter, chcę zobaczyć oś czasu doświadczenia komercyjnego z firmami, rolami i okresami, żebym mógł zweryfikować ją z LinkedInem.
28. Jako rekruter, chcę przeczytać, nad jakim typem projektu kandydat pracuje obecnie, nawet jeśli klient jest objęty NDA, żebym rozumiał zakres jego obowiązków.
29. Jako kandydat, chcę opisać obecny projekt anonimowo (branża, skala, moja rola), żebym nie naruszył NDA klienta.
30. Jako rekruter, chcę zobaczyć wykształcenie kandydata w jednej linii, żebym miał pełny obraz bez nadmiaru szczegółów.

### Jak pracuję

31. Jako tech lead, chcę przeczytać, jak kandydat korzysta z AI w codziennej pracy i jak kontroluje jakość wygenerowanego kodu, żebym ocenił, czy AI przyspiesza jego pracę, a nie ją zastępuje.

### Kontakt i CV

32. Jako rekruter, chcę jednym kliknięciem napisać e-mail do kandydata, żebym mógł się z nim skontaktować.
33. Jako rekruter, chcę przejść do profilu LinkedIn i GitHub kandydata, żebym mógł zweryfikować informacje.
34. Jako rekruter, chcę pobrać CV w PDF w moim języku, żebym mógł je dołączyć do procesu rekrutacyjnego.
35. Jako rekruter, chcę otworzyć CV jako stronę w przeglądarce bez pobierania, żebym mógł je szybko przejrzeć.
36. Jako rekruter korzystający z systemu ATS, chcę, żeby CV miało prosty jednokolumnowy układ z prawdziwym tekstem, żeby system poprawnie je odczytał.
37. Jako kandydat, chcę aktualizować doświadczenie i projekty w jednym miejscu, żeby strona i CV w obu językach zawsze były zgodne.
38. Jako kandydat, chcę, żeby PDF z CV generował się automatycznie przy każdym wdrożeniu, żebym nie musiał o tym pamiętać.

### Wygląd i ruch

39. Jako odwiedzający, chcę spójnej, ciemnej kolorystyki w granacie i cyjanie, żeby strona wyglądała profesjonalnie i rozpoznawalnie.
40. Jako odwiedzający, chcę, żeby kolejne elementy subtelnie pojawiały się przy przewijaniu, żeby strona sprawiała wrażenie dopracowanej.
41. Jako odwiedzający z włączoną w systemie redukcją ruchu, chcę widzieć treść od razu bez animacji, żeby strona była dla mnie komfortowa.
42. Jako odwiedzający, chcę, żeby treść była widoczna nawet wtedy, gdy animacje się nie uruchomią, żeby nic nie zostało ukryte.
43. Jako odwiedzający korzystający z klawiatury lub czytnika ekranu, chcę móc nawigować po całej stronie i rozumieć jej strukturę, żebym miał dostęp do wszystkich treści.

### Udostępnianie i SEO

44. Jako kandydat, chcę, żeby link do strony głównej wklejony na LinkedInie lub w komunikatorze wyświetlał kartę z obrazkiem i opisem, żeby zachęcał do kliknięcia.
45. Jako kandydat, chcę, żeby każde case study miało własną kartę podglądu z nazwą projektu w moim stylu wizualnym, żebym mógł je linkować osobno w rozmowach z rekruterami.
46. Jako wyszukiwarka, chcę mapy strony i poprawnych tytułów oraz opisów stron, żebym mógł poprawnie zaindeksować portfolio.

### Analityka

47. Jako kandydat, chcę wiedzieć, ile osób odwiedza portfolio i które case studies czytają, żebym wiedział, czy portfolio działa.
48. Jako kandydat, chcę rozróżniać ruch z CV, LinkedIna i innych źródeł przez parametr w linku, żebym wiedział, który kanał przynosi wizyty.
49. Jako odwiedzający, nie chcę widzieć banera zgody na cookies, żeby nic nie zasłaniało mi treści przy pierwszym wejściu.

### Utrzymanie i wdrożenie

50. Jako kandydat, chcę, żeby każdy push na gałąź główną automatycznie budował i publikował stronę, żebym nie wdrażał niczego ręcznie.
51. Jako kandydat, chcę, żeby build zatrzymał się, gdy projekt albo case study nie ma wymaganych pól, żeby na stronę nie trafiła niekompletna treść.
52. Jako kandydat, chcę, żeby build zatrzymał się, gdy jakaś strona istnieje tylko w jednym języku, żeby wersje się nie rozjechały.
53. Jako kandydat, chcę, żeby strona działała pod moją własną domeną z HTTPS, żeby link w CV był profesjonalny i niezależny od hostingu.
54. Jako kandydat, chcę dodać nowe case study przez dodanie pliku z treścią w obu językach, bez zmian w kodzie, żeby rozwijanie portfolio było proste.
55. Jako tech lead odwiedzający repozytorium strony, chcę zobaczyć czysty, przetestowany projekt, żeby samo portfolio było kolejnym dowodem jakości.

## Implementation Decisions

### Stack i hosting

- **Astro** jako generator stron statycznych, z komponentami w TSX/Astro i TypeScriptem w trybie strict.
- **Tailwind CSS** do stylowania, z tokenami palety zdefiniowanymi w jednym miejscu.
- **GitHub Pages** jako hosting, wdrażany przez oficjalną akcję Astro z GitHub Actions przy każdym pushu na gałąź główną.
- **Własna domena `.dev`** kupiona w Cloudflare Registrar, podpięta pod GitHub Pages (rekordy DNS + plik CNAME), z HTTPS zapewnianym przez GitHub Pages.

### Model treści

- Cała treść żyje w **kolekcjach treści Astro** walidowanych schematem Zod. Błędne lub niekompletne dane przerywają build.
- Kolekcje:
  - **Projekty**: slug, nazwa, krótki opis, technologie, platformy, okres aktywności, link do repozytorium, screenshoty, opcjonalne nagranie, flaga „wyróżniony” i kolejność. Dla wyróżnionych projektów ciało w Markdown/MDX to case study.
  - **Doświadczenie**: firma, rola, forma współpracy, okres, opis zakresu i technologie. Obecny projekt opisany anonimowo (branża, skala, rola), bez nazwy klienta.
  - **Profil**: imię i nazwisko, rola, linia pozycjonująca, linki kontaktowe, wykształcenie i tekst sekcji „Jak pracuję”.
- Każdy wpis istnieje w dwóch wersjach językowych powiązanych wspólnym identyfikatorem. Angielska jest źródłem prawdy, polska powstaje jako jej tłumaczenie.
- Case study ma stałą strukturę sekcji: Problem → Kluczowe decyzje → Najtrudniejszy problem → Jakość → Co zrobiłbym dziś inaczej → Diagram architektury.
- **Parytet języków** sprawdzany jest przy buildzie: brak odpowiednika wpisu w drugim języku przerywa build.

### Internacjonalizacja

- Wbudowany routing i18n Astro z prefiksami `/en/` i `/pl/` dla wszystkich stron.
- Strona główna `/` zawiera krótki skrypt wybierający język: najpierw wybór zapisany w `localStorage`, potem `navigator.language` (prefiks `pl` → polski, wszystko inne → angielski). Wynikiem jest przekierowanie.
- Bez JavaScriptu strona `/` pokazuje linki do obu wersji językowych (fallback `noscript`), a wersją domyślną jest angielska.
- Przełącznik języka w nagłówku prowadzi do odpowiednika bieżącej strony w drugim języku i zapisuje wybór w `localStorage`. Dostęp do `localStorage` jest otoczony obsługą błędów, bo bywa niedostępny.
- Każda strona ma tagi `hreflang` dla obu wersji oraz `x-default`.
- Teksty interfejsu (etykiety, przyciski, nagłówki sekcji) trzymane są w jednym słowniku na język.

### Strony

- **Strona główna** (dla każdego języka): Hero → Projekty (3 karty + zwijana sekcja „Inne projekty”) → Doświadczenie → Jak pracuję → Kontakt.
- **Case study** (dla każdego wyróżnionego projektu i języka): generowana z kolekcji projektów.
- **CV** (dla każdego języka): jednokolumnowy układ zoptymalizowany pod druk A4 i ATS, budowany z tych samych kolekcji co strona.
- Projekty wyróżnione: BH Cycling, Runnoter, Betgrid. W sekcji „Inne projekty”: Fiszkomaniak, Books Manager.

### Wygląd

- Wyłącznie ciemny motyw.
- Paleta z dotychczasowego CV: tło w ciemnym granacie, powierzchnie w niebieskim, akcent w jasnym cyjanie, tekst biały lub jasnoszary. Kontrast spełnia WCAG AA.
- Zdjęcie w hero w zaokrąglonej ramce z cyjanowym obramowaniem, optymalizowane przez komponent obrazów Astro (AVIF/WebP, kilka rozmiarów).
- Screenshoty aplikacji prezentowane w ramce telefonu zbudowanej w CSS.
- Animacje przy scrollu (fade-in z przesunięciem, kolejne karty z opóźnieniem) realizowane natywnym CSS (`animation-timeline: view()`) jako stopniowe ulepszenie lub lekkim `IntersectionObserver`, bez ciężkich bibliotek animacji.
- Animacje wyłączone przy `prefers-reduced-motion: reduce`. Stan początkowy treści jest widoczny, więc brak animacji nigdy jej nie ukrywa.

### CV jako PDF

- Krok w GitHub Actions po buildzie uruchamia Playwright, otwiera strony CV w obu językach i drukuje je do PDF. PDF-y trafiają do opublikowanego wyniku, a przycisk „Pobierz CV” do nich prowadzi.
- Strona CV jest też dostępna jako zwykły HTML.

### SEO i udostępnianie

- Obrazki Open Graph generowane przy buildzie (astro-og-canvas lub Satori) dla strony głównej i każdego case study w obu językach, w palecie strony.
- Mapa strony przez oficjalną integrację sitemap Astro. Unikalne tytuły i opisy dla każdej strony.

### Analityka

- Cloudflare Web Analytics (bez cookies, bez banera zgody), osadzone jednym skryptem.
- Linki w CV, na LinkedInie i w wiadomościach mają parametr `?ref=<źródło>`, który jest widoczny w analityce.

### Media

- Screenshoty starszych projektów przeniesione z istniejących README w repozytoriach.
- Dla BH Cycling opcjonalnie krótkie (15–30 s) nagranie z symulatora, odtwarzane automatycznie bez dźwięku, z plakatem i zachowaniem przy `prefers-reduced-motion` (brak autoodtwarzania).

### Tworzenie case studies

- Szkice case studies Runnotera i Betgrida powstają z pomocą AI na podstawie analizy repozytoriów (struktura modułów, zależności, testy, historia commitów). Autor weryfikuje i uzupełnia każdy fragment. Zasada: każde zdanie musi dać się obronić na rozmowie technicznej.

## Testing Decisions

- **Jeden seam testowy: Playwright uruchamiany na zbudowanej stronie** (`astro build` + `astro preview`). Testy sprawdzają wyłącznie to, co widzi i czego doświadcza odwiedzający: adresy, widoczną treść, linki, atrybuty dokumentu i zachowanie przy różnych ustawieniach przeglądarki. Nie sprawdzają struktury komponentów, klas CSS ani wewnętrznych funkcji.
- Dobry test opisuje zachowanie z perspektywy odwiedzającego („przeglądarka z `pl-PL` ląduje na polskiej stronie głównej”), a nie implementację („funkcja X zwraca Y”). Refaktor bez zmiany zachowania nie psuje testów.
- Zakres testów:
  - **Wykrywanie języka:** kontekst z `locale: pl-PL` trafia na `/pl/`, a `en-US` i `de-DE` na `/en/`. Wybór zapisany przełącznikiem wygrywa z językiem przeglądarki po przeładowaniu. Przełącznik na case study prowadzi do tego samego case study w drugim języku.
  - **Parytet i hreflang:** każda strona i case study odpowiada w obu językach, a tagi `hreflang` wskazują na istniejące strony.
  - **Treść strony głównej:** hero, trzy karty projektów, zwijana sekcja „Inne projekty”, doświadczenie i kontakt są widoczne. Linki do case studies i GitHuba mają poprawne adresy.
  - **Ruch i dostępność:** przy emulowanym `prefers-reduced-motion: reduce` treść jest widoczna bez animacji. Przy wyłączonym JavaScripcie treść stron językowych jest widoczna. Strona ma jeden `h1` i poprawną hierarchię nagłówków.
  - **Telefon:** przy szerokości 375 px nie ma poziomego przewijania.
  - **CV:** strona CV istnieje w obu językach, a link „Pobierz CV” wskazuje na plik PDF dostępny w opublikowanym wyniku.
  - **SEO:** każda strona ma tytuł, opis i obrazek Open Graph, a mapa strony istnieje.
- **Walidacja treści** nie jest osobnym seamem. Schematy kolekcji i sprawdzanie parytetu języków przerywają build.
- Testy uruchamiane w GitHub Actions przed wdrożeniem. Czerwone testy blokują publikację.
- Prior art: brak w tym repozytorium (nowy projekt). Projekty autora (Runnoter, BH Cycling) mają testy i CI w GitHub Actions, które mogą posłużyć za wzorzec konfiguracji workflow.

## Out of Scope

- Jasny motyw i przełącznik motywu.
- Blog.
- Formularz kontaktowy (wystarcza `mailto:`).
- Paski lub procenty umiejętności.
- Interaktywne wersje webowe aplikacji (Flutter web, Expo web), linki do sklepów, TestFlight i QR do Expo Go.
- Uruchamianie starszych projektów Fluttera w celu przygotowania nowych mediów.
- Nazwa klienta i szczegóły obecnego projektu komercyjnego (NDA).
- Google Analytics i jakakolwiek analityka wymagająca cookies lub banera zgody.
- CMS i panel administracyjny. Treść edytowana jest w plikach w repozytorium.
- Języki inne niż polski i angielski. Wykrywanie lokalizacji po adresie IP.
- Projekt makiet w Figmie.
- Aktualizacja profilu LinkedIn i ręczna aktualizacja obecnego CV (zadania autora poza repozytorium).
- Zakup domeny (robi autor) — w zakresie jest tylko jej podpięcie.

## Further Notes

### Etapy

Publikujemy wcześnie i rozwijamy stronę przyrostowo.

- **v1 (minimum do wysyłania aplikacji):** hero ze zdjęciem, doświadczenie, kontakt, 3 karty projektów, pełne case study BH Cycling, wersje PL i EN z wykrywaniem języka, wdrożenie na GitHub Pages z własną domeną i analityką, testy Playwright w CI.
- **v2:** case studies Runnotera i Betgrida, CV generowane ze strony (HTML + PDF).
- **v3:** obrazki Open Graph, animacje przy scrollu, sekcja „Jak pracuję”, nagranie BH Cycling.

### Pozycjonowanie

- Docelowe stanowisko: **Mid Mobile Developer**. Hero nie podaje liczby lat — zamiast tego pokazuje ciągłość od 2022 roku i obecnego pracodawcę. Każde twierdzenie na stronie musi być spójne z LinkedInem.
- Oś czasu doświadczenia: Synergity (01–02.2023, Junior Flutter Engineer, kontrakt), Gotiva (03–10.2025, Flutter Developer, potem React & Flutter Developer, kontrakt, zdalnie), Droids On Roids (od 10.2025, Mobile Developer, pełny etat). Wykształcenie: Uniwersytet Wrocławski, 2020–2024.

### Repozytoria projektów

- BH Cycling: github.com/Wojtas399/bh-cycling-app
- Runnoter: github.com/Wojtas399/runnoter
- Betgrid: github.com/Wojtas399/betgrid
- Fiszkomaniak: github.com/Wojtas399/fiszkomaniak
- Books Manager: github.com/Wojtas399/books_manager

### Zadania autora poza repozytorium

- Przed v1: ręcznie zaktualizować obecne CV o Droids On Roids i Gotivę.
- Kupić domenę `.dev` w Cloudflare Registrar (sprawdzić cenę odnowienia).
- Dostarczyć aktualne neutralne zdjęcie portretowe.
- Po v2: ujednolicić sekcję „O mnie” na LinkedInie z treścią portfolio.
