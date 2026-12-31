import { describe, expect, it } from "vitest";
import { summarizePings } from "../lib/summarizePings";

describe("summarizePings", () => {
  it("ignores failed requests in timings and counts them", () => {
    const samples = [20, 30, null, 25].map((milliseconds, id) => ({
      id,
      milliseconds,
      measuredAt: 0,
      underLoad: false,
    }));

    expect(summarizePings(samples)).toEqual({
      currentMs: 25,
      averageMs: 25,
      jitterMs: 7.5,
      failedCount: 1,
      idleFailedCount: 1,
    });
  });

  it("leaves samples taken during a speed test out of the average and the verdict", () => {
    const samples = [
      { id: 0, measuredAt: 0, milliseconds: 20, underLoad: false },
      { id: 1, measuredAt: 0, milliseconds: 300, underLoad: true },
      { id: 2, measuredAt: 0, milliseconds: 22, underLoad: false },
      { id: 3, measuredAt: 0, milliseconds: null, underLoad: true },
    ];

    expect(summarizePings(samples)).toMatchObject({
      averageMs: 21,
      jitterMs: 2,
      failedCount: 1,
      idleFailedCount: 0,
    });
  });
});
