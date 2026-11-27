---
# AUTHOR: the case study below is an AI draft written from the repository (README, ADRs, CI, tests).
# Verify every sentence, and rewrite what you can't defend in an interview, in both languages.
name: BH Cycling
summary: Cycling training app built on Intervals.icu. Planned workouts, ridden activities, races and fitness in a phone-first, dark interface.
technologies: [React Native, Expo, TypeScript, TanStack Query, Firebase]
platforms: [iOS, Android]
period: { start: '2026-05' }
repo: https://github.com/Wojtas399/bh-cycling-app
screenshots:
  - src: ../../../assets/projects/bh-cycling/home.png
    alt: "Home screen: fitness, fatigue and form, today's wellness, and today's and tomorrow's workouts with their profiles"
  - src: ../../../assets/projects/bh-cycling/calendar.png
    alt: 'Calendar: a month of workouts, notes and races'
  - src: ../../../assets/projects/bh-cycling/workout-details.png
    alt: 'Workout details: the planned profile next to the ridden one, with time in zones'
  - src: ../../../assets/projects/bh-cycling/activity-details.png
    alt: 'Activity details: a race with its route map and power profile'
# AUTHOR: the recording and its poster are placeholders. Replace both files as described in
# "Screen recordings" in README.md; this entry needs no change.
recording:
  src: /recordings/bh-cycling.mp4
  poster: ../../../assets/projects/bh-cycling/recording-poster.jpg
role: Solo developer, directing AI coding agents
highlights:
  - 'Planned workouts pair with rides from either side of the link, so a ride imported from Strava no longer leaves its workout marked as missed.'
  - 'Rules that AI agents kept breaking are now automated checks, after a clean-up of about 1,666 comments and 158 type assertions.'
  - 'Every change merges through a pull request that must pass ESLint, tsc and 159 Jest test files, and 16 ADRs record the decisions.'
featured: true
order: 1
---

## Problem

Intervals.icu holds a cyclist's training: the workouts a coach or the athlete plans, the rides recorded by a bike computer or imported from Strava, races, notes, and fitness and wellness numbers. BH Cycling shows that data on the phone, in a dark interface made for a quick look before and after a ride: what's planned for today and tomorrow, how the ride compared with the plan, and how fitness is trending.

I build it on my own, and have been since May 2026. The screens are the smaller part of the work. The harder parts are reading Intervals.icu data correctly, since the same pairing is stored on two sides and a ride imported from Strava comes back almost empty, and keeping a codebase that AI coding agents write most of consistent.

## Key decisions

### Intervals.icu data lives in TanStack Query, not in a cache of my own

The first Calendar kept its own in-memory cache per day, with owner tracking, a generation counter and deduplication of fetches in flight ([ADR 0001](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0001-calendar-in-memory-cache-manual-refresh.md)). Every new screen reading Intervals.icu would have needed the same machinery, and data only got fresher when the user tapped refresh.

I moved all Intervals.icu reads to TanStack Query ([ADR 0005](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0005-intervals-data-in-tanstack-query.md)). Every key starts with `['intervals', athleteId, …]` and never holds the access token. The Calendar caches one query per month, which goes stale after 5 minutes and refetches when the app returns to the foreground. A 401 is handled in one place, the global `QueryCache.onError`, which marks the connection for a reconnect and pauses every Intervals.icu query.

Rejected: keeping my cache and adding time-based invalidation, which rebuilds what the library already does, and splitting months into per-day entries with `setQueryData`, since entries without a `queryFn` can't refetch.

### Workout Status is worked out when it's read, never cached

Whether a workout is planned, completed or missed depends on today's date. Home, the Calendar and Workout Details used to work it out in three different ways, one of them inside the fetch, and the three drifted apart. Now no cached value holds a status. Each screen applies it in its query's `select` ([ADR 0016](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0016-workout-status-applied-at-read-time-everywhere.md)), so a workout left unridden turns missed at midnight without a refetch.

Rejected: keeping the status inside Home's fetch. Home was the only screen doing it that way, and it needed a pairing path of its own.

### Account deletion runs on the server, behind a fresh sign-in

The App Store and Google Play require apps with sign-up to offer account deletion in the app, so a "write to support" e-mail was not an option. The data to delete spans Firebase Auth, Firestore and the app's authorization on Intervals.icu. Firebase's client-side `user.delete()` checks for a recent sign-in, but the Admin SDK's `deleteUser`, which a server-side deletion uses, does not.

So deletion is one callable Cloud Function ([ADR 0002](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0002-account-deletion-server-side-with-reauth.md)). It rejects the call unless the user signed in within the last 5 minutes, revokes the app on Intervals.icu, deletes the user's Firestore data and deletes the Auth user last. A failure halfway leaves a signed-in user who can simply try again.

### Route maps use MapLibre with a bundled OpenFreeMap style

A ridden route is drawn on a dark map, with the camera fitted to the route ([ADR 0008](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0008-route-maps-use-maplibre-with-openfreemap.md)). Rejected: `react-native-maps` and `expo-maps`, because Google Maps on Android needs an API key and a billing account, and `expo-maps` is alpha and on iOS can't fit the camera to the route or switch gestures off. Also rejected: a plain SVG line, which shows no streets to recognize the area by. The map style is bundled with the app, so if OpenFreeMap goes down the map loses its streets and labels, never the route.

## The hardest problem

### Pairing planned workouts with the rides that completed them

Intervals.icu links a planned workout to the ride that completed it and stores the link on both sides: the workout's `paired_activity_id` and the ride's `paired_event_id`. The first version joined them on the ride's side only ([ADR 0007](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0007-home-and-calendar-show-unplanned-activities.md)). Then a workout paired with a Strava ride showed up as missed, next to a separate, blank unplanned ride.

The cause was in the API. A ride imported from Strava comes back with every field blanked except its id and start time, so its `paired_event_id` is always empty. Only the workout's side still names it.

The fix ([ADR 0009](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0009-pairing-is-read-from-both-sides.md)) pairs a workout and a ride when either side names the other:

- I rejected reading only the workout's side. It holds a single id, so it can't express several rides paired with one workout, and the union of both sides can't lose a pairing that already worked.
- A workout whose side names a ride counts as completed even when that ride falls outside the fetched dates.
- Workouts and rides are both fetched 7 days past each edge of the visible range, so a workout planned just outside it but ridden inside it still pairs.

Races broke the rule once more: a race never carries `paired_activity_id`, which I checked against the real API. Races pair from the ride's side only, and an unpaired race has no status instead of showing as missed. The cases that are still off, such as a pairing more than 7 days apart across a month edge, which can show twice in one week, are written down in the ADR as accepted rather than left to be found later. The rule lives in pure functions in `lib/`, covered by Jest, and Home, the Calendar and Workout Details all use it.

## Quality

- **Every change goes through a pull request.** GitHub rulesets block direct pushes to `main` and to release branches and require two checks to pass.
- **`Checks`** runs ESLint with no warnings allowed, Prettier, `tsc --noEmit` and Jest, for the app and for the Cloud Functions. **`Native fingerprint`** makes a pull request that changes native code say so with a `ships: store` label, because such a change can't ship as an over-the-air update.
- **Tests where they pay.** 159 Jest test files, most of them for the logic in `lib/` and the hooks. New Jest tests that render components are banned: logic worth testing moves out of the component instead. User flows such as signing in, the Calendar, Workout Details and races have 9 end-to-end tests. They drive the staging release build on an iOS simulator and an Android emulator, against real staging Firebase and a test Intervals.icu athlete ([ADR 0011](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0011-e2e-tests-use-tester-army-e2e-on-real-staging.md)).
- **Releases.** `main` ships to a dev build, `rc/X.Y.Z` branches to staging (TestFlight and Google Play internal testing) and `vX.Y.Z` tags to the stores. A fix ships over the air when native code hasn't changed.

### Working with AI agents

AI coding agents write most of the code, and I decide what they build and what gets merged. Every feature starts as a spec issue, which is sliced into tickets, each linked from its pull request. `CONTEXT.md` is the domain glossary that code, issues and interface text share. `CLAUDE.md`, `CODING_STANDARDS.md` and `docs/agents/` tell the agents how to work in the repository. Where agents kept making the same mistake, I turned the rule into a check instead of repeating it in review:

- **No effects** ([ADR 0012](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0012-no-effects.md)). `useEffect` and `useLayoutEffect` are banned, with no exceptions. The 10 effects the app had became primitives that say what they do, such as `Stack.Protected` guards and `useSyncExternalStore` stores. A lint rule flags them in the editor, and a `git grep` in `npm run lint` catches what a disable comment would hide.
- **No comments** ([ADR 0013](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0013-no-comments.md)). Agents explain odd code instead of fixing it, and a count found about 1,666 comments in 387 files. A script built on TypeScript's scanner now fails on any comment except a lint or `@ts-expect-error` directive that gives its reason.
- **No type assertions** ([ADR 0014](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0014-no-type-assertions.md)). The count was 158. Now only `lib/typed.ts` and the test utilities may assert a type.

16 ADRs record the decisions with their context and consequences, and most of them name the options I rejected.

## What I’d do differently today

- **Start with TanStack Query.** My own Calendar cache served one screen, and every other screen reading Intervals.icu would have needed the same machinery, so I replaced it. The library's model was the right default from the start.
- **Collect real API responses before designing a join.** Pairing from the ride's side only held until a ride imported from Strava came back blank. Today I'd first gather real responses for every source the app reads (bike computers, Strava, races) and design the pairing around them.
- **Add the guardrails with the first commit.** The bans on effects, comments and type assertions came in November 2026, six months into the project, as clean-up: 1,666 comments and 158 assertions were already there. With the checks in place from the start, those refactoring pull requests would not have been needed.
- **Decide up front what end-to-end tests are for.** The suite ran in CI for two days and was removed: it blocked nothing and used up build credit. I'd decide first whether it gates releases or is a manual check before a release candidate, and set it up for that.

## Architecture diagram

The app reads Intervals.icu directly, with the athlete's OAuth token. Firebase keeps what the app itself must not hold: the OAuth client secret stays in Cloud Functions, which exchange and revoke tokens, and the token sits in a Firestore document the app can read but never write. On the phone, screens don't fetch anything themselves. They read hooks, and the logic worth testing, from the API client to pairing and Workout Status, lives in pure `lib/` modules.

<figure class="diagram">
<svg viewBox="0 0 340 634" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">BH Cycling architecture</title>
  <desc id="architecture-desc">On the phone, screens read hooks, which use TanStack Query and React Hook Form over the lib modules. lib calls the Intervals.icu API over REST with the athlete's OAuth token. The Firebase SDK talks to Firebase, where Cloud Functions exchange the token with Intervals.icu and delete accounts, and Firestore stores the token, which the app can read but not write. GitHub Actions checks every change before EAS builds or updates the app for the dev build, staging and the stores.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="arrowhead" d="M0 0L10 5L0 10z"/>
    </marker>
  </defs>
  <rect class="group" x="2" y="2" width="336" height="262" rx="14"/>
  <text class="group-label" x="16" y="24">BH CYCLING APP · EXPO</text>
  <rect class="box" x="14" y="36" width="312" height="52" rx="10"/>
  <text x="170" y="58" text-anchor="middle">Screens · app/</text>
  <text class="note" x="170" y="77" text-anchor="middle">Expo Router; guards decide who sees what</text>
  <path class="edge" d="M170 88V106" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="108" width="312" height="52" rx="10"/>
  <text x="170" y="130" text-anchor="middle">Hooks · hooks/</text>
  <text class="note" x="170" y="149" text-anchor="middle">TanStack Query · React Hook Form</text>
  <path class="edge" d="M90 160V178" marker-end="url(#arrow)"/>
  <path class="edge" d="M250 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="180" width="152" height="72" rx="10"/>
  <text x="90" y="201" text-anchor="middle">Logic · lib/</text>
  <text class="note" x="90" y="220" text-anchor="middle">API client, pairing,</text>
  <text class="note" x="90" y="237" text-anchor="middle">Workout Status</text>
  <rect class="box" x="174" y="180" width="152" height="72" rx="10"/>
  <text x="250" y="201" text-anchor="middle">Firebase SDK</text>
  <text class="note" x="250" y="220" text-anchor="middle">Auth · Firestore</text>
  <text class="note" x="250" y="237" text-anchor="middle">Functions</text>
  <path class="edge" d="M90 252V310" marker-end="url(#arrow)"/>
  <text class="note" x="98" y="290">REST, OAuth token</text>
  <path class="edge" d="M250 252V298" marker-end="url(#arrow)"/>
  <rect class="external" x="6" y="312" width="160" height="72" rx="10"/>
  <text x="86" y="334" text-anchor="middle">Intervals.icu API</text>
  <text class="note" x="86" y="353" text-anchor="middle">workouts, rides,</text>
  <text class="note" x="86" y="370" text-anchor="middle">fitness, wellness</text>
  <rect class="group" x="174" y="300" width="164" height="194" rx="14"/>
  <text class="group-label" x="186" y="322">FIREBASE</text>
  <rect class="box" x="186" y="334" width="140" height="72" rx="10"/>
  <text x="256" y="354" text-anchor="middle">Cloud Functions</text>
  <text class="note" x="256" y="373" text-anchor="middle">token exchange,</text>
  <text class="note" x="256" y="390" text-anchor="middle">account deletion</text>
  <path class="edge" d="M186 370H168" marker-end="url(#arrow)"/>
  <path class="edge" d="M256 406V424" marker-end="url(#arrow)"/>
  <rect class="box" x="186" y="426" width="140" height="56" rx="10"/>
  <text x="256" y="448" text-anchor="middle">Firestore</text>
  <text class="note" x="256" y="467" text-anchor="middle">token, read-only</text>
  <rect class="group" x="2" y="512" width="336" height="118" rx="14"/>
  <text class="group-label" x="16" y="534">DELIVERY</text>
  <rect class="box" x="14" y="546" width="148" height="72" rx="10"/>
  <text x="88" y="566" text-anchor="middle">GitHub Actions</text>
  <text class="note" x="88" y="585" text-anchor="middle">lint · tsc · Jest</text>
  <text class="note" x="88" y="602" text-anchor="middle">fingerprint check</text>
  <path class="edge" d="M162 582H174" marker-end="url(#arrow)"/>
  <rect class="box" x="176" y="546" width="150" height="72" rx="10"/>
  <text x="251" y="566" text-anchor="middle">EAS Build / Update</text>
  <text class="note" x="251" y="585" text-anchor="middle">dev build, staging,</text>
  <text class="note" x="251" y="602" text-anchor="middle">app stores</text>
</svg>
<figcaption>Arrows point from the caller to what it calls. The accent dashed box is Intervals.icu, the one part the app doesn’t own.</figcaption>
</figure>
