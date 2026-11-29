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
  - 'Players predict qualifying and race results for every Formula 1 Grand Prix.'
  - 'Points are scored automatically once the admin enters the official results.'
  - 'Player stats such as the best weekend and points earned on each driver; the game ran through the 2024 and 2025 seasons.'
featured: true
order: 3
---

## Problem

Popular Formula 1 prediction apps are, in practice, betting apps: every pick is a wager with real money. I was missing a place where you predict just for fun, and the only stakes are points and a spot in the standings. That's what Betgrid is for: before every Grand Prix, players predict qualifying and race results, from the podium to the drivers who won't finish, and once the admin enters the official results, every bet turns into points and a place in the season standings.

I built it on my own and ran it through the 2024 and 2025 seasons: a player app for Android and iOS, an admin app for iOS and scoring in Python Cloud Functions.

## Key decisions

### Points scored on the server instead of on every phone

The first version computed points on the phone with Riverpod providers: every phone repeated the work for each player it showed, and a rule change needed an app update. Scoring now runs in a Python Cloud Function ([`main.py`](https://github.com/Wojtas399/betgrid/blob/main/shared/firebase_functions/main.py)) that Firestore starts when the admin app adds or updates a Grand Prix's results. It scores every user's bet and updates season stats; the apps only read them. This way, a result corrected after the weekend rescores every player at once, and I change the scoring rules without shipping a new app version.

### One repository instead of a package pinned by commit

Both apps reach Firebase through one Dart package, `betgrid_shared`, so a DTO change reaches both at once. For a few months the package had its own repository, which the apps pinned to a commit from February 2025: every DTO change took a commit there and a new pin in each app. In May 2025 I moved the admin app, the package and the Cloud Functions into one repository ([PR #15](https://github.com/Wojtas399/betgrid/pull/15)).

## The hardest problem

### Turning a one-season app into one that keeps every season

Betgrid's first model assumed a single season: a driver was one document with name, number and team, and bets pointed at it. A second season breaks that: drivers change teams, the calendar changes, and the 2024 bets must still point at the 2024 grid.

From September 2024 to February 2025 I split what stays from what changes each season:

- **What stays:** drivers' personal data and the basic information about Grands Prix and teams.
- **What changes, stored separately for each season:** a driver's number and team, the round and dates of each Grand Prix, the teams racing that season, and the results.
- **Player data:** each player's bets and points are also stored separately for each season.

Bets, results and points now point at a driver and a Grand Prix of a specific season, so a 2024 bet keeps pointing at the 2024 line-up. The change went through every layer of both apps and the Cloud Functions.

## Quality

- **The scoring has tests.** The functions that score qualifying, the race and the whole Grand Prix are covered by Python tests. It's the most important logic in the game: a bug there gives every player the wrong points.
- **Repetitive code comes from Mason templates.** Screens, cubits, components, Firebase services and repositories are generated from templates, so every new piece has the same structure.
- **freezed generates models and states, and injectable injects dependencies.** `copyWith` and equality are generated rather than written by hand, and classes get their dependencies through the constructor.
- **Errors go to Crashlytics.** The player app reports every unhandled error to Firebase Crashlytics, so I knew about a crash on a player's phone without waiting for a report.

## What I’d do differently today

- **Model the season from day one.** Almost every Formula 1 entity has a part that changes each year.
- **Put CI at the root on the day of the monorepo move,** with a job per app and one for the Python tests.
- **Get Formula 1 data from an external API.** I entered drivers, teams, the season calendar and every Grand Prix's results by hand in the admin app. An F1 data API would provide them automatically, and a Cloud Function could fetch the results after the race itself and rescore right away.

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
</figure>
