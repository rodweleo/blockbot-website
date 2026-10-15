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
});
