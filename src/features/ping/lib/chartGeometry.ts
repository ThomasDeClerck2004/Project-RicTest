import { PING_WINDOW_LENGTH } from "../config";
import type { PingSample } from "../types";
import { groupRuns } from "./groupRuns";
import { PING_BANDS } from "./pingRating";

/** The chart has a fixed number of slots, one for each ping. The newest ping sits in the last one. */
export const LAST_SLOT = PING_WINDOW_LENGTH - 1;
const MINIMUM_LABEL_GAP_PERCENT = 9;

/** Returns the distance from the left edge of the chart. */
export const slotToPercent = (slot: number) => (slot / LAST_SLOT) * 100;

/** Returns the distance from the top edge of the chart. */
export const pingToPercent = (milliseconds: number, topMs: number) =>
  100 - (milliseconds / topMs) * 100;

/** Picks the rating limits that fit on the scale without overlapping labels. */
export function visibleLimits(topMs: number) {
  const limits: (typeof PING_BANDS)[number][] = [];
  for (const band of PING_BANDS.toReversed()) {
    const previousMs = limits.at(-1)?.maxMs ?? Infinity;
    const gapPercent = ((previousMs - band.maxMs) / topMs) * 100;
    if (band.maxMs <= topMs && gapPercent >= MINIMUM_LABEL_GAP_PERCENT) {
      limits.push(band);
    }
  }
  return limits;
}

export interface LineShape {
  id: number;
  line: string;
  area: string;
}

/** Builds the SVG paths, with a new line after every failed ping. */
export function buildLines(samples: PingSample[], topMs: number): LineShape[] {
  const emptySlots = PING_WINDOW_LENGTH - samples.length;
  const xOf = (index: number) => slotToPercent(emptySlots + index);

  return groupRuns(samples, ({ milliseconds }) => milliseconds !== null).map(
    ({ start, end }) => {
      const points = samples
        .slice(start, end + 1)
        .map(
          ({ milliseconds }, offset) =>
            `${xOf(start + offset)} ${pingToPercent(milliseconds ?? 0, topMs)}`,
        );
      // A line needs two points, so a lone reply is drawn onto itself as a dot.
      const line = `M ${points[0]} L ${points.join(" L ")}`;
      return {
        id: samples[start].id,
        line,
        area: `${line} L ${xOf(end)} 100 L ${xOf(start)} 100 Z`,
      };
    },
  );
}
