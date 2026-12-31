import {
  MAX_FAILED_TRANSFERS,
  PARALLEL_STREAMS,
  PHASE_DURATION_MS,
  RETRY_DELAY_MS,
  SAMPLE_INTERVAL_MS,
  WARM_UP_MS,
} from "../config";
import { median } from "../lib/median";
import type { Transfer } from "./transfer";

const wait = (milliseconds: number) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

/**
 * Keeps several transfers running for a fixed time and reports the median speed.
 * Cloudflare sometimes takes seconds to answer a request, so waiting for
 * individual transfers to finish would make the test slow and the result too low.
 * Returns whether so many transfers failed that the result is probably too low.
 */
export async function measureThroughput(
  transfer: Transfer,
  onMbps: (mbps: number) => void,
): Promise<boolean> {
  const controller = new AbortController();
  const { signal } = controller;
  let totalBytes = 0;
  let failedTransfers = 0;
  let failure: unknown;

  const runStream = async () => {
    while (!signal.aborted) {
      try {
        await transfer((count) => {
          totalBytes += count;
        }, signal);
      } catch (error) {
        if (!signal.aborted) {
          failedTransfers++;
          failure = error;
          await wait(RETRY_DELAY_MS);
        }
      }
    }
  };
  const streams = Array.from({ length: PARALLEL_STREAMS }, runStream);

  const samples: number[] = [];
  const startedAt = performance.now();
  let previousTime = startedAt;
  let previousBytes = 0;

  while (previousTime - startedAt < PHASE_DURATION_MS) {
    await wait(SAMPLE_INTERVAL_MS);
    const now = performance.now();
    const mbps =
      ((totalBytes - previousBytes) * 8) / (now - previousTime) / 1_000;
    previousTime = now;
    previousBytes = totalBytes;

    if (now - startedAt > WARM_UP_MS) {
      samples.push(mbps);
    }
    // Before the first bytes arrive there is no speed to show, and 0 would look like a result.
    if (totalBytes > 0) {
      onMbps(median(samples) ?? mbps);
    }
  }

  controller.abort();
  await Promise.all(streams);

  if (!median(samples)) {
    throw new Error("The speed test could not finish. Try again later.", {
      cause: failure,
    });
  }

  return failedTransfers > MAX_FAILED_TRANSFERS;
}
