import { describe, expect, it, vi } from "vitest";
import { createLinksApi } from "../linksApi";
import { API_KEYS_COPY } from "@/content/apiKeys";
import { APP_NAV } from "@/components/navigation/links";

function fakeFetch(status: number, body: unknown) {
  return vi.fn(async (...args: [string, RequestInit?]) => {
    void args;
    return new Response(body === undefined ? null : JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
}

describe("API keys client", () => {
  it("lists keys", async () => {
    const fetchImpl = fakeFetch(200, {
      keys: [{ id: "k1", name: "Laptop", prefix: "pl_test_AbCd" }],
    });
    const api = createLinksApi("https://api.test", () => "tok", fetchImpl);
    await expect(api.listKeys()).resolves.toHaveLength(1);
    expect(fetchImpl.mock.calls[0][0]).toBe("https://api.test/api/keys");
  });

  it("creates a key by name and returns it once", async () => {
    const fetchImpl = fakeFetch(201, {
      key: "pl_test_" + "a".repeat(32),
      info: { id: "k1", name: "Blog" },
    });
    const api = createLinksApi("https://api.test", () => "tok", fetchImpl);
    const r = await api.createKey("Blog");
    expect(r.key).toMatch(/^pl_test_/);
    const [, init] = fetchImpl.mock.calls[0];
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ name: "Blog" });
  });

  it("revokes with DELETE and an encoded id", async () => {
    const fetchImpl = fakeFetch(204, undefined);
    const api = createLinksApi("https://api.test", () => "tok", fetchImpl);
    await api.revokeKey("a/b");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.test/api/keys/a%2Fb");
    expect(init?.method).toBe("DELETE");
  });
});

describe("Developers page", () => {
  it("is in the seller app's menu", () => {
    expect(APP_NAV.map((l) => l.href)).toContain("/app/developers");
  });

  it("warns that a key is shown once and can be revoked", () => {
    expect(API_KEYS_COPY.newBody).toMatch(/won't see it again/);
    expect(API_KEYS_COPY.newBody).toMatch(/revoke/i);
    expect(API_KEYS_COPY.cliSteps[0]).toBe("npm install -g paylight");
  });
});
