export const CLOUDFLARE_URL = "https://speed.cloudflare.com";
export const PARALLEL_STREAMS = 6;
export const DOWNLOAD_BYTES = 25_000_000;
export const UPLOAD_BYTES = 10_000_000;
export const PHASE_DURATION_MS = 8_000;
export const WARM_UP_MS = 1_500;
export const SAMPLE_INTERVAL_MS = 500;
export const RETRY_DELAY_MS = 500;
/** One hiccup can hit every stream once. More failures than that make the result too low. */
export const MAX_FAILED_TRANSFERS = PARALLEL_STREAMS;
export const SERVER_LOOKUP_TIMEOUT_MS = 3_000;
