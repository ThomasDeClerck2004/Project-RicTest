import { describe, expect, it } from "vitest";
import { median } from "../lib/median";

describe("median", () => {
  it.each([
    [[], undefined],
    [[900, 0, 920], 900],
    [[40, 10, 30, 20], 25],
  ])("of %j is %s", (values, expected) => {
    expect(median(values)).toBe(expected);
  });
});
