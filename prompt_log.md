# Project 3 prompt log

## Tools actually used so far

- Codex: initial native game and local analysis service implementation, tests, and setup documents.
- Model name: [Record the model shown in your app; do not guess.]
- Further tools/model choices and what each did: [Fill in as you use them.]

## Initial game request — verbatim

```text
I want to make an interactive phone app that involves using the camera. This should be a fun game. The user clicks play and the app will turn on the camera facing the user. The screen then appears an emoji and the user needs to make the face. If the face is above 60% similar to the emoji face, the user passes and proceeds to the next emoji face. The entire setting should be like moving forward on a road, if the user make a similar enough face before hitting the actual emoji that is coming towards them, they pass and procee to the next one, and earns a point. If not, the emoji crashes and the user still proceed to the next but don't earn the point. This is like one of those games on tiktok. GIve me the files for this game according to the requirements in the project link, put placeholders for places I need to fill in and tell me what those are, I want to work in vs code so give me a folder. 
```

## AI-generated factual implementation notes

The initial implementation uses Expo Go, front-camera snapshots, a FastAPI service,
and MediaPipe expression blendshapes. The numeric threshold is an engineered game
score, not pixel-by-pixel emoji similarity. Two good consecutive samples are required.
The source is newly written for this game; the older expense-tracker folders remain intact.

## Continue your own log here

[Add actual prompts verbatim, tool/model used, decisions you made, bugs you encountered,
and which substantial code you personally wrote or modified. Do not claim the initial
AI-generated implementation as your personal coding work.]
