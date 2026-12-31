import type { PingSample } from "../types";

const average = (values: number[]): number | undefined =>
  values.length === 0
    ? undefined
    : values.reduce((total, value) => total + value, 0) / values.length;

export function summarizePings(samples: PingSample[]) {
  // A speed test fills the line and raises the ping, so those samples do not describe the idle connection.
  const idleSamples = samples.filter(({ underLoad }) => !underLoad);
  const replies = idleSamples.flatMap(({ milliseconds }) =>
    milliseconds === null ? [] : [milliseconds],
  );
  const deltas = replies
    .slice(1)
    .map((value, index) => Math.abs(value - replies[index]));

  return {
    currentMs: samples.at(-1)?.milliseconds ?? undefined,
    averageMs: average(replies),
    jitterMs: average(deltas),
    failedCount: samples.filter(({ milliseconds }) => milliseconds === null)
      .length,
    idleFailedCount: idleSamples.length - replies.length,
  };
}
