---
# AUTHOR: the case study below is an AI draft translated from the English version.
# Verify every sentence against en/runnoter.md and the repository.
name: Runnoter
summary: Aplikacja do prowadzenia planu biegowego. Planowanie treningów i startów, kilometraż, waga i wyniki badań krwi oraz tryb trenera do prowadzenia innych biegaczy. Działa offline.
technologies: [Flutter, Dart, Bloc, RxDart, Firebase]
platforms: [Android, iOS, Web]
period: { start: '2023-03', end: '2024-01' }
repo: https://github.com/Wojtas399/runnoter
screenshots:
  - src: ../../../assets/projects/runnoter/calendar-week.png
    alt: 'Tydzień w kalendarzu treningowym: zaplanowany i pokonany dystans, treningi i codzienne pomiary'
    includesDeviceFrame: true
  - src: ../../../assets/projects/runnoter/workout.png
    alt: 'Szczegóły treningu: data, etapy, dystans, status i podsumowanie biegu'
    includesDeviceFrame: true
  - src: ../../../assets/projects/runnoter/health.png
    alt: 'Zdrowie: dzisiejszy pomiar oraz wykresy tętna spoczynkowego i wagi na czczo'
    includesDeviceFrame: true
role: Jedyny programista
highlights:
  - 'Jeden kod we Flutterze na Androida, iOS i przeglądarkę, po angielsku i po polsku: 2096 commitów i około 35 000 linii Darta.'
  - 'Zapisy offline nie blokują już ekranu do powrotu połączenia: jedna funkcja, wywoływana 31 razy w 10 serwisach, przekazuje je do lokalnej pamięci Firestore.'
  - 'Firebase siedzi za 13 serwisami w osobnym pakiecie, więc 116 plików testów aplikacji działa na mockach zamiast na Firestore.'
featured: true
order: 2
---

## Problem

Runnoter to dziennik treningowy dla biegaczy. Biegacz planuje treningi i starty w kalendarzu, a po każdym biegu oznacza go jako wykonany, przerwany albo niewykonany, z dystansem, tempem, tętnem i samopoczuciem. Aplikacja śledzi też kilometraż, tętno spoczynkowe, wagę i wyniki badań krwi. W trybie trenera trener widzi listę swoich podopiecznych, planuje treningi w kalendarzu każdego z nich, przegląda ich starty, badania krwi i statystyki oraz pisze z nimi na czacie.

Zbudowałem ją sam, od marca 2023 do stycznia 2024: 2096 commitów, 66 pull requestów i około 35 000 linii Darta. Jeden kod we Flutterze działa na Androidzie, iOS i w przeglądarce, po angielsku i po polsku. Dwie rzeczy sprawiły, że to coś więcej niż zestaw formularzy: aplikacja musi działać offline, a w trybie trenera dwie osoby czytają i zmieniają ten sam plan treningowy.

## Kluczowe decyzje

### Firebase w osobnym pakiecie

Cały kod Firebase siedzi w `firebase/`, lokalnym pakiecie Darta, od którego aplikacja zależy przez ścieżkę, z własnym `pubspec.yaml` i własnymi testami. Pakiet zawiera każde SDK Firebase, z którego korzysta aplikacja (Core, Auth, Firestore i Storage oraz logowanie przez Google i Facebooka), i udostępnia 13 klas `Firebase*Service` oraz DTO, które one zwracają. Poza startem i konfiguracją zależności aplikacja sięga do niego tylko z `data/`, czyli z repozytoriów i dwóch serwisów, a 24 mappery zamieniają DTO na własne modele aplikacji. Żaden plik w `lib/` nie importuje SDK Firebase. Jeden ekran wciąż importuje z pakietu typ wyliczeniowy.

Zysk widać w testach. Testy aplikacji zastępują wszystkie 13 serwisów mockami z mocktail, więc cubity i repozytoria są testowane bez Firestore, a testy pakietu działają w CI jako osobne zadanie. Alternatywa, czyli wywoływanie Firestore wprost z repozytoriów, to mniej kodu, ale wtedy każdy test repozytorium potrzebowałby atrapy Firestore, a typy Firestore przeciekłyby do modeli aplikacji.

### Repozytoria trzymają reaktywną kopię danych

Każde repozytorium dziedziczy po [`StateRepository<T>`](https://github.com/Wojtas399/runnoter/blob/main/lib/data/model/state_repository.dart), które trzyma wczytane encje w `BehaviorSubject` z rxdart. Odczyt pobiera dane z Firestore, scala wynik z tą listą i zwraca strumień przefiltrowany do tego, o co prosi ekran, na przykład do treningów jednego użytkownika z zakresu dat. Zapis trafia do Firestore, a potem do listy, więc każdy ekran, który pokazuje daną encję, odświeża się od razu: zmień status treningu, a kalendarz pod spodem zmieni się bez przeładowania.

Repozytoria to leniwe singletony get_it, a wylogowanie je resetuje, więc kolejne konto zaczyna z pustą pamięcią podręczną. Dane treningowe (treningi, starty, pomiary, badania krwi) są czytane raz przez `get()` i w ten sposób zapamiętywane. Wiadomości z czatu, zaproszenia do współpracy i dokument samego użytkownika korzystają zamiast tego z `snapshots()`, czyli nasłuchu zmian na żywo w Firestore.

### Tryb trenera to relacja między użytkownikami, a nie druga aplikacja

Użytkownik jest trenerem albo biegaczem (`AccountType`), a dokument biegacza przechowuje `coachId`. Każda ze stron może wysłać zaproszenie do współpracy (`clientToCoach` albo `coachToClient`), a jego akceptacja ustawia `coachId` biegacza. Trener otwiera podopiecznego pod `/home/client/:clientId`, a [`ClientGuard`](https://github.com/Wojtas399/runnoter/blob/main/lib/ui/config/guards/client_guard.dart) przepuszcza tę trasę tylko wtedy, gdy `coachId` tego biegacza wskazuje zalogowanego użytkownika.

Ekrany trenera korzystają z ekranów biegacza. Trasy niosą identyfikator użytkownika (`workout-preview/:userId/:workoutId`), kalendarz podopiecznego to ten sam widżet `Calendar`, któremu podaje się identyfikator biegacza, a repozytoria filtrują dane po identyfikatorze użytkownika. Tryb trenera, czat, zdjęcia w czacie (Firebase Storage), potwierdzenia odczytu i informacja o pisaniu zajęły sierpień i wrzesień 2023. Sam [PR #41](https://github.com/Wojtas399/runnoter/pull/41), konto trenera, zmienił 454 pliki.

### Jeden model statusu dla cubitów, które wykonują akcje

15 cubitów, które wykonują akcje, takie jak logowanie, zapis treningu czy akceptacja podopiecznego, dziedziczy po [`CubitWithStatus`](https://github.com/Wojtas399/runnoter/blob/main/lib/ui/model/cubit_with_status.dart). Ich stan niesie jeden status: ładowanie, zakończenie z opcjonalną informacją, błąd, brak połączenia z internetem albo brak zalogowanego użytkownika. `CubitWithStatusListener` zamienia te statusy w ten sam dialog ładowania, te same komunikaty i to samo przekierowanie do logowania na każdym ekranie, więc ekran obsługuje tylko informacje i błędy, które dotyczą jego samego. Cubity, które tylko strumieniują dane, to zwykłe Cubity.

Ten model powstał w marcu 2023 jako `BlocWithStatus`. We wrześniu 2023 zamieniłem każdy Bloc na Cubit, większość w [PR #45](https://github.com/Wojtas399/runnoter/pull/45), który usunął więcej linii, niż dodał (+4601, −7546). Na tych ekranach osobna klasa zdarzenia dla każdej akcji dokładała kod, nie dokładając zachowania.

## Najtrudniejszy problem

### Zapisy, które działają offline

Na Androidzie i iOS Firestore trzyma lokalną pamięć podręczną i kolejkuje zapisy wykonane offline, więc tryb offline wyglądał na darmowy. Nie był: Future zwracany przez zapis kończy się dopiero wtedy, gdy serwer ten zapis potwierdzi. Każde `await ref.set(…)` czy `await collection.add(…)` wykonane bez połączenia czekało, aż połączenie wróci, a razem z nim czekał dialog ładowania na ekranie.

Rozwiązaniem, w czerwcu 2023, była funkcja `asyncOrSyncCall()` w pliku [`utils.dart`](https://github.com/Wojtas399/runnoter/blob/main/firebase/lib/utils/utils.dart) pakietu. Najpierw sprawdza łączność. Online czeka na zapis jak wcześniej. Offline uruchamia zapis bez czekania: zapis od razu trafia do lokalnej pamięci podręcznej Firestore i synchronizuje się, gdy urządzenie znów połączy się z siecią. Jeden commit na serwis przeniósł na nią jego zapisy, a dziś 10 serwisów wywołuje ją 31 razy. Zadziałało to dzięki dwóm dodatkowym zmianom:

- **`add()` zamieniłem na `doc()` i `set()`.** `doc()` generuje identyfikator nowego dokumentu na urządzeniu, więc serwis zna go bez pytania serwera i odczytuje nowy dokument z pamięci podręcznej przez `get()`.
- **To, co nie może działać offline, mówi o tym, zamiast czekać.** Logowanie, rejestracja i reset hasła potrzebują serwera, więc najpierw sprawdzają połączenie i pokazują dialog o braku internetu ([PR #4](https://github.com/Wojtas399/runnoter/pull/4), marzec 2023). Bez połączenia czat wyłącza pole wiadomości, a ekran podopiecznych pokazuje ostrzeżenie (wrzesień i październik 2023).

Wersja webowa w ogóle nie działa offline. Gdy połączenie zniknie, `InternetConnectionCubit` przykrywa aplikację nakładką „Jesteś offline”, dopóki połączenie nie wróci ([PR #57](https://github.com/Wojtas399/runnoter/pull/57)).

## Jakość

- **CI przy każdej zmianie.** [`.github/workflows/main.yml`](https://github.com/Wojtas399/runnoter/blob/main/.github/workflows/main.yml) uruchamia się przy każdym pushu i pull requeście do `main` i `development`, w trzech zadaniach: `Analyze syntax` (generowanie kodu przez build_runner, potem `flutter analyze` z flutter_lints i pięcioma dodatkowymi regułami lintera), `Test main` dla aplikacji i `Test firebase` dla pakietu. `firebase_options.dart` jest w `.gitignore`, a CI zapisuje ten plik z sekretu repozytorium.
- **Pull requesty.** Poza konfiguracją projektu i edycjami README kod trafiał do `main` przez 66 pull requestów. Od lipca 2023 funkcje trafiały najpierw do `development`, a pull requesty wydań scalały `development` z `main`.
- **116 plików testów w aplikacji, 29 w pakiecie.** W aplikacji: 66 dla cubitów i ich stanów (większość testów cubitów korzysta z bloc_test), 9 dla repozytoriów, 24 dla mapperów i 5 dla przypadków użycia. Wspólne są dla nich mocki 13 serwisów Firebase i 21 funkcji tworzących dane testowe w `test/creators/`. Pakiet testuje swoich 13 mapperów i 16 DTO.
- **Co nie jest przetestowane.** Nie ma testów widżetów ani testów integracyjnych, a klasy `Firebase*Service`, w których żyje logika offline, nie mają własnych testów.

## Co zrobiłbym dziś inaczej

- **Pozwoliłbym Firestore być pamięcią podręczną.** `StateRepository` trzyma drugą kopię danych, które Firestore i tak już przechowuje lokalnie, a ta kopia odświeża się tylko wtedy, gdy aplikacja o to poprosi. Gdy trener i biegacz zmieniają ten sam plan, kopia się dezaktualizuje. [PR #55](https://github.com/Wojtas399/runnoter/pull/55), „Data sync corrections” (43 commity, październik 2023), dodał odświeżanie przeciągnięciem w zakresie dat, usuwanie wpisów skasowanych gdzie indziej i komunikat przy edycji treningu, który właśnie został usunięty. Dziś strumieniowałbym dane treningowe przez `snapshots()`, tak jak robi to już czat, więc zmiana trenera sama pojawiałaby się na telefonie biegacza, a zapisy offline trafiałyby do tego samego strumienia.
- **Wstrzykiwałbym zależności przez konstruktory.** Repozytoria, guardy i cubity pobierają to, czego potrzebują, przez `getIt<…>()` wewnątrz konstruktorów, więc testy rejestrują swoje mocki w globalnym kontenerze get_it. Parametry konstruktora pokazałyby zależności każdej klasy w jej sygnaturze i uniezależniłyby testy od siebie.
- **Akceptowałbym trenera w jednym kroku, pilnowanym na serwerze.** Akceptacja zaproszenia to dwa osobne zapisy z aplikacji: `coachId` biegacza, a potem `isAccepted` zaproszenia. Dostęp trenera sprawdza `ClientGuard`, w aplikacji, a repozytorium nie zawiera reguł bezpieczeństwa Firestore. Dziś akceptowałbym w transakcji albo w Cloud Function, a reguły bezpieczeństwa trzymałbym w repozytorium, przetestowane na emulatorze Firebase.
- **Sprawdzałbym dostęp do internetu, a nie do sieci.** `asyncOrSyncCall()` traktuje każde połączenie Wi-Fi, komórkowe czy Ethernet jako online, więc w sieci Wi-Fi bez internetu zapis i tak czeka na serwer, a błąd zapisu, na który nikt nie czeka, zostaje nieobsłużony. Sprawdzałbym, czy serwer jest osiągalny, obsługiwałbym nieudane zapisy i testowałbym ścieżkę offline.

## Diagram architektury

Ekrany obserwują cubity, cubity wywołują repozytoria, a repozytoria sięgają do Firebase tylko przez pakiet `firebase`, jedyne miejsce, które importuje SDK Firebase. get_it łączy warstwy: serwis Firebase powstaje dla każdej klasy, która o niego poprosi, a repozytoria żyją do wylogowania. Pod pakietem lokalna pamięć podręczna Firestore pozwala aplikacjom mobilnym działać bez połączenia.

<figure class="diagram">
<svg viewBox="0 0 340 652" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">Architektura Runnotera</title>
  <desc id="architecture-desc">W aplikacji Runnoter we Flutterze ekrany, między którymi nawiguje auto_route z guardami, obserwują cubity oparte na CubitWithStatus. Cubity wywołują repozytoria, które trzymają cache rxdart dla każdej encji i mapują DTO na modele aplikacji. Repozytoria wywołują pakiet firebase: jego 13 serwisów Firebase rozmawia z Firestore, który trzyma lokalną pamięć podręczną do pracy offline, i z Firebase Storage, gdzie leżą zdjęcia z czatu, a jego logowanie społecznościowe korzysta z Firebase Auth z Google, Facebookiem i Apple. GitHub Actions analizuje kod i testuje aplikację oraz pakiet przy każdym pushu i pull requeście.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="arrowhead" d="M0 0L10 5L0 10z"/>
    </marker>
  </defs>
  <rect class="group" x="2" y="2" width="336" height="262" rx="14"/>
  <text class="group-label" x="16" y="24">APLIKACJA RUNNOTER · FLUTTER</text>
  <rect class="box" x="14" y="36" width="312" height="52" rx="10"/>
  <text x="170" y="58" text-anchor="middle">Ekrany · ui/screen</text>
  <text class="note" x="170" y="77" text-anchor="middle">auto_route; guardy sprawdzają dostęp</text>
  <path class="edge" d="M170 88V106" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="108" width="312" height="52" rx="10"/>
  <text x="170" y="130" text-anchor="middle">Cubity · ui/cubit</text>
  <text class="note" x="170" y="149" text-anchor="middle">CubitWithStatus: ładowanie, info, błędy</text>
  <path class="edge" d="M170 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="180" width="312" height="72" rx="10"/>
  <text x="170" y="201" text-anchor="middle">Repozytoria · data/</text>
  <text class="note" x="170" y="220" text-anchor="middle">StateRepository: cache rxdart na encję</text>
  <text class="note" x="170" y="237" text-anchor="middle">mappery między modelami a DTO</text>
  <path class="edge" d="M170 252V298" marker-end="url(#arrow)"/>
  <text class="note" x="178" y="281">wywołania w Darcie, DTO</text>
  <rect class="group" x="2" y="300" width="336" height="120" rx="14"/>
  <text class="group-label" x="16" y="322">PAKIET FIREBASE · firebase/</text>
  <rect class="box" x="14" y="334" width="196" height="72" rx="10"/>
  <text x="112" y="355" text-anchor="middle">Firebase*Service ×13</text>
  <text class="note" x="112" y="374" text-anchor="middle">Firestore i Storage</text>
  <text class="note" x="112" y="391" text-anchor="middle">asyncOrSyncCall()</text>
  <rect class="box" x="218" y="334" width="108" height="72" rx="10"/>
  <text x="272" y="355" text-anchor="middle">social_auth</text>
  <text class="note" x="272" y="374" text-anchor="middle">Google,</text>
  <text class="note" x="272" y="391" text-anchor="middle">Facebook, Apple</text>
  <path class="edge" d="M58 406V454" marker-end="url(#arrow)"/>
  <path class="edge" d="M170 406V454" marker-end="url(#arrow)"/>
  <path class="edge" d="M282 406V454" marker-end="url(#arrow)"/>
  <rect class="external" x="6" y="456" width="104" height="64" rx="10"/>
  <text x="58" y="481" text-anchor="middle">Firestore</text>
  <text class="note" x="58" y="501" text-anchor="middle">lokalny cache</text>
  <rect class="external" x="118" y="456" width="104" height="64" rx="10"/>
  <text x="170" y="481" text-anchor="middle">Storage</text>
  <text class="note" x="170" y="501" text-anchor="middle">zdjęcia z czatu</text>
  <rect class="external" x="230" y="456" width="104" height="64" rx="10"/>
  <text x="282" y="481" text-anchor="middle">Auth</text>
  <text class="note" x="282" y="501" text-anchor="middle">e-mail, social</text>
  <rect class="group" x="2" y="548" width="336" height="100" rx="14"/>
  <text class="group-label" x="16" y="570">CI · KAŻDY PUSH I PULL REQUEST</text>
  <rect class="box" x="14" y="582" width="312" height="56" rx="10"/>
  <text x="170" y="604" text-anchor="middle">GitHub Actions</text>
  <text class="note" x="170" y="623" text-anchor="middle">analiza · test aplikacji · test firebase</text>
</svg>
<figcaption>Strzałki prowadzą od wywołującego do tego, co wywołuje. Przerywane ramki w kolorze akcentu to usługi Firebase, z których aplikacja korzysta, ale które do niej nie należą.</figcaption>
</figure>
