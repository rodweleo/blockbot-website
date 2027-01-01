---
colors:
  warm-daylight: "#FFFBF0"
  deep-ink: "#13203F"
  sunlight: "#FFC93C"
  slate-muted: "#5A6478"
  paper-white: "#FFFFFF"
  sand-line: "#EFE6CF"
  ledger-green: "#145A32"
  ledger-green-wash: "#E6F6EC"
  signal-red: "#B42318"
  sun-halo: "#FFE9A8"
  sun-wash: "#FFF4D1"
typography:
  display:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontWeight: 800
    fontSize: "clamp(2.5rem, 6vw, 4.5rem)"
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'Bricolage Grotesque', system-ui, sans-serif"
    fontWeight: 800
    fontSize: "2rem"
    lineHeight: 1.1
  title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontWeight: 700
    fontSize: "1.125rem"
    lineHeight: 1.3
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontWeight: 400
    fontSize: "1rem"
    lineHeight: 1.5
  label:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontWeight: 600
    fontSize: "0.875rem"
    lineHeight: 1.4
rounded:
  highlight: "6px"
  input: "10px"
  card: "14px"
  pill: "999px"
components:
  button-primary:
    backgroundColor: "{colors.deep-ink}"
    textColor: "{colors.warm-daylight}"
    rounded: "{rounded.pill}"
    padding: "11px 18px"
  price-pill:
    backgroundColor: "{colors.sunlight}"
    textColor: "{colors.deep-ink}"
    rounded: "{rounded.pill}"
    padding: "2px 8px"
  card:
    backgroundColor: "{colors.paper-white}"
    rounded: "{rounded.card}"
---

# Design System: Paylight

## Overview

**Creative North Star: "Daylight."** Paylight feels like a sunny morning shopfront: bright, optimistic and open, with a deep navy that says the money is handled properly. It's bold where we persuade (the home page, `/developers`, the buyer page) and calm, exact and quiet where money moves (`/sell`, `/dashboard`).

Light only at launch (`color-scheme: light`).

**Anti-references:** neon green on black ("crypto developer tool"), cream with a terracotta serif, identical SaaS cards with soft grey shadows, `// SECTION` eyebrows, all-caps monospace labels.

## Colors

The tokens are shared with the link service. **`src/styles/daylight-tokens.json` here and `src/links/daylight-tokens.json` in the service repo must stay identical. Update both together.** Tests in each repo pin their own CSS to their own copy.

### Primary

- **Sunlight** (#FFC93C): the brand. **Fill only, never text.** Used for the highlight behind one headline word, price pills, the signature shadow, and the focus-ring halo (as Sun Halo #FFE9A8).

### Neutral

- **Warm Daylight** (#FFFBF0): page background.
- **Deep Ink** (#13203F): all primary text, primary buttons and money amounts. About 15:1 on Warm Daylight.
- **Slate Muted** (#5A6478): secondary text, at least 4.5:1 on Warm Daylight and Paper White.
- **Paper White** (#FFFFFF): cards and inputs.
- **Sand Line** (#EFE6CF): borders and dividers.
- **Sun Wash** (#FFF4D1): quiet tinted fills (code chips, muted backgrounds).

### Status

- **Ledger Green** (#145A32) on **Ledger Green Wash** (#E6F6EC): sales, success, "+ 1.80 USDC".
- **Signal Red** (#B42318): errors only.

### Named Rules

- **Sun is a fill, never a voice.** Yellow text fails contrast and reads as a warning.
- **Persuade gets the sun; operate gets the ink.** Operate pages use ink, white and line only.

## Typography

**Bricolage Grotesque** ExtraBold (800) for display and headlines. **Figtree** 400/600/700 for everything else. Both are loaded once, through `next/font/google`, as `--font-display` and `--font-sans`.

### Hierarchy

- **Display** (800, clamp 2.5–4.5rem, 1.02): the home and developers heroes only.
- **Headline** (800, 2rem, 1.1): section and page titles.
- **Title** (Figtree 700, 1.125rem): card and step titles.
- **Body** (Figtree 400, 1rem, 1.5): text, at most about 70ch per line.
- **Label** (Figtree 600, 0.875rem, sentence case): form labels and small headings. Never all caps.

### Named Rules

- **Money lines up.** Amounts use `font-variant-numeric: tabular-nums`.
- **Monospace only for machine strings:** links and wallet addresses (system monospace stack).

## Layout

- Container max-width is about 1200px, with a 16px gutter on phones and 24px or more on desktop.
- The home hero is two columns from `md` (headline left, step card right) and stacks below `md`.
- Everything works from 375px with no horizontal scroll.

## Elevation & Depth

Mostly flat with tonal layering: Paper White cards on Warm Daylight, separated by Sand Line borders.

### Shadow Vocabulary

- **Signature sun shadow** (`box-shadow: 6px 6px 0 #FFC93C`): **only** on the home hero step card and the buyer page's payment card.
  - The website paywall's pay box (the snippet on a seller's own site) is a buyer payment card too. It uses a smaller `4px 4px 0` so it sits quietly inside someone else's page.

## Shapes

- Pills (999px) for buttons, price chips and scrollbar thumbs.
- The sun highlight behind a headline word has 6px corners.
- Cards 14px, inputs 10px.
- Borders are 1px or 1.5px Sand Line, or Deep Ink on emphasised cards.

## Components

### Buttons

- **Primary:** a Deep Ink pill with Warm Daylight text, 11px × 18px padding, weight 700.
- **Secondary:** an underlined text link in Deep Ink.
- **Press:** scale to 0.97 for about 100ms. No hover animation beyond a colour shift.
- **Focus:** a 2px Deep Ink outline, offset 2px, with a 5px Sun Halo ring.

### Balance card ("Passbook")

- The one deep-ink surface on app pages: the dashboard balance. Ink background, `ink-muted` (#B9C2D6, ~9:1) secondary text, `ink-line` dividers, 20px corners and an ink-tinted lift `0 12px 28px rgba(19,32,63,.18)`.
- **The deliberate exception to "operate gets the ink":** money is the hero here, so its one Withdraw button is a Sunlight pill.
- It shows "Your balance" as ≈ dollars (live XLM price; hidden if unknown), a share bar by dollar value in the token colours (USDC #3E73C4, XLM Warm Daylight), and one row per token with its real logo (cryptocurrency-icons, CC0).
- Withdraw opens a centred sheet: choose (Everything / per currency), review (balance, fee, you receive, to), then Withdrawn with transaction links. It pays out the whole balance of what you pick.

### Menus

The shop menu grows from its button (`--radix-dropdown-menu-content-transform-origin`, 150ms) with an ink-tinted lift `0 8px 24px rgba(19,32,63,.12)`.

### Cards / Containers

Paper White, 14px corners, a Sand Line border, no soft grey shadows.

### Inputs

Paper White, 10px corners, a Sand Line border that turns Deep Ink on focus. Placeholders read as examples ("e.g. Grandma's chili recipe").

### Tabs

Sentence-case labels with count badges, no scrollbar (`overflow-x-auto overflow-y-hidden`).

## Do's and Don'ts

- **Do** keep one orchestrated motion moment: the home hero steps fill in, then the sale notification enters. The final state is the default render. Motion is `opacity`/`transform` only, with the strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)`. Transitions name their properties (never `transition-all`). Press feedback is `scale(0.97)` over 160ms everywhere. Under `prefers-reduced-motion: reduce`, movement goes but fades and loading spinners stay: the hero becomes a 200ms opacity fade.
- **Do** write sentence case and say what a button does.
- **Don't** use marquees, blinking carets, pulse rings or per-section fade-ups.
- **Don't** use "→" suffixes, middle-dot meta strings as decoration, or `//` eyebrows.
- **Don't** show sample numbers as live data.
