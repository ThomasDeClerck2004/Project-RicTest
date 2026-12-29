const LOOKUP_URL = "https://speed.cloudflare.com/meta";

export interface Connection {
  provider: string;
  country: string;
}

export async function fetchConnection(signal: AbortSignal): Promise<Connection> {
  const response = await fetch(LOOKUP_URL, { signal });
  const body: { asOrganization?: string; country?: string } =
    await response.json();

  if (!response.ok || !body.asOrganization || !body.country) {
    throw new Error("Provider lookup failed");
  }

  // Cloudflare reports a country code, such as BE for Belgium.
  const countryNames = new Intl.DisplayNames("en", { type: "region" });
  return {
    provider: body.asOrganization,
    country: countryNames.of(body.country) ?? body.country,
  };
}
