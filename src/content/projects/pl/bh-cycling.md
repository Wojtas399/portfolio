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
  - 'Pokazuje kolarzowi trening z Intervals.icu na telefonie: fitness, zmęczenie, formę i dzisiejszy wellness na jednym ekranie.'
  - 'Kalendarz treningów, notatek i wyścigów. Przy każdym treningu widać plan obok tego, co faktycznie przejechano, oraz czas w strefach.'
  - 'Szczegóły jazdy z mapą trasy i profilem mocy, na iOS i Androidzie, z logowaniem i kontem w Firebase.'
featured: true
order: 1
---

## Problem

Intervals.icu przechowuje trening kolarza: zaplanowane treningi, jazdy zapisane licznikiem rowerowym albo zaimportowane ze Stravy, wyścigi, notatki oraz wskaźniki formy i samopoczucia (wellness). BH Cycling pokazuje te dane na telefonie, do szybkiego zerknięcia przed jazdą i po niej: co jest zaplanowane na dziś i jutro, jak jazda wypadła na tle planu i jak zmienia się forma.

Rozwijam ją sam, od maja 2026. Najtrudniejsze jest poprawne odczytanie danych z Intervals.icu i utrzymanie spójności kodu, którego większość piszą agenci AI.

## Kluczowe decyzje

### TanStack Query dla całego stanu z serwera zamiast pobierania per ekran

Każdy ekran pobierał dane z Intervals.icu po swojemu: ekran główny przy każdym wejściu, bez cache’u, a Kalendarz miał własny cache w pamięci ([ADR 0001](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0001-calendar-in-memory-cache-manual-refresh.md)), który każdy nowy ekran musiałby skopiować. TanStack Query stał się jedną warstwą stanu z serwera dla całej aplikacji ([ADR 0005](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0005-intervals-data-in-tanstack-query.md)). Odczyty z Intervals.icu są zapytaniami (query), a formularze zmieniające coś na serwerze (logowanie, ustawienia, połączenie z Intervals.icu) mutacjami. Zasady wspólne dla całej aplikacji: klucze zapytań są przypisywane do zawodnika, dane tracą świeżość po 5 minutach i pobierają się ponownie, gdy aplikacja wraca na pierwszy plan, wylogowanie czyści cały cache, a każdą odpowiedź 401 obsługuje jeden globalny `QueryCache.onError`.

### Prymitywy mówiące, co robią, zamiast `useEffect`

Agenci sięgają po `useEffect` „na wszelki wypadek”, a efekt ukrywa zależności w tablicy oraz sprzyja pętlom i wyścigom. Zakazałem `useEffect` i `useLayoutEffect` w całym kodzie aplikacji ([ADR 0012](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0012-no-effects.md)). Każdy z 10 efektów stał się prymitywem, który mówi, co robi: strażnicy `Stack.Protected` decydują, gdzie użytkownik może być, zamiast przekierowań po zalogowaniu, `useSyncExternalStore` czyta stan logowania i połączenie z Intervals.icu, a „dzisiaj” zmienia się o północy dzięki store’owi z timerem i nasłuchem `AppState`. Wartości pochodne liczone są podczas renderu, a praca wywołana dotknięciem działa w jego handlerze. Pilnuje tego reguła lintera i `git grep`, którego nie wyłączy żaden komentarz.

## Najtrudniejszy problem

### Parowanie zaplanowanych treningów z jazdami, które je wykonały

Intervals.icu zapisuje powiązanie zaplanowanego treningu z jazdą, która go wykonała, po obu stronach: trening wskazuje jazdę, a jazda trening. Pierwsza wersja czytała tylko stronę jazdy ([ADR 0007](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0007-home-and-calendar-show-unplanned-activities.md)), dopóki trening wykonany jazdą ze Stravy nie pokazał się jako opuszczony, obok pustej, niezaplanowanej jazdy. Przyczyna leżała w API: jazda zaimportowana ze Stravy wraca z wyczyszczonymi wszystkimi polami poza identyfikatorem i czasem startu, więc nie wskazuje swojego treningu.

Rozwiązanie ([ADR 0009](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0009-pairing-is-read-from-both-sides.md)) paruje trening z jazdą, gdy którakolwiek strona wskazuje drugą:

- Czytanie tylko strony treningu nie wystarczyło: mieści ona jeden identyfikator, więc nie wyrazi kilku jazd sparowanych z jednym treningiem.
- Dane pobierane są z 7-dniowym zapasem przed i po widocznym okresie, więc trening zaplanowany na koniec listopada, a przejechany na początku grudnia, nadal się paruje.
- Wyścigi, w odróżnieniu od treningów, nie wskazują swojej jazdy (sprawdziłem to na prawdziwym API), więc łączą się tylko wtedy, gdy jazda wskazuje wyścig. Wyścig bez powiązania nie jest więc oznaczany jako opuszczony, bo mógł zostać przejechany, na przykład z jazdą ze Stravy, i po prostu nie ma statusu.

Reguła żyje w czystych funkcjach w `lib/`, pokrytych testami w Jest, i korzystają z niej ekran główny, Kalendarz i Szczegóły treningu. Przypadki, które wciąż nie są idealne, na przykład parowanie oddalone o ponad 7 dni na granicy miesięcy, są opisane w ADR jako zaakceptowane.

## Jakość

- **Każda zmiana przechodzi przez pull request.** Reguły (rulesets) blokują bezpośrednie pushe do `main` i gałęzi wydań i wymagają dwóch sprawdzeń: ESLint bez ostrzeżeń, Prettier, `tsc` i Jest dla aplikacji i Cloud Functions oraz sprawdzenia natywnego fingerprintu, które wyłapuje zmiany niemożliwe do wydania over-the-air.
- **Testy tam, gdzie się opłacają.** 159 plików testów w Jest, głównie dla logiki w `lib/` i hooków; testy renderujące komponenty są zakazane, więc logika wychodzi z komponentów. 9 testów end-to-end steruje stagingowym buildem release na symulatorze iOS i emulatorze Androida, na prawdziwym stagingowym Firebase ([ADR 0011](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0011-e2e-tests-use-tester-army-e2e-on-real-staging.md)).
- **Agenci AI pracują według ustalonego procesu.** Pracują na [skillach Matta Pococka](https://github.com/mattpocock/skills): pomysł przechodzi przez serię pytań doprecyzowujących (grilling), staje się specyfikacją i ticketami w GitHub Issues, a agenci implementują je metodą TDD. Ja decyduję, co powstaje i co trafia do `main`. Gdy agenci powtarzali ten sam błąd, reguła stawała się automatycznym sprawdzeniem: bez efektów ([ADR 0012](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0012-no-effects.md)), bez komentarzy ([ADR 0013](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0013-no-comments.md)) i bez asercji typów ([ADR 0014](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0014-no-type-assertions.md)).
- **Decyzje na piśmie.** 16 ADR-ów, w większości z opcjami, które odrzuciłem.

## Co zrobiłbym dziś inaczej

- **Od pierwszego dnia wybrałbym TanStack Query.** Dodałem go dopiero wtedy, gdy każdy ekran pobierał już dane po swojemu, a Kalendarz miał własny cache. Przejście na niego zmieniło 69 plików.
- **Dodałbym zabezpieczenia od pierwszego commita.** Zakazy efektów, komentarzy i asercji typów pojawiły się późno, gdy w kodzie było już do posprzątania 1666 komentarzy i 158 asercji.
- **Jedną regułę domenową trzymałbym w jednym miejscu od pierwszego ekranu.** Status treningu (wykonany, opuszczony, zaplanowany) liczyły na trzy sposoby ekran główny, Kalendarz i Szczegóły treningu. Wersje się rozjechały i każda miała własne parowanie i własne testy, aż scaliłem je w jeden moduł ([ADR 0016](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0016-workout-status-applied-at-read-time-everywhere.md)).

## Diagram architektury

Aplikacja czyta Intervals.icu bezpośrednio, tokenem OAuth zawodnika. Firebase trzyma to, czego sama aplikacja trzymać nie może: sekret klienta OAuth zostaje w Cloud Functions, a token leży w dokumencie Firestore, który aplikacja może czytać, ale nigdy zapisywać. Ekrany czytają hooki, a logika warta testowania żyje w czystych modułach `lib/`.

<figure class="diagram">
<svg viewBox="0 0 340 634" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">Architektura BH Cycling</title>
  <desc id="architecture-desc">Na telefonie ekrany czytają hooki, które nad modułami lib przygotowują dla nich stan: zapytania, formularze i subskrypcje. lib wywołuje API Intervals.icu przez REST tokenem OAuth zawodnika. Firebase SDK rozmawia z Firebase, gdzie Cloud Functions wymieniają token z Intervals.icu i usuwają konta, a Firestore przechowuje token, który aplikacja może czytać, ale nie zapisywać. GitHub Actions sprawdza każdą zmianę, zanim EAS zbuduje lub zaktualizuje aplikację dla buildu deweloperskiego, stagingu i sklepów.</desc>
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
  <text class="note" x="170" y="149" text-anchor="middle">stan ekranów: zapytania, formularze, subskrypcje</text>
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
