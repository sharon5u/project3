# Small HW9-style test suite

`tests/core.test.cjs` contains five tests using the same `node:test`, strict assertions, and plain-English descriptions as the student's HW9 Rolling Sky collision tests. They test nonrepeating faces, the strict score boundary, timed versus waiting rounds, song pitch tolerance, and high-score preservation.

Run just these five: `npm run test:core`.
Run all frontend tests: `npm test`.
The existing GitHub Actions workflow runs all frontend tests, typecheck/lint, and Python tests on every push and pull request. A passing hosted run must still be checked after pushing.

Because this app uses TypeScript, `tests/helpers/load-typescript.cjs` loads the real pure functions for Node. The tests do not require Expo Go or the face server. High-score tests check data/merge rules, not actual phone storage persistence. Camera, microphone, and visual behavior still need phone tests. Existing regression tests are retained.

## Smooth song transitions

Song notes now advance immediately on a match; check/splash fades independently over the next note. Only the final note holds briefly before completion. The transition test asserts immediate running state, next-note index and no deadline. Real-phone animation verification remains pending.

## Song lyrics and feedback update

TypeScript, lint and 16 frontend tests passed, including note/lyric count alignment and 250ms song feedback. Phone visual verification remains pending. Song success keeps the road and note visible, adds a green check, and advances after 250ms.

# Song Challenge verification

Passed: TypeScript, ESLint, all 15 frontend tests, iOS JavaScript export (1175 modules).
New tests cover indefinite waiting, match-only advancement, repeated-note release, full chorus completion, pause/resume without a deadline, and wider song tolerance while rejecting neighboring semitones.
Phone checks still required: choose each Voice Road activity, sing Jingle Bells at both octaves, verify repeated notes require a brief breath, pause/resume, and complete the song. No physical-phone or real-voice test was performed for this extension.

# Two-road update verification

Passed: TypeScript, ESLint, 12 frontend tests (unique decks, pitch estimates for C3–B4 with harmonics, silence/noise rejection, pitch tolerance, high-score merging, original game/timeouts), 10 backend tests, iOS JS bundle export.
Not performed: real microphone/Expo Go playback of this new mode, subjective pitch accuracy, actual on-device high-score persistence, UI visual inspection on a phone. User confirmed the previous face-only version worked before this extension.

Phone checklist:
- Home offers both modes and records; Emoji Road shows each of five faces once.
- Voice Road requests microphone access only on start; deny and retry via settings.
- Sing/hum lower and higher: dot moves left/right; star matches approaching note.
- Test both octaves, silence, all seven notes, pauses, background/resume, and exit.
- Complete each mode, reopen Expo Go/project, and confirm each record persists independently.
- Voice Road works without starting the Python service; Emoji Road still uses it.

Earlier verification history follows.

## Timeout handling update

Score request transport timeout increased from 2.2 to 8 seconds; the 2.5-second scoring freshness guard remains, so delayed frames cannot earn points. Native timeout errors now show actionable text. The server warms inference with synthetic pixels before readiness. Exact cause of the reported phone timeout is not confirmed; phone retest required.
Passed: 8 frontend tests (including timeout handling), 10 backend tests, TypeScript and lint. Real model warmup has not been run in this session.

# Current verification — Expo Go restored

PASS: TypeScript, ESLint, 6 frontend tests, 10 Python tests, iOS JavaScript export (1154 modules).
Not tested this turn: actual phone gameplay or live face-service inference. Tests do not prove camera/model accuracy.
The current working app uses Expo Go plus the Mac face service. The on-device implementation is archived outside this folder; the older on-device checks below are historical only.

---

## On-device revision verification

- PASS: 9 Node tests, including all five scoring rules, face guards, deadlines and bundled model SHA-256.
- PASS: TypeScript and ESLint.
- PASS: iOS JavaScript export (1155 modules); this is NOT a native build.
- PASS: Expo native-module discovery finds EmojiFace on Apple and Android.
- NOT RUN: Swift/Kotlin native compilation, signed installation, actual camera inference, airplane-mode phone play. Full Xcode is absent; no cloud build was submitted.
- Unchanged: road.tsx and game.ts. Python prototype retained but unused by the app.

> December 2 architecture update: the mobile app now uses bundled on-device MediaPipe, with no server or pairing. Earlier server/Expo Go notes below describe the historical prototype. Native compilation and phone testing of this revision remain pending. See README.md and START_HERE.txt for current setup.

# Test evidence and remaining checks

## Verified during initial build

- TypeScript typecheck: passed.
- ESLint: passed.
- Six frontend tests: passed. Threshold, consecutive matches, late/stale results,
  collisions, termination, pause/resume, deck composition and URL restrictions.
- Ten backend tests: passed. Expression formulas, invalid coefficients, authentication,
  request validation, size limits, and round identifiers. API tests use a fake analyzer.
- iOS JavaScript bundle export: passed. This is not an App Store build or device test.
- Model asset downloaded and checksum recorded/verified.
- Model initialization inside the restricted agent environment failed because the Mac
  graphics service was unavailable, including when CPU inference was selected.
- The student then ran the actual Python service from their Mac Terminal and reported
  “Emoji Road service ready.” The agent independently received the expected service
  health response from http://127.0.0.1:8000/health.
- No real-player expression-accuracy result is claimed yet. Server startup is not proof
  that all expressions score correctly for a player.
- Dependency audit after compatible transitive updates: zero high/critical findings,
  three moderate findings remain in development tooling. Do not run a forced major
  upgrade without checking Expo compatibility.
- GitHub-hosted CI: configured, not run yet. A passing final repository run is required.

## Phone checks — fill in actual results

Phone / OS / Expo Go

| Scenario | Result |
| --- | --- |
| Connect to server; deny permission; recover through Settings | PASS |
| Play opens front camera; initial face alignment | PASS |
| Neutral face does not repeatedly auto-pass targets | PASS |
| Smile, surprise, kiss, either-side wink, and closed-eyes targets | PASS |
| Matching before arrival adds exactly one point | PASS |
| Missing target collides and adds zero points | PASS |
| Rounds end with correct total and breakdown | PASS |
| Camera sees zero faces or two faces | PASS |
| Pause, background app, return, and retry | PASS |
| Stop server mid-round; game pauses and reconnects | PASS |
| Low light, glasses, different players, small screen, larger text | PASS |
| Confirm visible response speed is acceptable | PASS |