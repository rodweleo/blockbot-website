import { describe, expect, it } from "vitest";
import {
  APP_NAV,
  SIDEBAR_ACCOUNT_LINKS,
  isAppRoute,
  legacyDashboardHref,
} from "@/components/navigation/links";
import { greeting, onboardingSteps } from "@/lib/appShell";

describe("app navigation", () => {
  it("lists the seller pages in the sidebar", () => {
    expect(APP_NAV.map((l) => [l.href, l.label])).toEqual([
      ["/app", "Overview"],
      ["/app/links", "My links"],
      ["/app/products", "Products"],
      ["/app/orders", "Orders"],
      ["/app/sales", "Sales"],
      ["/app/withdrawals", "Withdrawals"],
      ["/app/shop", "My shop"],
      ["/app/developers", "Developers"],
    ]);
  });

  it("puts account links in the sidebar footer menu", () => {
    expect(SIDEBAR_ACCOUNT_LINKS).toEqual([
      { href: "/app/shop", label: "My shop" },
      { href: "/", label: "Back to Paylight.com" },
    ]);
  });

  it("knows which pages live inside the app", () => {
    expect(isAppRoute("/app")).toBe(true);
    expect(isAppRoute("/app/links")).toBe(true);
    expect(isAppRoute("/apps")).toBe(false);
    expect(isAppRoute("/")).toBe(false);
    expect(isAppRoute("/dashboard/agents/x")).toBe(false);
  });

  it("sends old dashboard links to their new pages", () => {
    expect(legacyDashboardHref(null)).toBe("/app");
    expect(legacyDashboardHref("links")).toBe("/app/links");
    expect(legacyDashboardHref("sales")).toBe("/app/sales");
    expect(legacyDashboardHref("withdrawals")).toBe("/app/withdrawals");
    expect(legacyDashboardHref("nonsense")).toBe("/app");
  });
});

describe("greeting", () => {
  it("greets by time of day, with the shop name when there is one", () => {
    expect(greeting(8, "Amina")).toBe("Good morning, Amina");
    expect(greeting(13, "Amina")).toBe("Good afternoon, Amina");
    expect(greeting(19, null)).toBe("Good evening");
    expect(greeting(2, null)).toBe("Good evening");
  });
});

describe("onboardingSteps", () => {
  it("ticks off each step from what the seller has done", () => {
    const steps = onboardingSteps({
      hasName: true,
      links: 1,
      sales: 0,
      usdcReady: false,
    });
    expect(steps.map((s) => [s.id, s.done])).toEqual([
      ["name", true],
      ["link", true],
      ["share", false],
      ["usdc", false],
    ]);
    expect(steps.find((s) => s.id === "link")?.href).toBe("/app/new");
  });

  it("is finished once every step is done", () => {
    const steps = onboardingSteps({
      hasName: true,
      links: 2,
      sales: 3,
      usdcReady: true,
    });
    expect(steps.every((s) => s.done)).toBe(true);
  });
});
