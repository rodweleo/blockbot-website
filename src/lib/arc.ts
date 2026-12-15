import { APP_NETWORK, type StellarNetwork } from "@/lib/stellarWallet";

// ─── Arc (Circle's network) ─────────────────────────────────────────────────
// Sellers link an Arc payout wallet by signing a message in a browser wallet
// such as MetaMask or Rabby. Signing is free and moves no money, and works
// whatever network the wallet is set to.

const EXPLORER: Record<StellarNetwork, string> = {
  testnet: "https://testnet.arcscan.app",
  mainnet: "https://arcscan.app",
};

export const arcTxUrl = (hash: string, network = APP_NETWORK) =>
  `${EXPLORER[network]}/tx/${hash}`;
export const arcAddressUrl = (address: string, network = APP_NETWORK) =>
  `${EXPLORER[network]}/address/${address}`;

/** Stellar hashes are plain hex; Arc's start with 0x. */
export const isArcTx = (hash: string) => /^0x[0-9a-f]{64}$/i.test(hash);

/** Explorer page for a payment or withdrawal, on whichever chain it was. */
export function txUrl(
  hash: string,
  stellarUrl: (h: string) => string,
): string | undefined {
  if (isArcTx(hash)) return arcTxUrl(hash);
  if (/^[0-9a-f]{64}$/i.test(hash)) return stellarUrl(hash);
  return undefined;
}

interface Eip1193 {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
}

export class ArcWalletError extends Error {
  constructor(
    message: string,
    public reason: "none" | "refused" | "failed",
  ) {
    super(message);
    this.name = "ArcWalletError";
  }
}

function provider(): Eip1193 {
  const eth = (globalThis as { ethereum?: Eip1193 }).ethereum;
  if (!eth?.request) throw new ArcWalletError("No wallet", "none");
  return eth;
}

const refused = (e: unknown) =>
  (e as { code?: number })?.code === 4001 ||
  /reject|denied|cancel/i.test(String((e as Error)?.message));

/** Asks the browser wallet which address to use. */
export async function pickArcAddress(): Promise<string> {
  try {
    const accounts = (await provider().request({
      method: "eth_requestAccounts",
    })) as string[];
    if (!accounts?.[0]) throw new ArcWalletError("No account", "failed");
    return accounts[0];
  } catch (e) {
    if (e instanceof ArcWalletError) throw e;
    throw new ArcWalletError(String(e), refused(e) ? "refused" : "failed");
  }
}

/** Signs Paylight's message with that address (personal_sign). */
export async function signWithArcWallet(
  address: string,
  message: string,
): Promise<string> {
  const hex =
    "0x" +
    Array.from(new TextEncoder().encode(message), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("");
  try {
    return (await provider().request({
      method: "personal_sign",
      params: [hex, address],
    })) as string;
  } catch (e) {
    throw new ArcWalletError(String(e), refused(e) ? "refused" : "failed");
  }
}
