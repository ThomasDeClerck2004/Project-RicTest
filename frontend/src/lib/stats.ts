import type { PingSummary } from "../types/speedtest";

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

export function summarizePings(samples: number[]): PingSummary {
  const deltas = samples
    .slice(1)
    .map((value, index) => Math.abs(value - samples[index]));

  return {
    averageMs: sum(samples) / samples.length,
    minimumMs: Math.min(...samples),
    jitterMs: deltas.length > 0 ? sum(deltas) / deltas.length : 0,
  };
}