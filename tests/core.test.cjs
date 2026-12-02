const { test } = require('node:test');
const assert = require('node:assert/strict');
const loadTypeScript = require('./helpers/load-typescript.cjs');
const { makeDeck, startGame, applySample, points, tick, ROUND_MS } = loadTypeScript('src/lib/game.ts');
const { pitchScore } = loadTypeScript('src/lib/pitch.ts');
const { parseScores, mergeScores } = loadTypeScript('src/lib/highscores.ts');

// Each test sets up an input, calls the real app function, and checks the result.
test('an Emoji Road run contains five faces without any repeats', () => {
  const actual = makeDeck(() => 0.5);

  assert.equal(actual.length, 5);
  assert.equal(new Set(actual).size, 5);
});

test('exactly 60 does not pass, but two checks above 60 earn one point', () => {
  let game = startGame(0);
  const frame = { faceCount: 1, round: 0, capturedAt: 100, receivedAt: 200 };

  game = applySample(game, { ...frame, score: 60 });
  assert.equal(game.streak, 0);

  game = applySample(game, { ...frame, score: 80 });
  assert.equal(points(game), 0);
  game = applySample(game, { ...frame, capturedAt: 300, receivedAt: 400, score: 80 });
  assert.equal(points(game), 1);
});

test('a timed round misses at its deadline, but a song note keeps waiting', () => {
  const timed = startGame(0);
  const song = startGame(0, ['E', 'G'], true);

  assert.equal(tick(timed, ROUND_MS - 1).phase, 'running');
  assert.equal(tick(timed, ROUND_MS).results[0].passed, false);
  assert.equal(tick(song, 60000).round, 0);
  assert.equal(tick(song, 60000).results.length, 0);
});

test('Song Challenge accepts a slightly off-pitch note that practice rejects', () => {
  // A4 is MIDI note 69 and 440 Hz. Raise it by 75 cents.
  const sungFrequency = 440 * 2 ** (0.75 / 12);

  assert.equal(pitchScore(sungFrequency, 69, 50) > 60, false);
  assert.equal(pitchScore(sungFrequency, 69, 85) > 60, true);
  assert.equal(pitchScore(null, 69, 85), 0); // Silence must not earn points.
});

test('a lower new score cannot replace a saved personal best', () => {
  const saved = parseScores('{"emoji":4,"voice":6}');
  const actual = mergeScores(saved, { emoji: 2, voice: 7 });

  assert.equal(actual.emoji, 4);
  assert.equal(actual.voice, 7);
});
