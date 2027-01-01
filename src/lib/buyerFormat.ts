// Small pure helpers for the buyer pages: money, time left, limits, safe
// redirects. Kept free of React so they're easy to test.

import type { Approval } from "@/lib/buyerApi";

const DECIMAL = /^\d+(\.\d+)?$/;

/**
 * USDC exactly as the service sent it, with at least two decimals:
 * "5" → "5.00", "0.5" → "0.50", "1.234567" stays. Nothing is rounded away.
 */
export function formatUsdc(amount: string | null | undefined): string {
  const s = String(amount ?? "").trim();
  if (!DECIMAL.test(s)) return s;
  const [whole, frac = ""] = s.split(".");
  const trimmed = frac.replace(/0+$/, "");
  const shown = trimmed.length >= 2 ? trimmed : trimmed.padEnd(2, "0");
  return `${String(Number(whole))}.${shown}`;
}

/** A time from the service (ISO string, or ms / seconds) as ms. */
export function toMs(t: string | number): number {
  if (typeof t === "number") return t < 1e12 ? t * 1000 : t;
  if (/^\d+$/.test(t)) return toMs(Number(t));
  return Date.parse(t);
}

/** "12 min", "1 h 5 min", "less than a minute"; expired when ≤ 0. */
export function timeLeft(
  expiresAt: string | number,
  now: number,
): { expired: boolean; ms: number; text: string } {
  const ms = toMs(expiresAt) - now;
  if (!Number.isFinite(ms) || ms <= 0) return { expired: true, ms: 0, text: "" };
  const minutes = Math.floor(ms / 60_000);
  if (minutes < 1) return { expired: false, ms, text: "less than a minute" };
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const text = h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`;
  return { expired: false, ms, text };
}

/** Test-network ceilings for spending limits (from the service contract). */
export const LIMIT_MAX = { perPurchase: "100", perDay: "500" } as const;

/**
 * Checks a spending limit typed by the buyer: positive, at most 2 decimals,
 * at most `max`. Returns the cleaned value, or why it was refused.
 */
export function checkLimit(
  input: string,
  max: string,
): { ok: true; value: string } | { ok: false; why: "invalid" | "tooHigh" } {
  const s = input.trim().replace(/,/g, ".");
  if (!/^\d+(\.\d{1,2})?$/.test(s) || Number(s) <= 0) {
    return { ok: false, why: "invalid" };
  }
  if (Number(s) > Number(max)) return { ok: false, why: "tooHigh" };
  return { ok: true, value: s.replace(/^0+(?=\d)/, "") };
}

export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());
export const isCode = (s: string) => /^\d{6}$/.test(s);

/**
 * Only follow redirects that are web addresses (https, or http on this
 * computer for testing). Anything else (javascript:, data:) is refused.
 */
export function safeRedirect(url: unknown): string | null {
  if (typeof url !== "string") return null;
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol === "https:") return u.toString();
  if (
    u.protocol === "http:" &&
    (u.hostname === "localhost" || u.hostname === "127.0.0.1")
  ) {
    return u.toString();
  }
  return null;
}

export type ApprovalView =
  | "pending"
  | "overLimit"
  | "signing"
  | "paid"
  | "refused"
  | "expired"
  | "failed";

/** Which screen an approval gets right now. */
export function approvalView(a: Approval, now: number): ApprovalView {
  if (a.status === "pending" || a.status === "signing") {
    if (timeLeft(a.expiresAt, now).expired) return "expired";
    if (a.status === "signing") return "signing";
    return a.withinLimits ? "pending" : "overLimit";
  }
  return a.status;
}

/** "16 Dec 2026" style, in the reader's own locale. */
export function shortDate(iso: string): string {
  const t = toMs(iso);
  if (!Number.isFinite(t)) return "";
  return new Date(t).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
