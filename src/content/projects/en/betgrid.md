---
# AUTHOR: the case study below is an AI draft written from the repository (code, commit history, PRs, CI).
# Verify every sentence, and rewrite what you can't defend in an interview, in both languages. Open points:
# - Problem: who plays (friends? how many?) and whether the apps were in the stores or installed privately.
# - Why Python for the Cloud Functions, and how points were produced between March 2024 (the app started
#   reading them from Firestore) and the first function at the end of April 2024.
# - Why a separate admin app rather than admin screens in the player app; and who may write results:
#   Firestore security rules are not in the repository.
# - Why the Dart tests were deleted (January to February 2025, during the season refactor, judging by dates).
# - How the 2024 data moved to the season collections (a script, by hand, or not at all).
# - Missing decision worth adding with your reason: Riverpod was replaced by Cubits and injectable in May 2024.
# - Pick the hardest problem: the season model below, or the repository cache with its mutexes.
# - If you merge `chore/update-tech-stack` / `feat/firebase-flavors`, update Quality and the last list.
name: Betgrid
summary: Formula 1 prediction game. Players bet on qualifying and race results of every Grand Prix, and a Cloud Function scores the bets once an admin app enters the official results.
technologies: [Flutter, Dart, Bloc, freezed, Firebase, Python]
platforms: [Android, iOS]
period: { start: '2024-02', end: '2025-05' }
repo: https://github.com/Wojtas399/betgrid
screenshots: []
role: Solo developer
highlights:
  - 'Kept running through the 2024 and 2025 Formula 1 seasons: a player app for Android and iOS, an admin app for iOS and Cloud Functions in Python.'
  - 'Points are scored once, on the server: a corrected result rescores every player, and changing a rule’s points took one line in the function, not an app update.'
  - 'The data model went from one season to every season, so a 2024 bet keeps pointing at the 2024 line-up when drivers change teams.'
featured: true
order: 3
---

## Problem

Betgrid is a Formula 1 prediction game. Before every Grand Prix, each player bets on the full qualifying order, the first three places and tenth place in the race, the driver with the fastest lap, up to three drivers who won't finish, and whether there will be a safety car and a red flag. After the weekend an admin enters the official results, and every player's bets get scored. The app shows each player's points per Grand Prix, the season standings and stats such as the best weekend and the points earned on each driver.

I built it on my own and kept it running through the 2024 and 2025 seasons, from February 2024 to May 2025: a player app for Android and iOS, a separate admin app for iOS, and Cloud Functions in Python that do the scoring. The rules themselves are simple. The harder parts were making every player see the same points, even after a result is corrected, and turning a model built for one season into one that keeps them all.

## Key decisions

### Points are computed once, on the server

The first version computed points on the phone: in February and March 2024 a chain of Riverpod providers turned a bet and the results into points. Every phone repeated that work for each player it showed, and a change to the rules would have reached players only with an app update.

Scoring now runs in a Python Cloud Function ([`main.py`](https://github.com/Wojtas399/betgrid/blob/main/shared/firebase_functions/main.py)). Firestore starts it when the admin app adds or updates a Grand Prix's results. It scores that Grand Prix's bet of every user, saves the points per user and recalculates each user's season stats. The apps only read the outcome. When the admin corrects a result, the update trigger scores everyone again and replaces the points. Changing what a correct DNF bet is worth, in May 2024, was a one-line change in the function, with its tests updated ([7d035fb](https://github.com/Wojtas399/betgrid/commit/7d035fb)).

The rules reward exact picks. In qualifying, each place guessed right is worth 1 point in Q1 and 2 in Q2, and in Q3 1 point for the top three and 2 for places 4 to 10. A whole session guessed right multiplies the qualifying total by 1.25 for Q1, 1.5 for Q2 or 1.75 for Q3, and the multipliers add up. The race has its own points and two multipliers: one for the podium together with tenth place, one for all three DNFs.

### A separate admin app, sharing one package with the player app

Entering results is only part of the admin's job: they also edit drivers and teams, the list of Grands Prix, and each season's line-ups and calendar. These screens live in a separate Flutter app, for iOS only, so the player app ships none of them.

Both apps reach Firestore, Auth, Storage and Remote Config through one Dart package, `betgrid_shared`: 14 `Firebase…Service` classes and the DTOs they read and write. A field renamed in a DTO changes in both apps at once. The Cloud Functions have their own Python models of the same documents.

### One repository for both apps, the package and the functions

For a few months the package lived in a repository of its own. From February 2025 both apps depended on `betgrid_shared` through a git URL pinned to a commit, and the Cloud Functions left this repository. Every change to a DTO took a commit in the package's repository and a new pinned commit in each app. In May 2025 I brought the admin app and the package, with the functions, into this repository ([PR #15](https://github.com/Wojtas399/betgrid/pull/15)), and the next day both apps switched to a path dependency on `../shared`.

### Generators write the repetitive code

Every screen has the same parts: a screen widget and its components, a Cubit with a freezed state, and the repositories and Firebase services behind them. build_runner generates the freezed classes, the JSON mapping, the injectable dependency graph and the auto_route routes. Since October 2024, [Mason](https://github.com/felangel/mason) bricks in each app generate new screens, Cubits, repositories and Firebase services, plus components and mappers in the admin app, so new code starts in the same shape as the old.

## The hardest problem

### Turning a one-season app into one that keeps every season

Betgrid started with the 2024 season, and its model assumed there would be only one. A driver was one document with name, surname, number and team, a Grand Prix one document with name, country, round and dates, and bets and results pointed at them. A second season breaks that: drivers change teams and sometimes numbers, the calendar changes, and the 2024 bets still have to point at the 2024 grid.

From September 2024 to February 2025 I split what stays from what changes each season:

- What stays: `DriversPersonalData` (name and surname), `GrandPrixesBasicInfo` (name and country) and `TeamsBasicInfo`.
- What changes, under `Season/{year}/`: `Drivers` (a season driver: the driver, their number and their team that season), `GrandPrixes` (round and dates), `Teams` and `GrandPrixesResults`. Team logos and car images in Storage are kept per season too.
- Each user's bets and points sit under `Users/{id}/Season/{year}/`.

Bets, results and points now name a season driver and a season Grand Prix instead of a driver and a Grand Prix, so a 2024 bet keeps pointing at the 2024 line-up, and the app shows the season of the current year. The change went through every layer of both apps, from DTOs, mappers and repositories to use cases and Cubits, and through the Python models of the Cloud Functions. The commit that split the driver into personal data and a season driver is titled "Fuuuuuu!" ([5628708](https://github.com/Wojtas399/betgrid/commit/5628708)).

## Quality

Betgrid has no Dart tests and no CI that runs today. This is how it got there, and what still checks the code:

- **The scoring has tests.** 3 Python test files, about 2,300 lines, cover the qualifying, race and Grand Prix scoring: full points, missing bets and missing results field by field, bets of the wrong length, and worked examples of mixed results.
- **The Dart tests are gone.** In November 2024 the player app had 76 test files, for Cubits and their states, repositories, mappers, DTOs and use cases, written with mocktail and bloc_test. Three commits removed them between January and February 2025: 40 files, then 10 state tests, then the last 27 ([40c494d](https://github.com/Wojtas399/betgrid/commit/40c494d)). The Mason brick for Cubits still creates test files, with a TODO inside.
- **CI stopped running.** From February 2024 a GitHub Actions workflow ran `flutter analyze` and `flutter test` on every push and pull request to `main` and `development`. The test job went with the tests in February 2025. The monorepo move put the workflow into `client/.github/` and `admin/.github/`, and GitHub only runs workflows from `.github/workflows/` at the root, so none has run since May 2025.
- **What still checks the code** is the analyzer: `flutter_lints` with stricter rules such as relative imports and const constructors. Models and Cubit states are immutable freezed classes, and DTOs never reach the screens: mappers turn them into models first.

## What I’d do differently today

- **Model the season from day one.** Formula 1 runs in seasons, and almost every entity has a part that stays and a part that changes each year. Splitting them later took from September 2024 to February 2025 and touched every layer of both apps and the functions.
- **Keep the tests through a refactor.** The tests went away while the model was changing under them. Today I'd test at fewer, higher seams, Cubits and use cases against fake repositories, so a change to the data model means updating the fakes rather than every test.
- **Put CI at the root on the day of the monorepo move,** with a job per app and one for the Python tests. Moving the workflows into the app folders switched CI off without a single failed check to say so.
- **Start with one repository.** The package's own repository cost a commit and two pin updates per change, and three months later I merged it back.
- **Read less in the stats function.** For every user, it queries the user's bet for each Grand Prix once per driver, so the reads grow with users × drivers × Grands Prix. I'd load each user's season bets once per run.

## Architecture diagram

Both apps have the same layers: screens with Cubits on top, and repositories that cache what they fetched in rxdart streams. When several widgets ask a repository for the same data at once, a mutex makes them wait for a single fetch. The player app adds use cases in between, which combine bets, points and season data for a screen. The apps never compute points: the admin app writes results, players write bets, and both read the points and stats the Cloud Function writes back.

<figure class="diagram">
<svg viewBox="0 0 340 552" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">Betgrid architecture</title>
  <desc id="architecture-desc">The player app has screens with Cubits, use cases and repositories that cache data with rxdart. The admin app has editors with Cubits for drivers, teams, season calendars and official results, and repositories. Both apps reach Firebase through the shared betgrid_shared package of Firebase services and DTOs. Firestore holds bets, results, points and stats. When results are written, Firestore starts a Python Cloud Function, which scores the bets and writes points and season stats back to Firestore. Auth signs players in, Storage holds avatars and team images, and Remote Config holds the latest app version.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="arrowhead" d="M0 0L10 5L0 10z"/>
    </marker>
  </defs>
  <rect class="group" x="2" y="2" width="164" height="244" rx="14"/>
  <text class="group-label" x="14" y="24">PLAYER APP</text>
  <rect class="box" x="12" y="36" width="144" height="52" rx="10"/>
  <text x="84" y="58" text-anchor="middle">Screens · Cubits</text>
  <text class="note" x="84" y="77" text-anchor="middle">bets, players, stats</text>
  <path class="edge" d="M84 88V106" marker-end="url(#arrow)"/>
  <rect class="box" x="12" y="108" width="144" height="52" rx="10"/>
  <text x="84" y="130" text-anchor="middle">Use cases</text>
  <text class="note" x="84" y="149" text-anchor="middle">points, drivers, GPs</text>
  <path class="edge" d="M84 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="12" y="180" width="144" height="52" rx="10"/>
  <text x="84" y="202" text-anchor="middle">Repositories</text>
  <text class="note" x="84" y="221" text-anchor="middle">rxdart cache · mutex</text>
  <rect class="group" x="174" y="2" width="164" height="244" rx="14"/>
  <text class="group-label" x="186" y="24">ADMIN APP</text>
  <rect class="box" x="184" y="36" width="144" height="124" rx="10"/>
  <text x="256" y="70" text-anchor="middle">Editors · Cubits</text>
  <text class="note" x="256" y="96" text-anchor="middle">drivers and teams,</text>
  <text class="note" x="256" y="113" text-anchor="middle">season calendars,</text>
  <text class="note" x="256" y="130" text-anchor="middle">official results</text>
  <path class="edge" d="M256 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="184" y="180" width="144" height="52" rx="10"/>
  <text x="256" y="202" text-anchor="middle">Repositories</text>
  <text class="note" x="256" y="221" text-anchor="middle">rxdart cache · mutex</text>
  <path class="edge" d="M84 232V264" marker-end="url(#arrow)"/>
  <path class="edge" d="M256 232V264" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="266" width="312" height="52" rx="10"/>
  <text x="170" y="288" text-anchor="middle">Shared package · betgrid_shared</text>
  <text class="note" x="170" y="307" text-anchor="middle">Firebase services and DTOs</text>
  <path class="edge" d="M170 318V338" marker-end="url(#arrow)"/>
  <rect class="group" x="2" y="340" width="336" height="208" rx="14"/>
  <text class="group-label" x="16" y="362">FIREBASE</text>
  <rect class="box" x="14" y="374" width="136" height="72" rx="10"/>
  <text x="82" y="396" text-anchor="middle">Firestore</text>
  <text class="note" x="82" y="415" text-anchor="middle">bets, results,</text>
  <text class="note" x="82" y="432" text-anchor="middle">points, stats</text>
  <path class="edge" d="M150 398H188" marker-end="url(#arrow)"/>
  <path class="edge" d="M190 422H152" marker-end="url(#arrow)"/>
  <rect class="box" x="190" y="374" width="136" height="72" rx="10"/>
  <text x="258" y="396" text-anchor="middle">Cloud Functions</text>
  <text class="note" x="258" y="415" text-anchor="middle">Python: scores bets,</text>
  <text class="note" x="258" y="432" text-anchor="middle">season stats</text>
  <rect class="box" x="14" y="464" width="312" height="72" rx="10"/>
  <text x="170" y="486" text-anchor="middle">Auth · Storage · Remote Config</text>
  <text class="note" x="170" y="505" text-anchor="middle">sign-in, avatars and team images,</text>
  <text class="note" x="170" y="522" text-anchor="middle">latest app version</text>
</svg>
<figcaption>Arrows point from the caller to what it calls. Firestore starts the Cloud Function when results are written, and the function writes the points back.</figcaption>
</figure>
