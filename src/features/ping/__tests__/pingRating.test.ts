import { describe, expect, it } from "vitest";
import { ratePing } from "../lib/pingRating";

describe("ratePing", () => {
  it.each([
    [40, "good"],
    [41, "fair"],
    [150, "poor"],
    [151, "bad"],
  ])("rates %i ms as %s", (milliseconds, rating) => {
    expect(ratePing(milliseconds)).toBe(rating);
  });
});
