import { describe, expect, it, vi } from "vitest";
import { ApiError, createLinksApi } from "../linksApi";

function fakeFetch(status: number, body: unknown) {
  // Typed so tests can read mock.calls[n] as [url, init].
  return vi.fn(async (...args: [string, RequestInit?]) => {
    void args;
    return new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
}

describe("createLinksApi", () => {
  it("sends the session as a Bearer token", async () => {
    const fetchImpl = fakeFetch(200, {
      address: "G1",
      splitContract: "C1",
      network: "testnet",
    });
    const api = createLinksApi("https://api.test/", () => "tok", fetchImpl);
    await expect(api.me()).resolves.toMatchObject({ splitContract: "C1" });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.test/api/me");
    expect(new Headers(init?.headers).get("Authorization")).toBe("Bearer tok");
  });

  it("omits Authorization when signed out", async () => {
    const fetchImpl = fakeFetch(200, { message: "m", expiresAt: 1 });
    const api = createLinksApi("https://api.test", () => null, fetchImpl);
    await api.challenge("GABC");
    const [, init] = fetchImpl.mock.calls[0];
    expect(new Headers(init?.headers).get("Authorization")).toBeNull();
    expect(JSON.parse(String(init?.body))).toEqual({ address: "GABC" });
  });

  it("throws ApiError with the server's message and status", async () => {
    const api = createLinksApi(
      "https://api.test",
      () => "t",
      fakeFetch(400, { error: "Invalid price" }),
    );
    const err = await api
      .createLink({ kind: "text", text: "x", price: "0" })
      .catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 400, message: "Invalid price" });
  });

  it("keeps the server's error code", async () => {
    const api = createLinksApi(
      "https://api.test",
      () => "t",
      fakeFetch(409, { error: "Add USDC", code: "needs_trustline" }),
    );
    const err = await api.withdraw("USDC").catch((e) => e);
    expect(err).toMatchObject({ status: 409, code: "needs_trustline" });
  });

  it("gives a friendly message when the service is unreachable", async () => {
    const api = createLinksApi(
      "https://api.test",
      () => "t",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );
    const err = await api.listLinks().catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/reach/i);
  });

  it("sends files as multipart without a JSON content type", async () => {
    const fetchImpl = fakeFetch(201, { link: { id: "x" } });
    const api = createLinksApi("https://api.test", () => "t", fetchImpl);
    const file = new File(["%PDF"], "report.pdf", { type: "application/pdf" });
    await api.createLink({
      kind: "file",
      file,
      price: "2",
      title: "Report",
      accessSeconds: 3600,
    });
    const [, init] = fetchImpl.mock.calls[0];
    expect(init?.body).toBeInstanceOf(FormData);
    const form = init?.body as FormData;
    expect(form.get("kind")).toBe("file");
    expect(form.get("price")).toBe("2");
    expect(form.get("accessSeconds")).toBe("3600");
    expect((form.get("file") as File).name).toBe("report.pdf");
    expect(new Headers(init?.headers).get("Content-Type")).toBeNull();
  });

  it("setSellToAgents sends PATCH /api/links/:id with {sellToAgents}", async () => {
    const fetchImpl = fakeFetch(200, { link: { id: "a b", sellToAgents: true } });
    const api = createLinksApi("https://api.test", () => "t", fetchImpl);
    await expect(api.setSellToAgents("a b", true)).resolves.toMatchObject({
      sellToAgents: true,
    });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.test/api/links/a%20b");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ sellToAgents: true });
  });

  it("createLink sends sellToAgents for text (json) and file (form)", async () => {
    const fetchImpl = fakeFetch(201, { link: { id: "x" } });
    const api = createLinksApi("https://api.test", () => "t", fetchImpl);
    await api.createLink({
      kind: "text",
      text: "x",
      price: "1",
      sellToAgents: true,
    });
    await api.createLink({
      kind: "file",
      file: new File(["%PDF"], "r.pdf"),
      price: "1",
      sellToAgents: true,
    });
    const body = JSON.parse(String(fetchImpl.mock.calls[0][1]?.body));
    expect(body.sellToAgents).toBe(true);
    const form = fetchImpl.mock.calls[1][1]?.body as FormData;
    expect(form.get("sellToAgents")).toBe("true");
  });

  it("createLink keeps the store warning on the link it returns", async () => {
    const fetchImpl = fakeFetch(201, {
      link: { id: "x", sellToAgents: false },
      warning: "A store can have 500 products",
    });
    const api = createLinksApi("https://api.test", () => "t", fetchImpl);
    const expected = {
      id: "x",
      sellToAgents: false,
      warning: "A store can have 500 products",
    };
    await expect(
      api.createLink({ kind: "text", text: "x", price: "1", sellToAgents: true }),
    ).resolves.toEqual(expected);
    await expect(
      api.createLink({
        kind: "file",
        file: new File(["%PDF"], "r.pdf"),
        price: "1",
        sellToAgents: true,
      }),
    ).resolves.toEqual(expected);
  });

  it("updates the display name with PATCH /api/me", async () => {
    const fetchImpl = fakeFetch(200, { displayName: "Amina" });
    const api = createLinksApi("https://api.test", () => "t", fetchImpl);
    await expect(api.updateMe({ displayName: "Amina" })).resolves.toEqual({
      displayName: "Amina",
    });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.test/api/me");
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ displayName: "Amina" });
  });

  it("reads public stats without sending the session", async () => {
    const stats = {
      sellers: 1,
      links: 2,
      sales: 3,
      volume: { XLM: "1", USDC: "0" },
      network: "testnet",
      asOf: "2026-10-15T10:00:00.000Z",
    };
    const fetchImpl = fakeFetch(200, stats);
    const api = createLinksApi("https://api.test", () => "tok", fetchImpl);
    await expect(api.stats()).resolves.toEqual(stats);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.test/api/stats");
    expect(new Headers(init?.headers).get("Authorization")).toBeNull();
  });

  it("reads token prices without the session", async () => {
    const body = { XLM: "0.27", USDC: "1", asOf: "2026-10-15T10:00:00.000Z" };
    const fetchImpl = fakeFetch(200, body);
    const api = createLinksApi("https://api.test", () => "tok", fetchImpl);
    await expect(api.prices()).resolves.toEqual(body);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.test/api/prices");
    expect(new Headers(init?.headers).get("Authorization")).toBeNull();
  });

  it("withdraws everything in one call", async () => {
    const results = [
      { asset: "USDC", seller: "10.8", fee: "1.2", txHash: "e" },
      { asset: "XLM", seller: "0.9", fee: "0.1", txHash: "d" },
    ];
    const fetchImpl = fakeFetch(200, { results });
    const api = createLinksApi("https://api.test", () => "t", fetchImpl);
    await expect(api.withdrawAll()).resolves.toEqual(results);
    expect(JSON.parse(String(fetchImpl.mock.calls[0][1]?.body))).toEqual({
      asset: "ALL",
    });
  });

  it("deletes and withdraws", async () => {
    const del = fakeFetch(204, undefined);
    await createLinksApi("https://api.test", () => "t", del).deleteLink("abc");
    expect(del.mock.calls[0][0]).toBe("https://api.test/api/links/abc");
    expect(del.mock.calls[0][1]?.method).toBe("DELETE");

    const wd = fakeFetch(200, { seller: "0.9", fee: "0.1", txHash: "h" });
    const res = await createLinksApi(
      "https://api.test",
      () => "t",
      wd,
    ).withdraw("XLM");
    expect(res).toEqual({ seller: "0.9", fee: "0.1", txHash: "h" });
    expect(JSON.parse(String(wd.mock.calls[0][1]?.body))).toEqual({
      asset: "XLM",
    });
  });
});
