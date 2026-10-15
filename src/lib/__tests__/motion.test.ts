import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Motion rules from the animation review (Emil Kowalski's standards).

const css = () => fs.readFileSync("src/app/globals.css", "utf8");

/** The body of the first `@media (prefers-reduced-motion: reduce)` block. */
function reduceBlock(source: string): string {
  const start = source.search(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  if (start < 0) return "";
  let depth = 0;
  for (let i = source.indexOf("{", start); i < source.length; i++) {
    if (source[i] === "{") depth++;
    if (source[i] === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  return "";
}

describe("reduced motion", () => {
  it("is gentler, not zero: no blanket kill of every animation", () => {
    const block = reduceBlock(css());
    expect(block).not.toMatch(/animation:\s*none\s*!important/);
    expect(block).not.toMatch(/transition:\s*none\s*!important/);
  });

  it("keeps the hero as an opacity-only fade", () => {
    const source = css();
    expect(reduceBlock(source)).toMatch(/\.hero-reveal[^{]*\{[^}]*hero-fade/);
    const fade =
      source.match(/@keyframes hero-fade\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(fade).toMatch(/opacity:\s*0/);
    expect(fade).not.toMatch(/transform/);
  });
});

describe("shop menu", () => {
  it("grows from its button, and only fades with reduced motion", () => {
    const source = css();
    expect(source).toMatch(
      /\.menu-pop[^{]*\{[^}]*transform-origin:\s*var\(--radix-dropdown-menu-content-transform-origin\)/,
    );
    const pop =
      source.match(/@keyframes menu-pop\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(pop).toMatch(/scale\(0\.97\)/);
    expect(pop).not.toMatch(/scale\(0\)/);
    expect(reduceBlock(source)).toMatch(/\.menu-pop[^{]*\{[^}]*fade-in/);
  });
});

describe("withdraw sheet", () => {
  it("opens with a short fade and grow, and only fades with reduced motion", () => {
    const source = css();
    const pop =
      source.match(/@keyframes sheet-pop\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(pop).toMatch(/opacity:\s*0/);
    // `scale`, not `transform`, so it composes with the dialog's centring.
    expect(pop).toMatch(/scale:\s*0\.97/);
    expect(pop).not.toMatch(/transform/);
    expect(source).toMatch(
      /\.sheet-pop\[data-state="open"\]\s*\{\s*animation:\s*sheet-pop 200ms cubic-bezier\(0\.23, 1, 0\.32, 1\)/,
    );
    expect(reduceBlock(source)).toMatch(/\.sheet-pop[^{]*\{[^}]*fade-in/);
  });
});

describe("phone menu drawer", () => {
  it("slides in from its edge on the drawer curve, and fades with reduced motion", () => {
    const source = css();
    const slide =
      source.match(/@keyframes drawer-in-left\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
    expect(slide).toMatch(/translate:\s*-100% 0/);
    expect(source).toMatch(
      /\[data-slot="sheet-content"\]\[data-side="left"\]\[data-state="open"\]\s*\{\s*animation:\s*drawer-in-left 300ms cubic-bezier\(0\.32, 0\.72, 0, 1\)/,
    );
    expect(reduceBlock(source)).toMatch(
      /\[data-slot="sheet-content"\][^{]*\{[^}]*fade-in/,
    );
  });
});

describe("transitions", () => {
  const files = [
    "src/components/ui/button.tsx",
    "src/components/ui/tabs.tsx",
    "src/components/landing/HomeSections.tsx",
  ];

  it("name their properties instead of transition-all", () => {
    for (const f of files) {
      expect(fs.readFileSync(path.resolve(f), "utf8"), f).not.toMatch(
        /\btransition-all\b/,
      );
    }
  });

  it("press like the rest of Paylight: scale, not a 1px nudge", () => {
    const button = fs.readFileSync("src/components/ui/button.tsx", "utf8");
    expect(button).not.toMatch(/translate-y-px/);
    expect(button).toMatch(/active:[^"\s]*scale-\[0\.97\]/);
  });
});
