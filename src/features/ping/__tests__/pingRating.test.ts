import { describe, expect, it } from "vitest";
import { findVerdict, ratePing } from "../lib/pingRating";

describe("ratePing", () => {
  it.each([
    [40, "good"],
    [41, "fair"],
    [80, "fair"],
    [81, "poor"],
    [150, "poor"],
    [151, "bad"],
  ])("rates %i ms as %s", (milliseconds, rating) => {
    expect(ratePing(milliseconds)).toBe(rating);
  });
});

describe("findVerdict", () => {
  it.each([
    [18, 0, "Good"],
    [18, 1, "Fair"],
    [18, 2, "Poor"],
    [18, 15, "Very bad"],
    [120, 1, "Poor"],
    [undefined, 1, "Very bad"],
    [undefined, 0, undefined],
  ])("judges %s ms with %i failed as %s", (averageMs, failedCount, label) => {
    expect(findVerdict(averageMs, failedCount)?.label).toBe(label);
  });
});
