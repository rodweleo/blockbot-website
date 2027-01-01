// Small, framework-free helpers around Stellar wallets.

import { readPublicEnv } from "./publicEnv";

export type StellarNetwork = "testnet" | "mainnet";

export const NETWORK_PASSPHRASES: Record<StellarNetwork, string> = {
  testnet: "Test SDF Network ; September 2015",
  mainnet: "Public Global Stellar Network ; September 2015",
};

export const APP_NETWORK: StellarNetwork =
  readPublicEnv("NEXT_PUBLIC_STELLAR_NETWORK") === "mainnet" ? "mainnet" : "testnet";

export const FREIGHTER_INSTALL_URL = "https://www.freighter.app/";

/** Wallets return a base64 string (current) or raw bytes (older Freighter). */
export function toBase64Signature(signed: unknown): string {
  if (typeof signed === "string" && signed.length > 0) return signed;
  let bytes: Uint8Array | undefined;
  if (signed instanceof Uint8Array) bytes = signed;
  else if (
    signed &&
    typeof signed === "object" &&
    Array.isArray((signed as { data?: unknown }).data)
  ) {
    bytes = Uint8Array.from((signed as { data: number[] }).data);
  }
  if (!bytes || bytes.length === 0) {
    throw new Error("The wallet did not return a signature");
  }
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function isExpectedNetwork(
  passphrase: string | undefined,
  expected: StellarNetwork,
): boolean {
  return passphrase === NETWORK_PASSPHRASES[expected];
}

export function explorerTxUrl(
  hash: string,
  network: StellarNetwork = APP_NETWORK,
) {
  const net = network === "mainnet" ? "public" : "testnet";
  return `https://stellar.expert/explorer/${net}/tx/${hash}`;
}

export function explorerAccountUrl(
  address: string,
  network: StellarNetwork = APP_NETWORK,
) {
  const net = network === "mainnet" ? "public" : "testnet";
  const kind = address.startsWith("C") ? "contract" : "account";
  return `https://stellar.expert/explorer/${net}/${kind}/${address}`;
}
