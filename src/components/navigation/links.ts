// Site navigation. Creators first; developer tools live under "Developers".

export interface NavLink {
  href: string;
  label: string;
  external?: boolean;
}

export const NAV_LINKS: NavLink[] = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/developers", label: "Developers" },
];

/** Inside the shop menu (the button next to "Start selling"). */
export const ACCOUNT_LINKS: NavLink[] = [
  { href: "/shop", label: "My shop" },
  { href: "/dashboard", label: "Dashboard" },
];

export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Paylight",
    links: [
      { href: "/sell", label: "Start selling" },
      { href: "/shop", label: "My shop" },
      { href: "/dashboard", label: "Dashboard" },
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
