import { describe, expect, it } from "vitest";
import { groupRuns } from "../lib/groupRuns";

describe("groupRuns", () => {
  it("splits the matches wherever an item does not match", () => {
    expect(groupRuns([1, 1, 0, 1, 0], (item) => item === 1)).toEqual([
      { start: 0, end: 1 },
      { start: 3, end: 3 },
    ]);
  });
});
