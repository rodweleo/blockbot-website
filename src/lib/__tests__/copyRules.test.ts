import { describe, expect, it } from "vitest";
import { HOME } from "@/content/home";
import { SELLER_COPY } from "@/content/seller";
import { WALLET_COPY } from "@/content/wallet";

/** Every string inside a content object, however deeply nested. */
export function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") {
    return Object.values(value).flatMap(strings);
  }
  return [];
}

export function expectPlainCopy(content: unknown) {
  for (const s of strings(content)) {
    expect(s, s).not.toMatch(/x402|smart contract|testnet|\bCLI\b|\bSDK\b|→/i);
    const shouting = (s.match(/\b[A-Z]{4,}\b/g) ?? []).filter(
      (w) => w !== "USDC",
    );
    expect(shouting, s).toEqual([]);
  }
}

describe("home page copy", () => {
  it("speaks plainly to creators", () => {
    expectPlainCopy(HOME);
  });

  it("uses the agreed headline, tagline and sale line", () => {
    expect(HOME.hero.title).toBe("Get paid for anything you share.");
    expect(HOME.hero.lead).toBe(
      "Recipes, class notes, templates, photos, guides. Set a price, share one link, and keep 90% of every sale.",
    );
    expect(HOME.sale).toBe("+ 1.80 USDC · Amina just bought your recipe");
    expect(HOME.steps).toHaveLength(3);
  });
});

describe("seller page copy", () => {
  it("speaks plainly to creators", () => {
    expectPlainCopy(SELLER_COPY);
  });

  it("says what to do when there's nothing yet", () => {
    expect(SELLER_COPY.dashboard.nothingToWithdraw).toBe(
      "Nothing to withdraw yet",
    );
    expect(SELLER_COPY.dashboard.noSales).toBe(
      "No sales yet. Share your link where your audience hangs out: WhatsApp, Instagram, your class group.",
    );
    expect(SELLER_COPY.gate.slowWallet).toBe(
      "Still looking for your wallet. Make sure it's unlocked, then refresh the page.",
    );
  });

  it("works with any wallet, and says what works on a phone", () => {
    expect(SELLER_COPY.gate.connectCta).toBe("Choose your wallet");
    expect(SELLER_COPY.gate.noWallet).toMatch(/phone/);
    expect(SELLER_COPY.gate.otherWallet("xBull", true)).toBe(
      "In xBull, switch to Test network.",
    );
    expect(SELLER_COPY.gate.testModeBody).not.toMatch(/Freighter/);
  });

  it("gives the shop page its plain-language copy", () => {
    expect(SELLER_COPY.shop.title).toBe("My shop");
    expect(SELLER_COPY.shop.signedOut).toBe("Sign in to see your shop");
    expect(SELLER_COPY.shop.disconnect).toBe("Disconnect");
  });

  it("keeps the wallet picker plain", () => {
    expectPlainCopy(WALLET_COPY);
    expect(WALLET_COPY.title).toBe("Choose your wallet");
  });

  it("never calls earnings a contract", () => {
    const all = JSON.stringify(SELLER_COPY);
    expect(all).not.toMatch(/payment contract/i);
    expect(all).not.toMatch(/blockbot/i);
  });
});
