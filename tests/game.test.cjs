const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
function load(file) {
  const output = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const result = {}; vm.runInNewContext(output, { exports: result, Math, Date, Number, Error, URL }); return result;
}
const g = load('src/lib/game.ts');
const api = load('src/lib/api.ts');
function sample(game, score, extra = {}) { return g.applySample(game, { score, faceCount: 1, round: game.round, capturedAt: 100, receivedAt: 200, ...extra }); }
test('strictly above 60 requires two consecutive single-face samples', () => {
  let game = g.startGame(0); game = sample(game, 60); assert.equal(game.streak, 0);
  game = sample(game, 61); assert.equal(g.points(game), 0);
  game = sample(game, 99, { faceCount: 0 }); assert.equal(game.streak, 0);
  game = sample(game, 80); game = sample(game, 80);
  assert.equal(game.phase, 'feedback'); assert.equal(g.points(game), 1);
  assert.equal(g.points(sample(game, 100)), 1);
});
test('late, stale, wrong-round and invalid responses cannot score', () => {
  const game = sample(g.startGame(0), 80);
  for (const extra of [{ receivedAt: g.ROUND_MS }, { receivedAt: 3000 }, { round: 1 }, { capturedAt: -1 }, { score: NaN }, { score: 110 }]) assert.equal(sample(game, 90, extra), game);
});
test('collision gives zero and advances; ten rounds terminate', () => {
  let game = g.startGame(0); let time = 0;
  for (let i = 0; i < 10; i++) {
    time += g.ROUND_MS; game = g.tick(game, time); assert.equal(game.phase, 'feedback');
    time += g.FEEDBACK_MS; game = g.tick(game, time);
  }
  assert.equal(game.phase, 'finished'); assert.equal(game.results.length, 10); assert.equal(g.points(game), 0);
});
test('pause freezes scoring; resume starts a fresh deadline for same target', () => {
  const start = g.startGame(0); const paused = g.pause(start);
  assert.equal(g.tick(paused, 50000), paused); assert.equal(sample(paused, 100), paused);
  const resumed = g.resume(paused, 50000); assert.equal(resumed.round, 0); assert.equal(resumed.deadline, 50000 + g.ROUND_MS);
  assert.equal(sample(resumed, 100), resumed);
});
test('deck contains each target twice and avoids repeated neighbor', () => {
  const deck = g.makeDeck(() => .5); assert.equal(deck.length, 10);
  for (const target of g.TARGETS) assert.equal(deck.filter(t => t === target.id).length, 2);
  for (let i = 1; i < deck.length; i++) assert.notEqual(deck[i], deck[i - 1]);
});
test('connection addresses allow local HTTP and remote HTTPS, reject credentials and remote HTTP', () => {
  assert.equal(api.normalizeUrl('http://192.168.1.20:8000/'), 'http://192.168.1.20:8000');
  assert.equal(api.normalizeUrl('https://example.com'), 'https://example.com');
  for (const value of ['http://example.com', 'file:///etc/passwd', 'https://name:password@example.com', 'https://example.com/path']) assert.throws(() => api.normalizeUrl(value));
});
