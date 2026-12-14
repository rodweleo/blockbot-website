import { describe, expect, it, vi } from "vitest";
import { EXAMPLE_CSV, STORE_COPY } from "@/content/store";
import { APP_NAV } from "@/components/navigation/links";
import { ApiError, createLinksApi } from "@/lib/linksApi";
import { productSnippet, slugify, splitCodes, storeSnippet } from "@/lib/store";
import { expectPlainCopy } from "./copyRules.test";

const answer = (status: number, body: unknown) =>
  vi.fn(async (_url: string, _init?: RequestInit) =>
    new Response(JSON.stringify(body), { status }),
  );

describe("store helpers", () => {
  it("makes addresses and codes from names", () => {
    expect(slugify("Amina's Café & Prints!")).toBe("aminas-cafe-prints");
    expect(slugify("--")).toBe("");
    expect(slugify("a".repeat(29) + " b")).toBe("a".repeat(29));
    expect(splitCodes("A\r\n\n B \nA")).toEqual(["A", "B"]);
  });

  it("gives a plain, escaped link that works without scripts", () => {
    const html = storeSnippet({
      name: 'A <b>"shop"</b>',
      url: "https://pay.test/s/amina",
    });
    expect(html).toContain('<a href="https://pay.test/s/amina">');
    expect(html).not.toContain("<b>");
    expect(html).not.toContain("<script");
  });

  it("gives product markup that a title can't break out of", () => {
    const html = productSnippet(
      { name: "Amina", url: "https://pay.test/s/amina" },
      {
        sku: "a.1",
        title: "</script><b>Cards</b>",
        description: "",
        image: null,
        price: "250",
        currency: "KES",
        available: null,
      },
    );
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(html).not.toContain("<b>");
    const json = /ld\+json">([\s\S]*?)<\/script>/.exec(html)![1];
    expect(JSON.parse(json)).toMatchObject({
      name: "</script><b>Cards</b>",
      url: "https://pay.test/s/amina/products/a.1",
      offers: { price: "250", priceCurrency: "KES" },
    });
  });

  it("links to products and orders from the seller app", () => {
    expect(APP_NAV.map((n) => n.href)).toEqual(
      expect.arrayContaining(["/app/products", "/app/orders"]),
    );
  });

  it("speaks plainly", () => {
    expectPlainCopy(STORE_COPY);
    expect(STORE_COPY.website.note).toMatch(/won't pay by themselves/);
    expect(EXAMPLE_CSV.split("\n")[0]).toMatch(/^sku,title,/);
  });
});

describe("store api", () => {
  it("shows why a single product was refused", async () => {
    const api = createLinksApi(
      "http://x",
      () => "t",
      answer(400, {
        error: "None of the products could be saved",
        created: 0,
        updated: 0,
        errors: [{ row: 1, sku: "a", error: "The price is too high" }],
      }),
    );
    await expect(api.saveProduct({ sku: "a" })).rejects.toThrow(
      "The price is too high",
    );
  });

  it("returns the row errors when a whole import was refused", async () => {
    const errors = [{ row: 2, error: "The product needs a title" }];
    const api = createLinksApi(
      "http://x",
      () => "t",
      answer(400, { error: "None", created: 0, updated: 0, errors }),
    );
    const file = new File(["sku"], "a.csv");
    expect(await api.importProducts(file)).toEqual({
      created: 0,
      updated: 0,
      errors,
    });
  });

  it("still throws for other problems", async () => {
    const api = createLinksApi(
      "http://x",
      () => "t",
      answer(409, { error: "Set up your store first", code: "no_store" }),
    );
    const failed = api.importProducts(new File(["sku"], "a.csv"));
    await expect(failed).rejects.toBeInstanceOf(ApiError);
    await expect(failed).rejects.toMatchObject({ code: "no_store" });
  });
});
