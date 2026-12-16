import { describe, expect, it } from "vitest";
import { ratePing } from "./pingRating";

describe("ratePing", () => {
  it.each([
    [20, "good"],
    [40, "good"],
    [41, "fair"],
    [150, "poor"],
    [151, "bad"],
  ])("rates %i ms as %s", (milliseconds, rating) => {
    expect(ratePing(milliseconds)).toBe(rating);
  });
});
