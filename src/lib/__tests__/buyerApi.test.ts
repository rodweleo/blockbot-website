import { describe, expect, it, vi } from "vitest";
import { ApiError, createBuyerApi, isWalletsOff } from "../buyerApi";

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async (...args: [string, RequestInit?]) => {
    void args;
    return new Response(
      body === undefined || status === 204 ? null : JSON.stringify(body),
      { status, headers: { "Content-Type": "application/json" } },
    );
  });
}

const call = (f: ReturnType<typeof fakeFetch>, n = 0) => {
  const [url, init] = f.mock.calls[n];
  return {
    url,
    method: init?.method,
    auth: new Headers(init?.headers).get("Authorization"),
    json: init?.body ? JSON.parse(String(init.body)) : undefined,
  };
};

describe("createBuyerApi", () => {
  it("sends the buyer session as a Bearer token", async () => {
    const f = fakeFetch(200, {
      id: "byr_1",
      email: "a@b.co",
      wallet: null,
      limits: { perPurchase: "5", perDay: "20", spentToday: "0", leftToday: "20" },
    });
    const api = createBuyerApi("https://api.test/", () => "buyer-tok", f);
    await expect(api.me()).resolves.toMatchObject({ id: "byr_1" });
    expect(call(f)).toMatchObject({
      url: "https://api.test/api/buyer/me",
      method: "GET",
      auth: "Bearer buyer-tok",
    });
  });

  it("never sends a session when asking for or checking a code", async () => {
    const f = fakeFetch(204, undefined);
    const api = createBuyerApi("https://api.test", () => "tok", f);
    await expect(api.requestCode("a@b.co")).resolves.toBeUndefined();
    expect(call(f)).toMatchObject({
      url: "https://api.test/api/buyer/auth/email",
      method: "POST",
      auth: null,
      json: { email: "a@b.co" },
    });

    const v = fakeFetch(200, {
      token: "t",
      expiresAt: "2026-12-17T00:00:00Z",
      buyer: { id: "byr_1", email: "a@b.co" },
    });
    const api2 = createBuyerApi("https://api.test", () => "tok", v);
    await api2.verifyCode("a@b.co", "123456");
    expect(call(v)).toMatchObject({
      url: "https://api.test/api/buyer/auth/verify",
      auth: null,
      json: { email: "a@b.co", code: "123456" },
    });
  });

  it("uses the contract's routes and methods", async () => {
    const f = fakeFetch(200, {});
    const api = createBuyerApi("https://api.test", () => "t", f);
    await api.createWallet();
    await api.wallet();
    await api.setLimits({ perPurchase: "5", perDay: "20" });
    await api.approval("apv_a/b");
    await api.startApproval("apv_1");
    await api.finishApproval("apv_1", "0xsig");
    await api.refuseApproval("apv_1");
    await api.disconnect("client 1");
    await api.oauthRequest("req1");
    await api.answerOauthRequest("req1", true);
    const seen = f.mock.calls.map((_, i) => {
      const c = call(f, i);
      return `${c.method} ${c.url.replace("https://api.test", "")}`;
    });
    expect(seen).toEqual([
      "POST /api/buyer/wallet",
      "GET /api/buyer/wallet",
      "PUT /api/buyer/limits",
      "GET /api/buyer/approvals/apv_a%2Fb",
      "POST /api/buyer/approvals/apv_1/start",
      "POST /api/buyer/approvals/apv_1/finish",
      "POST /api/buyer/approvals/apv_1/refuse",
      "DELETE /api/buyer/connections/client%201",
      "GET /api/buyer/oauth/request/req1",
      "POST /api/buyer/oauth/request/req1",
    ]);
    expect(call(f, 2).json).toEqual({ perPurchase: "5", perDay: "20" });
    expect(call(f, 5).json).toEqual({ signature: "0xsig" });
    expect(call(f, 9).json).toEqual({ approve: true });
    // No session leaks to anything but the buyer API: every call had it.
    expect(f.mock.calls.every((_, i) => call(f, i).auth === "Bearer t")).toBe(
      true,
    );
  });

  it("reads lists bare, as the contract says, or wrapped", async () => {
    const row = { approvalId: "apv_1", status: "paid" };
    const bare = createBuyerApi("https://x", () => "t", fakeFetch(200, [row]));
    await expect(bare.purchases()).resolves.toEqual([row]);
    const wrapped = createBuyerApi(
      "https://x",
      () => "t",
      fakeFetch(200, { connections: [{ clientId: "c" }] }),
    );
    await expect(wrapped.connections()).resolves.toEqual([{ clientId: "c" }]);
  });

  it("throws ApiError with the service's message, status and code", async () => {
    const api = createBuyerApi(
      "https://x",
      () => "t",
      fakeFetch(409, { error: "You already have a wallet", code: "wallet_exists" }),
    );
    const err = await api.createWallet().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({
      status: 409,
      code: "wallet_exists",
      message: "You already have a wallet",
    });
  });

  it("recognises buyer wallets being off", async () => {
    const api = createBuyerApi(
      "https://x",
      () => "t",
      fakeFetch(404, { error: "Not found", code: "buyer_wallets_off" }),
    );
    const err = await api.me().catch((e) => e);
    expect(isWalletsOff(err)).toBe(true);
    expect(isWalletsOff(new ApiError("x", 404))).toBe(false);
  });

  it("says when Paylight can't be reached", async () => {
    const api = createBuyerApi("https://x", () => "t", async () => {
      throw new TypeError("fetch failed");
    });
    await expect(api.me()).rejects.toMatchObject({ status: 0 });
  });

  it("falls back to a status message when the body isn't JSON", async () => {
    const api = createBuyerApi(
      "https://x",
      () => null,
      async () => new Response("oops", { status: 502 }),
    );
    await expect(api.wallet()).rejects.toMatchObject({
      status: 502,
      message: "Request failed (502)",
    });
  });
});
