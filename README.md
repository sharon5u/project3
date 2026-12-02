# Road Challenge (Emoji + Voice)

## Project description + how to play
Road Challenge is a phone game app that is seperated into two distinct games: Emoji Road and Voice Road. In Emoji Road, user need to make the face as best as they can to look similar to the given emoji. 60%+ similarity passes. Voice Road had two options: pitch practice and song challenge. In pitch practice, the user must sing at a the given pitch to pass. In song challenge, the user must sing at the given pitch to pass and proceed to the next musical note. Together, this forms a song sang by the user - gingle bell (because it is almost Christmas). 

## Features I am proud of 
I really liked the interactive nature of this app where the camera and audio on the phone are used. The user is able to see their own face and adjust their pitch while playing the game. 

## My code contribution 
I wrote a function for the illusio of objects approaching the user in python. Then, I gave this function to AI to have them turn it into appropriate structure for this project, such as in the tsx file. 

def approach(object, progress):
    progress = min(max(progress, 0), 1)
    object.y = 50 + progress * 370
    object.size = 20 + progress * 70

## AI use and sources
The main model for this project is Codex, with demos from Claude. I asked Claude to generate images of the app to visualize my idea. Then, I gave detailed instructions to Codex to produce a first draft. Edits are made by both myself in VScode and Codex for bigger changes such as adding the voice portion of the game. 

## AI-generated technical documentations

### Voice Road: two activities

Pitch Practice keeps the existing seven-note timed game and high score. Song Challenge adds the public-domain Jingle Bells chorus in C major, in melody order rather than shuffled. The current note approaches and waits until matched; there is no timeout/crash penalty. Song pitch tolerance is ±85 cents versus ±50 cents in Pitch Practice, still requiring two checks. Repeated notes need a short breath or departure from the target before the next match, preventing a held note from skipping the phrase. Both octave choices and the pitch meter remain available. Completing the chorus shows its own completion screen and does not overwrite Pitch Practice records. Rhythm is not graded; no backing track is played.

Melody reference: https://specialneedsinmusic.com/text/lessons/sheets/jinglebells_lesson.pdf


### Two roads update

The home screen now offers Emoji Road and Voice Road, with separate device-local high scores persisted using AsyncStorage. Emoji Road uses all five supported faces once in a shuffled run, keeping the camera/server setup. Voice Road shuffles the seven natural notes C D E F G A B with no repeats. Choose C3–B3 or C4–B4 before starting. No notes are played automatically: the player estimates pitch and follows visual feedback.

Voice Road uses Expo SDK 58 `expo-audio` microphone PCM streaming and an on-phone normalized-difference pitch detector. It requests microphone permission only when starting Voice Road. Audio remains in memory, is never uploaded or saved, and capture stops on pause, exit, backgrounding, and completion. The horizontal meter uses musical pitch (log-frequency); its dot moves left for lower pitches and right for higher pitches, with a star at the target. A match within 50 cents for two checks earns a point. Silence/no clear periodic signal cannot score. Accuracy in real rooms and on phones still needs testing; a microphone also hears nearby music, so use a quiet room.

After updating dependencies, stop Metro and run `npx expo start --go --tunnel --clear`. Emoji Road still needs the Python server; Voice Road needs no Python server or pairing. No paid Apple account or native build is needed for these Expo Go modules.

New files: `src/app/voice.tsx`, `src/app/connect.tsx`, `src/lib/pitch.ts`, `src/lib/highscores.ts`. The session provider saves records and surfaces storage failures instead of claiming success. Best scores are per mode (not per octave), out of 5 and 7 respectively. Removing Expo Go/project data clears local records.

Source: https://docs.expo.dev/versions/v58.0.0/sdk/audio/



### Requirements and first-time setup

- Mac with Node.js 22.13+ and Python 3.9–3.12 (3.11 recommended).
- Physical iPhone or Android phone with Expo Go supporting SDK 58.
- Both devices must be able to reach each other on a trusted local network.
- Internet for the initial npm/pip install and public model download.

Open THIS folder in VS Code. Open two terminals in the project root.

Terminal 1 — first-time setup and face service:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r server/requirements.txt
python scripts/download_model.py
python scripts/start_server.py
```

Keep this terminal running. It prints a server URL and a new pairing code.
If you restarted the server, use its new pairing code. Do not put that code in GitHub.

Terminal 2 — phone app:

```sh
npm install
npx expo start --tunnel
```

Scan the QR code using your iPhone Camera and open Expo Go. Enter the server URL
and pairing code from Terminal 1. Read the camera notice, agree, tap Play, allow
camera permission, and tap Start my run.

After first-time setup, Terminal 1 only needs:

```sh
source .venv/bin/activate
python scripts/start_server.py
```

### Connection troubleshooting

- `localhost` on your phone refers to your PHONE, not your Mac. Use the Mac address
  printed by the server, such as `http://192.168.1.20:8000`.
- Expo's tunnel carries the app bundle; it does NOT tunnel the Python API.
- If the server address fails, open that address plus `/health` in phone Safari.
  A successful response contains `"service":"emoji-road"`. Do not put the pairing
  code in the browser URL. If it fails, check Wi-Fi/client isolation and Mac network
  permissions. Use a trusted network/hotspot that lets the devices communicate.
- A local-network permission prompt may appear on iPhone; allow the connection to
  your own computer if you want to play.
- No face: move into better lighting and center your face. Multiple faces are rejected.
- Slow connection: retry the paused target. Scores arriving after a deadline never
  retroactively earn points. The app sends one frame at a time, not a high-FPS video stream.
- Camera denied: use Open camera settings. The browser version only shows setup;
  the actual game is intended for Expo Go on a physical phone.

### Privacy and secrets

The only camera destination is the server URL the player enters. The server processes
frames in memory and does not write photos or log request bodies. Temporary native
camera images are deleted after each request (device cache cleanup remains a fallback
if deletion fails). Pairing codes are generated per server start and kept only in
memory on the phone. No cloud inference or paid API key is needed.

Local HTTP traffic is not encrypted. Use your own trusted network. For remote hosting,
use HTTPS and configure access appropriately. Do not expose this demo server as an
unrestricted public service. Request size limits, an authentication check, bounded
image dimensions, a rate limit, and single-worker model access are implemented.
Python dependencies and the ML model are excluded from Git; the setup scripts install them.

### Tests and CI
Test suite in tests -> core.test.cjs
