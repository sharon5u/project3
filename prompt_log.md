# Project 3 prompt log

## Tools used 

- Codex: initial native game and local analysis service implementation, tests, and setup documents.
- Model name: GPT-6 Astra Light
- Further tools/model choices: Claude for firsthand demo.

## Initial game request

```text
I want to make an interactive phone app that involves using the camera. This should be a fun game. The user clicks play and the app will turn on the camera facing the user. The screen then appears an emoji and the user needs to make the face. If the face is above 60% similar to the emoji face, the user passes and proceeds to the next emoji face. The entire setting should be like moving forward on a road, if the user make a similar enough face before hitting the actual emoji that is coming towards them, they pass and procee to the next one, and earns a point. If not, the emoji crashes and the user still proceed to the next but don't earn the point. This is like one of those games on tiktok. GIve me the files for this game according to the requirements in the project link, put placeholders for places I need to fill in and tell me what those are, I want to work in vs code so give me a folder. 
```

## AI-generated factual implementation notes

The initial implementation uses Expo Go, front-camera snapshots, a FastAPI service,
and MediaPipe expression blendshapes. The numeric threshold is an engineered game
score, not pixel-by-pixel emoji similarity. Two good consecutive samples are required.
The source is newly written for this game; the older expense-tracker folders remain intact.


## Modifications

User prompt (verbatim):

> I don't want the user to connect to computer everytime, this is too complicated. Just like other game apps, they should be able to play immediately clicking play. Fix this feature and keep other things the same.

Codex added a bundled native MediaPipe adapter, removed connection setup, ported scoring rules and updated build instructions. Native build and physical phone verification are not completed.


User prompt (verbatim):

> ok lets move back to the expo go version then

Codex archived the on-device source, restored the server-backed Expo Go screens and session, and updated startup instructions. EAS account association remains but is not needed for Expo Go.

User prompt (verbatim):

> ok, it worked now, but when I was playing, there is an error saying fetch failed: the request time out

Codex adjusted transport timeout/error handling and added model warmup; device retest pending.

User prompt (verbatim):

> Ok, now the app works, I also want to make the camera frame a bit larger so the user can see their wohle face, just make the vertical length longer

Codex increased the gameplay camera height from 158 to 220 (compact screens: 100 to 140), keeping its width unchanged. User reported the preceding version works on their phone.

User prompt (verbatim):

> ok, this is great. I now just want the app to look a bit more interesting. For emojis, don't repeat any. Also keep track of the highest score. From now, emoji making is one category, another category is voice. Similar logic where a letter CDEFGAB comes forward and the user need to make a sound that is close to what they think the note pitch is. Below, the app will have a horizontal bar that shifts left and right as the user sing higher or lower pitch. There should be a start at the correct pitch where the user should aim for. When entering the app, the user can choose to play emoji road or voice road.

Codex added mode selection, nonrepeating decks, persistent per-mode records, and Expo Go microphone pitch analysis with a target star. Default lower octave and optional higher octave; five face rounds/seven note rounds. Phone testing remains for the user.

User prompt (verbatim):

> ok, now add a second option inside voice road (pitch practice and song challenge). Pitch practice is what we had before, song challege is the new one which indicate a song, use gingle bell for now, send the notes and only send the next when the user hits the current note. Give more room for deviations, this doesn't have to be too strict

Codex added the Voice Road activity chooser and Jingle Bells chorus sequence, untimed match-gated progression, broader song tolerance, repeated-note release detection, and a separate completion screen.

User prompt (verbatim):

> don't need to show the nailed it screen every time for song challenge, just pop up a green check mark and proceed to next note. Also, put the lyracs associated with each note below the note

Codex replaced Song Challenge's overlay with a green check and 250ms transition, and aligned lyric syllables beneath each note. Other modes keep their existing feedback.

User prompt (verbatim):

> ok, every time the check mark appears, the Pause button disappers, which makes the screen move everytime hitting the note, this is makinig it dizzy, avoid this problem by keeping the pause button there all the time. Also, the green check mark is too simple, there should also be a splash around the check mark and they should be in the middle right above the note instead of in the corner

Codex kept a persistent Pause/Retry button, reserved pitch-hint height to prevent reflow, supported pausing between notes, and placed a green check with radial splash above the centered note.

User prompt (verbatim):

> when the check mark appears, make the transition more smooth, don't stop and then proceed to next note.

Codex made song matches advance immediately while a 450ms check/splash animation overlaps the next note. New notes fade in without resetting the road position; the last note keeps its brief celebration before completion.

User prompt (verbatim):

> ok, the notes should be moving gradually towards the user instead of appearing one by one on the same spot, the theme is road.

Codex restored a fresh three-second approach for every song note, growing from distant/small to near/large with vertical travel even on short road panels. Matching still advances immediately; unmatched notes wait at the front.