import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchTestServer } from "../api/fetchTestServer";

const stubCloudflare = (locations: () => Response) =>
  vi.stubGlobal("fetch", async (url: string) =>
    url.endsWith("/locations")
      ? locations()
      : new Response("", { headers: { "cf-meta-colo": "BRU" } }),
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchTestServer", () => {
  it("shows the city that belongs to the location code", async () => {
    stubCloudflare(() =>
      Response.json([
        { iata: "AMS", city: "Amsterdam" },
        { iata: "BRU", city: "Brussels" },
      ]),
    );

    expect(await fetchTestServer()).toBe("Brussels (BRU)");
  });

  it("falls back to the location code when the city lookup is refused", async () => {
    stubCloudflare(() => Response.json({}, { status: 403 }));

    expect(await fetchTestServer()).toBe("BRU");
  });
});
