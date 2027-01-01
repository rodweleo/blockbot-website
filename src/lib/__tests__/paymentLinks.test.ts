import { describe, expect, it, vi } from "vitest";
import { createLinksApi } from "../linksApi";
import { approxKes } from "../kes";
import { TAG_PATTERN, normalizeTag, tagUrl } from "../paytag";
import { linkTerms } from "../sellerFormat";
import { PAY_COPY } from "@/content/pay";
import { expectPlainCopy } from "./copyRules.test";

const PRICES = { XLM: "0.25", kesPerUsd: "130" };

describe("shillings", () => {
  it("rounds the way the link page does", () => {
    expect(approxKes("2", "USDC", PRICES)).toBe("≈ KES 260");
    expect(approxKes("100", "XLM", PRICES)).toBe("≈ KES 3,250");
    expect(approxKes("0.1", "XLM", PRICES)).toBe("≈ KES 3.3");
    expect(approxKes("0.0001", "XLM", PRICES)).toBe("less than KES 0.1");
  });

  it("says nothing when a rate is unknown", () => {
    expect(approxKes("1", "XLM", { XLM: null, kesPerUsd: "130" })).toBeNull();
    expect(approxKes("1", "USDC", { XLM: "0.25", kesPerUsd: null })).toBeNull();
    expect(approxKes("1", "USDC", undefined)).toBeNull();
  });
});

describe("paytags", () => {
  it("takes what people type, the way the service stores it", () => {
    expect(normalizeTag("  @Mama-Mboga ")).toBe("mama-mboga");
    expect(TAG_PATTERN.test("kbx-123a")).toBe(true);
    for (const bad of [
      "ab",
      "a--b",
      "-ab",
      "ab-",
      "has space",
      "x".repeat(31),
    ]) {
      expect(TAG_PATTERN.test(bad), bad).toBe(false);
    }
    expect(tagUrl("KBX-123A", "https://pay.example")).toBe(
      "https://pay.example/t/kbx-123a",
    );
  });
});

describe("payment links in lists", () => {
  it("shows the terms without an access window", () => {
    const base = { price: "50", asset: "XLM" as const, accessSeconds: 86_400 };
    expect(linkTerms({ ...base, kind: "text" })).toBe("50 XLM · 1 day");
    expect(
      linkTerms({ ...base, kind: "payment", openAmount: true, tag: "kbx-1a" }),
    ).toBe("from 50 XLM · paytag kbx-1a");
    expect(linkTerms({ ...base, kind: "payment" })).toBe("50 XLM · request");
  });
});

describe("creating payment links and previews", () => {
  function api() {
    const fetchImpl = vi.fn(async (...args: [string, RequestInit?]) => {
      void args;
      return new Response(JSON.stringify({ link: { id: "x" } }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      });
    });
    return {
      fetchImpl,
      api: createLinksApi("https://api.test", () => "t", fetchImpl),
    };
  }

  it("sends what a request for money needs", async () => {
    const { fetchImpl, api: links } = api();
    await links.createLink({
      kind: "payment",
      price: "50",
      title: "Matatu fare",
      openAmount: true,
      tag: "kbx-123a",
    });
    expect(JSON.parse(String(fetchImpl.mock.calls[0][1]?.body))).toEqual({
      kind: "payment",
      price: "50",
      title: "Matatu fare",
      openAmount: true,
      tag: "kbx-123a",
    });
  });

  it("sends a post's free preview", async () => {
    const { fetchImpl, api: links } = api();
    await links.createLink({
      kind: "text",
      price: "1",
      text: "paid part",
      preview: "free part",
    });
    expect(JSON.parse(String(fetchImpl.mock.calls[0][1]?.body))).toMatchObject({
      text: "paid part",
      preview: "free part",
    });
  });

  it("asks whether a paytag is free", async () => {
    const { fetchImpl, api: links } = api();
    await links.checkTag("mama mboga");
    expect(fetchImpl.mock.calls[0][0]).toBe(
      "https://api.test/api/tags/mama%20mboga",
    );
  });
});

describe("pay page copy", () => {
  it("speaks plainly", () => {
    expectPlainCopy(PAY_COPY);
    expect(JSON.stringify(PAY_COPY)).toMatch(/M-Pesa is coming/);
  });
});
