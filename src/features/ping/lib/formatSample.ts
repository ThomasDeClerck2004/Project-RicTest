import type { PingSample } from "../types";

/** Returns nothing for a spot in the chart that has no ping yet. */
export const formatTime = (sample?: PingSample) =>
  sample && new Date(sample.measuredAt).toLocaleTimeString("en-GB");

export const describeSample = ({ milliseconds, underLoad }: PingSample) => {
  const reading =
    milliseconds === null ? "No reply" : `${milliseconds.toFixed(0)} ms`;
  return underLoad ? `${reading} during speed test` : reading;
};
