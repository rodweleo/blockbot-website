import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ArcWalletError,
  isArcTx,
  pickArcAddress,
  signWithArcWallet,
  txUrl,
} from "../arc";

const stellarUrl = (h: string) => `stellar:${h}`;

afterEach(() => {
  delete (globalThis as { ethereum?: unknown }).ethereum;
});

describe("transaction links", () => {
  it("send each transaction to its own chain's explorer", () => {
    const stellar = "ab".repeat(32);
    const arc = "0x" + "cd".repeat(32);
    expect(isArcTx(arc)).toBe(true);
    expect(isArcTx(stellar)).toBe(false);
    expect(txUrl(stellar, stellarUrl)).toBe(`stellar:${stellar}`);
    expect(txUrl(arc, stellarUrl)).toBe(
      `https://testnet.arcscan.app/tx/${arc}`,
    );
    // A payment whose transaction wasn't found has nothing to link to.
    expect(txUrl("eip155:5042002:0xabc:0xdef", stellarUrl)).toBeUndefined();
  });
});

describe("Arc wallet in the browser", () => {
  it("says so when there's no wallet", async () => {
    await expect(pickArcAddress()).rejects.toMatchObject({ reason: "none" });
  });

  it("signs the exact message, hex-encoded, with the chosen address", async () => {
    const request = vi.fn(async ({ method }: { method: string }) =>
      method === "eth_requestAccounts" ? ["0xAbC"] : "0xsig",
    );
    (globalThis as { ethereum?: unknown }).ethereum = { request };
    const address = await pickArcAddress();
    expect(await signWithArcWallet(address, "Hi ✓")).toBe("0xsig");
    expect(request).toHaveBeenLastCalledWith({
      method: "personal_sign",
      params: ["0x486920e29c93", "0xAbC"],
    });
  });

  it("tells a refusal apart from a failure", async () => {
    (globalThis as { ethereum?: unknown }).ethereum = {
      request: async () => {
        throw Object.assign(new Error("User rejected the request."), {
          code: 4001,
        });
      },
    };
    const e = await signWithArcWallet("0xabc", "m").catch((x) => x);
    expect(e).toBeInstanceOf(ArcWalletError);
    expect(e.reason).toBe("refused");
  });
});
