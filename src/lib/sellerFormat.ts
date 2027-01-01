// Plain-language formatting for the seller pages.

import type { Asset, SellerLink } from "./linksApi";
import type { StellarNetwork } from "./stellarWallet";

/**
 * A link's terms in a list: "2 USDC · 1 day", or for a request for money
 * "from 50 XLM · paytag kbx-123a" (payment links have no access window).
 */
export function linkTerms(
  link: Pick<
    SellerLink,
    "kind" | "price" | "asset" | "accessSeconds" | "openAmount" | "tag"
  >,
): string {
  const price = `${link.openAmount ? "from " : ""}${link.price} ${link.asset}`;
  if (link.kind !== "payment") {
    return `${price} · ${formatAccess(link.accessSeconds)}`;
  }
  return link.tag ? `${price} · paytag ${link.tag}` : `${price} · request`;
}

export const PLATFORM_FEE_PERCENT = 10;
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

export const ACCESS_PRESETS = [
  { label: "1 hour", seconds: 3600 },
  { label: "1 day", seconds: 86_400 },
  { label: "1 week", seconds: 7 * 86_400 },
  { label: "30 days", seconds: 30 * 86_400 },
] as const;

const UNITS: [number, string][] = [
  [7 * 86_400, "week"],
  [86_400, "day"],
  [3600, "hour"],
  [60, "minute"],
  [1, "second"],
];

export function formatAccess(seconds: number): string {
  // 30 days reads better than "4 weeks and 2 days".
  if (seconds % (7 * 86_400) !== 0 && seconds % 86_400 === 0) {
    const days = seconds / 86_400;
    return `${days} ${days === 1 ? "day" : "days"}`;
  }
  for (const [size, name] of UNITS) {
    if (seconds >= size && seconds % size === 0) {
      const n = seconds / size;
      return `${n} ${name}${n === 1 ? "" : "s"}`;
    }
  }
  return `${seconds} seconds`;
}

export function isValidPrice(price: string): boolean {
  return /^\d+(\.\d{1,7})?$/.test(price) && parseFloat(price) > 0;
}

// BigInt() calls rather than 10n literals: the site's tsconfig targets ES2017.
const STROOPS = BigInt(10_000_000);
const BPS = BigInt(10_000);

function toStroops(amount: string): bigint | null {
  if (!/^\d+(\.\d{1,7})?$/.test(amount)) return null;
  const [whole, frac = ""] = amount.split(".");
  return BigInt(whole) * STROOPS + BigInt(frac.padEnd(7, "0"));
}

function fromStroops(stroops: bigint): string {
  const w = stroops / STROOPS;
  const f = (stroops % STROOPS).toString().padStart(7, "0").replace(/0+$/, "");
  return f ? `${w}.${f}` : `${w}`;
}

/** The split contract's fee: rounded down, as on chain. */
function feeStroops(stroops: bigint, feePercent: number): bigint {
  return (stroops * BigInt(Math.round(feePercent * 100))) / BPS;
}

/** What the seller receives for one sale, in the same asset (7 decimals). */
export function sellerShare(price: string, feePercent: number): string {
  const stroops = toStroops(price);
  return stroops === null
    ? ""
    : fromStroops(stroops - feeStroops(stroops, feePercent));
}

/** blockbot's cut of one sale. */
export function feeAmount(price: string, feePercent: number): string {
  const stroops = toStroops(price);
  return stroops === null ? "" : fromStroops(feeStroops(stroops, feePercent));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Math.round((bytes / (1024 * 1024)) * 10) / 10} MB`;
}

/** Withdraw button: the amount the seller receives (after the 10% fee). */
export function withdrawLabel(balance: string, asset: Asset): string {
  return `Withdraw ${sellerShare(balance, PLATFORM_FEE_PERCENT)} ${asset} to your wallet`;
}

/** The shop's name for menus and headings. */
export function shopLabel(displayName: string | null | undefined): string {
  return displayName?.trim() || "Your shop";
}

/** What the seller would receive now, after the fee; null while unknown. */
export function withdrawSummary(
  available: Record<Asset, string> | null | undefined,
): string | null {
  if (!available) return null;
  const parts = (["USDC", "XLM"] as Asset[])
    .filter((a) => available[a] && available[a] !== "0")
    .map((a) => `${sellerShare(available[a], PLATFORM_FEE_PERCENT)} ${a}`);
  return parts.length ? parts.join(" and ") : "Nothing to withdraw yet";
}

/** Plain-language currency names (see PRODUCT.md glossary). */
export function assetLabel(asset: Asset): string {
  return asset === "USDC"
    ? "USDC (digital dollars)"
    : "XLM (Stellar's own currency)";
}

/** "GDWCCK…JNZQ" style: first and last four characters. */
export function shortAddress(address: string): string {
  return address.length > 10
    ? `${address.slice(0, 4)}…${address.slice(-4)}`
    : address;
}

/** Creators think in dollars; test mode defaults to XLM (easy test funds). */
export function defaultAsset(network: StellarNetwork): Asset {
  return network === "mainnet" ? "USDC" : "XLM";
}

export function formatWhen(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
