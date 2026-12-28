import { PING_TIMEOUT_MS, PING_URL } from "../config";

export async function measurePing(signal: AbortSignal): Promise<number> {
  const start = performance.now();
  const response = await fetch(PING_URL, {
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(PING_TIMEOUT_MS)]),
  });

  if (!response.ok) {
    throw new Error(`Ping failed with status ${response.status}`);
  }

  return performance.now() - start;
}
