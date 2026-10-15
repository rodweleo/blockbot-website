// Plain-language formatting for the seller pages.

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
  const f = (stroops % STROOPS)
    .toString()
    .padStart(7, "0")
    .replace(/0+$/, "");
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

export function formatWhen(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
