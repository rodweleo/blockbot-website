// Site navigation. Creators first; developer tools live under "Developers".
// The seller app lives under /app with its own sidebar.

export interface NavLink {
  href: string;
  label: string;
  external?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/pay", label: "Pay a paytag" },
  { href: "/developers", label: "Developers" },
];

/**
 * The buyer's wallet (pay stores from an AI chat). Sits with the account
 * buttons on the right, apart from the seller links.
 */
export const WALLET_LINK: NavLink = { href: "/wallet", label: "Wallet" };

/** The seller app's sidebar. */
export const APP_NAV: NavLink[] = [
  { href: "/app", label: "Overview" },
  { href: "/app/links", label: "My links" },
  { href: "/app/products", label: "Products" },
  { href: "/app/orders", label: "Orders" },
  { href: "/app/sales", label: "Sales" },
  { href: "/app/withdrawals", label: "Withdrawals" },
  { href: "/app/shop", label: "My shop" },
  { href: "/app/developers", label: "Developers" },
];

/** The app sidebar footer's account menu (plus copy, Stellar, Disconnect). */
export const SIDEBAR_ACCOUNT_LINKS: NavLink[] = [
  { href: "/app/shop", label: "My shop" },
  { href: "/", label: "Back to Paylight.com" },
];

/** Inside the shop menu on the marketing site. */
export const ACCOUNT_LINKS: NavLink[] = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/shop", label: "My shop" },
];

export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Paylight",
    links: [
      { href: "/app/new", label: "Start selling" },
      { href: "/pay", label: "Pay a paytag" },
      { href: "/app/shop", label: "My shop" },
      { href: "/app", label: "Dashboard" },
      { href: "/#how-it-works", label: "How it works" },
    ],
  },
  {
    title: "Developers",
    links: [
      { href: "/developers", label: "CLI and API" },
      { href: "/agents", label: "AI agents" },
      { href: "/docs", label: "Docs" },
      {
        href: "https://github.com/rodweleo/blockbot",
        label: "GitHub",
        external: true,
      },
    ],
  },
];

/** Pages inside the seller app (they get the sidebar, not the site menu). */
export function isAppRoute(pathname: string): boolean {
  return pathname === "/app" || pathname.startsWith("/app/");
}

/** Where an old /dashboard?tab=… link should go now. */
export function legacyDashboardHref(tab: string | null | undefined): string {
  return tab === "links" || tab === "sales" || tab === "withdrawals"
    ? `/app/${tab}`
    : "/app";
}
