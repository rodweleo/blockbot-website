// "≈ KES" display values. Same rounding as the link service's
// src/links/kes.ts, so the seller app and the buyer's page agree.
// Display-only: never used to move money.

import type { Asset, TokenPrices } from "./linksApi";

/**
 * "≈ KES 1,300" for an amount, or null when a rate is unknown. Whole
 * shillings from 10 up; below that one decimal, so small tips don't read 0.
 */
export function approxKes(
  amount: string | number,
  asset: Asset,
  prices: Pick<TokenPrices, "XLM" | "kesPerUsd"> | null | undefined,
): string | null {
  const kesPerUsd = prices?.kesPerUsd;
  if (!kesPerUsd || (asset === "XLM" && !prices?.XLM)) return null;
  const usdPer = asset === "USDC" ? 1 : Number(prices!.XLM);
  const kes = Number(amount) * usdPer * Number(kesPerUsd);
  if (!Number.isFinite(kes) || kes <= 0) return null;
  if (kes < 0.1) return "less than KES 0.1";
  const digits = kes < 10 ? 1 : 0;
  return `≈ KES ${kes.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}
