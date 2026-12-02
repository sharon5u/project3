export type HighScores = { emoji: number; voice: number };
export const emptyScores: HighScores = { emoji: 0, voice: 0 };
export function parseScores(raw: string | null): HighScores {
  if (!raw) return { ...emptyScores };
  const value = JSON.parse(raw);
  const valid = (n: unknown, max: number) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max ? n : 0;
  return { emoji: valid(value?.emoji, 5), voice: valid(value?.voice, 7) };
}
export function mergeScores(a: HighScores, b: HighScores): HighScores {
  return { emoji: Math.max(a.emoji, b.emoji), voice: Math.max(a.voice, b.voice) };
}
