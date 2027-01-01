import { describe, expect, it } from "vitest";
import { toBalanceView } from "@/lib/balanceView";

const prices = { USDC: "1", XLM: "0.27" };

describe("toBalanceView", () => {
  it("totals in dollars, splits the bar by value and lists each token", () => {
    const v = toBalanceView({ USDC: "12", XLM: "1" }, prices)!;
    expect(v.totalUsd).toBe("12.27");
    expect(v.receiveUsd).toBe("11.04");
    expect(v.shares).toEqual([
      { asset: "USDC", pct: 98 },
      { asset: "XLM", pct: 2 },
    ]);
    expect(v.rows).toEqual([
      { asset: "USDC", amount: "12", usd: "12.00", receive: "10.8" },
      { asset: "XLM", amount: "1", usd: "0.27", receive: "0.9" },
    ]);
    expect(v.options).toEqual(["ALL", "USDC", "XLM"]);
  });

  it("never hides a token that has money: a tiny share still shows 1%", () => {
    const v = toBalanceView({ USDC: "1000", XLM: "1" }, prices)!;
    expect(v.shares).toEqual([
      { asset: "USDC", pct: 99 },
      { asset: "XLM", pct: 1 },
    ]);
  });

  it("offers a single currency directly when only one has money", () => {
    const v = toBalanceView({ USDC: "0", XLM: "1" }, prices)!;
    expect(v.options).toEqual(["XLM"]);
    expect(v.shares).toEqual([{ asset: "XLM", pct: 100 }]);
  });

  it("drops dollar values and the bar when the XLM price is unknown", () => {
    const v = toBalanceView(
      { USDC: "12", XLM: "1" },
      { USDC: "1", XLM: null },
    )!;
    expect(v.totalUsd).toBeNull();
    expect(v.receiveUsd).toBeNull();
    expect(v.shares).toBeNull();
    expect(v.rows[1]).toMatchObject({
      asset: "XLM",
      usd: null,
      receive: "0.9",
    });
    expect(v.rows[0].usd).toBe("12.00");
  });

  it("shows zero calmly when nothing has sold yet", () => {
    const v = toBalanceView({ USDC: "0", XLM: "0" }, prices)!;
    expect(v.totalUsd).toBe("0.00");
    expect(v.shares).toBeNull();
    expect(v.options).toEqual([]);
  });

  it("is null while the balance can't be read", () => {
    expect(toBalanceView(null, prices)).toBeNull();
  });
});
