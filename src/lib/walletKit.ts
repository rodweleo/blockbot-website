// Loads one Stellar Wallets Kit module on demand (browser only), so the site
// only downloads the wallet a seller picks.
import type { WalletId } from "./walletList";
import type { StellarNetwork } from "./stellarWallet";
import { readPublicEnv } from "./publicEnv";

/** The parts of the kit's ModuleInterface that Paylight uses. */
export interface WalletModule {
  productId: string;
  productName: string;
  isAvailable(): Promise<boolean>;
  getAddress(params?: { skipRequestAccess?: boolean }): Promise<{
    address: string;
  }>;
  signMessage(
    message: string,
    opts?: { networkPassphrase?: string; address?: string },
  ): Promise<{ signedMessage: string; signerAddress?: string }>;
  signTransaction(
    xdr: string,
    opts?: { networkPassphrase?: string; address?: string },
  ): Promise<{ signedTxXdr: string; signerAddress?: string }>;
  getNetwork(): Promise<{ network: string; networkPassphrase: string }>;
  disconnect?(): Promise<void>;
}

export const WALLETCONNECT_PROJECT_ID =
  readPublicEnv("NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID");

const cache = new Map<WalletId, Promise<WalletModule>>();

async function create(
  id: WalletId,
  network: StellarNetwork,
): Promise<WalletModule> {
  switch (id) {
    case "freighter": {
      const m = await import("@creit.tech/stellar-wallets-kit/modules/freighter");
      return new m.FreighterModule() as unknown as WalletModule;
    }
    case "xbull": {
      const m = await import("@creit.tech/stellar-wallets-kit/modules/xbull");
      return new m.xBullModule() as unknown as WalletModule;
    }
    case "lobstr": {
      const m = await import("@creit.tech/stellar-wallets-kit/modules/lobstr");
      return new m.LobstrModule() as unknown as WalletModule;
    }
    case "hana": {
      const m = await import("@creit.tech/stellar-wallets-kit/modules/hana");
      return new m.HanaModule() as unknown as WalletModule;
    }
    case "hot-wallet": {
      const m = await import("@creit.tech/stellar-wallets-kit/modules/hotwallet");
      return new m.HotWalletModule() as unknown as WalletModule;
    }
    case "wallet_connect": {
      if (!WALLETCONNECT_PROJECT_ID) {
        throw new Error("Phone wallets aren't set up on this site");
      }
      const m = await import(
        "@creit.tech/stellar-wallets-kit/modules/wallet-connect"
      );
      return new m.WalletConnectModule({
        projectId: WALLETCONNECT_PROJECT_ID,
        metadata: {
          name: "Paylight",
          description: "Get paid for anything you share",
          url: window.location.origin,
          icons: [`${window.location.origin}/favicon.ico`],
        },
        allowedChains: [
          network === "mainnet"
            ? m.WalletConnectTargetChain.PUBLIC
            : m.WalletConnectTargetChain.TESTNET,
        ],
      }) as unknown as WalletModule;
    }
  }
}

/** One instance per wallet for the page's lifetime (WalletConnect keeps a session). */
export function loadWallet(
  id: WalletId,
  network: StellarNetwork,
): Promise<WalletModule> {
  let p = cache.get(id);
  if (!p) {
    p = create(id, network);
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}
