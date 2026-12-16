import { SPEEDTEST_URL } from "./endpoints";

// ping.ts times one small request.
export async function measurePing(): Promise<number> {
  const start = performance.now();
  const response = await fetch(`${SPEEDTEST_URL}/ping`, { cache: "no-store" });
  const elapsed = performance.now() - start;

  if (!response.ok) {
    throw new Error(`Ping failed with status ${response.status}`);
  }

  return elapsed;
}
