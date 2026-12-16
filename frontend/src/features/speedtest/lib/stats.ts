import type { PingSummary } from "../types";

// stats.ts calculates Mbps, average, minimum and jitter.

const sum = (values: number[]): number =>
  values.reduce((total, value) => total + value, 0);

export function toMbps(bytes: number, milliseconds: number): number {
  if (bytes <= 0 || milliseconds <= 0) {
    return 0;
  }

  return (bytes * 8) / (milliseconds / 1000) / 1_000_000;
}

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