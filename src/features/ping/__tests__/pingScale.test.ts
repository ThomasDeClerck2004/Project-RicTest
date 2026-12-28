import { describe, expect, it } from "vitest";
import { pingTicks } from "../lib/pingScale";

describe("pingTicks", () => {
  it.each([
    [0, [0, 20, 40, 60]],
    [19, [0, 20, 40, 60]],
    [101, [0, 50, 100, 150]],
    [284, [0, 100, 200, 300]],
  ])("covers %i ms with round values", (highestMs, ticks) => {
    expect(pingTicks(highestMs)).toEqual(ticks);
  });
});
