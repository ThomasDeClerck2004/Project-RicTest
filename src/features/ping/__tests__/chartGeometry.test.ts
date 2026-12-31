import { describe, expect, it } from "vitest";
import { PING_WINDOW_LENGTH } from "../config";
import {
  buildLines,
  LAST_SLOT,
  pingToPercent,
  slotToPercent,
  visibleLimits,
} from "../lib/chartGeometry";

const samplesOf = (...pings: (number | null)[]) =>
  pings.map((milliseconds, id) => ({
    id,
    milliseconds,
    measuredAt: 0,
    underLoad: false,
  }));

describe("positions in the chart", () => {
  it("puts the newest ping at the right edge", () => {
    expect(slotToPercent(0)).toBe(0);
    expect(slotToPercent(LAST_SLOT)).toBe(100);
  });

  it("puts a higher ping closer to the top", () => {
    expect(pingToPercent(0, 60)).toBe(100);
    expect(pingToPercent(15, 60)).toBe(75);
    expect(pingToPercent(60, 60)).toBe(0);
  });
});

describe("visibleLimits", () => {
  it.each([
    [60, [40]],
    [200, [150, 80, 40]],
    [1_000, [150, 40]],
    [2_000, [150]],
  ])("on a scale up to %i ms shows %j", (topMs, limits) => {
    expect(visibleLimits(topMs).map(({ maxMs }) => maxMs)).toEqual(limits);
  });
});

describe("buildLines", () => {
  it("breaks the line at a failed ping", () => {
    const lines = buildLines(samplesOf(20, 30, null, 40), 60);

    expect(lines.map(({ id }) => id)).toEqual([0, 3]);
  });

  it("draws a lone reply as a dot at the right edge", () => {
    expect(buildLines(samplesOf(15), 60)).toEqual([
      {
        id: 0,
        line: "M 100 75 L 100 75",
        area: "M 100 75 L 100 75 L 100 100 L 100 100 Z",
      },
    ]);
  });

  it("fills the whole width once there are enough pings", () => {
    const pings = Array.from({ length: PING_WINDOW_LENGTH }, () => 30);

    expect(buildLines(samplesOf(...pings), 60)[0]?.line).toMatch(
      /^M 0 50 .* 100 50$/,
    );
  });
});
