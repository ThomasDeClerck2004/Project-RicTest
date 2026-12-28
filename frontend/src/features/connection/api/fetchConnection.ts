const LOOKUP_URL = "https://ipapi.co/json/";

export interface Connection {
  provider: string;
  country: string;
}

export async function fetchConnection(signal: AbortSignal): Promise<Connection> {
  const response = await fetch(LOOKUP_URL, { signal });
  const body: { org?: string; country_name?: string } = await response.json();

  if (!response.ok || !body.org || !body.country_name) {
    throw new Error("Provider lookup failed");
  }

  return { provider: body.org, country: body.country_name };
}
