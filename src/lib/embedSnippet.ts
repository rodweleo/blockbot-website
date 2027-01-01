// The website paywall snippet a seller pastes into their page.

export const WEBSITE_PAYWALL_DOCS =
  "https://github.com/rodweleo/blockbot/blob/main/docs/WEBSITE_PAYWALL.md";

/** The link service's origin, from a link URL like https://pay.example/p/AbC. */
export function serviceOrigin(linkUrl: string): string {
  return new URL(linkUrl).origin;
}

export function embedSnippet(link: { id: string; url: string }): string {
  return [
    `<script src="${serviceOrigin(link.url)}/embed.js" data-link="${link.id}" async></script>`,
    "",
    "<div data-paylight>",
    "  The part readers pay for.",
    "</div>",
  ].join("\n");
}
