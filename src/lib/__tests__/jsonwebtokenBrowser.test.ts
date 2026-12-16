import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

// The browser stand-in next.config.ts uses for `jsonwebtoken`.
const require = createRequire(import.meta.url);
const { decode } = require("../jsonwebtoken-browser.cjs") as {
  decode: (token: unknown, options?: { complete?: boolean }) => unknown;
};

const part = (v: unknown) =>
  Buffer.from(JSON.stringify(v))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

describe("jsonwebtoken browser stand-in", () => {
  const header = { alg: "RS256", typ: "JWT" };
  const payload = { nonce: "n-ü-1", sub: "x?>" };
  const token = `${part(header)}.${part(payload)}.sig`;

  it("decodes the payload, unpadded base64url and UTF-8 included", () => {
    expect(decode(token)).toEqual(payload);
  });

  it("returns header and payload with complete", () => {
    expect(decode(token, { complete: true })).toEqual({
      header,
      payload,
      signature: "sig",
    });
  });

  it("returns null for anything that isn't a token", () => {
    expect(decode("")).toBeNull();
    expect(decode("abc")).toBeNull();
    expect(decode("a.!!!.c")).toBeNull();
    expect(decode(undefined)).toBeNull();
  });
});
