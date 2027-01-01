import { describe, expect, it } from "vitest";
import { embedSnippet, serviceOrigin } from "../embedSnippet";

describe("embedSnippet", () => {
  it("points the script at the link service and names the link", () => {
    const s = embedSnippet({
      id: "AbC123",
      url: "https://pay.example.com/p/AbC123",
    });
    expect(s).toContain(
      '<script src="https://pay.example.com/embed.js" data-link="AbC123" async></script>',
    );
    expect(s).toContain("<div data-paylight>");
  });

  it("keeps a local service's port", () => {
    expect(serviceOrigin("http://localhost:8080/p/x")).toBe(
      "http://localhost:8080",
    );
  });
});
