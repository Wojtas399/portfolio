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
  - 'Planowanie treningów i startów biegowych oraz kilometraż zaplanowany i przebiegnięty w ujęciu tygodnia i miesiąca.'
  - 'Dziennik zdrowia: waga, tętno spoczynkowe i wyniki badań krwi.'
  - 'Tryb trenera do prowadzenia innych biegaczy, z czatem. Działa offline na Androidzie, iOS i w przeglądarce.'
featured: true
order: 2
---

## Problem

Biegacz, który trenuje według planu, potrzebuje jednego miejsca na plan treningów, swoje postępy i podstawowe parametry zdrowia. Do tego powstał Runnoter: można w nim planować treningi i starty, zapisywać każdy bieg oraz śledzić kilometraż, wagę i wyniki badań krwi. Tryb trenera pozwala prowadzić podopiecznych: planować im treningi i pisać z nimi na czacie. Całość działa także bez internetu.

Stworzyłem tę aplikację sam, od marca 2023 do stycznia 2024, jako jedną bazę kodu we Flutterze, uruchamianą na urządzeniach mobilnych z systemem Android i iOS oraz w przeglądarkach.

## Kluczowe decyzje

### Firebase w osobnym pakiecie zamiast w repozytoriach

Cały kod związany z Firebase znajduje się w `firebase/`, osobnym pakiecie Darta. Pakiet udostępnia 13 serwisów `Firebase*Service` i zwracane przez nie DTO, a mappery zamieniają te DTO na modele aplikacji. Dzięki temu żaden plik w `lib/` nie importuje SDK Firebase.

Prościej byłoby wywoływać Firestore bezpośrednio z repozytoriów. Wtedy jednak typy Firestore trafiłyby do modeli aplikacji, a każdy test repozytorium wymagałby atrapy Firestore. Przy osobnym pakiecie testy zastępują po prostu 13 serwisów mockami z mocktail.

### Ekrany podopiecznego to ekrany biegacza z innym identyfikatorem

Trener widzi u podopiecznego to samo, co biegacz u siebie: kalendarz, starty, statystyki i zdrowie. Zamiast pisać te ekrany drugi raz, sparametryzowałem je identyfikatorem użytkownika. Trasy i repozytoria przyjmują `userId`, a kalendarz podopiecznego to ten sam widżet `Calendar`, któremu podaje się identyfikator biegacza. Dostępu pilnuje [`ClientGuard`](https://github.com/Wojtas399/runnoter/blob/main/lib/ui/config/guards/client_guard.dart): wpuszcza na ekrany podopiecznego tylko trenera, którego `coachId` jest zapisany w dokumencie biegacza.

## Najtrudniejszy problem

### Zapisy, które działają offline

Na Androidzie i iOS Firestore kolejkuje zapisy offline w lokalnej pamięci podręcznej, więc tryb offline wyglądał na darmowy. Ale Future zwracany przez zapis kończy się dopiero wtedy, gdy serwer ten zapis potwierdzi, więc każde `await ref.set(…)` wykonane offline, a razem z nim dialog ładowania, czekało na połączenie.

Rozwiązaniem była funkcja `asyncOrSyncCall()` w pliku [`utils.dart`](https://github.com/Wojtas399/runnoter/blob/main/firebase/lib/utils/utils.dart) pakietu. Online czeka na zapis jak wcześniej. Offline uruchamia zapis bez czekania: zapis od razu trafia do lokalnej pamięci podręcznej i synchronizuje się po powrocie połączenia. 10 serwisów wywołuje ją 31 razy. Zadziałało to dzięki dwóm dodatkowym zmianom:

- **Nowe dokumenty dostają identyfikator na urządzeniu.** `collection.add(dto)` zwraca referencję do nowego dokumentu dopiero po potwierdzeniu zapisu przez serwer. Dlatego serwisy najpierw tworzą referencję przez `collection.doc()`, dla której Firestore generuje identyfikator lokalnie, a potem zapisują dane przez `set()`. Nowy trening, start czy wiadomość można więc od razu odczytać z pamięci podręcznej i pokazać na ekranie.
- **To, co wymaga serwera, mówi o tym, zamiast czekać.** Logowanie, rejestracja i reset hasła najpierw sprawdzają połączenie i pokazują dialog o braku internetu.

## Jakość

- **CI przy każdym pushu i pull requeście** ([`main.yml`](https://github.com/Wojtas399/runnoter/blob/main/.github/workflows/main.yml)): `flutter analyze` z pięcioma dodatkowymi regułami lintera oraz testy aplikacji i pakietu.
- **116 plików testów w aplikacji, 29 w pakiecie**, dla cubitów, repozytoriów, mapperów, przypadków użycia i DTO.
- **Bez testów:** widżety, przepływy integracyjne i klasy `Firebase*Service`, w których żyje logika offline.

## Co zrobiłbym dziś inaczej

- **Odświeżałbym kopię danych, zamiast jej ufać.** [`StateRepository`](https://github.com/Wojtas399/runnoter/blob/main/lib/data/model/state_repository.dart) trzyma w pamięci kopię danych, dzięki której zmiana na jednym ekranie od razu pojawia się na pozostałych. Ale kopia nie wie o zmianach z innych urządzeń: otwarty raz trening jest potem czytany z niej bez pytania bazy, a trening usunięty przez trenera nie znika u biegacza, bo kopia przy odświeżaniu tylko przyjmuje nowe wpisy i nigdy nie usuwa starych. Traktowałbym bazę jako źródło prawdy: treningi pobrane dla danego zakresu dat zastępowałyby w kopii wszystkie treningi z tego zakresu, a ekran szczegółów zawsze pobierałby trening z bazy, zamiast brać go z kopii. Nie psuje to trybu offline: bez internetu dane pobierane są z lokalnej pamięci podręcznej Firestore, łącznie z zapisami, które jeszcze czekają na wysłanie.
- **Generowałbym powtarzalny kod z szablonów [Masona](https://github.com/felangel/mason).** Każdy nowy ekran to ten sam zestaw plików: cubit, klasa stanu z ręcznie pisanymi `props` i `copyWith` oraz test cubitu. W aplikacji jest 38 cubitów i 35 plików ich testów. Każda nowa encja to z kolei DTO, serwis `Firebase*Service`, mapper, model, interfejs repozytorium i jego implementacja. Tworzyłem je, kopiując poprzednie pliki i zmieniając nazwy. Przygotowałbym szablony (bricks) dla ekranu z cubitem i dla encji, żeby nowy element powstawał jedną komendą i zawsze w tej samej strukturze.
- **Dodałbym testy end-to-end od początku.** 145 plików testów sprawdza cubity, repozytoria i mappery osobno, ale żaden nie przechodzi przez aplikację tak jak użytkownik. Zmiana w jednym miejscu mogła więc zepsuć cały przepływ, na przykład zaplanowanie treningu i jego pojawienie się w kalendarzu, a wyłapać to można było tylko ręcznie. Miałem takie testy w planach, żeby przy każdej zmianie mieć pewność, że nie wprowadziłem regresji. Uruchamiane w CI, przechodziłyby najważniejsze ścieżki: rejestrację, planowanie treningu, nawiązanie współpracy z trenerem i zapis offline.

## Diagram architektury

Ekrany obserwują cubity, cubity wywołują repozytoria, a z Firebase rozmawia tylko pakiet `firebase`. Pod nim lokalna pamięć podręczna Firestore pozwala aplikacjom mobilnym działać offline.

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
</figure>
