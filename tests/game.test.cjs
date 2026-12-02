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
test('collision gives zero and advances; five unique rounds terminate', () => {
  let game = g.startGame(0); let time = 0;
  for (let i = 0; i < 5; i++) {
    time += g.ROUND_MS; game = g.tick(game, time); assert.equal(game.phase, 'feedback');
    time += g.FEEDBACK_MS; game = g.tick(game, time);
  }
  assert.equal(game.phase, 'finished'); assert.equal(game.results.length, 5); assert.equal(g.points(game), 0);
});
test('pause freezes scoring; resume starts a fresh deadline for same target', () => {
  const start = g.startGame(0); const paused = g.pause(start);
  assert.equal(g.tick(paused, 50000), paused); assert.equal(sample(paused, 100), paused);
  const resumed = g.resume(paused, 50000); assert.equal(resumed.round, 0); assert.equal(resumed.deadline, 50000 + g.ROUND_MS);
  assert.equal(sample(resumed, 100), resumed);
});
test('deck contains each face once', () => {
  const deck = g.makeDeck(() => .5); assert.equal(deck.length, 5);
  for (const target of g.TARGETS) assert.equal(deck.filter(t => t === target.id).length, 1);
  for (let i = 1; i < deck.length; i++) assert.notEqual(deck[i], deck[i - 1]);
});
test('connection addresses allow local HTTP and remote HTTPS, reject credentials and remote HTTP', () => {
  assert.equal(api.normalizeUrl('http://192.168.1.20:8000/'), 'http://192.168.1.20:8000');
  assert.equal(api.normalizeUrl('https://example.com'), 'https://example.com');
  for (const value of ['http://example.com', 'file:///etc/passwd', 'https://name:password@example.com', 'https://example.com/path']) assert.throws(() => api.normalizeUrl(value));
});

const pitch = load('src/lib/pitch.ts');
const records = load('src/lib/highscores.ts');
test('voice deck has exactly seven different notes', () => {
  const deck = g.shuffle(g.NOTES.map(n => n.id));
  assert.equal(deck.length,7); assert.equal(new Set(deck).size,7);
});
test('pitch detector recognizes both octaves and mixed harmonics', () => {
  for (const rate of [12000,16000]) for (const midi of [48,50,52,53,55,57,59,60,62,64,65,67,69,71]) {
    const hz = 440 * 2 ** ((midi - 69) / 12);
    const samples = Array.from({length:2048},(_,i) => .2*Math.sin(2*Math.PI*hz*i/rate)+.1*Math.sin(4*Math.PI*hz*i/rate));
    const found = pitch.detectPitch(samples,rate);
    assert.ok(found && Math.abs(1200*Math.log2(found/hz)) < 15, `${hz}: ${found}`);
    assert.ok(pitch.pitchScore(found,midi)>60);
  }
});
test('silence and deterministic noise do not earn points; wrong octave misses', () => {
  assert.equal(pitch.detectPitch(new Array(2048).fill(0),16000),null);
  let seed=123;
  const noise=Array.from({length:2048},()=> {seed=(1664525*seed+1013904223)>>>0; return (seed/2**32-.5)*.5;});
  assert.equal(pitch.detectPitch(noise,16000),null);
  assert.equal(pitch.pitchScore(null,69),0);
  assert.equal(pitch.pitchScore(220,69),0);
  assert.equal(pitch.pitchScore(440,69),100);
  assert.ok(pitch.pitchScore(440*2**(.49/12),69)>60);
  assert.ok(pitch.pitchScore(440*2**(.51/12),69)<60);
});
test('high scores validate persisted values and never decrease', () => {
  assert.equal(records.parseScores('{"emoji":4,"voice":7}').voice,7);
  assert.equal(records.parseScores('{"emoji":99,"voice":-2}').emoji,0);
  const next=records.mergeScores({emoji:5,voice:2},{emoji:1,voice:6});
  assert.equal(next.emoji,5); assert.equal(next.voice,6);
  assert.throws(()=>records.parseScores('broken'));
});
const song = load('src/lib/song.ts');
test('song waits indefinitely on wrong pitch and advances only after a match', () => {
  let game = g.startGame(0, [...song.SONG_NOTES], true);
  assert.equal(g.tick(game, 999999), game);
  game = sample(game, 0); assert.equal(game.round,0); assert.equal(game.results.length,0);
  game = sample(sample(game, 90),90);
  assert.equal(game.phase,'running'); assert.equal(game.results.length,1);
  assert.equal(game.round,1); assert.equal(game.releaseRequired,true);
  const held = g.applySample(game,{score:100,faceCount:1,round:1,capturedAt:game.startedAt+100,receivedAt:game.startedAt+200});
  assert.equal(held,game);
  const released = g.applySample(game,{score:0,faceCount:0,round:1,capturedAt:game.startedAt+100,receivedAt:game.startedAt+200});
  assert.equal(released.releaseRequired,false);
  assert.equal(g.resume(g.pause(game),50000).deadline,Infinity);
});
test('full chorus finishes in order without timeouts or duplicate awards', () => {
  let game=g.startGame(0,[...song.SONG_NOTES],true);
  for(let i=0;i<song.SONG_NOTES.length;i++) {
    const time=game.startedAt+500;
    const send=score=>{game=g.applySample(game,{score,faceCount:score?1:0,round:i,capturedAt:time,receivedAt:time+50});};
    if(game.releaseRequired) send(0);
    send(90);send(90);
    assert.equal(game.results.length,i+1);
    assert.equal(game.results[i].target,song.SONG_NOTES[i]);
    send(90);assert.equal(game.results.length,i+1);
    if(game.phase === 'feedback') game=g.tick(game,game.deadline);
  }
  assert.equal(game.phase,'finished');
  assert.equal(g.points(game),song.SONG_NOTES.length);
});
test('song is more forgiving than pitch practice but wrong neighboring notes fail', () => {
  const detuned=440*2**(.75/12);
  assert.ok(pitch.pitchScore(detuned,69)<60);
  assert.ok(pitch.pitchScore(detuned,69,song.SONG_TOLERANCE_CENTS)>60);
  assert.ok(pitch.pitchScore(440*2**(1/12),69,song.SONG_TOLERANCE_CENTS)<60);
  assert.equal(pitch.pitchScore(null,69,song.SONG_TOLERANCE_CENTS),0);
});

test('song syllables align and matching advances immediately with no feedback pause', () => {
  assert.equal(song.SONG_LYRICS.length,song.SONG_NOTES.length);
  assert.ok(song.SONG_LYRICS.every(s=>typeof s==='string' && s.length>0));
  const matched=sample(sample(g.startGame(0,[...song.SONG_NOTES],true),90),90);
  assert.equal(matched.phase,'running');
  assert.equal(matched.round,1);
  assert.equal(matched.startedAt,200);
  assert.equal(matched.deadline,Infinity);
});
