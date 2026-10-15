// Let a seller's wallet receive USDC: one changeTrust operation, signed in
// Freighter. Without it, withdrawing USDC from the payment contract fails.

import {
  Account,
  Asset,
  BASE_FEE,
  Horizon,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";
import { signTransaction } from "@stellar/freighter-api";
import { NETWORK_PASSPHRASES, type StellarNetwork } from "./stellarWallet";

// Circle's USDC issuers (same as the blockbot service's constants).
export const USDC_ISSUERS: Record<StellarNetwork, string> = {
  testnet: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
  mainnet: "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
};

const HORIZON_URLS: Record<StellarNetwork, string> = {
  testnet: "https://horizon-testnet.stellar.org",
  mainnet: "https://horizon.stellar.org",
};

export function buildUsdcTrustlineXdr(
  account: Account,
  network: StellarNetwork,
): string {
  return new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASES[network],
  })
    .addOperation(
      Operation.changeTrust({
        asset: new Asset("USDC", USDC_ISSUERS[network]),
      }),
    )
    .setTimeout(180)
    .build()
    .toXDR();
}

function horizonError(e: unknown): string {
  const codes = (
    e as {
      response?: {
        data?: { extras?: { result_codes?: { operations?: string[] } } };
      };
    }
  )?.response?.data?.extras?.result_codes?.operations;
  if (codes?.includes("op_low_reserve")) {
    return "Your wallet needs at least 0.5 more XLM to hold USDC.";
  }
  return e instanceof Error && e.message
    ? e.message
    : "Couldn't add USDC to your wallet.";
}

/** Builds, signs in Freighter and submits. Returns the transaction hash. */
export async function addUsdcTrustline(
  address: string,
  network: StellarNetwork,
): Promise<string> {
  const horizon = new Horizon.Server(HORIZON_URLS[network]);
  let account: Account;
  try {
    const loaded = await horizon.loadAccount(address);
    account = new Account(address, loaded.sequence);
  } catch {
    throw new Error(
      "Your wallet isn't active on the network yet. Add some XLM to it first.",
    );
  }
  const signed = await signTransaction(
    buildUsdcTrustlineXdr(account, network),
    {
      address,
      networkPassphrase: NETWORK_PASSPHRASES[network],
    },
  );
  if (signed.error) {
    const msg = String(
      (signed.error as { message?: string }).message ?? signed.error,
    );
    throw new Error(
      /declin|reject|denied|cancel/i.test(msg)
        ? "You cancelled the request in Freighter."
        : msg,
    );
  }
  try {
    const res = await horizon.submitTransaction(
      TransactionBuilder.fromXDR(
        signed.signedTxXdr,
        NETWORK_PASSPHRASES[network],
      ),
    );
    return res.hash;
  } catch (e) {
    throw new Error(horizonError(e));
  }
}
