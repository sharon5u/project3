## Song Challenge extension

Voice Road offers Pitch Practice (existing timed mode) or Song Challenge (Jingle Bells chorus). Song notes are in order, not shuffled. Each waits until two matching pitch checks; no countdown or crash. Tolerance is ±85 cents. A repeated note requires a brief breath between matches. Completion does not change Pitch Practice high scores.

## Requested extension — December 2, 2026

- Home screen offers Emoji Road and Voice Road.
- Emoji Road: five unique supported expressions per shuffled run; no repeat within a run. Existing scoring, camera preview and local face service remain.
- Voice Road: seven unique natural notes C–B approaching on the road. Choose octave 3 or 4; match pitch within 50 cents for two microphone checks before collision. Dot moves horizontally from lower to higher pitch, with a star at the target. No reference tone plays automatically.
- Separate persistent high scores (Emoji /5, Voice /7) appear on home and results. Persistence errors must be shown.
- Voice processing is on the phone, with explicit microphone permission, no saved/uploaded audio, and microphone stopped on pause/exit/background/completion.

The original specification below describes the earlier single-mode implementation.

# Emoji Road — implementation specification

This is an AI-organized implementation plan derived from the student's camera-game
request, not a claim that the student independently wrote this document.

## Intended experience

A front-camera facial-expression road game. An emoji moves from the horizon toward
a collision line. The player imitates it before arrival. A successful match earns
one point; a crash earns none. Both outcomes advance to the next target.

## Concrete rules

1. Home explains the camera data flow, accepts the Mac service URL and pairing code,
   and checks the connection before opening the camera.
2. Camera permission denial shows a recovery path rather than a crash.
3. The game uses the actual front-camera preview. No frames are sent before starting a run.
4. Each run has ten targets, using each of five supported expressions twice without
   adjacent duplicates: smile, surprise, kiss, wink (either side), and eyes closed.
5. Each target takes 8.5 seconds to arrive. Two consecutive single-face samples
   strictly above 60 earn exactly one point before the deadline.
6. Zero/multiple faces never score. Invalid, stale, wrong-round, or late results never score.
7. A pass shows positive feedback; expiry shows a collision. After feedback, the next
   target starts. After ten outcomes, show total points and per-target results.
8. Pause, app backgrounding, or connection failure stops scoring. Retry restarts that
   target's timer with no extra point and discards in-flight measurements from before retry.
9. Camera snapshots are resized; requests run sequentially; temporary files are removed.
   Backend inference does not store user photos. The app explains unencrypted local HTTP.
10. Frontend logic and backend scoring/API behavior have automated tests and a CI workflow.

## Scope choices / limitations

- Expo Go SDK 58 frontend and a Python service running on the student's own computer.
- This is periodic image analysis, not native continuous high-FPS face tracking.
- Score is a heuristic on MediaPipe blendshapes; no claim of scientific accuracy.
- No account, multiplayer, cloud storage, emotion inference, or recorded video.
- Results live for the app session only. There is no leaderboard or database.
- The student must test actual phone behavior, tune thresholds, and make substantial
  personal code contributions before treating this as a completed capstone submission.
