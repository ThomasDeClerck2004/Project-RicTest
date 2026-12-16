export const PING_SAMPLE_COUNT = 20;

export const THROUGHPUT_SETTINGS = {
  durationMs: 10_000,
  warmupMs: 1_500,
  streams: 4,
  sampleIntervalMs: 250,
  chunkBytes: 8 * 1024 * 1024,
} as const;
