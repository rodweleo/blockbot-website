import { describe, expect, it } from "vitest";
import { toStatCards } from "@/lib/statsView";

const base = {
  network: "testnet",
  asOf: "2026-10-15T10:00:00.000Z",
};

describe("toStatCards", () => {
  it("labels the totals in plain words, in order", () => {
    const cards = toStatCards({
      ...base,
      sellers: 1234,
      links: 56,
      sales: 7890,
      volume: { USDC: "12.5", XLM: "1800000000.0000002" },
    });
    expect(cards).toEqual([
      { label: "Creators", value: "1,234" },
      { label: "Links", value: "56" },
      { label: "Sales", value: "7,890" },
      { label: "Paid by buyers in USDC", value: "12.5" },
      { label: "Paid by buyers in XLM", value: "1800000000.0000002" },
    ]);
  });

  it("shows zeros, not blanks, before anyone has sold", () => {
    const cards = toStatCards({
      ...base,
      sellers: 0,
      links: 0,
      sales: 0,
      volume: { USDC: "0", XLM: "0" },
    });
    expect(cards.map((c) => c.value)).toEqual(["0", "0", "0", "0", "0"]);
  });
});
