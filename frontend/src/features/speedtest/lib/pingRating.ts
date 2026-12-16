export type PingRating = "good" | "fair" | "poor" | "bad";

// pingRating.ts decides which colour band a ping falls in.

interface PingBand {
  rating: PingRating;
  label: string;
  maxMs: number;
}

export const PING_BANDS: readonly PingBand[] = [
  { rating: "good", label: "Good", maxMs: 40 },
  { rating: "fair", label: "Fair", maxMs: 80 },
  { rating: "poor", label: "Poor", maxMs: 150 },
  { rating: "bad", label: "Very bad", maxMs: Infinity },
];

export function ratePing(milliseconds: number): PingRating {
  return PING_BANDS.find((band) => milliseconds <= band.maxMs)?.rating ?? "bad";
}
