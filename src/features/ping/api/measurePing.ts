import { PING_TIMEOUT_MS } from "../config";

export async function measurePing(
  url: string,
  signal: AbortSignal,
): Promise<number> {
  const start = performance.now();
  await fetch(url, {
    // The endpoints send no CORS headers. The reply is unreadable, but only its timing matters.
    mode: "no-cors",
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(PING_TIMEOUT_MS)]),
  });

  return performance.now() - start;
}
