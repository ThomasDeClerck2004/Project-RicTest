import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { runSpeedtest, type SpeedtestProgress } from "../api/runSpeedtest";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("reports an error instead of a speed of 0 when every request is blocked", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Blocked")));
  const progress: SpeedtestProgress[] = [];

  const result = expect(
    runSpeedtest((update) => progress.push(update)),
  ).rejects.toThrow("The speed test could not finish");
  await vi.runAllTimersAsync();
  await result;

  expect(progress).toEqual([{ server: "Cloudflare, Unknown location" }]);
});
