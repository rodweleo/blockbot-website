// The buyer's sign-in, kept apart from the seller's (different storage key,
// different API client), so one can never be sent as the other.

import { toMs } from "@/lib/buyerFormat";
import type { VerifyResult } from "@/lib/buyerApi";

export const BUYER_SESSION_KEY = "paylight:buyer-session";

export interface BuyerSession {
  token: string;
  /** ms since epoch. */
  expiresAt: number;
  email: string;
  buyerId: string;
}

export function sessionFromVerify(r: VerifyResult): BuyerSession {
  const at = toMs(r.expiresAt);
  return {
    token: r.token,
    // Unknown format: assume the service's 24 h.
    expiresAt: Number.isFinite(at) ? at : Date.now() + 24 * 3600_000,
    email: r.buyer.email,
    buyerId: r.buyer.id,
  };
}

export function isLive(s: BuyerSession | null, now: number): s is BuyerSession {
  return !!s && typeof s.token === "string" && s.expiresAt > now;
}

interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
  removeItem(k: string): void;
}

export function readSession(
  storage: StorageLike | undefined,
  now: number,
): BuyerSession | null {
  try {
    const raw = storage?.getItem(BUYER_SESSION_KEY);
    const s = raw ? (JSON.parse(raw) as BuyerSession) : null;
    return isLive(s, now) ? s : null;
  } catch {
    return null;
  }
}

export function writeSession(
  storage: StorageLike | undefined,
  s: BuyerSession | null,
) {
  try {
    if (s) storage?.setItem(BUYER_SESSION_KEY, JSON.stringify(s));
    else storage?.removeItem(BUYER_SESSION_KEY);
  } catch {
    // storage unavailable (private mode): the session lasts for this page only
  }
}
