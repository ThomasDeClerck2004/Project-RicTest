import { toMbps } from "../lib/stats";
import { isAbortError } from "../lib/isAbortError";
import type { ThroughputMeasurement, ThroughputSample } from "../types";

// throughput.ts is a stopwatch and byte counter. It doesn't download or upload anything itself. download.ts and upload.ts do that, and tell it every time some bytes have moved.

export interface ThroughputTestConfig {
  durationMs: number;
  warmupMs: number;
  streams: number;
  sampleIntervalMs: number;
  chunkBytes: number;
  onProgress: (update: ThroughputMeasurement) => void;
}

export interface StreamContext {
  deadline: number;
  signal: AbortSignal;
  addBytes: (byteCount: number) => void;
}

export async function runTimedStreams(
  config: ThroughputTestConfig,
  runStream: (context: StreamContext) => Promise<void>,
): Promise<ThroughputMeasurement> {
  const startedAt = performance.now();
  const deadline = startedAt + config.durationMs;
  const warmupEndsAt = startedAt + config.warmupMs;
  const controller = new AbortController();

  let totalBytes = 0;
  let countedBytes = 0;
  let intervalBytes = 0;
  let lastSampleAt = startedAt;
  const samples: ThroughputSample[] = [];
  let stopped = false;

  const addBytes = (byteCount: number) => {
    const now = performance.now();
    if (now >= deadline) {
      return;
    }

    totalBytes += byteCount;
    intervalBytes += byteCount;
    if (now >= warmupEndsAt) {
      countedBytes += byteCount;
    }
  };

  const publish = (now: number, mbps: number) => {
    const elapsed = now - lastSampleAt;
    if (elapsed <= 0) {
      config.onProgress({ mbps, samples: samples.slice() });
      return;
    }

    const sampleBytes = intervalBytes;
    intervalBytes = 0;
    lastSampleAt = now;
    samples.push({
      timeMs: now - startedAt,
      mbps: toMbps(sampleBytes, elapsed),
    });
    config.onProgress({ mbps, samples: samples.slice() });
  };

  const sampleTimer = window.setInterval(() => {
    if (stopped) {
      return;
    }

    const now = performance.now();
    if (now >= deadline) {
      controller.abort();
      return;
    }

    const measuredMs = now - warmupEndsAt;
    const mbps =
      countedBytes > 0 && measuredMs > 0
        ? toMbps(countedBytes, measuredMs)
        : toMbps(intervalBytes, now - lastSampleAt);
    publish(now, mbps);
  }, config.sampleIntervalMs);

  const abortTimer = window.setTimeout(() => {
    controller.abort();
  }, config.durationMs);

  try {
    const workers = Array.from({ length: config.streams }, () =>
      runStream({ deadline, signal: controller.signal, addBytes }),
    );
    const settled = await Promise.allSettled(workers);
    const failures = settled.flatMap((result) => {
      if (result.status === "fulfilled" || isAbortError(result.reason)) {
        return [];
      }

      return [result.reason];
    });

    if (totalBytes === 0) {
      const reason = failures[0];
      throw reason instanceof Error ? reason : new Error("No data transferred");
    }
  } finally {
    stopped = true;
    window.clearInterval(sampleTimer);
    window.clearTimeout(abortTimer);
    controller.abort();
  }

  const finishedAt = Math.min(performance.now(), deadline);
  const measuredMs = finishedAt - warmupEndsAt;
  const mbps = toMbps(countedBytes, measuredMs);
  publish(finishedAt, mbps);

  return { mbps, samples };
}
