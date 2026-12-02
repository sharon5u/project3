/** Pure game rules: independent of the camera and React. */
export const TARGETS = [
  { id: 'smile', emoji: '😄', name: 'Big smile', hint: 'Lift both corners of your mouth.' },
  { id: 'surprise', emoji: '😮', name: 'Surprised', hint: 'Open your mouth. Raise your eyebrows.' },
  { id: 'kiss', emoji: '😘', name: 'Kiss face', hint: 'Pucker your lips, keeping your mouth closed.' },
  { id: 'wink', emoji: '😉', name: 'Wink', hint: 'Close either eye. Keep the other open.' },
  { id: 'sleepy', emoji: '😴', name: 'Sleepy', hint: 'Close both eyes briefly. Keep your mouth closed.' },
] as const;
export type TargetId = typeof TARGETS[number]['id'];
export const PASS_THRESHOLD = 60;
export const ROUND_MS = 8500;
export const FEEDBACK_MS = 1100;
export const TOTAL_ROUNDS = 10;
export type RoundResult = { target: TargetId; passed: boolean; best: number };
export type Game = { phase: 'running' | 'feedback' | 'paused' | 'finished'; round: number; deck: TargetId[]; deadline: number; startedAt: number; streak: number; best: number; results: RoundResult[]; matched: boolean };
export function makeDeck(random: () => number = Math.random): TargetId[] {
  const deck: TargetId[] = [];
  for (let pass = 0; pass < 2; pass++) {
    const part: TargetId[] = TARGETS.map(t => t.id);
    for (let i = part.length - 1; i > 0; i--) { const j = Math.min(i, Math.max(0, Math.floor(random() * (i + 1)))); [part[i], part[j]] = [part[j], part[i]]; }
    if (deck.at(-1) === part[0]) [part[0], part[1]] = [part[1], part[0]];
    deck.push(...part);
  }
  return deck;
}
export function startGame(now: number, deck = makeDeck()): Game {
  return { phase: 'running', round: 0, deck, deadline: now + ROUND_MS, startedAt: now, streak: 0, best: 0, results: [], matched: false };
}
function settle(game: Game, passed: boolean, now: number): Game {
  return { ...game, phase: 'feedback', deadline: now + FEEDBACK_MS, matched: passed, results: [...game.results, { target: game.deck[game.round], passed, best: game.best }] };
}
export function tick(game: Game, now: number): Game {
  if (now < game.deadline) return game;
  if (game.phase === 'running') return settle(game, false, now);
  if (game.phase === 'feedback') {
    if (game.round + 1 === game.deck.length) return { ...game, phase: 'finished' };
    return { ...game, round: game.round + 1, phase: 'running', startedAt: now, deadline: now + ROUND_MS, streak: 0, best: 0, matched: false };
  }
  return game;
}
export function applySample(game: Game, input: { score: number; faceCount: number; round: number; capturedAt: number; receivedAt: number }): Game {
  if (game.phase !== 'running' || input.round !== game.round || input.capturedAt < game.startedAt
    || input.receivedAt >= game.deadline || input.receivedAt - input.capturedAt > 2500
    || input.receivedAt < input.capturedAt || !Number.isFinite(input.score) || input.score < 0 || input.score > 100) return game;
  const score = input.faceCount === 1 ? input.score : 0;
  const next = { ...game, best: Math.max(game.best, score), streak: score > PASS_THRESHOLD ? game.streak + 1 : 0 };
  // Two consecutive good measurements avoid a single-frame accidental pass.
  return next.streak >= 2 ? settle(next, true, input.receivedAt) : next;
}
export function pause(game: Game): Game {
  return game.phase === 'running' ? { ...game, phase: 'paused', streak: 0 } : game;
}
export function resume(game: Game, now: number): Game {
  return game.phase === 'paused' ? { ...game, phase: 'running', startedAt: now, deadline: now + ROUND_MS, best: 0, streak: 0 } : game;
}
export function points(game: Game) { return game.results.filter(r => r.passed).length; }
