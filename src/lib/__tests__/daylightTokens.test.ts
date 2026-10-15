import fs from "node:fs";
import { describe, expect, it } from "vitest";
import tokens from "@/styles/daylight-tokens.json";

// WCAG 2.x contrast ratio between two #RRGGBB colours.
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("Daylight tokens", () => {
  it("keeps text contrast at AA", () => {
    expect(contrast(tokens.ink, tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokens.muted, tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokens.muted, tokens.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokens.ink, tokens.sun)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokens.err, tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(tokens.ok, tokens.okBg)).toBeGreaterThanOrEqual(4.5);
  });

  it("globals.css uses the shared token values", () => {
    const css = fs.readFileSync("src/app/globals.css", "utf8");
    const expected: Record<string, string> = {
      "--color-background": tokens.bg,
      "--color-foreground": tokens.ink,
      "--color-sun": tokens.sun,
      "--color-muted-foreground": tokens.muted,
      "--color-card": tokens.surface,
      "--color-border": tokens.line,
      "--color-ok": tokens.ok,
      "--color-ok-bg": tokens.okBg,
      "--color-destructive": tokens.err,
    };
    for (const [name, hex] of Object.entries(expected)) {
      expect(css).toMatch(new RegExp(`${name}:\\s*${hex};`, "i"));
    }
  });

  it("never uses the sun as a text colour, even on older pages", () => {
    const css = fs.readFileSync("src/app/globals.css", "utf8");
    // Unlayered, so it beats Tailwind's generated text-accent utility.
    const unlayered = css.replace(/@layer[^{]*\{[\s\S]*?\n\}/g, "");
    expect(unlayered).toMatch(
      /\.text-accent[^{]*\{\s*color:\s*var\(--color-ink\)/,
    );
  });

  it("drops the old broken and noisy styles", () => {
    const css = fs.readFileSync("src/app/globals.css", "utf8");
    expect(css).not.toMatch(/hsl\(var\(/);
    expect(css).not.toMatch(/@import url\(/);
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
    expect(css).toMatch(/color-scheme:\s*light/);
  });
});
