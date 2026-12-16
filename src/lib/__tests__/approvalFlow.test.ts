import { describe, expect, it, vi } from "vitest";
import { approveAndPay, createWallet, failedText, payErrorText } from "../approvalFlow";
import { ApiError } from "../buyerApi";
import { CircleWalletError, type ChallengeInput } from "../circleWallet";

const challenge: ChallengeInput = {
  appId: "app",
  userToken: "ut",
  encryptionKey: "ek",
  challengeId: "ch",
};

function setup(over: {
  start?: () => Promise<ChallengeInput>;
  run?: () => Promise<{ type: string; status: string; signature?: string }>;
  finish?: () => Promise<unknown>;
} = {}) {
  const order: string[] = [];
  const api = {
    startApproval: vi.fn(async (id: string) => {
      order.push(`start:${id}`);
      return over.start ? over.start() : challenge;
    }),
    finishApproval: vi.fn(async (id: string, sig: string) => {
      order.push(`finish:${id}:${sig}`);
      return (over.finish
        ? over.finish()
        : {
            status: "paid",
            paidTx: "0xtx",
            explorerUrl: "https://testnet.arcscan.app/tx/0xtx",
            orderId: "ord_1",
          }) as never;
    }),
  };
  const runChallenge = vi.fn(async (input: ChallengeInput) => {
    order.push(`pin:${input.challengeId}`);
    return over.run
      ? over.run()
      : { type: "SIGN_TYPEDDATA", status: "COMPLETE", signature: "0xsig" };
  });
  const steps: string[] = [];
  const onStep = (s: string) => steps.push(s);
  return { api, runChallenge, order, steps, onStep };
}

describe("approveAndPay", () => {
  it("starts, asks for the PIN, then finishes with the signature, in that order", async () => {
    const t = setup();
    const r = await approveAndPay("apv_1", t);
    expect(r).toEqual({
      status: "paid",
      paidTx: "0xtx",
      explorerUrl: "https://testnet.arcscan.app/tx/0xtx",
      orderId: "ord_1",
    });
    expect(t.order).toEqual(["start:apv_1", "pin:ch", "finish:apv_1:0xsig"]);
    expect(t.steps).toEqual(["starting", "pin", "finishing"]);
    expect(t.runChallenge).toHaveBeenCalledWith(challenge);
  });

  it("passes on a failed payment as the service reports it", async () => {
    const t = setup({
      finish: async () => ({ status: "failed", reason: "Not enough USDC" }),
    });
    await expect(approveAndPay("apv_1", t)).resolves.toEqual({
      status: "failed",
      reason: "Not enough USDC",
    });
  });

  it("never opens Circle's window when the service refuses to start", async () => {
    const t = setup({
      start: async () => {
        throw new ApiError("Over your limit", 409, "over_limit");
      },
    });
    await expect(approveAndPay("apv_1", t)).rejects.toMatchObject({
      code: "over_limit",
    });
    expect(t.runChallenge).not.toHaveBeenCalled();
    expect(t.api.finishApproval).not.toHaveBeenCalled();
  });

  it("never finishes when the person cancels in Circle's window", async () => {
    const t = setup({
      run: async () => {
        throw new CircleWalletError("closed", "cancelled", 155701);
      },
    });
    await expect(approveAndPay("apv_1", t)).rejects.toMatchObject({
      reason: "cancelled",
    });
    expect(t.api.finishApproval).not.toHaveBeenCalled();
  });

  it("never finishes without a signature", async () => {
    const t = setup({
      run: async () => ({ type: "SIGN_TYPEDDATA", status: "COMPLETE" }),
    });
    await expect(approveAndPay("apv_1", t)).rejects.toBeInstanceOf(
      CircleWalletError,
    );
    expect(t.api.finishApproval).not.toHaveBeenCalled();
  });

  it("passes on an error from finish", async () => {
    const t = setup({
      finish: async () => {
        throw new ApiError("Signature doesn't match", 400, "bad_signature");
      },
    });
    const err = await approveAndPay("apv_1", t).catch((e) => e);
    expect(err).toMatchObject({ status: 400, code: "bad_signature" });
    expect(payErrorText(err)).toBe("Signature doesn't match");
  });
});

describe("createWallet", () => {
  it("starts the wallet, then runs Circle's set-up", async () => {
    const api = { createWallet: vi.fn(async () => challenge) };
    const runChallenge = vi.fn(async () => ({
      type: "INITIALIZE",
      status: "IN_PROGRESS",
    }));
    await expect(createWallet({ api, runChallenge })).resolves.toBe(true);
    expect(runChallenge).toHaveBeenCalledWith(challenge);
  });

  it("does nothing when a wallet already exists", async () => {
    const api = {
      createWallet: vi.fn(async () => {
        throw new ApiError("exists", 409, "wallet_exists");
      }),
    };
    const runChallenge = vi.fn();
    await expect(createWallet({ api, runChallenge })).resolves.toBe(false);
    expect(runChallenge).not.toHaveBeenCalled();
  });

  it("passes on other errors", async () => {
    const api = {
      createWallet: vi.fn(async () => {
        throw new ApiError("off", 404, "buyer_wallets_off");
      }),
    };
    await expect(
      createWallet({ api, runChallenge: vi.fn() }),
    ).rejects.toMatchObject({ code: "buyer_wallets_off" });
  });
});

describe("payErrorText", () => {
  it("uses Circle's plain message, or a generic one", () => {
    expect(payErrorText(new CircleWalletError("Locked", "pin_locked"))).toBe(
      "Locked",
    );
    expect(payErrorText("weird")).toBe("Something went wrong. Try again.");
  });
});

describe("while the payment confirms", () => {
  const challenge = { appId: "a", userToken: "u", encryptionKey: "k", challengeId: "c" };
  const signed = async () => ({ type: "SIGN_TYPEDDATA", status: "COMPLETE", signature: "0xsig" });

  it("asks again with the same signature until it's paid", async () => {
    const paid = { status: "paid" as const, paidTx: "0x1", explorerUrl: "https://x", orderId: "o" };
    const finishApproval = vi
      .fn()
      .mockResolvedValueOnce({ status: "confirming" })
      .mockResolvedValueOnce({ status: "confirming" })
      .mockResolvedValue(paid);
    const sleep = vi.fn(async () => {});
    const r = await approveAndPay("apv_1", {
      api: { startApproval: vi.fn(async () => challenge), finishApproval },
      runChallenge: signed,
      sleep,
    });
    expect(r).toEqual(paid);
    expect(finishApproval).toHaveBeenCalledTimes(3);
    expect(finishApproval.mock.calls.every((c) => c[1] === "0xsig")).toBe(true);
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it("gives up after a few tries and says it's still confirming", async () => {
    const finishApproval = vi.fn(async () => ({ status: "confirming" as const }));
    const r = await approveAndPay("apv_1", {
      api: { startApproval: vi.fn(async () => challenge), finishApproval },
      runChallenge: signed,
      sleep: async () => {},
    });
    expect(r.status).toBe("confirming");
    expect(finishApproval).toHaveBeenCalledTimes(6);
  });
});

describe("failedText", () => {
  it("says known reasons in plain words and never shows a code", () => {
    expect(failedText("order_expired")).toMatch(/hold/);
    expect(failedText("some_new_code")).not.toMatch(/_/);
    expect(failedText(undefined)).not.toMatch(/_/);
  });
});