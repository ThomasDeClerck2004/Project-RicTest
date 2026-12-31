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

// 125,000 bytes every 100 ms is 10 Mbps for each stream.
const steadyTransfer: Transfer = (onBytes, signal) =>
  new Promise((resolve) => {
    const timer = setInterval(() => onBytes(125_000), 100);
    signal.addEventListener("abort", () => {
      clearInterval(timer);
      resolve();
    });
  });

it("turns the received bytes into the right Mbps", async () => {
  const onMbps = vi.fn<(mbps: number) => void>();

  const measurement = measureThroughput(steadyTransfer, onMbps);
  await vi.runAllTimersAsync();

  expect(await measurement).toBe(false);

  expect(onMbps.mock.lastCall?.[0]).toBeCloseTo(10 * PARALLEL_STREAMS, 5);
});

it.each([
  ["one hiccup on every stream", PARALLEL_STREAMS, false],
  ["more failures than that", PARALLEL_STREAMS + 1, true],
])("after %s, too low is %s", async (_name, failures, expected) => {
  let remaining = failures;
  const flakyTransfer: Transfer = (onBytes, signal) =>
    remaining-- > 0
      ? Promise.reject(new Error("Refused"))
      : steadyTransfer(onBytes, signal);

  const measurement = measureThroughput(flakyTransfer, () => undefined);
  await vi.runAllTimersAsync();

  expect(await measurement).toBe(expected);
});
