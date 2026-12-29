import { describe, expect, it } from "vitest";
import { axisLabels } from "../lib/axisLabels";

describe("axisLabels", () => {
  it("divides the chart into quarters", () => {
    expect(axisLabels(60)).toEqual([45, 30, 15]);
  });

  it("only returns pings inside the chart, whatever its length", () => {
    for (let length = 1; length <= 200; length++) {
      const labels = axisLabels(length);
      expect(labels.every((label) => label > 0 && label < length)).toBe(true);
      expect(new Set(labels).size).toBe(labels.length);
    }
  });
});
