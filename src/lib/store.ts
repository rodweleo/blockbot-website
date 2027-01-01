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

/**
 * Website code for one product: details for search engines and agents, and a
 * visible link. The price is a copy, so it must be pasted again if it changes.
 */
export function productSnippet(
  store: { name: string; url: string },
  p: {
    sku: string;
    title: string;
    description: string;
    image: string | null;
    price: string;
    currency: string;
    available: number | null;
  },
): string {
  const url = `${store.url}/products/${encodeURIComponent(p.sku)}`;
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.title,
    sku: p.sku,
    url,
    ...(p.description ? { description: p.description } : {}),
    ...(p.image ? { image: p.image } : {}),
    offers: {
      "@type": "Offer",
      url,
      price: p.price,
      priceCurrency: p.currency,
      availability: `https://schema.org/${p.available === 0 ? "SoldOut" : "InStock"}`,
      seller: { "@type": "Organization", name: store.name },
    },
  };
  // "<" is escaped so no title can close the script tag.
  const json = JSON.stringify(data, null, 2).replace(/</g, "\\u003c");
  return [
    '<script type="application/ld+json">',
    json,
    "</script>",
    "<p>",
    `  Buying with an AI agent? Get ${escapeHtml(p.title)} here:`,
    `  <a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`,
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
