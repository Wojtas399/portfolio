---
# AUTHOR: the case study below is an AI draft written from the repository (code, CI, tests,
# pull requests and commit history). Verify every sentence, and rewrite what you can't defend
# in an interview, in both languages. Items to check in particular:
# - Problem: who the app is for and why you built it (the README says what, not why).
# - Key decisions: the rejected alternatives and the reason for the Bloc -> Cubit move are
#   inferred from the code, not from your notes. Replace them with your real reasons.
# - Hardest problem: confirm the symptom (a write awaited offline kept the loading dialog open
#   until the connection came back) and why the web version stops offline instead (the repo never
#   enables Firestore persistence on the web, where it's off by default).
# - What I'd do differently: the repo has no Firestore security rules. If rules exist in the
#   Firebase console, say so and keep only the "keep them in the repo, tested" part.
# - GitHub no longer lists any CI runs for the repo, so the text says what CI runs, not that it's
#   green. Don't claim passing tests unless you run them again.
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
  - 'One Flutter codebase for Android, iOS and the web, in English and Polish: 2,096 commits and about 35,000 lines of Dart.'
  - 'Writes made offline no longer hold the screen until the connection returns: one helper, called 31 times from 10 services, hands them to Firestore’s local cache.'
  - 'Firebase sits behind 13 services in a package of its own, so the app’s 116 test files run against mocks instead of Firestore.'
featured: true
order: 2
---

## Problem

Runnoter is a training log for runners. A runner plans workouts and races in a calendar and, after each run, marks it done, aborted or undone, with distance, pace, heart rate and how it felt. The app also tracks mileage, resting heart rate, weight and blood test results. In coach mode, a coach gets a list of their runners, plans workouts in each runner's calendar, sees their races, blood tests and statistics, and chats with them.

I built it on my own from March 2023 to January 2024: 2,096 commits, 66 pull requests and about 35,000 lines of Dart. One Flutter codebase runs on Android, iOS and the web, in English and Polish. Two things made it more than a set of forms: it has to work offline, and in coach mode two people read and change the same training plan.

## Key decisions

### Firebase lives in its own package

All Firebase code sits in `firebase/`, a local Dart package that the app depends on by path, with its own `pubspec.yaml` and its own tests. It holds every Firebase SDK the app uses (Core, Auth, Firestore and Storage, plus Google and Facebook sign-in) and exposes 13 `Firebase*Service` classes and the DTOs they return. Apart from start-up and dependency setup, the app reaches it only from `data/`, its repositories and two services, and 24 mappers turn the DTOs into the app's own models. No file in `lib/` imports a Firebase SDK. One screen still imports an enum from the package.

The payoff is in the tests. The app's tests replace all 13 services with mocktail mocks, so cubits and repositories are tested without Firestore, and the package's tests run as a separate CI job. The alternative, calling Firestore straight from the repositories, means less code, but every repository test would then need a Firestore fake, and Firestore types would leak into the app's models.

### Repositories keep a reactive copy of the data

Every repository extends [`StateRepository<T>`](https://github.com/Wojtas399/runnoter/blob/main/lib/data/model/state_repository.dart), which keeps the loaded entities in an rxdart `BehaviorSubject`. A read loads from Firestore, merges the result into that list and returns a stream filtered to what the screen asked for, such as one user's workouts in a date range. A write goes to Firestore and then into the list, so every screen that shows the entity updates at once: change a workout's status, and the calendar behind it changes without reloading.

Repositories are get_it lazy singletons, and signing out resets them, so the next account starts with an empty cache. Training data (workouts, races, measurements, blood tests) is read once with `get()` and cached this way. Chat messages, coaching requests and the user's own document use Firestore's live `snapshots()` instead.

### Coach mode is a relation between users, not a second app

A user is a coach or a runner (`AccountType`), and a runner's user document holds a `coachId`. Either side can send a coaching request (`clientToCoach` or `coachToClient`), and accepting it sets the runner's `coachId`. A coach opens a runner at `/home/client/:clientId`, and [`ClientGuard`](https://github.com/Wojtas399/runnoter/blob/main/lib/ui/config/guards/client_guard.dart) lets the route through only when that runner's `coachId` is the signed-in user.

The coach's screens reuse the runner's. Routes carry the user's id (`workout-preview/:userId/:workoutId`), the client calendar is the same `Calendar` widget given the runner's id, and repositories filter by user id. Coach mode, chat, images in chat (Firebase Storage), read receipts and typing indicators took August and September 2023. [PR #41](https://github.com/Wojtas399/runnoter/pull/41), the coach account, changed 454 files on its own.

### One status model for the cubits that run actions

The 15 cubits that run actions, such as signing in, saving a workout or accepting a client, extend [`CubitWithStatus`](https://github.com/Wojtas399/runnoter/blob/main/lib/ui/model/cubit_with_status.dart), whose state carries one status: loading, complete with an optional info, an error, no internet connection, or no signed-in user. `CubitWithStatusListener` turns these statuses into the same loading dialog, messages and redirect to sign-in on every screen, so a screen only handles the infos and errors specific to it. Cubits that only stream data are plain Cubits.

The model started in March 2023 as `BlocWithStatus`. In September 2023 I turned every Bloc into a Cubit, most of them in [PR #45](https://github.com/Wojtas399/runnoter/pull/45), which deleted more lines than it added (+4,601, −7,546). For these screens, an event class per action added code without adding behavior.

## The hardest problem

### Writes that work offline

On Android and iOS, Firestore keeps a local cache and queues writes made offline, so offline mode looked free. It wasn't: the Future a write returns completes only when the server confirms the write. Every `await ref.set(…)` or `await collection.add(…)` made without a connection waited until the connection came back, and so did the loading dialog on the screen.

The fix, in June 2023, was `asyncOrSyncCall()` in the package's [`utils.dart`](https://github.com/Wojtas399/runnoter/blob/main/firebase/lib/utils/utils.dart). It checks connectivity first. Online, it awaits the write as before. Offline, it starts the write without awaiting it: the write lands in Firestore's local cache at once and syncs when the device reconnects. One commit per service moved its writes onto it, and today 10 services call it 31 times. Two more changes made it work:

- **`add()` became `doc()` followed by `set()`.** `doc()` generates the new document's id on the device, so the service knows the id without asking the server and reads the new document back from the cache with `get()`.
- **What can't work offline says so instead of waiting.** Signing in, signing up and resetting a password need the server, so they check the connection first and show a no-internet dialog ([PR #4](https://github.com/Wojtas399/runnoter/pull/4), March 2023). Without a connection, the chat disables its input and the clients screen shows a warning (September and October 2023).

The web version doesn't work offline at all. When the connection drops, `InternetConnectionCubit` covers the app with a "You're offline" overlay until it comes back ([PR #57](https://github.com/Wojtas399/runnoter/pull/57)).

## Quality

- **CI on every change.** [`.github/workflows/main.yml`](https://github.com/Wojtas399/runnoter/blob/main/.github/workflows/main.yml) runs on every push and pull request to `main` and `development`, in three jobs: `Analyze syntax` (code generation with build_runner, then `flutter analyze` with flutter_lints and five extra lint rules), `Test main` for the app and `Test firebase` for the package. `firebase_options.dart` is git-ignored, and CI writes it from a repository secret.
- **Pull requests.** Apart from the project setup and README edits, code reached `main` through 66 pull requests. From July 2023, features went into `development` first, and release pull requests merged `development` into `main`.
- **116 test files in the app, 29 in the package.** In the app: 66 for cubits and their states (most cubit tests use bloc_test), 9 for repositories, 24 for mappers and 5 for use cases. They share mocks of the 13 Firebase services and 21 builders of test data in `test/creators/`. The package tests its 13 mappers and 16 DTOs.
- **What isn't tested.** There are no widget or integration tests, and the `Firebase*Service` classes, where the offline logic lives, have no tests of their own.

## What I’d do differently today

- **Let Firestore be the cache.** `StateRepository` keeps a second copy of data that Firestore already caches, and the copy is refreshed only when the app asks. When a coach and a runner change the same plan, it goes stale. [PR #55](https://github.com/Wojtas399/runnoter/pull/55), "Data sync corrections" (43 commits, October 2023), added pull-to-refresh by date range, removal of entries deleted elsewhere, and a message when you edit a workout that has just been deleted. Today I'd stream training data with `snapshots()`, as the chat already does, so a coach's change shows up on the runner's phone by itself and offline writes appear through the same stream.
- **Inject dependencies through constructors.** Repositories, guards and cubits get what they need with `getIt<…>()` inside their constructors, so tests register their mocks in the global get_it container. Constructor parameters would show each class's dependencies in its signature and keep tests independent of each other.
- **Accept a coach in one step, enforced on the server.** Accepting a request is two separate writes from the app: the runner's `coachId`, then the request's `isAccepted`. Coach access is checked by `ClientGuard`, in the app, and the repository holds no Firestore security rules. Today I'd accept in a transaction or a Cloud Function, and keep security rules in the repository, tested against the Firebase emulator.
- **Check for the internet, not for a network.** `asyncOrSyncCall()` treats any Wi-Fi, mobile or Ethernet connection as online, so on Wi-Fi without internet a write still waits for the server, and an error from a write that isn't awaited goes unhandled. I'd check that the server is reachable, handle failed writes, and test the offline path.

## Architecture diagram

Screens watch cubits, cubits call repositories, and repositories reach Firebase only through the `firebase` package, the one place that imports a Firebase SDK. get_it wires the layers together: a Firebase service is created for each class that asks for one, and repositories live until sign-out. Under the package, Firestore's local cache keeps the mobile apps working without a connection.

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
<figcaption>Arrows point from the caller to what it calls. The accent dashed boxes are Firebase services, which the app uses but doesn’t own.</figcaption>
</figure>
