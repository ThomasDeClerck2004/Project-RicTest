import { describe, expect, it } from "vitest";
import { summarizePings, toMbps } from "./stats";

describe("toMbps", () => {
  it("converts bytes over time to megabits per second", () => {
    expect(toMbps(1_250_000, 1_000)).toBe(10);
  });

  it("returns zero without elapsed time", () => {
    expect(toMbps(1_000, 0)).toBe(0);
  });
});

describe("summarizePings", () => {
  it("returns average, minimum and jitter", () => {
    expect(summarizePings([20, 30, 25])).toEqual({
      averageMs: 25,
      minimumMs: 20,
      jitterMs: 7.5,
    });
  });
});
