// Helpers for the seller's store pages.

/** "Amina's Prints!" -> "aminas-prints", for a store address or product code. */
export function slugify(text: string, max = 30): string {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, max)
    .replace(/^-+|-+$/g, "");
}

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * What a seller pastes into their site. A plain visible link, because many
 * crawlers and agents read the page source and never run scripts.
 */
export function storeSnippet(store: { name: string; url: string }): string {
  const url = escapeHtml(store.url);
  return [
    "<p>",
    `  Buying with an AI agent? It can search ${escapeHtml(store.name)}, pay and`,
    "  receive products here:",
    `  <a href="${url}">${url}</a>`,
    "</p>",
  ].join("\n");
}

/** One code per line, without blanks or repeats. */
export function splitCodes(text: string): string[] {
  return [
    ...new Set(
      text
        .split(/\r?\n/)
        .map((c) => c.trim())
        .filter(Boolean),
    ),
  ];
}
