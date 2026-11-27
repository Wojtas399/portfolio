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
# - Riverpod was replaced by Cubits and injectable in May 2024. If that decision is stronger than one of the
#   two below, swap it in with your reason.
# - Pick the hardest problem: the season model below, or the repository cache with its mutexes.
# - If you merge `chore/update-tech-stack` / `feat/firebase-flavors`, update Quality and the last list.
# The text was cut in November 2026 to a skimmable length; the TL;DR (role, highlights) condenses it. Verify both.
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

Betgrid is a Formula 1 prediction game. Before every Grand Prix, players bet on qualifying and race results, from the podium to the drivers who won't finish. After the weekend an admin enters the official results, and every bet is scored into points and season standings.

I built it on my own and ran it through the 2024 and 2025 seasons: a player app for Android and iOS, an admin app for iOS and scoring in Python Cloud Functions. The hard parts were giving every player the same points, even after a corrected result, and moving from one season to many.

## Key decisions

### Points scored on the server instead of on every phone

The first version computed points on the phone with Riverpod providers: every phone repeated the work for each player it showed, and a rule change needed an app update. Scoring now runs in a Python Cloud Function ([`main.py`](https://github.com/Wojtas399/betgrid/blob/main/shared/firebase_functions/main.py)) that Firestore starts when the admin app adds or updates a Grand Prix's results. It scores every user's bet and updates season stats; the apps only read them. A corrected result rescores everyone, and changing what a correct DNF bet is worth was a one-line change ([7d035fb](https://github.com/Wojtas399/betgrid/commit/7d035fb)).

### One repository instead of a package pinned by commit

Both apps reach Firebase through one Dart package, `betgrid_shared`, so a DTO change reaches both at once. For a few months the package had its own repository, which the apps pinned to a commit from February 2025: every DTO change took a commit there and a new pin in each app. In May 2025 I moved the admin app, the package and the Cloud Functions into one repository ([PR #15](https://github.com/Wojtas399/betgrid/pull/15)).

## The hardest problem

### Turning a one-season app into one that keeps every season

Betgrid's first model assumed a single season: a driver was one document with name, number and team, and bets pointed at it. A second season breaks that: drivers change teams, the calendar changes, and the 2024 bets must still point at the 2024 grid.

From September 2024 to February 2025 I split what stays from what changes each season:

- What stays: `DriversPersonalData`, `GrandPrixesBasicInfo` and `TeamsBasicInfo`.
- What changes, under `Season/{year}/`: `Drivers` (number and team), `GrandPrixes` (round and dates), `Teams` and `GrandPrixesResults`.
- Each user's bets and points sit under `Users/{id}/Season/{year}/`.

Bets, results and points now name a season driver and a season Grand Prix, so a 2024 bet keeps pointing at the 2024 line-up. The change went through every layer of both apps and the functions.

## Quality

- **The scoring has tests:** 3 Python test files, about 2,300 lines.
- **The Dart tests are gone.** The player app had 76 test files in November 2024, removed by three commits in early 2025 ([40c494d](https://github.com/Wojtas399/betgrid/commit/40c494d)).
- **CI stopped running** in May 2025: the monorepo move put the workflows into the app folders, where GitHub doesn't run them.
- **Still checked** by the analyzer, with stricter lint rules than the defaults.

## What I’d do differently today

- **Model the season from day one.** Almost every Formula 1 entity has a part that changes each year.
- **Keep the tests through a refactor** by testing Cubits and use cases against fake repositories, so a model change only touches the fakes.
- **Put CI at the root on the day of the monorepo move,** with a job per app and one for the Python tests.

## Architecture diagram

In both apps, screens use Cubits, and repositories cache fetched data in rxdart streams. Neither app computes points: both read what the Cloud Function writes.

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
