---
# AUTHOR: the case study below is an AI draft translated from the English version.
# Verify every sentence against en/betgrid.md (its header lists the open points) and the repository.
name: Betgrid
summary: Gra w typowanie wyników Formuły 1. Gracze typują wyniki kwalifikacji i wyścigu każdego Grand Prix, a Cloud Function nalicza punkty, gdy aplikacja administratora wprowadzi oficjalne wyniki.
technologies: [Flutter, Dart, Bloc, freezed, Firebase, Python]
platforms: [Android, iOS]
period: { start: '2024-02', end: '2025-05' }
repo: https://github.com/Wojtas399/betgrid
screenshots: []
role: Jedyny programista
highlights:
  - 'Utrzymywana przez sezony Formuły 1 2024 i 2025: aplikacja gracza na Androida i iOS, aplikacja administratora na iOS i Cloud Functions w Pythonie.'
  - 'Punkty liczone są raz, na serwerze: poprawiony wynik przelicza punkty wszystkich graczy, a zmiana punktacji jednej reguły zajęła jedną linię w funkcji, bez aktualizacji aplikacji.'
  - 'Model danych przeszedł z jednego sezonu na wszystkie, więc typ z 2024 nadal wskazuje skład z 2024, gdy kierowcy zmieniają zespoły.'
featured: true
order: 3
---

## Problem

Betgrid to gra w typowanie wyników Formuły 1. Przed każdym Grand Prix gracz typuje pełną kolejność kwalifikacji, trzy pierwsze miejsca i dziesiąte miejsce w wyścigu, kierowcę z najszybszym okrążeniem, do trzech kierowców, którzy nie ukończą wyścigu, oraz to, czy pojawią się samochód bezpieczeństwa i czerwona flaga. Po weekendzie administrator wprowadza oficjalne wyniki, a typy wszystkich graczy zostają podliczone. Aplikacja pokazuje punkty każdego gracza za każde Grand Prix, klasyfikację sezonu i statystyki, takie jak najlepszy weekend i punkty zdobyte na każdym kierowcy.

Zbudowałem ją sam i utrzymywałem przez sezony 2024 i 2025, od lutego 2024 do maja 2025: aplikację gracza na Androida i iOS, osobną aplikację administratora na iOS i Cloud Functions w Pythonie, które liczą punkty. Same zasady są proste. Trudniejsze było to, żeby każdy gracz widział te same punkty, także po poprawieniu wyniku, i przerobienie modelu zbudowanego dla jednego sezonu na taki, który przechowuje wszystkie.

## Kluczowe decyzje

### Punkty liczone są raz, na serwerze

Pierwsza wersja liczyła punkty na telefonie: w lutym i marcu 2024 łańcuch providerów Riverpoda zamieniał typ i wyniki na punkty. Każdy telefon powtarzał tę pracę dla każdego gracza, którego pokazywał, a zmiana zasad dotarłaby do graczy dopiero z aktualizacją aplikacji.

Punktacja działa teraz w Cloud Function w Pythonie ([`main.py`](https://github.com/Wojtas399/betgrid/blob/main/shared/firebase_functions/main.py)). Firestore uruchamia ją, gdy aplikacja administratora doda lub zmieni wyniki Grand Prix. Funkcja podlicza typ każdego użytkownika na to Grand Prix, zapisuje punkty osobno dla każdego użytkownika i przelicza jego statystyki sezonu. Aplikacje tylko czytają wynik tej pracy. Gdy administrator poprawi wynik, wyzwalacz aktualizacji podlicza wszystkich jeszcze raz i podmienia punkty. Zmiana liczby punktów za trafiony typ DNF, w maju 2024, była zmianą jednej linii w funkcji, razem z aktualizacją jej testów ([7d035fb](https://github.com/Wojtas399/betgrid/commit/7d035fb)).

Zasady nagradzają dokładne trafienia. W kwalifikacjach każde trafione miejsce jest warte 1 punkt w Q1 i 2 w Q2, a w Q3 1 punkt za pierwszą trójkę i 2 za miejsca od 4 do 10. Cała sesja trafiona bezbłędnie mnoży sumę za kwalifikacje przez 1,25 dla Q1, 1,5 dla Q2 lub 1,75 dla Q3, a mnożniki się sumują. Wyścig ma własne punkty i dwa mnożniki: jeden za podium razem z dziesiątym miejscem, drugi za wszystkie trzy DNF.

### Osobna aplikacja administratora, z pakietem wspólnym z aplikacją gracza

Wprowadzanie wyników to tylko część pracy administratora: edytuje on też kierowców i zespoły, listę Grand Prix oraz składy i kalendarz każdego sezonu. Te ekrany są w osobnej aplikacji we Flutterze, tylko na iOS, więc aplikacja gracza nie zawiera żadnego z nich.

Obie aplikacje korzystają z Firestore, Auth, Storage i Remote Config przez jeden pakiet w Dart, `betgrid_shared`: 14 klas `Firebase…Service` i DTO, które czytają i zapisują. Pole przemianowane w DTO zmienia się w obu aplikacjach naraz. Cloud Functions mają własne modele tych samych dokumentów w Pythonie.

### Jedno repozytorium dla obu aplikacji, pakietu i funkcji

Przez kilka miesięcy pakiet miał własne repozytorium. Od lutego 2025 obie aplikacje zależały od `betgrid_shared` przez adres git przypięty do commita, a Cloud Functions opuściły to repozytorium. Każda zmiana w DTO wymagała commita w repozytorium pakietu i przypięcia nowego commita w każdej aplikacji. W maju 2025 przeniosłem aplikację administratora i pakiet razem z funkcjami do tego repozytorium ([PR #15](https://github.com/Wojtas399/betgrid/pull/15)), a następnego dnia obie aplikacje przeszły na zależność po ścieżce `../shared`.

### Generatory piszą powtarzalny kod

Każdy ekran składa się z tych samych części: widżetu ekranu i jego komponentów, Cubita ze stanem we freezed oraz repozytoriów i serwisów Firebase pod spodem. build_runner generuje klasy freezed, mapowanie JSON, graf zależności injectable i trasy auto_route. Od października 2024 bricki [Mason](https://github.com/felangel/mason) w każdej aplikacji generują nowe ekrany, Cubity, repozytoria i serwisy Firebase, a w aplikacji administratora także komponenty i mappery, więc nowy kod od początku ma ten sam kształt co stary.

## Najtrudniejszy problem

### Z aplikacji na jeden sezon w aplikację na wszystkie sezony

Betgrid wystartował z sezonem 2024, a jego model zakładał, że sezon będzie tylko jeden. Kierowca był jednym dokumentem z imieniem, nazwiskiem, numerem i zespołem, Grand Prix jednym dokumentem z nazwą, krajem, numerem rundy i datami, a typy i wyniki wskazywały na te dokumenty. Drugi sezon to psuje: kierowcy zmieniają zespoły, a czasem numery, kalendarz się zmienia, a typy z 2024 nadal muszą wskazywać stawkę z 2024.

Od września 2024 do lutego 2025 oddzieliłem to, co stałe, od tego, co zmienia się co sezon:

- Stałe: `DriversPersonalData` (imię i nazwisko), `GrandPrixesBasicInfo` (nazwa i kraj) oraz `TeamsBasicInfo`.
- Zmienne, w `Season/{rok}/`: `Drivers` (kierowca sezonu: kierowca, jego numer i zespół w tym sezonie), `GrandPrixes` (runda i daty), `Teams` i `GrandPrixesResults`. Logo zespołów i zdjęcia bolidów w Storage też są przechowywane osobno dla każdego sezonu.
- Typy i punkty każdego użytkownika leżą w `Users/{id}/Season/{rok}/`.

Typy, wyniki i punkty wskazują teraz kierowcę sezonu i Grand Prix sezonu zamiast kierowcy i Grand Prix, więc typ z 2024 nadal wskazuje skład z 2024, a aplikacja pokazuje sezon bieżącego roku. Zmiana przeszła przez każdą warstwę obu aplikacji, od DTO, mapperów i repozytoriów po przypadki użycia i Cubity, oraz przez modele Cloud Functions w Pythonie. Commit, który rozdzielił kierowcę na dane osobowe i kierowcę sezonu, nazywa się „Fuuuuuu!” ([5628708](https://github.com/Wojtas399/betgrid/commit/5628708)).

## Jakość

Betgrid nie ma dziś testów w Dart ani działającego CI. Tak do tego doszło, a to wciąż sprawdza kod:

- **Punktacja ma testy.** 3 pliki testów w Pythonie, około 2300 linii, pokrywają punktację kwalifikacji, wyścigu i całego Grand Prix: komplet punktów, brakujące typy i brakujące wyniki pole po polu, typy o złej długości i rozpisane przykłady mieszanych wyników.
- **Testów w Dart już nie ma.** W listopadzie 2024 aplikacja gracza miała 76 plików testów, dla Cubitów i ich stanów, repozytoriów, mapperów, DTO i przypadków użycia, napisanych z mocktail i bloc_test. Trzy commity usunęły je między styczniem a lutym 2025: 40 plików, potem 10 testów stanów, potem ostatnie 27 ([40c494d](https://github.com/Wojtas399/betgrid/commit/40c494d)). Brick Masona dla Cubitów wciąż tworzy pliki testów, z samym TODO w środku.
- **CI przestało działać.** Od lutego 2024 workflow GitHub Actions uruchamiał `flutter analyze` i `flutter test` przy każdym pushu i pull requeście do `main` i `development`. Job z testami zniknął razem z testami w lutym 2025. Przejście na monorepo przeniosło workflow do `client/.github/` i `admin/.github/`, a GitHub uruchamia tylko workflow z `.github/workflows/` w katalogu głównym, więc od maja 2025 nie uruchomił się żaden.
- **Kod wciąż sprawdza** analizator: `flutter_lints` z ostrzejszymi regułami, takimi jak importy względne i konstruktory const. Modele i stany Cubitów to niemutowalne klasy freezed, a DTO nigdy nie trafiają do ekranów: mappery najpierw zamieniają je na modele.

## Co zrobiłbym dziś inaczej

- **Zamodelowałbym sezon od pierwszego dnia.** Formuła 1 toczy się w sezonach, a prawie każdy byt ma część stałą i część, która zmienia się co rok. Rozdzielenie ich później trwało od września 2024 do lutego 2025 i dotknęło każdej warstwy obu aplikacji oraz funkcji.
- **Utrzymałbym testy przez refaktoryzację.** Testy zniknęły, gdy model zmieniał się pod nimi. Dziś testowałbym na mniej licznych, wyższych poziomach, Cubity i przypadki użycia na atrapach repozytoriów, żeby zmiana modelu danych oznaczała poprawienie atrap, a nie każdego testu.
- **Postawiłbym CI w katalogu głównym w dniu przejścia na monorepo,** z jobem dla każdej aplikacji i jednym dla testów w Pythonie. Przeniesienie workflow do folderów aplikacji wyłączyło CI bez ani jednego nieudanego sprawdzenia, które by to zgłosiło.
- **Zacząłbym od jednego repozytorium.** Osobne repozytorium pakietu kosztowało przy każdej zmianie commit i dwie aktualizacje przypiętego commita, a po trzech miesiącach i tak je scaliłem.
- **Czytałbym mniej w funkcji statystyk.** Dla każdego użytkownika odpytuje ona jego typ na każde Grand Prix osobno dla każdego kierowcy, więc liczba odczytów rośnie jak użytkownicy × kierowcy × Grand Prix. Wczytywałbym typy użytkownika z całego sezonu raz na uruchomienie.

## Diagram architektury

Obie aplikacje mają te same warstwy: na górze ekrany z Cubitami, a pod nimi repozytoria, które trzymają pobrane dane w strumieniach rxdart. Gdy kilka widżetów prosi repozytorium o te same dane naraz, mutex sprawia, że czekają na jedno pobranie. Aplikacja gracza ma między nimi przypadki użycia, które łączą typy, punkty i dane sezonu na potrzeby ekranu. Aplikacje nigdy nie liczą punktów: aplikacja administratora zapisuje wyniki, gracze zapisują typy, a obie czytają punkty i statystyki, które zapisuje Cloud Function.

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
  <text class="note" x="84" y="221" text-anchor="middle">cache rxdart · mutex</text>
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
  <text class="note" x="256" y="221" text-anchor="middle">cache rxdart · mutex</text>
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
<figcaption>Strzałki prowadzą od wywołującego do tego, co wywołuje. Firestore uruchamia Cloud Function, gdy zapisane zostaną wyniki, a funkcja zapisuje punkty z powrotem.</figcaption>
</figure>
