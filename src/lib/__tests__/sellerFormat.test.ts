import { describe, expect, it } from "vitest";
import {
  ACCESS_PRESETS,
  MAX_UPLOAD_BYTES,
  formatAccess,
  formatBytes,
  feeAmount,
  isValidPrice,
  sellerShare,
} from "../sellerFormat";

describe("formatAccess", () => {
  it("speaks in plain units", () => {
    expect(formatAccess(3600)).toBe("1 hour");
    expect(formatAccess(86_400)).toBe("1 day");
    expect(formatAccess(7 * 86_400)).toBe("1 week");
    expect(formatAccess(30 * 86_400)).toBe("30 days");
    expect(formatAccess(2 * 3600)).toBe("2 hours");
    expect(formatAccess(90)).toBe("90 seconds");
    expect(formatAccess(30 * 60)).toBe("30 minutes");
  });

  it("offers the four presets the spec names", () => {
    expect(ACCESS_PRESETS.map((p) => p.label)).toEqual([
      "1 hour",
      "1 day",
      "1 week",
      "30 days",
    ]);
  });
});

describe("sellerShare", () => {
  it("subtracts the platform fee with 7-decimal precision", () => {
    expect(sellerShare("2", 10)).toBe("1.8");
    expect(sellerShare("0.1", 10)).toBe("0.09");
    expect(sellerShare("0.0000009", 10)).toBe("0.0000009");
    expect(sellerShare("1.2345678", 10)).toBe("1.1111111");
  });

  it("returns empty for invalid prices", () => {
    expect(sellerShare("", 10)).toBe("");
    expect(sellerShare("abc", 10)).toBe("");
  });
});

describe("isValidPrice", () => {
  it("accepts positive amounts with up to 7 decimals", () => {
    expect(isValidPrice("0.5")).toBe(true);
    expect(isValidPrice("10")).toBe(true);
    expect(isValidPrice("0.0000001")).toBe(true);
  });

  it.each(["", "0", "-1", "1.12345678", "1e3", "abc", " 1"])(
    "rejects %j",
    (p) => {
      expect(isValidPrice(p)).toBe(false);
    },
  );
});

describe("formatBytes", () => {
  it("formats sizes and the upload limit", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2 KB");
    expect(formatBytes(MAX_UPLOAD_BYTES)).toBe("25 MB");
  });
});

describe("feeAmount", () => {
  it("is the price minus the seller's share", () => {
    expect(feeAmount("2", 10)).toBe("0.2");
    expect(feeAmount("0.0000009", 10)).toBe("0");
    expect(feeAmount("1.2345678", 10)).toBe("0.1234567");
    expect(feeAmount("x", 10)).toBe("");
  });
});

describe("plain labels", () => {
  it("explains each currency", async () => {
    const { assetLabel } = await import("../sellerFormat");
    expect(assetLabel("USDC")).toBe("USDC (digital dollars)");
    expect(assetLabel("XLM")).toBe("XLM (Stellar's own currency)");
  });

  it("shortens wallet addresses", async () => {
    const { shortAddress } = await import("../sellerFormat");
    expect(shortAddress("GDWCCKCMXXXXJNZQ")).toBe("GDWC…JNZQ");
    expect(shortAddress("GAB")).toBe("GAB");
  });

  it("defaults to digital dollars on mainnet and XLM in test mode", async () => {
    const { defaultAsset } = await import("../sellerFormat");
    expect(defaultAsset("mainnet")).toBe("USDC");
    expect(defaultAsset("testnet")).toBe("XLM");
  });
});

describe("withdrawLabel", () => {
  it("names what the seller actually receives, after the fee", async () => {
    const { withdrawLabel } = await import("../sellerFormat");
    expect(withdrawLabel("10", "XLM")).toBe("Withdraw 9 XLM to your wallet");
    expect(withdrawLabel("1", "USDC")).toBe("Withdraw 0.9 USDC to your wallet");
    expect(withdrawLabel("0.0000001", "XLM")).toBe(
      "Withdraw 0.0000001 XLM to your wallet",
    );
  });
});

describe("shop labels", () => {
  it("uses the shop name, or a friendly fallback", async () => {
    const { shopLabel } = await import("../sellerFormat");
    expect(shopLabel("Amina's Kitchen")).toBe("Amina's Kitchen");
    expect(shopLabel(null)).toBe("Your shop");
    expect(shopLabel(undefined)).toBe("Your shop");
    expect(shopLabel("  ")).toBe("Your shop");
  });

  it("sums up what you can withdraw, after the fee", async () => {
    const { withdrawSummary } = await import("../sellerFormat");
    expect(withdrawSummary({ XLM: "1", USDC: "0" })).toBe("0.9 XLM");
    expect(withdrawSummary({ XLM: "1", USDC: "2" })).toBe(
      "1.8 USDC and 0.9 XLM",
    );
    expect(withdrawSummary({ XLM: "0", USDC: "0" })).toBe(
      "Nothing to withdraw yet",
    );
    expect(withdrawSummary(null)).toBeNull();
  });
});
