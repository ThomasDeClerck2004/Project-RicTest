export type PingRating = "good" | "fair" | "poor" | "bad";

interface PingBand {
  rating: PingRating;
  label: string;
  maxMs: number;
  /** How many of the recent pings may fail. */
  maxFailed: number;
}

export const PING_BANDS: readonly PingBand[] = [
  { rating: "good", label: "Good", maxMs: 40, maxFailed: 0 },
  { rating: "fair", label: "Fair", maxMs: 80, maxFailed: 1 },
  { rating: "poor", label: "Poor", maxMs: 150, maxFailed: 2 },
  {
    rating: "bad",
    label: "Very bad",
    maxMs: Infinity,
    maxFailed: Infinity,
  },
];

export function ratePing(milliseconds: number): PingRating {
  return PING_BANDS.find((band) => milliseconds <= band.maxMs)?.rating ?? "bad";
}

/** Judges the connection by its average ping and its failed pings, whichever is worse. */
export function findVerdict(
  averageMs: number | undefined,
  failedCount: number,
): PingBand | undefined {
  if (averageMs === undefined && failedCount === 0) {
    return undefined;
  }
  // Without a single reply there is no average, and the connection is as bad as it gets.
  const milliseconds = averageMs ?? Infinity;
  return PING_BANDS.find(
    (band) => milliseconds <= band.maxMs && failedCount <= band.maxFailed,
  );
}
