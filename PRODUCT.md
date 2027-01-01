# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: independent creators and educators selling digital things.** Writers, teachers, students, cooks, photographers and freelancers who have a file, a guide, notes, a template or a recipe worth paying for. Many have never sold anything online and may not own a crypto wallet yet. They arrive from a shared link or a friend's recommendation, often on a phone.
- **Secondary: website owners and writers** who want readers to pay for a page or a post. The website paywall itself is a later project; until then, they see it as "coming soon".
- **Tertiary: developers**, who sell API calls with the CLI, and **AI agents**, which pay for links over x402. They have their own area at `/developers`.
- **Buyers** are anyone with a link. They meet Paylight only on the buyer page (served by the link service, not this site).

## Product Purpose

Paylight lets anyone get paid for anything they share. A creator uploads a file, writes some text or links a web address, sets a price, and gets one link. People and AI agents pay that link to open it. Payments settle on Stellar in seconds. The creator keeps 90%, held in their own payment contract until they withdraw to their wallet.

Success means a first-time seller understands the offer within seconds of landing, creates a link without help, and sees their first sale.

## Positioning

One link, paid by people and by AI agents, settled on Stellar in seconds for a fraction of a cent. There's no account to create, because the wallet is the account. Earnings sit in a per-seller contract that sends 90% to the seller and 10% to Paylight, and nobody, including Paylight, can change that split.

## Operating Context

- Sellers: `/sell` (a three-step wizard) and `/dashboard` (My links, Sales, Withdrawals; withdraw USDC or XLM).
- Buyers: the link service's `/p/:id` page. They pay with the Freighter browser wallet; agents pay over x402.
- **Test mode:** everything currently runs on Stellar testnet, and no real money moves.

## Capabilities and Constraints

- Link kinds: file (up to 25 MB), text, web address/API.
- Prices in USDC or XLM. Access window from 1 hour to 30 days.
- Wallet: Freighter only for now (more wallets later). USDC needs a one-time "Turn on USDC" trustline.
- The platform fee is fixed at 10%.
- Optional seller display name, shown to buyers as "Sold by …".
- Not yet: paywalling your own website, other wallets, fiat on-ramps, dark theme, a designed logo.
- Code, packages and the CLI are still named `blockbot`. Only user-facing text says Paylight.

## Brand Commitments

- **Name:** Paylight. **Tagline:** "Get paid for anything you share."
- **Feel:** warm, encouraging, bold, energetic and trustworthy. Bold and warm where we persuade; calm and exact where money moves.
- **Voice:** plain verbs, sentence case, no hype. An action keeps its name through the flow ("Withdraw" leads to "Withdrawn"). Empty states invite action, and errors say what happened and how to fix it.
- **Glossary** (user-facing words):
  - payment contract → "your earnings, held safely on Stellar until you withdraw"
  - Freighter → "a Stellar wallet (we recommend Freighter, a free browser extension)"
  - USDC → "USDC (digital dollars)"; XLM → "XLM (Stellar's own currency)"
  - testnet → "Test mode: no real money moves"
  - addresses → "Your wallet: GDWC…JNZQ"
  - x402, CLI and agents appear only on `/developers` and in docs.

## Evidence on Hand

- Real testnet sales exist (two 0.5 XLM sales and one 0.9 XLM withdrawal on 2026-10-15), but there are no customers, testimonials or press yet. Don't invent any.
- Public totals come only from the link service's `GET /api/stats`. Never show sample numbers as live.

## Product Principles

1. A first-time seller should never meet a crypto term they need to look up.
2. Money is shown exactly, with nothing rounded away, and every payout links to its transaction.
3. Honest about test mode and about what's not built yet.
4. People and AI agents are equal buyers. The same link works for both.

## Accessibility & Inclusion

WCAG 2.2 AA: text contrast at least 4.5:1, visible keyboard focus, everything usable from 375px wide, and no movement under `prefers-reduced-motion` (gentle fades and loading spinners stay). Many users are on phones and slow connections.
