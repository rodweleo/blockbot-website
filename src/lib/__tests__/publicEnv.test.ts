import { describe, expect, it } from "vitest";
import { parsePublicEnv, publicEnvAttribute, readPublicEnv } from "@/lib/publicEnv";

describe("readPublicEnv", () => {
  it("prefers the values the server wrote into the page", () => {
    const page = { NEXT_PUBLIC_STELLAR_NETWORK: "mainnet" };
    const env = { NEXT_PUBLIC_STELLAR_NETWORK: "testnet" };
    expect(readPublicEnv("NEXT_PUBLIC_STELLAR_NETWORK", page, env)).toBe("mainnet");
  });

  it("reads the server's environment at run time when the page has none", () => {
    const env = { NEXT_PUBLIC_LINKS_API_URL: "https://paylight-api-approval.offrail.xyz" };
    expect(readPublicEnv("NEXT_PUBLIC_LINKS_API_URL", {}, env)).toBe(
      "https://paylight-api-approval.offrail.xyz",
    );
  });

  it("treats blank values as unset", () => {
    const page = { NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID: "" };
    expect(
      readPublicEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID", page, { NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID: " " }),
    ).toBeUndefined();
  });
});

describe("publicEnvAttribute", () => {
  it("writes only the public settings, never other server variables", () => {
    const attr = publicEnvAttribute({
      NEXT_PUBLIC_LINKS_API_URL: "https://api.example",
      NEXT_PUBLIC_STELLAR_NETWORK: "testnet",
      SESSION_SECRET: "do-not-leak",
    });
    expect(attr).not.toContain("do-not-leak");
    expect(parsePublicEnv(attr)).toEqual({
      NEXT_PUBLIC_LINKS_API_URL: "https://api.example",
      NEXT_PUBLIC_STELLAR_NETWORK: "testnet",
    });
  });
});

describe("parsePublicEnv", () => {
  it("ignores a missing or broken attribute and unknown keys", () => {
    expect(parsePublicEnv(null)).toEqual({});
    expect(parsePublicEnv("{not json")).toEqual({});
    expect(parsePublicEnv('{"OTHER":"x","NEXT_PUBLIC_STELLAR_NETWORK":"mainnet"}')).toEqual({
      NEXT_PUBLIC_STELLAR_NETWORK: "mainnet",
    });
  });
});
