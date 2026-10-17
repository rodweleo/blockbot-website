import { describe, expect, it } from "vitest";
import {
  ACCOUNT_LINKS,
  FOOTER_GROUPS,
  NAV_LINKS,
} from "@/components/navigation/links";

describe("navigation", () => {
  it("leads with creators", () => {
    expect(NAV_LINKS).toEqual([
      { href: "/#how-it-works", label: "How it works" },
      { href: "/pay", label: "Pay a paytag" },
      { href: "/developers", label: "Developers" },
    ]);
  });

  it("groups the footer for creators and developers", () => {
    expect(FOOTER_GROUPS.map((g) => g.title)).toEqual([
      "Paylight",
      "Developers",
    ]);
    const hrefs = (i: number) => FOOTER_GROUPS[i].links.map((l) => l.href);
    expect(hrefs(0)).toEqual([
      "/app/new",
      "/pay",
      "/app/shop",
      "/app",
      "/#how-it-works",
    ]);
    expect(hrefs(1)).toEqual([
      "/developers",
      "/agents",
      "/docs",
      "https://github.com/rodweleo/blockbot",
    ]);
    expect(FOOTER_GROUPS[1].links.at(-1)?.external).toBe(true);
  });

  it("gives the shop menu its own links", () => {
    expect(ACCOUNT_LINKS).toEqual([
      { href: "/app", label: "Dashboard" },
      { href: "/app/shop", label: "My shop" },
    ]);
  });
});
