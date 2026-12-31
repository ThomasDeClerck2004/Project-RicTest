import { CLOUDFLARE_URL, SERVER_LOOKUP_TIMEOUT_MS } from "../config";

interface Location {
  iata: string;
  city: string;
}

async function fetchCity(
  code: string,
  signal: AbortSignal,
): Promise<string | undefined> {
  try {
    const response = await fetch(`${CLOUDFLARE_URL}/locations`, { signal });
    const locations: Location[] = await response.json();
    return locations.find((location) => location.iata === code)?.city;
  } catch {
    // The city name is optional, the location code alone still identifies the server.
    return undefined;
  }
}

export async function fetchTestServer(): Promise<string> {
  // The speed test waits for this lookup, so a stalled request must not hold it up.
  const signal = AbortSignal.timeout(SERVER_LOOKUP_TIMEOUT_MS);
  // Ad blockers block /cdn-cgi/trace, but the upload endpoint reports the same location code.
  const response = await fetch(`${CLOUDFLARE_URL}/__up`, {
    method: "POST",
    body: "",
    signal,
  });
  const code = response.headers.get("cf-meta-colo");

  if (!response.ok || !code) {
    throw new Error("Test server lookup failed");
  }

  const city = await fetchCity(code, signal);
  return city ? `${city} (${code})` : code;
}
