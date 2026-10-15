import { describe, expect, it } from "vitest";
import { HOME } from "@/content/home";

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
