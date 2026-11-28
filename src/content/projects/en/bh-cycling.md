---
# AUTHOR: the case study below is an AI draft written from the repository (README, ADRs, CI, tests).
# Verify every sentence, and rewrite what you can't defend in an interview, in both languages.
# The text was cut in November 2026 to a skimmable length; the TL;DR (role, highlights) condenses it. Verify both.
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
  - 'Brings a cyclist''s Intervals.icu training to the phone: fitness, fatigue, form and today''s wellness on one screen.'
  - 'A calendar of workouts, notes and races; each workout shows the plan next to what was actually ridden, plus time in zones.'
  - 'Ride details with a route map and power profile, on iOS and Android, with sign-in and accounts in Firebase.'
featured: true
order: 1
---

## Problem

Intervals.icu holds a cyclist's training: planned workouts, rides recorded by a bike computer or imported from Strava, races, notes, and fitness and wellness numbers. BH Cycling shows that data on the phone, for a quick look before and after a ride: what's planned for today and tomorrow, how the ride compared with the plan, and how fitness is trending.

I've built it on my own since May 2026. The hard parts are reading Intervals.icu data correctly and keeping consistent a codebase written mostly by AI coding agents.

## Key decisions

### TanStack Query for all server state instead of per-screen fetching

Each screen used to fetch Intervals.icu data its own way: Home refetched on every visit with no cache, and the Calendar had a hand-rolled in-memory cache ([ADR 0001](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0001-calendar-in-memory-cache-manual-refresh.md)) that every new screen would have copied. I made TanStack Query the single layer for server state across the app ([ADR 0005](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0005-intervals-data-in-tanstack-query.md)). Intervals.icu reads are queries; forms that change something remotely (sign-in, settings, connecting Intervals.icu) are mutations. App-wide rules: query keys are scoped to the athlete, data goes stale after 5 minutes and refetches when the app returns to the foreground, sign-out clears the whole cache, and a single global `QueryCache.onError` handles every 401.

### Primitives that state their intent instead of `useEffect`

Agents reach for `useEffect` "just in case", and an effect hides its coupling in a dependency array and invites loops and races. I banned `useEffect` and `useLayoutEffect` app-wide ([ADR 0012](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0012-no-effects.md)). Each of the app's 10 effects became a primitive that says what it does: `Stack.Protected` guards decide where the user may be instead of redirects after sign-in, `useSyncExternalStore` reads the auth state and the Intervals.icu connection, and "today" rolls over at midnight through a store with a timer and an `AppState` listener. Derived values are computed in render; work caused by a tap runs in its handler. A lint rule enforces it, backed by a `git grep` that a disable comment can't silence.

## The hardest problem

### Pairing planned workouts with the rides that completed them

Intervals.icu stores the link between a planned workout and the ride that completed it on both sides: the workout points to the ride, and the ride points to the workout. The first version read the ride's side only ([ADR 0007](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0007-home-and-calendar-show-unplanned-activities.md)), until a workout completed by a Strava ride showed up as missed, next to a blank unplanned ride. The cause was in the API: a ride imported from Strava comes back with every field blanked except its id and start time, so it never points to its workout.

The fix ([ADR 0009](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0009-pairing-is-read-from-both-sides.md)) pairs a workout and a ride when either side names the other:

- Reading only the workout's side wasn't enough: it holds one id, so it can't express several rides paired with one workout.
- Data is fetched with a 7-day buffer before and after the visible period, so a workout planned for late November but ridden in early December still pairs.
- Races, unlike workouts, never point to their ride (checked against the real API), so only the ride can pair them. An unpaired race may have been ridden via Strava, so it has no status rather than “missed”.

The rule lives in pure, Jest-tested functions in `lib/`, shared by Home, the Calendar and Workout Details. The ADR records the accepted gaps, such as a pairing more than 7 days apart across a month edge.

## Quality

- **Every change goes through a pull request.** Rulesets block direct pushes to `main` and release branches and require two checks: ESLint with no warnings, Prettier, `tsc` and Jest for the app and the Cloud Functions, and a native fingerprint check that flags changes which can't ship over the air.
- **Tests where they pay.** 159 Jest test files, mostly for the logic in `lib/` and the hooks; tests that render components are banned, so logic moves out of components instead. 9 end-to-end tests drive the staging release build on an iOS simulator and an Android emulator, against real staging Firebase ([ADR 0011](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0011-e2e-tests-use-tester-army-e2e-on-real-staging.md)).
- **AI agents follow a set process.** Agents work through [Matt Pocock's skills](https://github.com/mattpocock/skills): an idea is grilled into a spec and GitHub issues, which they build test-first; I decide what gets built and merged. Where agents kept making the same mistake, the rule became a check: no effects ([ADR 0012](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0012-no-effects.md)), no comments ([ADR 0013](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0013-no-comments.md)) and no type assertions ([ADR 0014](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0014-no-type-assertions.md)).
- **Decisions on record.** 16 ADRs, most of them naming the options I rejected.

## What I’d do differently today

- **Pick TanStack Query on day one.** I added it only after every screen had started fetching data its own way and the Calendar had its own cache. Switching touched 69 files.
- **Add the guardrails with the first commit.** The bans on effects, comments and type assertions came late, when 1,666 comments and 158 assertions were already there to clean up.
- **Keep each domain rule in one place from the start.** Home, Calendar and Workout Details each computed workout status their own way, and they drifted apart, each with its own pairing and tests, until I merged them into one module ([ADR 0016](https://github.com/Wojtas399/bh-cycling-app/blob/main/docs/adr/0016-workout-status-applied-at-read-time-everywhere.md)).

## Architecture diagram

The app reads Intervals.icu directly, with the athlete's OAuth token. Firebase keeps what the app must not hold: the OAuth client secret stays in Cloud Functions, and the token sits in a Firestore document the app can read but never write. Screens read hooks, and the logic worth testing lives in pure `lib/` modules.

<figure class="diagram">
<svg viewBox="0 0 340 634" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">BH Cycling architecture</title>
  <desc id="architecture-desc">On the phone, screens read hooks, which give them ready data and actions over the lib modules. lib holds the domain rules and the API client, which calls the Intervals.icu API over REST with the athlete's OAuth token. The Firebase SDK talks to Firebase, where Cloud Functions exchange the token with Intervals.icu and delete accounts, and Firestore stores the token, which the app can read but not write. GitHub Actions checks every change before EAS builds or updates the app for the dev build, staging and the stores.</desc>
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
  <text class="note" x="170" y="149" text-anchor="middle">give screens ready data and actions</text>
  <path class="edge" d="M90 160V178" marker-end="url(#arrow)"/>
  <path class="edge" d="M250 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="180" width="152" height="72" rx="10"/>
  <text x="90" y="201" text-anchor="middle">Logic · lib/</text>
  <text class="note" x="90" y="220" text-anchor="middle">domain rules</text>
  <text class="note" x="90" y="237" text-anchor="middle">and the API client</text>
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
