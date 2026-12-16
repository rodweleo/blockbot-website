import { describe, expect, it } from "vitest";
import {
  approvalView,
  checkLimit,
  formatUsdc,
  isCode,
  isEmail,
  safeRedirect,
  timeLeft,
  toMs,
} from "../buyerFormat";
import type { Approval } from "../buyerApi";

describe("formatUsdc", () => {
  it("shows at least two decimals and never rounds", () => {
    expect(formatUsdc("5")).toBe("5.00");
    expect(formatUsdc("0.5")).toBe("0.50");
    expect(formatUsdc("0.01")).toBe("0.01");
    expect(formatUsdc("1.234567")).toBe("1.234567");
    expect(formatUsdc("1.500000")).toBe("1.50");
    expect(formatUsdc("007.10")).toBe("7.10");
  });

  it("leaves anything unexpected as it is", () => {
    expect(formatUsdc("abc")).toBe("abc");
    expect(formatUsdc(undefined)).toBe("");
  });
});

describe("timeLeft", () => {
  const now = Date.parse("2026-12-16T10:00:00Z");
  it("counts minutes and hours", () => {
    expect(timeLeft("2026-12-16T10:12:30Z", now).text).toBe("12 min");
    expect(timeLeft("2026-12-16T11:05:00Z", now).text).toBe("1 h 5 min");
    expect(timeLeft("2026-12-16T12:00:00Z", now).text).toBe("2 h");
    expect(timeLeft("2026-12-16T10:00:30Z", now).text).toBe(
      "less than a minute",
    );
  });

  it("is expired at or after the time, or when the time is unreadable", () => {
    expect(timeLeft("2026-12-16T10:00:00Z", now).expired).toBe(true);
    expect(timeLeft("2026-12-16T09:00:00Z", now).expired).toBe(true);
    expect(timeLeft("not a date", now).expired).toBe(true);
  });

  it("accepts ms or seconds", () => {
    expect(toMs(1_800_000_000)).toBe(1_800_000_000_000);
    expect(toMs(1_800_000_000_000)).toBe(1_800_000_000_000);
    expect(toMs("1800000000")).toBe(1_800_000_000_000);
  });
});

describe("checkLimit", () => {
  it("takes positive amounts with up to 2 decimals", () => {
    expect(checkLimit("5", "100")).toEqual({ ok: true, value: "5" });
    expect(checkLimit(" 2.50 ", "100")).toEqual({ ok: true, value: "2.50" });
    expect(checkLimit("2,5", "100")).toEqual({ ok: true, value: "2.5" });
    expect(checkLimit("05", "100")).toEqual({ ok: true, value: "5" });
    expect(checkLimit("0.5", "100")).toEqual({ ok: true, value: "0.5" });
  });

  it("refuses zero, negatives, words and extra decimals", () => {
    for (const bad of ["0", "-1", "abc", "1.234", "", "1e3"]) {
      expect(checkLimit(bad, "100")).toEqual({ ok: false, why: "invalid" });
    }
  });

  it("refuses more than the test-network ceiling", () => {
    expect(checkLimit("100.01", "100")).toEqual({ ok: false, why: "tooHigh" });
    expect(checkLimit("100", "100").ok).toBe(true);
  });
});

describe("sign-in checks", () => {
  it("checks emails and 6-digit codes", () => {
    expect(isEmail("a@b.co")).toBe(true);
    expect(isEmail("a@b")).toBe(false);
    expect(isCode("123456")).toBe(true);
    expect(isCode("12345")).toBe(false);
    expect(isCode("12345a")).toBe(false);
  });
});

describe("safeRedirect", () => {
  it("follows https, and http only on this computer", () => {
    expect(safeRedirect("https://claude.ai/cb?code=1")).toBe(
      "https://claude.ai/cb?code=1",
    );
    expect(safeRedirect("http://localhost:6274/cb?code=1")).toBe(
      "http://localhost:6274/cb?code=1",
    );
    expect(safeRedirect("http://evil.example/cb")).toBeNull();
    expect(safeRedirect("javascript:alert(1)")).toBeNull();
    expect(safeRedirect("data:text/html,hi")).toBeNull();
    expect(safeRedirect("/relative")).toBeNull();
    expect(safeRedirect(undefined)).toBeNull();
  });
});

describe("approvalView", () => {
  const now = Date.parse("2026-12-16T10:00:00Z");
  const base: Approval = {
    id: "apv_1",
    status: "pending",
    store: { slug: "s", name: "Shop" },
    item: { title: "Thing", quantity: 1 },
    amount: "1",
    network: "Arc test network",
    expiresAt: "2026-12-16T10:15:00Z",
    limits: { perPurchase: "5", leftToday: "20" },
    withinLimits: true,
    requestedBy: "Claude",
  };

  it("shows pending, or over limit when it doesn't fit", () => {
    expect(approvalView(base, now)).toBe("pending");
    expect(approvalView({ ...base, withinLimits: false }, now)).toBe(
      "overLimit",
    );
  });

  it("treats a pending or signing approval past its time as expired", () => {
    const late = Date.parse("2026-12-16T10:16:00Z");
    expect(approvalView(base, late)).toBe("expired");
    expect(approvalView({ ...base, status: "signing" }, late)).toBe("expired");
  });

  it("passes final states through", () => {
    for (const s of ["paid", "refused", "expired", "failed"] as const) {
      expect(approvalView({ ...base, status: s }, now)).toBe(s);
    }
    expect(approvalView({ ...base, status: "signing" }, now)).toBe("signing");
  });
});
