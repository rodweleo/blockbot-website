import { describe, expect, it } from "vitest";
import { Account, Keypair, TransactionBuilder } from "@stellar/stellar-sdk";
import { NETWORK_PASSPHRASES } from "../stellarWallet";
import { USDC_ISSUERS, buildUsdcTrustlineXdr } from "../trustline";

describe("buildUsdcTrustlineXdr", () => {
  const address = Keypair.random().publicKey();

  it("adds a USDC trustline from the real issuer, nothing else", () => {
    const xdr = buildUsdcTrustlineXdr(new Account(address, "41"), "testnet");
    const tx = TransactionBuilder.fromXDR(xdr, NETWORK_PASSPHRASES.testnet);
    expect(tx.networkPassphrase).toBe(NETWORK_PASSPHRASES.testnet);
    expect("source" in tx && tx.source).toBe(address);
    expect(tx.operations).toHaveLength(1);
    const op = tx.operations[0];
    expect(op.type).toBe("changeTrust");
    if (op.type !== "changeTrust" || !("code" in op.line)) throw new Error();
    expect(op.line.code).toBe("USDC");
    expect(op.line.issuer).toBe(USDC_ISSUERS.testnet);
    expect(op.line.issuer).toBe(
      "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
    );
  });

  it("uses the mainnet issuer and passphrase on mainnet", () => {
    const xdr = buildUsdcTrustlineXdr(new Account(address, "1"), "mainnet");
    const tx = TransactionBuilder.fromXDR(xdr, NETWORK_PASSPHRASES.mainnet);
    const op = tx.operations[0];
    if (op.type !== "changeTrust" || !("code" in op.line)) throw new Error();
    expect(op.line.issuer).toBe(
      "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN",
    );
  });
});
