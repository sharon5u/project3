/** YIN-style normalized difference pitch estimate. Audio stays in memory on phone. */
export function detectPitch(samples: ArrayLike<number>, sampleRate: number): number | null {
  if (!Number.isFinite(sampleRate) || sampleRate < 4000 || samples.length < 1024) return null;
  const n = Math.min(samples.length, 2048);
  let mean = 0, energy = 0;
  for (let i = 0; i < n; i++) { if (!Number.isFinite(samples[i])) return null; mean += samples[i]; }
  mean /= n;
  for (let i = 0; i < n; i++) energy += (samples[i] - mean) ** 2;
  if (Math.sqrt(energy / n) < .008) return null;
  const min = Math.max(2, Math.floor(sampleRate / 1000));
  const max = Math.min(Math.floor(sampleRate / 70), Math.floor(n / 2) - 1);
  const length = n - max;
  const values = new Float64Array(max + 1);
  let total = 0;
  for (let lag = 1; lag <= max; lag++) {
    let difference = 0;
    for (let i = 0; i < length; i++) difference += (samples[i] - samples[i + lag]) ** 2;
    total += difference;
    values[lag] = total ? difference * lag / total : 1;
  }
  for (let lag = min; lag < max - 1; lag++) {
    if (values[lag] >= .15) continue;
    while (lag + 1 < max && values[lag + 1] < values[lag]) lag++;
    if (lag >= max) return null;
    const a = values[lag - 1], b = values[lag], c = values[lag + 1];
    const divisor = a - 2 * b + c;
    const refined = lag + (divisor ? .5 * (a - c) / divisor : 0);
    return sampleRate / refined;
  }
  return null;
}
export function frequencyToMidi(hz: number): number { return 69 + 12 * Math.log2(hz / 440); }
export function pitchScore(hz: number | null, midi: number, toleranceCents = 50): number {
  if (!hz || !Number.isFinite(hz) || hz <= 0) return 0;
  // Strictly above 60 means inside the selected tolerance.
  return Math.max(0, 100 - Math.abs(frequencyToMidi(hz) - midi) * 100 * 40 / toleranceCents);
}
export function pitchPosition(midi: number, base: number): number {
  return Math.max(0, Math.min(1, (midi - base + 2) / 15));
}
