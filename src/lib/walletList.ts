// Which Stellar wallets Paylight offers, and for what. A copy of the link
// service's web/walletList.ts (blockbot repo): update both together.
//
// Buyers pay over x402 `exact`, which needs `signAuthEntry`. Sellers sign in
// with SEP-53 `signMessage` and add USDC with `signTransaction`. Checked
// against @creit.tech/stellar-wallets-kit 2.7.1.

export type WalletId =
  | "freighter"
  | "hana"
  | "hot-wallet"
  | "xbull"
  | "lobstr"
  | "wallet_connect";

export type WalletPurpose = "pay" | "sign-in";

export interface WalletInfo {
  id: WalletId;
  name: string;
  /** Where people get it. */
  url: string;
  /** One plain line under the name in the picker. */
  hint: string;
  signAuthEntry: boolean;
  signMessage: boolean;
  /** Reports the network it is on (a check is only possible when true). */
  reportsNetwork: boolean;
  mainnetOnly?: boolean;
  /** Needs a WalletConnect project ID. */
  needsProjectId?: boolean;
}

export const WALLETS: readonly WalletInfo[] = [
  {
    id: "freighter",
    name: "Freighter",
    url: "https://www.freighter.app/",
    hint: "Free browser extension",
    signAuthEntry: true,
    signMessage: true,
    reportsNetwork: true,
  },
  {
    id: "xbull",
    name: "xBull",
    url: "https://xbull.app/",
    hint: "Works in your phone's browser too",
    signAuthEntry: false,
    signMessage: true,
    reportsNetwork: false,
  },
  {
    id: "lobstr",
    name: "LOBSTR",
    url: "https://lobstr.co/",
    hint: "Browser extension",
    signAuthEntry: false,
    signMessage: true,
    reportsNetwork: false,
  },
  {
    id: "hana",
    name: "Hana",
    url: "https://hanawallet.io/",
    hint: "Browser extension",
    signAuthEntry: true,
    signMessage: true,
    reportsNetwork: false,
  },
  {
    id: "hot-wallet",
    name: "HOT Wallet",
    url: "https://hot-labs.org/wallet",
    hint: "Web and Telegram wallet",
    signAuthEntry: true,
    signMessage: true,
    reportsNetwork: false,
    mainnetOnly: true,
  },
  {
    id: "wallet_connect",
    name: "Phone wallet",
    url: "https://www.freighter.app/",
    hint: "Scan a code with Freighter on your phone",
    signAuthEntry: true,
    signMessage: true,
    reportsNetwork: false,
    needsProjectId: true,
  },
];

/** The wallets to offer for a purpose, in the order to show them. */
export function walletsFor(
  purpose: WalletPurpose,
  opts: { network: "testnet" | "mainnet"; walletConnectProjectId?: string },
): WalletInfo[] {
  return WALLETS.filter(
    (w) =>
      (purpose === "pay" ? w.signAuthEntry : w.signMessage) &&
      (!w.mainnetOnly || opts.network === "mainnet") &&
      (!w.needsProjectId || !!opts.walletConnectProjectId),
  );
}

/** Kit errors are plain objects ({ code, message }), not Error instances. */
export function walletErrorText(e: unknown): string {
  if (!e) return "";
  if (typeof e === "string") return e;
  if (typeof e === "object" && "message" in e) {
    return String((e as { message: unknown }).message ?? "");
  }
  return String(e);
}

export function isCancel(e: unknown): boolean {
  return /declin|reject|denied|cancel|closed|user refused/i.test(
    walletErrorText(e),
  );
}
