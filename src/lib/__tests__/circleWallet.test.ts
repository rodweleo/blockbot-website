import { describe, expect, it, vi } from "vitest";
import {
  CIRCLE_MESSAGES,
  CircleWalletError,
  circleError,
  createCircleWallet,
  type SdkLike,
} from "../circleWallet";

type Callback = Parameters<SdkLike["execute"]>[1];

function fakeSdk(answer: (cb: Callback) => void) {
  const made: { appId: string }[] = [];
  const calls: string[] = [];
  class FakeSdk implements SdkLike {
    constructor(configs: { appSettings: { appId: string } }) {
      made.push(configs.appSettings);
    }
    setAppSettings(s: { appId: string }) {
      calls.push(`app:${s.appId}`);
    }
    setAuthentication(a: { userToken: string; encryptionKey: string }) {
      calls.push(`auth:${a.userToken}:${a.encryptionKey}`);
    }
    execute(id: string, cb: Callback) {
      calls.push(`execute:${id}`);
      answer(cb);
    }
  }
  return { FakeSdk, made, calls };
}

const input = {
  appId: "app-1",
  userToken: "ut",
  encryptionKey: "ek",
  challengeId: "ch-1",
};

describe("runChallenge", () => {
  it("loads Circle once, signs in, runs the challenge and returns the signature", async () => {
    const { FakeSdk, made, calls } = fakeSdk((cb) =>
      cb(undefined, {
        type: "SIGN_TYPEDDATA",
        status: "COMPLETE",
        data: { signature: "0xsig" },
      }),
    );
    const load = vi.fn(async () => FakeSdk);
    const { runChallenge } = createCircleWallet(load);

    await expect(runChallenge(input)).resolves.toEqual({
      type: "SIGN_TYPEDDATA",
      status: "COMPLETE",
      signature: "0xsig",
    });
    await runChallenge({ ...input, challengeId: "ch-2" });

    expect(load).toHaveBeenCalledTimes(1);
    expect(made).toEqual([{ appId: "app-1" }]);
    expect(calls).toEqual([
      "auth:ut:ek",
      "execute:ch-1",
      "auth:ut:ek",
      "execute:ch-2",
    ]);
  });

  it("has no signature for wallet set-up", async () => {
    const { FakeSdk } = fakeSdk((cb) =>
      cb(undefined, { type: "INITIALIZE", status: "IN_PROGRESS" }),
    );
    const { runChallenge } = createCircleWallet(async () => FakeSdk);
    const r = await runChallenge(input);
    expect(r).toEqual({ type: "INITIALIZE", status: "IN_PROGRESS" });
  });

  it("switches app settings when the app id changes", async () => {
    const { FakeSdk, calls } = fakeSdk((cb) =>
      cb(undefined, { type: "INITIALIZE", status: "COMPLETE" }),
    );
    const { runChallenge } = createCircleWallet(async () => FakeSdk);
    await runChallenge(input);
    await runChallenge({ ...input, appId: "app-2" });
    expect(calls).toContain("app:app-2");
  });

  it.each([
    [155701, "cancelled"],
    [155119, "pin_locked"],
    [155112, "wrong_pin"],
    [155104, "expired"],
    [155706, "network"],
    [155702, "window"],
    [999999, "failed"],
  ] as const)("explains Circle error %i as %s", async (code, reason) => {
    const { FakeSdk } = fakeSdk((cb) =>
      cb({ code, message: "raw" }, undefined),
    );
    const { runChallenge } = createCircleWallet(async () => FakeSdk);
    const err = await runChallenge(input).catch((e) => e);
    expect(err).toBeInstanceOf(CircleWalletError);
    expect(err).toMatchObject({ reason, code });
    expect(err.message).toBe(CIRCLE_MESSAGES[reason]);
  });

  it("treats a failed or expired result as an error", async () => {
    const failed = fakeSdk((cb) =>
      cb(undefined, { type: "SIGN_TYPEDDATA", status: "FAILED" }),
    );
    const a = createCircleWallet(async () => failed.FakeSdk);
    await expect(a.runChallenge(input)).rejects.toMatchObject({
      reason: "failed",
    });
    const expired = fakeSdk((cb) =>
      cb(undefined, { type: "SIGN_TYPEDDATA", status: "EXPIRED" }),
    );
    const b = createCircleWallet(async () => expired.FakeSdk);
    await expect(b.runChallenge(input)).rejects.toMatchObject({
      reason: "expired",
    });
  });

  it("says so when Circle's library can't load", async () => {
    const { runChallenge } = createCircleWallet(async () => {
      throw new Error("chunk failed");
    });
    await expect(runChallenge(input)).rejects.toMatchObject({
      reason: "network",
    });
  });

  it("turns a throw inside execute into a friendly error", async () => {
    const { FakeSdk } = fakeSdk(() => {
      throw { code: 155701 };
    });
    const { runChallenge } = createCircleWallet(async () => FakeSdk);
    await expect(runChallenge(input)).rejects.toMatchObject({
      reason: "cancelled",
    });
  });
});

describe("circleError", () => {
  it("keeps a CircleWalletError as it is", () => {
    const e = new CircleWalletError("x", "wrong_pin", 1);
    expect(circleError(e)).toBe(e);
  });

  it("accepts codes sent as strings", () => {
    expect(circleError({ code: "155119" }).reason).toBe("pin_locked");
  });
});
