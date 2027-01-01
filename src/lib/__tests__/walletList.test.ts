import { describe, expect, it } from "vitest";
import { WALLETS, isCancel, walletErrorText, walletsFor } from "../walletList";

const ids = (ws: { id: string }[]) => ws.map((w) => w.id);

describe("walletsFor", () => {
  it("lets sellers sign in with any wallet that signs messages", () => {
    expect(ids(walletsFor("sign-in", { network: "testnet" }))).toEqual([
      "freighter",
      "xbull",
      "lobstr",
      "hana",
    ]);
  });

  it("adds HOT on mainnet and phone wallets with a project ID", () => {
    const all = ids(
      walletsFor("sign-in", {
        network: "mainnet",
        walletConnectProjectId: "p",
      }),
    );
    expect(all).toContain("hot-wallet");
    expect(all).toContain("wallet_connect");
  });

  it("only offers buyers wallets that can sign x402 payments", () => {
    for (const w of walletsFor("pay", {
      network: "mainnet",
      walletConnectProjectId: "p",
    })) {
      expect(w.signAuthEntry).toBe(true);
    }
    expect(WALLETS.find((w) => w.id === "xbull")?.signAuthEntry).toBe(false);
  });
});

describe("wallet errors", () => {
  it("reads the kit's plain-object errors and spots cancelling", () => {
    expect(walletErrorText({ code: -4, message: "User declined" })).toBe(
      "User declined",
    );
    expect(isCancel({ message: "User rejected the request" })).toBe(true);
    expect(isCancel({ message: "Account not funded" })).toBe(false);
  });
});
