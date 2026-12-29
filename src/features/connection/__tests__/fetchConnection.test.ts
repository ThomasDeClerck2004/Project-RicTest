import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchConnection } from "../api/fetchConnection";

const lookUp = (response: Response) => {
  vi.stubGlobal("fetch", async () => response);
  return fetchConnection(new AbortController().signal);
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchConnection", () => {
  it("returns the provider with the full country name", async () => {
    const response = Response.json({ asOrganization: "Telenet", country: "BE" });

    expect(await lookUp(response)).toEqual({
      provider: "Telenet",
      country: "Belgium",
    });
  });

  it("fails when the lookup is refused", async () => {
    await expect(lookUp(Response.json({}, { status: 429 }))).rejects.toThrow(
      "Provider lookup failed",
    );
  });
});
