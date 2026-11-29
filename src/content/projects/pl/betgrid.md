---
name: Betgrid
summary: Gra w typowanie wyników Formuły 1 dla zabawy, bez prawdziwych pieniędzy. Typy na kwalifikacje i wyścig każdego Grand Prix, punkty naliczane automatycznie, klasyfikacja sezonu i statystyki graczy.
technologies: [Flutter, Dart, Bloc, freezed, Firebase, Python]
platforms: [Android, iOS]
period: { start: '2024-02', end: '2025-05' }
repo: https://github.com/Wojtas399/betgrid
screenshots: []
highlights:
  - 'Gracze typują wyniki kwalifikacji i wyścigu każdego Grand Prix Formuły 1.'
  - 'Punkty naliczają się automatycznie, gdy administrator wprowadzi oficjalne wyniki.'
  - 'Statystyki graczy, np. najlepszy weekend i punkty za każdego kierowcę; gra działała przez sezony 2024 i 2025.'
featured: true
order: 3
---

## Problem

Kibic Formuły 1, który chce typować wyniki wyścigów, trafia głównie do aplikacji bukmacherskich, w których każdy typ jest zakładem o prawdziwe pieniądze. Brakuje mu miejsca, w którym typuje się dla zabawy, a stawką są tylko punkty i miejsce w klasyfikacji. Do tego powstał Betgrid: przed każdym Grand Prix gracze typują wyniki kwalifikacji i wyścigu, od podium po kierowców, którzy nie ukończą wyścigu, a gdy administrator wprowadzi oficjalne wyniki, każdy typ zamienia się w punkty i miejsce w klasyfikacji sezonu.

Stworzyłem tę aplikację sam, od lutego 2024 do maja 2025, i utrzymywałem ją przez sezony 2024 i 2025. Składa się z aplikacji gracza na urządzenia mobilne z systemem Android i iOS, aplikacji administratora na iOS i punktacji w Cloud Functions w Pythonie.

## Kluczowe decyzje

### Punkty liczone na serwerze zamiast na każdym telefonie

Pierwsza wersja liczyła punkty na telefonie, providerami Riverpoda: każdy telefon powtarzał tę pracę dla każdego pokazywanego gracza, a zmiana zasad wymagała aktualizacji aplikacji. Punktacja działa teraz w Cloud Function w Pythonie ([`main.py`](https://github.com/Wojtas399/betgrid/blob/main/shared/firebase_functions/main.py)), którą Firestore uruchamia, gdy aplikacja administratora doda lub zmieni wyniki Grand Prix. Funkcja podlicza typ każdego użytkownika i aktualizuje statystyki sezonu, a aplikacje tylko je czytają. Dzięki temu poprawka wyniku po weekendzie od razu przelicza punkty wszystkich graczy, a zasady punktacji zmieniam bez wydawania nowej wersji aplikacji.

### Jedno repozytorium zamiast pakietu przypiętego do commita

Obie aplikacje korzystają z Firebase przez jeden pakiet w Dart, `betgrid_shared`, więc zmiana w DTO trafia do obu naraz. Przez kilka miesięcy pakiet miał własne repozytorium, które od lutego 2025 aplikacje przypinały do commita: każda zmiana w DTO wymagała commita tam i nowego przypięcia w każdej aplikacji. W maju 2025 przeniosłem aplikację administratora, pakiet i Cloud Functions do jednego repozytorium ([PR #15](https://github.com/Wojtas399/betgrid/pull/15)).

## Najtrudniejszy problem

### Z aplikacji na jeden sezon w aplikację na wszystkie sezony

Pierwszy model Betgrida zakładał jeden sezon: kierowca był jednym dokumentem z imieniem, numerem i zespołem, a typy na niego wskazywały. Drugi sezon to psuje: kierowcy zmieniają zespoły, kalendarz się zmienia, a typy z 2024 nadal muszą wskazywać stawkę z 2024.

Od września 2024 do lutego 2025 oddzieliłem to, co stałe, od tego, co zmienia się co sezon:

- **Stałe:** dane osobowe kierowców oraz podstawowe informacje o Grand Prix i zespołach.
- **Zmienne, zapisane osobno dla każdego sezonu:** numer i zespół kierowcy, runda i daty każdego Grand Prix, zespoły startujące w danym sezonie oraz wyniki.
- **Dane graczy:** typy i punkty każdego gracza również są zapisane osobno dla każdego sezonu.

Typy, wyniki i punkty wskazują teraz kierowcę i Grand Prix z konkretnego sezonu, więc typ z 2024 nadal wskazuje skład z 2024. Zmiana objęła każdą warstwę obu aplikacji i Cloud Functions.

## Jakość

- **Punktacja ma testy.** Funkcje liczące punkty za kwalifikacje, wyścig i całe Grand Prix są pokryte testami w Pythonie. To najważniejsza logika gry: błąd w niej daje każdemu graczowi złe punkty.
- **Powtarzalny kod powstaje z szablonów Masona.** Ekran, cubit, komponent, serwis Firebase i repozytorium generuje się z szablonów, więc każdy nowy element ma tę samą strukturę.
- **Modele i stany generuje freezed, a zależności wstrzykuje injectable.** `copyWith` i porównywanie obiektów są generowane, a nie pisane ręcznie, a klasy dostają zależności przez konstruktor.
- **Błędy trafiają do Crashlytics.** Aplikacja gracza zgłasza każdy nieobsłużony błąd do Firebase Crashlytics, więc o awarii u gracza wiedziałem bez czekania na zgłoszenie.

## Co zrobiłbym dziś inaczej

- **Zamodelowałbym sezon od pierwszego dnia.** Prawie każdy byt w Formule 1 ma część, która zmienia się co rok. Oddzielona od początku, nie wymagałaby przed drugim sezonem przebudowy obu aplikacji i Cloud Functions.
- **Postawiłbym CI w dniu przejścia na monorepo.** Workflow w katalogu głównym miałby job dla każdej aplikacji i jeden dla testów w Pythonie. Zmiana we wspólnym pakiecie od razu sprawdzałaby wtedy obie aplikacje.
- **Pobierałbym dane o Formule 1 z zewnętrznego API.** Kierowców, zespoły, kalendarz sezonu i wyniki każdego Grand Prix wprowadzałem ręcznie w aplikacji administratora. API z danymi o F1 dostarczałoby je automatycznie, a wyniki po wyścigu mogłaby pobierać sama Cloud Function i od razu przeliczać punkty.

## Diagram architektury

W obu aplikacjach ekrany korzystają z Cubitów, a repozytoria trzymają pobrane dane w strumieniach rxdart. Żadna aplikacja nie liczy punktów: obie czytają to, co zapisuje Cloud Function.

<figure class="diagram">
<svg viewBox="0 0 340 552" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">Architektura Betgrida</title>
  <desc id="architecture-desc">Aplikacja gracza ma ekrany z Cubitami, przypadki użycia i repozytoria, które trzymają dane w rxdart. Aplikacja administratora ma edytory z Cubitami dla kierowców, zespołów, kalendarzy sezonów i oficjalnych wyników oraz repozytoria. Obie aplikacje łączą się z Firebase przez wspólny pakiet betgrid_shared z serwisami Firebase i DTO. Firestore przechowuje typy, wyniki, punkty i statystyki. Gdy zapisane zostaną wyniki, Firestore uruchamia Cloud Function w Pythonie, która podlicza typy i zapisuje punkty oraz statystyki sezonu z powrotem w Firestore. Auth loguje graczy, Storage przechowuje awatary i grafiki zespołów, a Remote Config najnowszą wersję aplikacji.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="arrowhead" d="M0 0L10 5L0 10z"/>
    </marker>
  </defs>
  <rect class="group" x="2" y="2" width="164" height="244" rx="14"/>
  <text class="group-label" x="14" y="24">APLIKACJA GRACZA</text>
  <rect class="box" x="12" y="36" width="144" height="52" rx="10"/>
  <text x="84" y="58" text-anchor="middle">Ekrany · Cubity</text>
  <text class="note" x="84" y="77" text-anchor="middle">typy, gracze, statystyki</text>
  <path class="edge" d="M84 88V106" marker-end="url(#arrow)"/>
  <rect class="box" x="12" y="108" width="144" height="52" rx="10"/>
  <text x="84" y="130" text-anchor="middle">Przypadki użycia</text>
  <text class="note" x="84" y="149" text-anchor="middle">punkty, kierowcy, GP</text>
  <path class="edge" d="M84 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="12" y="180" width="144" height="52" rx="10"/>
  <text x="84" y="202" text-anchor="middle">Repozytoria</text>
  <text class="note" x="84" y="221" text-anchor="middle">pamięć podręczna</text>
  <rect class="group" x="174" y="2" width="164" height="244" rx="14"/>
  <text class="group-label" x="186" y="24">APLIKACJA ADMINA</text>
  <rect class="box" x="184" y="36" width="144" height="124" rx="10"/>
  <text x="256" y="70" text-anchor="middle">Edytory · Cubity</text>
  <text class="note" x="256" y="96" text-anchor="middle">kierowcy i zespoły,</text>
  <text class="note" x="256" y="113" text-anchor="middle">kalendarze sezonów,</text>
  <text class="note" x="256" y="130" text-anchor="middle">oficjalne wyniki</text>
  <path class="edge" d="M256 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="184" y="180" width="144" height="52" rx="10"/>
  <text x="256" y="202" text-anchor="middle">Repozytoria</text>
  <text class="note" x="256" y="221" text-anchor="middle">pamięć podręczna</text>
  <path class="edge" d="M84 232V264" marker-end="url(#arrow)"/>
  <path class="edge" d="M256 232V264" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="266" width="312" height="52" rx="10"/>
  <text x="170" y="288" text-anchor="middle">Wspólny pakiet · betgrid_shared</text>
  <text class="note" x="170" y="307" text-anchor="middle">serwisy Firebase i DTO</text>
  <path class="edge" d="M170 318V338" marker-end="url(#arrow)"/>
  <rect class="group" x="2" y="340" width="336" height="208" rx="14"/>
  <text class="group-label" x="16" y="362">FIREBASE</text>
  <rect class="box" x="14" y="374" width="136" height="72" rx="10"/>
  <text x="82" y="396" text-anchor="middle">Firestore</text>
  <text class="note" x="82" y="415" text-anchor="middle">typy, wyniki,</text>
  <text class="note" x="82" y="432" text-anchor="middle">punkty, statystyki</text>
  <path class="edge" d="M150 398H188" marker-end="url(#arrow)"/>
  <path class="edge" d="M190 422H152" marker-end="url(#arrow)"/>
  <rect class="box" x="190" y="374" width="136" height="72" rx="10"/>
  <text x="258" y="396" text-anchor="middle">Cloud Functions</text>
  <text class="note" x="258" y="415" text-anchor="middle">Python: punktacja,</text>
  <text class="note" x="258" y="432" text-anchor="middle">statystyki sezonu</text>
  <rect class="box" x="14" y="464" width="312" height="72" rx="10"/>
  <text x="170" y="486" text-anchor="middle">Auth · Storage · Remote Config</text>
  <text class="note" x="170" y="505" text-anchor="middle">logowanie, awatary i grafiki zespołów,</text>
  <text class="note" x="170" y="522" text-anchor="middle">najnowsza wersja aplikacji</text>
</svg>
</figure>
