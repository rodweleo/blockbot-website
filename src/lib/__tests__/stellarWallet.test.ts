import { describe, expect, it } from "vitest";
import {
  NETWORK_PASSPHRASES,
  isExpectedNetwork,
  toBase64Signature,
} from "../stellarWallet";

describe("toBase64Signature", () => {
  it("passes a base64 string through", () => {
    expect(toBase64Signature("AAEC")).toBe("AAEC");
  });

  it("encodes Buffer-like bytes from older Freighter builds", () => {
    expect(toBase64Signature(Uint8Array.from([0, 1, 2]))).toBe("AAEC");
    expect(toBase64Signature({ type: "Buffer", data: [0, 1, 2] })).toBe("AAEC");
  });

  it("throws when Freighter returned no signature", () => {
    expect(() => toBase64Signature(null)).toThrow(/signature/i);
    expect(() => toBase64Signature("")).toThrow(/signature/i);
  });
});

describe("isExpectedNetwork", () => {
  it("matches by passphrase", () => {
    expect(isExpectedNetwork(NETWORK_PASSPHRASES.testnet, "testnet")).toBe(
      true,
    );
    expect(isExpectedNetwork(NETWORK_PASSPHRASES.mainnet, "testnet")).toBe(
      false,
    );
    expect(isExpectedNetwork(undefined, "testnet")).toBe(false);
  });
});
