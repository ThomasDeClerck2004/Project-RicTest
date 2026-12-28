import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PARALLEL_STREAMS } from "../config";
import { measureThroughput } from "../api/measureThroughput";
import type { Transfer } from "../api/transfer";

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

it("turns the received bytes into the right Mbps", async () => {
  // 125,000 bytes every 100 ms is 10 Mbps for each stream.
  const steadyTransfer: Transfer = (onBytes, signal) =>
    new Promise((resolve) => {
      const timer = setInterval(() => onBytes(125_000), 100);
      signal.addEventListener("abort", () => {
        clearInterval(timer);
        resolve();
      });
    });
  const onMbps = vi.fn<(mbps: number) => void>();

  const measurement = measureThroughput(steadyTransfer, onMbps);
  await vi.runAllTimersAsync();
  await measurement;

  expect(onMbps.mock.lastCall?.[0]).toBeCloseTo(10 * PARALLEL_STREAMS, 5);
});
