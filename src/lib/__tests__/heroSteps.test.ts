import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { HERO_STEP_DELAYS_MS } from "@/components/landing/heroTiming";

describe("hero sequence", () => {
  it("plays three steps then the sale, in order, within 2.4s", () => {
    expect(HERO_STEP_DELAYS_MS).toHaveLength(4);
    for (let i = 1; i < HERO_STEP_DELAYS_MS.length; i++) {
      expect(HERO_STEP_DELAYS_MS[i]).toBeGreaterThan(
        HERO_STEP_DELAYS_MS[i - 1],
      );
    }
    expect(HERO_STEP_DELAYS_MS.at(-1)).toBeLessThanOrEqual(2400);
  });

  it("renders the finished card when animation is off", () => {
    const css = fs.readFileSync("src/app/globals.css", "utf8");
    // The base rule must not hide anything; only the keyframes start hidden.
    const base = css.match(/\.hero-reveal\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(base).not.toMatch(/opacity:\s*0/);
    expect(css).toMatch(/@keyframes hero-reveal/);
    // The animation only runs when the visitor allows motion.
    expect(css).toMatch(
      /prefers-reduced-motion:\s*no-preference\)\s*\{[^@]*\.hero-reveal/,
    );
  });
});
