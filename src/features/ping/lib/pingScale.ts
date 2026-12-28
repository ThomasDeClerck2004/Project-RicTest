const STEPS_MS = [20, 50, 100, 200, 500, 1_000];
const MINIMUM_TOP_MS = 60;
const MAXIMUM_INTERVALS = 5;

/** Returns round axis values from 0 up to at least the highest ping. */
export function pingTicks(highestMs: number): number[] {
  const target = Math.max(highestMs, MINIMUM_TOP_MS);
  const step =
    STEPS_MS.find((size) => target / size <= MAXIMUM_INTERVALS) ??
    STEPS_MS.at(-1)!;
  const intervals = Math.ceil(target / step);

  return Array.from({ length: intervals + 1 }, (_, index) => index * step);
}
