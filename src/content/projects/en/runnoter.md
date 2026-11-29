---
# AUTHOR: the case study below is an AI draft written from the repository (code, CI, tests,
# pull requests and commit history). Verify every sentence, and rewrite what you can't defend
# in an interview, in both languages. Items to check in particular:
# - Problem: who the app is for and why you built it (the README says what, not why).
# - Key decisions: the rejected alternatives are inferred from the code, not from your notes.
#   Replace them with your real reasons.
# - Hardest problem: confirm the symptom (a write awaited offline kept the loading dialog open
#   until the connection came back).
# - What I'd do differently: the repo has no Firestore security rules. If rules exist in the
#   Firebase console, say so and keep only the "keep them in the repo, tested" part.
# - GitHub no longer lists any CI runs for the repo, so the text says what CI runs, not that it's
#   green. Don't claim passing tests unless you run them again.
# The text was cut in November 2026 to a skimmable length; the TL;DR (role, highlights) condenses it. Verify both.
name: Runnoter
summary: App for managing a running plan. Schedule workouts and races, track mileage, weight and blood test results, and coach other runners in coach mode. Works offline.
technologies: [Flutter, Dart, Bloc, RxDart, Firebase]
platforms: [Android, iOS, Web]
period: { start: '2023-03', end: '2024-01' }
repo: https://github.com/Wojtas399/runnoter
screenshots:
  - src: ../../../assets/projects/runnoter/calendar-week.png
    alt: 'Week view of the training calendar: scheduled and covered distance, workouts and daily measurements'
    includesDeviceFrame: true
  - src: ../../../assets/projects/runnoter/workout.png
    alt: 'Workout details: date, stages, distance, status and a summary of the run'
    includesDeviceFrame: true
  - src: ../../../assets/projects/runnoter/health.png
    alt: "Health screen: today's measurement and charts of resting heart rate and fasting weight"
    includesDeviceFrame: true
role: Solo developer
highlights:
  - 'Plan running workouts and races and track scheduled against covered distance, week by week or month by month.'
  - 'A health log: weight, resting heart rate and blood test results.'
  - 'Coach mode for guiding other runners, with chat. Works offline on Android, iOS and the web.'
featured: true
order: 2
---

## Problem

A runner who trains to a plan needs one place for the plan, their progress and basic health data. That's what Runnoter is for: you plan workouts and races in it, log every run, and track mileage, weight and blood test results. Coach mode lets a coach guide other runners: plan their workouts and chat with them. All of it works offline too.

I built the app on my own from March 2023 to January 2024, as a single Flutter codebase that runs on Android and iOS devices and in the browser.

## Key decisions

### Firebase in its own package instead of inside the repositories

All Firebase-related code lives in `firebase/`, a separate Dart package. The package exposes 13 `Firebase*Service` services and the DTOs they return, and mappers turn those DTOs into the app's models. As a result, no file in `lib/` imports a Firebase SDK.

Calling Firestore straight from the repositories would have been simpler. But then Firestore types would end up in the app's models, and every repository test would need a Firestore fake. With a separate package, the tests simply replace the 13 services with mocktail mocks.

### A client's screens are the runner's screens with a different id

A coach sees the same things for a client that a runner sees for themselves: the calendar, races, stats and health. Instead of writing those screens a second time, I parameterised them with the user's id. Routes and repositories take a `userId`, and the client's calendar is the same `Calendar` widget, given the runner's id. Access is guarded by [`ClientGuard`](https://github.com/Wojtas399/runnoter/blob/main/lib/ui/config/guards/client_guard.dart): it lets onto a client's screens only the coach whose `coachId` is stored in the runner's document.

## The hardest problem

### Writes that work offline

On Android and iOS, Firestore queues offline writes in its local cache, so offline mode looked free. But a write's Future completes only when the server confirms it, so every `await ref.set(…)` made offline, and the loading dialog with it, waited for the connection.

The fix was `asyncOrSyncCall()` in the package's [`utils.dart`](https://github.com/Wojtas399/runnoter/blob/main/firebase/lib/utils/utils.dart). Online, it awaits the write as before. Offline, it starts the write without awaiting it, so the write lands in the local cache at once and syncs on reconnect. 10 services call it 31 times. Two more changes made it work:

- **New documents get their id on the device.** `collection.add(dto)` returns a reference to the new document only after the server confirms the write. So the services first create a reference with `collection.doc()`, for which Firestore generates the id locally, and then write the data with `set()`. A new workout, race or message can then be read back from the cache right away and shown on screen.
- **What needs the server says so instead of waiting.** Signing in, signing up and resetting a password check the connection first and show a no-internet dialog.

## Quality

- **CI on every push and pull request** ([`main.yml`](https://github.com/Wojtas399/runnoter/blob/main/.github/workflows/main.yml)): `flutter analyze` with five extra lint rules, and the tests of the app and the package.
- **116 test files in the app, 29 in the package**, for cubits, repositories, mappers, use cases and DTOs.
- **Not tested:** widgets, integration flows, and the `Firebase*Service` classes, where the offline logic lives.

## What I’d do differently today

- **Refresh the copy of the data instead of trusting it.** [`StateRepository`](https://github.com/Wojtas399/runnoter/blob/main/lib/data/model/state_repository.dart) keeps an in-memory copy of the data, so a change on one screen shows up on the others at once. But the copy doesn't know about changes made on other devices: a workout opened once is then read from it without asking the database, and a workout deleted by the coach doesn't disappear for the runner, because a refresh only takes in new entries and never removes old ones. I'd treat the database as the source of truth: workouts fetched for a date range would replace every workout in that range in the copy, and the details screen would always fetch the workout from the database instead of taking it from the copy. This doesn't break offline mode: without internet, the data comes from Firestore's local cache, including writes still waiting to be sent.
- **Generate repetitive code from [Mason](https://github.com/felangel/mason) templates.** Every new screen is the same set of files: a cubit, a state class with hand-written `props` and `copyWith`, and a cubit test. The app has 38 cubits and 35 cubit test files. Every new entity, in turn, means a DTO, a `Firebase*Service`, a mapper, a model, a repository interface and its implementation. I created them by copying earlier files and renaming things. I'd set up templates (bricks) for a screen with a cubit and for an entity, so each new piece takes one command and always has the same structure.
- **Add end-to-end tests from the start.** 145 test files check cubits, repositories and mappers in isolation, but none of them goes through the app the way a user does. A change in one place could break a whole flow, such as planning a workout and seeing it in the calendar, and the only way to catch that was by hand. I had such tests planned, so that every change would come with confidence that I hadn't introduced a regression. Run in CI, they would cover the key paths: signing up, planning a workout, starting to work with a coach, and saving offline.

## Architecture diagram

Screens watch cubits, cubits call repositories, and only the `firebase` package talks to Firebase. Under it, Firestore's local cache keeps the mobile apps working offline.

<figure class="diagram">
<svg viewBox="0 0 340 652" role="img" aria-labelledby="architecture-title architecture-desc">
  <title id="architecture-title">Runnoter architecture</title>
  <desc id="architecture-desc">In the Runnoter Flutter app, screens routed by auto_route, with guards, watch cubits built on CubitWithStatus. Cubits call repositories, which keep an rxdart cache per entity and map DTOs to the app's models. Repositories call the firebase package: its 13 Firebase services talk to Firestore, which keeps a local cache for offline use, and to Firebase Storage for chat images, and its social sign-in uses Firebase Auth with Google, Facebook and Apple. GitHub Actions analyzes the code and tests the app and the package on every push and pull request.</desc>
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path class="arrowhead" d="M0 0L10 5L0 10z"/>
    </marker>
  </defs>
  <rect class="group" x="2" y="2" width="336" height="262" rx="14"/>
  <text class="group-label" x="16" y="24">RUNNOTER APP · FLUTTER</text>
  <rect class="box" x="14" y="36" width="312" height="52" rx="10"/>
  <text x="170" y="58" text-anchor="middle">Screens · ui/screen</text>
  <text class="note" x="170" y="77" text-anchor="middle">auto_route; guards check access</text>
  <path class="edge" d="M170 88V106" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="108" width="312" height="52" rx="10"/>
  <text x="170" y="130" text-anchor="middle">Cubits · ui/cubit</text>
  <text class="note" x="170" y="149" text-anchor="middle">CubitWithStatus: loading, info, errors</text>
  <path class="edge" d="M170 160V178" marker-end="url(#arrow)"/>
  <rect class="box" x="14" y="180" width="312" height="72" rx="10"/>
  <text x="170" y="201" text-anchor="middle">Repositories · data/</text>
  <text class="note" x="170" y="220" text-anchor="middle">StateRepository: rxdart cache per entity</text>
  <text class="note" x="170" y="237" text-anchor="middle">mappers between models and DTOs</text>
  <path class="edge" d="M170 252V298" marker-end="url(#arrow)"/>
  <text class="note" x="178" y="281">Dart calls, DTOs</text>
  <rect class="group" x="2" y="300" width="336" height="120" rx="14"/>
  <text class="group-label" x="16" y="322">FIREBASE PACKAGE · firebase/</text>
  <rect class="box" x="14" y="334" width="196" height="72" rx="10"/>
  <text x="112" y="355" text-anchor="middle">Firebase*Service ×13</text>
  <text class="note" x="112" y="374" text-anchor="middle">Firestore and Storage</text>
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
  <text class="note" x="58" y="501" text-anchor="middle">local cache</text>
  <rect class="external" x="118" y="456" width="104" height="64" rx="10"/>
  <text x="170" y="481" text-anchor="middle">Storage</text>
  <text class="note" x="170" y="501" text-anchor="middle">chat images</text>
  <rect class="external" x="230" y="456" width="104" height="64" rx="10"/>
  <text x="282" y="481" text-anchor="middle">Auth</text>
  <text class="note" x="282" y="501" text-anchor="middle">e-mail, social</text>
  <rect class="group" x="2" y="548" width="336" height="100" rx="14"/>
  <text class="group-label" x="16" y="570">CI · EVERY PUSH AND PULL REQUEST</text>
  <rect class="box" x="14" y="582" width="312" height="56" rx="10"/>
  <text x="170" y="604" text-anchor="middle">GitHub Actions</text>
  <text class="note" x="170" y="623" text-anchor="middle">analyze · test app · test firebase</text>
</svg>
</figure>
