import { describe, expect, it } from "vitest";
import {
  BUYER_SESSION_KEY,
  readSession,
  sessionFromVerify,
  writeSession,
} from "../buyerSession";

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    m,
  };
}

describe("buyer session", () => {
  it("has its own storage key, apart from the seller's", () => {
    expect(BUYER_SESSION_KEY).toBe("paylight:buyer-session");
    expect(BUYER_SESSION_KEY).not.toBe("blockbot:session");
  });

  it("is built from the verify answer, whatever form expiresAt takes", () => {
    const buyer = { id: "byr_1", email: "a@b.co" };
    const iso = sessionFromVerify({
      token: "t",
      expiresAt: "2026-12-17T10:00:00Z",
      buyer,
    });
    expect(iso).toEqual({
      token: "t",
      expiresAt: Date.parse("2026-12-17T10:00:00Z"),
      email: "a@b.co",
      buyerId: "byr_1",
    });
    expect(
      sessionFromVerify({ token: "t", expiresAt: 1_800_000_000, buyer })
        .expiresAt,
    ).toBe(1_800_000_000_000);
  });

  it("saves, reads back while live, and forgets", () => {
    const s = memoryStorage();
    const session = { token: "t", expiresAt: 2000, email: "a@b.co", buyerId: "b" };
    writeSession(s, session);
    expect(readSession(s, 1000)).toEqual(session);
    expect(readSession(s, 2000)).toBeNull();
    writeSession(s, null);
    expect(s.m.size).toBe(0);
  });

  it("ignores broken storage", () => {
    const s = memoryStorage();
    s.setItem(BUYER_SESSION_KEY, "{not json");
    expect(readSession(s, 0)).toBeNull();
    expect(readSession(undefined, 0)).toBeNull();
  });
});
