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

Phone / OS / Expo Go: [FILL IN]

| Scenario | Result |
| --- | --- |
| Connect to server; deny permission; recover through Settings | Pending |
| Play opens front camera; initial face alignment | Pending |
| Neutral face does not repeatedly auto-pass targets | Pending |
| Smile, surprise, kiss, either-side wink, and closed-eyes targets | Pending |
| Matching before arrival adds exactly one point | Pending |
| Missing target collides and adds zero points | Pending |
| Ten rounds end with correct total and breakdown | Pending |
| Camera sees zero faces or two faces | Pending |
| Pause, background app, return, and retry | Pending |
| Stop server mid-round; game pauses and reconnects | Pending |
| Low light, glasses, different players, small screen, larger text | Pending |
| Confirm visible response speed is acceptable | Pending |

Keep observations and threshold changes honest. A smile score is not an emotion diagnosis.
