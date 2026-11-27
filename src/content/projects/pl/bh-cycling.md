---
# AUTHOR: the case study below is an AI draft translated from the English version.
# Verify every sentence against en/bh-cycling.md and the repository.
name: BH Cycling
summary: Aplikacja treningowa dla kolarzy oparta na Intervals.icu. Zaplanowane treningi, przejechane aktywności, wyścigi i forma w ciemnym interfejsie projektowanym z myślą o telefonie.
technologies: [React Native, Expo, TypeScript, TanStack Query, Firebase]
platforms: [iOS, Android]
period: { start: '2026-05' }
repo: https://github.com/Wojtas399/bh-cycling-app
screenshots:
  - src: ../../../assets/projects/bh-cycling/home.png
    alt: 'Ekran główny: fitness, zmęczenie i forma, dzisiejszy wellness oraz treningi na dziś i jutro z ich profilami'
  - src: ../../../assets/projects/bh-cycling/calendar.png
    alt: 'Kalendarz: miesiąc treningów, notatek i wyścigów'
  - src: ../../../assets/projects/bh-cycling/workout-details.png
    alt: 'Szczegóły treningu: profil zaplanowany obok przejechanego i czas w strefach'
  - src: ../../../assets/projects/bh-cycling/activity-details.png
    alt: 'Szczegóły aktywności: wyścig z mapą trasy i profilem mocy'
# AUTHOR: the recording and its poster are placeholders. Replace both files as described in
# "Screen recordings" in README.md; this entry needs no change.
recording:
  src: /recordings/bh-cycling.mp4
  poster: ../../../assets/projects/bh-cycling/recording-poster.jpg
role: Jedyny programista, kieruję pracą agentów AI
highlights:
  - 'Zaplanowane treningi parują się z jazdami po dowolnej stronie powiązania, więc jazda zaimportowana ze Stravy nie zostawia już treningu oznaczonego jako opuszczony.'
  - 'Reguł, które agenci AI wciąż łamali, pilnują teraz automatyczne sprawdzenia, po usunięciu około 1666 komentarzy i 158 asercji typów.'
  - 'Każda zmiana trafia do main przez pull request, który musi przejść ESLint, tsc i 159 plików testów w Jest, a 16 ADR-ów zapisuje decyzje.'
featured: true
order: 1
---

## Problem

Intervals.icu przechowuje trening kolarza: treningi zaplanowane przez trenera lub samego zawodnika, jazdy zapisane licznikiem rowerowym albo zaimportowane ze Stravy, wyścigi, notatki oraz wskaźniki formy i samopoczucia (wellness). BH Cycling pokazuje te dane na telefonie, w ciemnym interfejsie do szybkiego zerknięcia przed jazdą i po niej: co jest zaplanowane na dziś i jutro, jak jazda wypadła na tle planu i jak zmienia się forma.

Rozwijam ją sam, od maja 2026. Ekrany to mniejsza część pracy. Trudniejsze jest poprawne odczytanie danych z Intervals.icu, bo to samo sparowanie zapisane jest po dwóch stronach, a jazda zaimportowana ze Stravy wraca prawie pusta, oraz utrzymanie spójności kodu, którego większość piszą agenci AI.

## Kluczowe decyzje

### Dane z Intervals.icu trzyma TanStack Query, a nie mój własny cache

Pierwszy Kalendarz miał własny cache w pamięci dla każdego dnia, ze śledzeniem właściciela, licznikiem generacji i deduplikacją trwających zapytań ([ADR 0001](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0001-calendar-in-memory-cache-manual-refresh.md)). Każdy kolejny ekran czytający Intervals.icu potrzebowałby tej samej maszynerii, a dane odświeżały się tylko wtedy, gdy użytkownik dotknął przycisku odświeżania.

Przeniosłem wszystkie odczyty z Intervals.icu do TanStack Query ([ADR 0005](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0005-intervals-data-in-tanstack-query.md)). Każdy klucz zaczyna się od `['intervals', athleteId, …]` i nigdy nie zawiera tokenu dostępu. Kalendarz trzyma jedno zapytanie na miesiąc, które traci świeżość po 5 minutach i pobiera się ponownie, gdy aplikacja wraca na pierwszy plan. Odpowiedź 401 obsługuje jedno miejsce, globalny `QueryCache.onError`, które oznacza połączenie do ponownej autoryzacji i wstrzymuje wszystkie zapytania do Intervals.icu.

Odrzucone: zostawienie mojego cache’u z dodanym unieważnianiem po czasie, co odtwarza to, co biblioteka już robi, oraz podział miesięcy na wpisy dzienne przez `setQueryData`, bo wpisy bez `queryFn` nie potrafią pobrać się ponownie.

### Status treningu liczony jest przy odczycie, nigdy nie trafia do cache’u

To, czy trening jest zaplanowany, wykonany czy opuszczony, zależy od dzisiejszej daty. Ekran główny, Kalendarz i Szczegóły treningu liczyły go na trzy różne sposoby, w tym raz wewnątrz pobierania danych, i z czasem zaczęły się rozjeżdżać. Teraz żadna wartość w cache’u nie zawiera statusu. Każdy ekran wylicza go w `select` swojego zapytania ([ADR 0016](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0016-workout-status-applied-at-read-time-everywhere.md)), więc trening, którego nikt nie przejechał, o północy staje się opuszczony bez ponownego pobierania.

Odrzucone: zostawienie statusu w pobieraniu danych ekranu głównego. Tylko ten ekran robił to w ten sposób i wymagał przez to osobnej ścieżki parowania.

### Usuwanie konta działa na serwerze i wymaga świeżego logowania

App Store i Google Play wymagają, żeby aplikacja z rejestracją pozwalała usunąć konto w samej aplikacji, więc e-mail do supportu nie wchodził w grę. Dane do usunięcia są w Firebase Auth, w Firestore i w autoryzacji aplikacji w Intervals.icu. Kliencki `user.delete()` w Firebase sprawdza, czy użytkownik niedawno się zalogował, ale `deleteUser` z Admin SDK, którego używa usuwanie po stronie serwera, już nie.

Dlatego usuwanie to jedna wywoływalna Cloud Function ([ADR 0002](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0002-account-deletion-server-side-with-reauth.md)). Odrzuca wywołanie, jeśli użytkownik nie zalogował się w ciągu ostatnich 5 minut, cofa autoryzację aplikacji w Intervals.icu, usuwa dane użytkownika z Firestore, a konto w Auth usuwa na końcu. Błąd w połowie zostawia zalogowanego użytkownika, który może po prostu spróbować jeszcze raz.

### Mapy tras to MapLibre z dołączonym stylem OpenFreeMap

Przejechana trasa jest rysowana na ciemnej mapie, z kamerą dopasowaną do trasy ([ADR 0008](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0008-route-maps-use-maplibre-with-openfreemap.md)). Odrzucone: `react-native-maps` i `expo-maps`, bo Google Maps na Androidzie wymaga klucza API i konta rozliczeniowego, a `expo-maps` jest w wersji alfa i na iOS nie dopasuje kamery do trasy ani nie wyłączy gestów. Odrzucona też zwykła linia w SVG, na której nie widać ulic, po których można rozpoznać okolicę. Styl mapy jest dołączony do aplikacji, więc gdy OpenFreeMap przestanie działać, mapa straci ulice i podpisy, ale nigdy trasę.

## Najtrudniejszy problem

### Parowanie zaplanowanych treningów z jazdami, które je wykonały

Intervals.icu łączy zaplanowany trening z jazdą, która go wykonała, i zapisuje to powiązanie po obu stronach: w `paired_activity_id` treningu i w `paired_event_id` jazdy. Pierwsza wersja łączyła je tylko po stronie jazdy ([ADR 0007](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0007-home-and-calendar-show-unplanned-activities.md)). Wtedy trening sparowany z jazdą ze Stravy pokazał się jako opuszczony, obok osobnej, pustej, niezaplanowanej jazdy.

Przyczyna leżała w API. Jazda zaimportowana ze Stravy wraca z wyczyszczonymi wszystkimi polami poza identyfikatorem i czasem startu, więc jej `paired_event_id` jest zawsze pusty. Nazywa ją tylko strona treningu.

Rozwiązanie ([ADR 0009](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0009-pairing-is-read-from-both-sides.md)) paruje trening z jazdą, gdy którakolwiek strona wskazuje drugą:

- Odrzuciłem czytanie tylko strony treningu. Mieści ona jeden identyfikator, więc nie wyrazi kilku jazd sparowanych z jednym treningiem, a suma obu stron nie zgubi żadnego parowania, które już działało.
- Trening, którego strona wskazuje jazdę, liczy się jako wykonany, nawet gdy ta jazda wypada poza pobrany zakres dat.
- Treningi i jazdy pobierane są 7 dni poza każdą krawędź widocznego zakresu, więc trening zaplanowany tuż przed nim, a przejechany w nim, nadal się paruje.

Wyścigi złamały tę regułę jeszcze raz: wyścig nigdy nie ma `paired_activity_id`, co sprawdziłem na prawdziwym API. Wyścigi parują się tylko od strony jazdy, a niesparowany wyścig nie ma statusu, zamiast pokazywać się jako opuszczony. Przypadki, które wciąż nie są idealne, na przykład parowanie oddalone o ponad 7 dni na granicy miesięcy, które w jednym tygodniu może pokazać się dwa razy, są opisane w ADR jako zaakceptowane, a nie zostawione do odkrycia później. Reguła żyje w czystych funkcjach w `lib/`, pokrytych testami w Jest, i korzystają z niej ekran główny, Kalendarz i Szczegóły treningu.

## Jakość

- **Każda zmiana przechodzi przez pull request.** Reguły (rulesets) na GitHubie blokują bezpośrednie pushe do `main` i gałęzi wydań i wymagają zaliczenia dwóch sprawdzeń.
- **`Checks`** uruchamia ESLint bez dopuszczalnych ostrzeżeń, Prettiera, `tsc --noEmit` i Jest, dla aplikacji i dla Cloud Functions. **`Native fingerprint`** wymaga, żeby pull request zmieniający kod natywny oznaczył to etykietą `ships: store`, bo takiej zmiany nie da się wydać jako aktualizacji over-the-air.
- **Testy tam, gdzie się opłacają.** 159 plików testów w Jest, w większości dla logiki w `lib/` i hooków. Nowe testy w Jest renderujące komponenty są zakazane: logika warta przetestowania wychodzi zamiast tego z komponentu. Przepływy użytkownika, takie jak logowanie, Kalendarz, Szczegóły treningu i wyścigi, mają 9 testów end-to-end. Sterują one stagingowym buildem release na symulatorze iOS i emulatorze Androida, na prawdziwym stagingowym Firebase i testowym zawodniku w Intervals.icu ([ADR 0011](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0011-e2e-tests-use-tester-army-e2e-on-real-staging.md)).
- **Wydania.** `main` trafia do buildu deweloperskiego, gałęzie `rc/X.Y.Z` na staging (TestFlight i testy wewnętrzne w Google Play), a tagi `vX.Y.Z` do sklepów. Poprawka wychodzi jako aktualizacja over-the-air, gdy kod natywny się nie zmienił.

### Praca z agentami AI

Większość kodu piszą agenci AI, a ja decyduję, co budują i co trafia do `main`. Każda funkcja zaczyna się od issue ze specyfikacją, które jest dzielone na tickety, a każdy z nich jest podlinkowany w swoim pull requeście. `CONTEXT.md` to słownik domeny, wspólny dla kodu, issues i tekstów w interfejsie. `CLAUDE.md`, `CODING_STANDARDS.md` i `docs/agents/` mówią agentom, jak pracować w repozytorium. Gdy agenci powtarzali ten sam błąd, zamieniałem regułę w automatyczne sprawdzenie, zamiast powtarzać ją w review:

- **Bez efektów** ([ADR 0012](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0012-no-effects.md)). `useEffect` i `useLayoutEffect` są zakazane, bez wyjątków. 10 efektów, które miała aplikacja, zamieniłem na prymitywy mówiące, co robią, takie jak strażnicy `Stack.Protected` i store’y na `useSyncExternalStore`. Reguła lintera zaznacza je w edytorze, a `git grep` w `npm run lint` łapie to, co ukryłby komentarz wyłączający regułę.
- **Bez komentarzy** ([ADR 0013](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0013-no-comments.md)). Agenci tłumaczą dziwny kod, zamiast go poprawić, i liczenie znalazło około 1666 komentarzy w 387 plikach. Skrypt oparty na skanerze TypeScriptu odrzuca teraz każdy komentarz poza dyrektywą lintera lub `@ts-expect-error` z podanym powodem.
- **Bez asercji typów** ([ADR 0014](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0014-no-type-assertions.md)). Było ich 158. Teraz asercji typu wolno używać tylko w `lib/typed.ts` i narzędziach testowych.

16 ADR-ów zapisuje decyzje wraz z kontekstem i konsekwencjami, a większość z nich wymienia opcje, które odrzuciłem.

## Co zrobiłbym dziś inaczej

- **Zacząłbym od TanStack Query.** Mój własny cache Kalendarza obsługiwał jeden ekran, a każdy kolejny ekran czytający Intervals.icu potrzebowałby tej samej maszynerii, więc go wymieniłem. Model biblioteki był właściwym punktem wyjścia od początku.
- **Zebrałbym prawdziwe odpowiedzi API przed projektowaniem łączenia danych.** Parowanie tylko od strony jazdy działało, dopóki jazda zaimportowana ze Stravy nie wróciła pusta. Dziś najpierw zebrałbym prawdziwe odpowiedzi dla każdego źródła, które czyta aplikacja (liczniki rowerowe, Strava, wyścigi), i wokół nich zaprojektował parowanie.
- **Dodałbym zabezpieczenia od pierwszego commita.** Zakazy efektów, komentarzy i asercji typów pojawiły się w listopadzie 2026, pół roku po starcie projektu, jako porządki: w kodzie było już 1666 komentarzy i 158 asercji. Ze sprawdzeniami od początku te refaktoryzacyjne pull requesty nie byłyby potrzebne.
- **Od razu ustaliłbym, czemu służą testy end-to-end.** Zestaw działał w CI przez dwa dni i został usunięty: niczego nie blokował, a zużywał kredyty na buildy. Najpierw zdecydowałbym, czy blokuje wydania, czy jest ręcznym sprawdzeniem przed kandydatem do wydania, i pod to bym go skonfigurował.

## Diagram architektury

Aplikacja czyta Intervals.icu bezpośrednio, tokenem OAuth zawodnika. Firebase trzyma to, czego sama aplikacja trzymać nie może: sekret klienta OAuth zostaje w Cloud Functions, które wymieniają i cofają tokeny, a token leży w dokumencie Firestore, który aplikacja może czytać, ale nigdy zapisywać. Na telefonie ekrany same niczego nie pobierają. Czytają hooki, a logika warta testowania, od klienta API po parowanie i status treningu, żyje w czystych modułach `lib/`.

<figure class="diagram">
<svg viewBox="0 0 340 634" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">Architektura BH Cycling</title>
  <desc id="architecture-desc">Na telefonie ekrany czytają hooki, które korzystają z TanStack Query i React Hook Form nad modułami lib. lib wywołuje API Intervals.icu przez REST tokenem OAuth zawodnika. Firebase SDK rozmawia z Firebase, gdzie Cloud Functions wymieniają token z Intervals.icu i usuwają konta, a Firestore przechowuje token, który aplikacja może czytać, ale nie zapisywać. GitHub Actions sprawdza każdą zmianę, zanim EAS zbuduje lub zaktualizuje aplikację dla buildu deweloperskiego, stagingu i sklepów.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="arrowhead" d="M0 0L10 5L0 10z"/>
    </marker>
  </defs>
  <rect class="group" x="2" y="2" width="336" height="262" rx="14"/>
  <text class="group-label" x="16" y="24">APLIKACJA BH CYCLING · EXPO</text>
  <rect class="box" x="14" y="36" width="312" height="52" rx="10"/>
  <text x="170" y="58" text-anchor="middle">Ekrany · app/</text>
  <text class="note" x="170" y="77" text-anchor="middle">Expo Router i strażnicy dostępu</text>
  <path class="edge" d="M170 88V106" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="108" width="312" height="52" rx="10"/>
  <text x="170" y="130" text-anchor="middle">Hooki · hooks/</text>
  <text class="note" x="170" y="149" text-anchor="middle">TanStack Query · React Hook Form</text>
  <path class="edge" d="M90 160V178" marker-end="url(#arrow)"/>
  <path class="edge" d="M250 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="180" width="152" height="72" rx="10"/>
  <text x="90" y="201" text-anchor="middle">Logika · lib/</text>
  <text class="note" x="90" y="220" text-anchor="middle">klient API, parowanie,</text>
  <text class="note" x="90" y="237" text-anchor="middle">status treningu</text>
  <rect class="box" x="174" y="180" width="152" height="72" rx="10"/>
  <text x="250" y="201" text-anchor="middle">Firebase SDK</text>
  <text class="note" x="250" y="220" text-anchor="middle">Auth · Firestore</text>
  <text class="note" x="250" y="237" text-anchor="middle">Functions</text>
  <path class="edge" d="M90 252V310" marker-end="url(#arrow)"/>
  <text class="note" x="98" y="290">REST, token OAuth</text>
  <path class="edge" d="M250 252V298" marker-end="url(#arrow)"/>
  <rect class="external" x="6" y="312" width="160" height="72" rx="10"/>
  <text x="86" y="334" text-anchor="middle">Intervals.icu API</text>
  <text class="note" x="86" y="353" text-anchor="middle">treningi, jazdy,</text>
  <text class="note" x="86" y="370" text-anchor="middle">forma, wellness</text>
  <rect class="group" x="174" y="300" width="164" height="194" rx="14"/>
  <text class="group-label" x="186" y="322">FIREBASE</text>
  <rect class="box" x="186" y="334" width="140" height="72" rx="10"/>
  <text x="256" y="354" text-anchor="middle">Cloud Functions</text>
  <text class="note" x="256" y="373" text-anchor="middle">wymiana tokenu,</text>
  <text class="note" x="256" y="390" text-anchor="middle">usuwanie konta</text>
  <path class="edge" d="M186 370H168" marker-end="url(#arrow)"/>
  <path class="edge" d="M256 406V424" marker-end="url(#arrow)"/>
  <rect class="box" x="186" y="426" width="140" height="56" rx="10"/>
  <text x="256" y="448" text-anchor="middle">Firestore</text>
  <text class="note" x="256" y="467" text-anchor="middle">token, tylko odczyt</text>
  <rect class="group" x="2" y="512" width="336" height="118" rx="14"/>
  <text class="group-label" x="16" y="534">WYDANIA</text>
  <rect class="box" x="14" y="546" width="148" height="72" rx="10"/>
  <text x="88" y="566" text-anchor="middle">GitHub Actions</text>
  <text class="note" x="88" y="585" text-anchor="middle">lint · tsc · Jest</text>
  <text class="note" x="88" y="602" text-anchor="middle">kontrola fingerprintu</text>
  <path class="edge" d="M162 582H174" marker-end="url(#arrow)"/>
  <rect class="box" x="176" y="546" width="150" height="72" rx="10"/>
  <text x="251" y="566" text-anchor="middle">EAS Build / Update</text>
  <text class="note" x="251" y="585" text-anchor="middle">build dev, staging,</text>
  <text class="note" x="251" y="602" text-anchor="middle">sklepy z aplikacjami</text>
</svg>
<figcaption>Strzałki prowadzą od wywołującego do tego, co wywołuje. Przerywana ramka w kolorze akcentu to Intervals.icu, jedyna część, która nie należy do aplikacji.</figcaption>
</figure>
