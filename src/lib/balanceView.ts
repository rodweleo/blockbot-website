import type { Asset } from "./linksApi";
import { PLATFORM_FEE_PERCENT, sellerShare } from "./sellerFormat";

// The dashboard's balance card, as plain data. Dollar values are display-only
// ("≈ $"): they use the live XLM price and are rounded to cents.

export type WithdrawOption = Asset | "ALL";

export interface BalanceView {
  /** ≈ dollars across all tokens, or null when a price is unknown. */
  totalUsd: string | null;
  /** ≈ dollars the seller receives after the fee. */
  receiveUsd: string | null;
  /** Share of the total by dollar value, for the bar; null if unknown/empty. */
  shares: { asset: Asset; pct: number }[] | null;
  rows: { asset: Asset; amount: string; usd: string | null; receive: string }[];
  /** What the Withdraw sheet offers: "ALL" only with 2+ currencies. */
  options: WithdrawOption[];
}

const ORDER: Asset[] = ["USDC", "XLM"];

/** Whole-percent shares that sum to 100; any non-zero share shows ≥ 1%. */
function percentages(values: number[]): number[] {
  const total = values.reduce((s, v) => s + v, 0);
  const pct = values.map((v) =>
    v > 0 ? Math.max(1, Math.round((v / total) * 100)) : 0,
  );
  const drift = pct.reduce((s, p) => s + p, 0) - 100;
  pct[pct.indexOf(Math.max(...pct))] -= drift;
  return pct;
}

export function toBalanceView(
  available: Record<Asset, string> | null | undefined,
  prices: Record<Asset, string | null> | null | undefined,
): BalanceView | null {
  if (!available) return null;
  const price = (a: Asset) => (prices?.[a] ? Number(prices[a]) : null);
  const usdOf = (a: Asset, amount: string) => {
    const p = price(a);
    return p === null ? null : Number(amount) * p;
  };

  const rows = ORDER.map((asset) => {
    const amount = available[asset] ?? "0";
    const usd = usdOf(asset, amount);
    return {
      asset,
      amount,
      usd: usd === null ? null : usd.toFixed(2),
      receive: sellerShare(amount, PLATFORM_FEE_PERCENT),
    };
  });

  const funded = ORDER.filter((a) => available[a] && available[a] !== "0");
  const usdValues = rows.map((r) => usdOf(r.asset, r.amount));
  const allPriced = usdValues.every((v) => v !== null);
  const total = allPriced
    ? (usdValues as number[]).reduce((s, v) => s + v, 0)
    : null;
  const receive = allPriced
    ? rows.reduce((s, r) => s + Number(r.receive) * price(r.asset)!, 0)
    : null;

  return {
    totalUsd: total === null ? null : total.toFixed(2),
    receiveUsd: receive === null ? null : receive.toFixed(2),
    shares:
      total && total > 0
        ? (() => {
            const pct = percentages(usdValues as number[]);
            return ORDER.map((asset, i) => ({ asset, pct: pct[i] })).filter(
              (s) => s.pct > 0,
            );
          })()
        : null,
    rows,
    options: funded.length > 1 ? ["ALL", ...funded] : funded,
  };
}
