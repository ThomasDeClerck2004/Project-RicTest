import { describe, expect, it } from "vitest";
import { summarizePings } from "./summarizePings";

describe("summarizePings", () => {
  it("ignores failed requests in timings and counts them", () => {
    const samples = [20, 30, null, 25].map((milliseconds, id) => ({
      id,
      milliseconds,
      underLoad: false,
    }));

    expect(summarizePings(samples)).toEqual({
      currentMs: 25,
      averageMs: 25,
      jitterMs: 7.5,
      failedCount: 1,
    });
  });
});
