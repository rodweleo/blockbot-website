// Client for the blockbot hosted link service (/api). See the service's
// docs/HOSTED.md for the routes.

import { readPublicEnv } from "./publicEnv";

export type Asset = "XLM" | "USDC";
/**
 * "page": a page on the seller's own website (website paywall).
 * "payment": a request for money (a fare, a tip); the payer gets a receipt.
 */
export type LinkKind = "file" | "text" | "url" | "page" | "payment";

export interface SellerLink {
  id: string;
  title: string;
  description?: string;
  /** Text links: free opening shown before paying. */
  preview?: string;
  /** Payment links: the payer chooses the amount; price is the minimum. */
  openAmount?: boolean;
  /** Payment links: the paytag and its public address (/t/<tag>). */
  tag?: string;
  tagUrl?: string;
  kind: LinkKind;
  text?: string;
  upstream?: string;
  /** Page links: the seller's page the snippet unlocks. */
  page?: string;
  fileName?: string;
  mimeType: string;
  price: string;
  asset: Asset;
  accessSeconds: number;
  createdAt: string;
  url: string;
  /** Also sold as a product in the seller's store, for AI agents. */
  sellToAgents: boolean;
  /** The store address, when sellToAgents is on. */
  storeUrl?: string;
  /** Created, but couldn't be put in the store (why). */
  warning?: string;
}

export interface SellerPayment {
  txHash: string;
  linkId: string;
  linkTitle?: string;
  payer: string;
  amount: string;
  asset: Asset;
  chain?: Chain;
  createdAt: string;
}

export interface SellerMe {
  address: string;
  /** Where sales are held; null until the seller's first link. */
  splitContract: string | null;
  network: string;
  /** Shown to buyers as "Sold by …"; null when not set. */
  displayName: string | null;
}

/** Public totals from GET /api/stats (no per-seller data). */
export interface PublicStats {
  sellers: number;
  links: number;
  sales: number;
  volume: Record<Asset, string>;
  network: string;
  asOf: string;
}

/** Dollars per token from GET /api/prices (display only); null if unknown. */
export interface TokenPrices {
  XLM: string | null;
  USDC: string;
  /** Kenyan shillings per dollar, for "≈ KES" values; null if unknown. */
  kesPerUsd?: string | null;
  asOf: string;
}

/** One currency paid out by a withdrawal. */
export interface WithdrawalResult {
  asset: Asset;
  seller: string;
  fee: string;
  txHash: string;
}

export interface SellerWithdrawal {
  txHash: string;
  asset: Asset;
  /** Sent to the seller's wallet. */
  toSeller: string;
  /** blockbot's fee. */
  fee: string;
  chain?: Chain;
  createdAt: string;
}

/** Where a payment or withdrawal happened. Missing means Stellar. */
export type Chain = "stellar" | "arc";

/** A payout wallet on Arc, with the USDC its payment contract holds. */
export interface ArcWallet {
  wallet: string;
  split: string;
  /** New sales go to the active one. */
  active: boolean;
  createdAt: string;
  available: string;
}

export interface ArcAccount {
  network: string;
  name: string;
  explorer: string;
  wallets: ArcWallet[];
}

export interface ArcWithdrawal {
  wallet: string;
  split: string;
  seller: string;
  fee: string;
  txHash: string;
  explorerUrl: string;
}

/** A seller API key as listed (never the key itself). */
export interface ApiKeyInfo {
  id: string;
  name: string;
  /** First characters, e.g. "pl_test_AbCd". */
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
}

export interface Earnings {
  /** null until the seller's first link. */
  splitContract: string | null;
  available: Record<Asset, string> | null;
  /** Can the wallet receive each asset? null: couldn't check right now. */
  canReceive?: Record<Asset, boolean | null>;
  totals: { XLM: string; USDC: string; count: number };
  payments: SellerPayment[];
  withdrawals?: SellerWithdrawal[];
}

export type CreateLinkInput = {
  price: string;
  asset?: Asset;
  title?: string;
  description?: string;
  accessSeconds?: number;
  /** Text and file links only. */
  sellToAgents?: boolean;
} & (
  | { kind: "text"; text: string; preview?: string }
  | { kind: "url"; url: string }
  | { kind: "page"; url: string }
  | { kind: "file"; file: File }
  | { kind: "payment"; openAmount?: boolean; tag?: string }
);

/** A shop AI agents can search and buy from. */
export interface SellerStore {
  slug: string;
  name: string;
  description: string | null;
  url: string;
  webhookUrl: string | null;
  createdAt: string;
  /** Found when agents search every Paylight store. */
  listed: boolean;
}

export type ProductCurrency = "USDC" | "KES" | "XLM";

export interface SellerProduct {
  sku: string;
  title: string;
  description: string;
  category: string;
  tags: string;
  url: string | null;
  image: string | null;
  price: string;
  currency: ProductCurrency;
  /** What buyers receive; null until something is added. */
  delivery: "code" | "text" | "file" | null;
  deliverText?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  stock: number | null;
  /** Left to sell now; null = no limit. */
  available: number | null;
  active: boolean;
  problem: "hidden" | "nothing_to_deliver" | "sold_out" | null;
  updatedAt: string;
  /** Set when the product comes from a link; change the link instead. */
  linkId?: string;
}

/** Fields left out stay as they are. */
export interface ProductInput {
  sku: string;
  title?: string;
  description?: string;
  category?: string;
  price?: string;
  currency?: ProductCurrency;
  stock?: number | null;
  active?: boolean;
  codes?: string[];
  deliver_text?: string;
}

export interface ImportResult {
  created: number;
  updated: number;
  errors: { row: number; sku?: string; error: string }[];
}

export interface StoreOrder {
  id: string;
  status: "held" | "paid" | "fulfilled" | "needs_attention";
  sku: string;
  title: string;
  quantity: number;
  unitPrice: { amount: string; currency: ProductCurrency };
  total: { amount: string; asset: Asset };
  createdAt: string;
  paidAt: string | null;
  payer: string | null;
  txHash: string | null;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    /** Machine-readable reason, e.g. "needs_trustline". */
    public code?: string,
    /** The whole answer, e.g. the rows an import refused. */
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const LINKS_API_URL = (
  readPublicEnv("NEXT_PUBLIC_LINKS_API_URL") || "http://localhost:8080"
).replace(/\/+$/, "");

/** POST /api/links sends the store warning beside the link, not in it. */
type Created = { link: SellerLink; warning?: string };
const withWarning = ({ link, warning }: Created): SellerLink =>
  warning ? { ...link, warning } : link;

export function createLinksApi(
  baseUrl: string,
  getToken: () => string | null,
  fetchImpl: (url: string, init?: RequestInit) => Promise<Response> = (
    url,
    init,
  ) => fetch(url, init),
) {
  const base = baseUrl.replace(/\/+$/, "");

  async function call<T>(
    path: string,
    init: {
      method?: string;
      json?: unknown;
      form?: FormData;
      /** false: a public route, never send the session. */
      auth?: boolean;
    } = {},
  ): Promise<T> {
    const headers = new Headers();
    const token = init.auth === false ? null : getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    let body: BodyInit | undefined;
    if (init.form) body = init.form;
    else if (init.json !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(init.json);
    }

    let res: Response;
    try {
      res = await fetchImpl(`${base}${path}`, {
        method: init.method ?? (body ? "POST" : "GET"),
        headers,
        body,
      });
    } catch {
      throw new ApiError(
        "Couldn't reach Paylight. Check your connection and try again.",
        0,
      );
    }
    if (res.status === 204) return undefined as T;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const { error, code } = data as { error?: string; code?: string };
      throw new ApiError(
        error || `Request failed (${res.status})`,
        res.status,
        code,
        data,
      );
    }
    return data as T;
  }

  /** An import where every row was refused is still an answer to show. */
  const importAnswer = (e: unknown): ImportResult => {
    const body = e instanceof ApiError ? (e.body as ImportResult) : undefined;
    if (body?.errors?.length) {
      return { created: 0, updated: 0, errors: body.errors };
    }
    throw e;
  };

  return {
    getStore: () =>
      call<{ store: SellerStore | null }>("/api/store").then((r) => r.store),
    saveStore: (input: {
      slug?: string;
      name?: string;
      description?: string;
      listed?: boolean;
    }) =>
      call<{ store: SellerStore }>("/api/store", {
        method: "PUT",
        json: input,
      }).then((r) => r.store),
    listProducts: (offset = 0) =>
      call<{ total: number; products: SellerProduct[] }>(
        `/api/products?limit=50&offset=${offset}`,
      ),
    /** Adds or changes one product (matched by its code). */
    async saveProduct(input: ProductInput): Promise<void> {
      const r = await call<ImportResult>("/api/products", {
        method: "PUT",
        json: { products: [input] },
      }).catch(importAnswer);
      if (r.errors.length) throw new ApiError(r.errors[0].error, 400);
    },
    importProducts(file: File): Promise<ImportResult> {
      const form = new FormData();
      form.set("file", file, file.name);
      return call<ImportResult>("/api/products/import", { form }).catch(
        importAnswer,
      );
    },
    setProductFile(sku: string, file: File) {
      const form = new FormData();
      form.set("file", file, file.name);
      return call<{ product: SellerProduct }>(
        `/api/products/${encodeURIComponent(sku)}/file`,
        { form },
      ).then((r) => r.product);
    },
    deleteProduct: (sku: string) =>
      call<void>(`/api/products/${encodeURIComponent(sku)}`, {
        method: "DELETE",
      }),
    listOrders: () =>
      call<{ total: number; orders: StoreOrder[] }>("/api/orders?limit=100"),
    challenge: (address: string) =>
      call<{ message: string; expiresAt: number }>("/api/auth/challenge", {
        json: { address },
      }),
    verify: (address: string, signature: string) =>
      call<{ token: string; expiresAt: number; address: string }>(
        "/api/auth/verify",
        { json: { address, signature } },
      ),
    me: () => call<SellerMe>("/api/me"),
    updateMe: (input: { displayName: string | null }) =>
      call<{ displayName: string | null }>("/api/me", {
        method: "PATCH",
        json: input,
      }),
    stats: () => call<PublicStats>("/api/stats", { auth: false }),
    prices: () => call<TokenPrices>("/api/prices", { auth: false }),
    withdrawAll: () =>
      call<{ results: WithdrawalResult[] }>("/api/withdraw", {
        json: { asset: "ALL" },
      }).then((r) => r.results),
    listLinks: () =>
      call<{ links: SellerLink[] }>("/api/links").then((r) => r.links),
    createLink(input: CreateLinkInput) {
      const common = {
        kind: input.kind,
        price: input.price,
        ...(input.asset ? { asset: input.asset } : {}),
        ...(input.title ? { title: input.title } : {}),
        ...(input.description ? { description: input.description } : {}),
        ...(input.accessSeconds ? { accessSeconds: input.accessSeconds } : {}),
        ...(input.sellToAgents ? { sellToAgents: true } : {}),
      };
      if (input.kind === "file") {
        const form = new FormData();
        for (const [k, v] of Object.entries(common)) form.set(k, String(v));
        form.set("file", input.file, input.file.name);
        return call<Created>("/api/links", { form }).then(withWarning);
      }
      const json =
        input.kind === "text"
          ? {
              ...common,
              text: input.text,
              ...(input.preview ? { preview: input.preview } : {}),
            }
          : input.kind === "payment"
            ? {
                ...common,
                ...(input.openAmount ? { openAmount: true } : {}),
                ...(input.tag ? { tag: input.tag } : {}),
              }
            : { ...common, url: input.url };
      return call<Created>("/api/links", { json }).then(withWarning);
    },
    /** Is a paytag free? */
    checkTag: (tag: string) =>
      call<{ available: boolean; tag?: string; reason?: string }>(
        `/api/tags/${encodeURIComponent(tag)}`,
      ),
    /** Sell a text or file link to AI agents, as a product in the store. */
    setSellToAgents: (id: string, on: boolean) =>
      call<{ link: SellerLink }>(`/api/links/${encodeURIComponent(id)}`, {
        method: "PATCH",
        json: { sellToAgents: on },
      }).then((r) => r.link),
    deleteLink: (id: string) =>
      call<void>(`/api/links/${encodeURIComponent(id)}`, { method: "DELETE" }),
    earnings: () => call<Earnings>("/api/earnings"),
    listKeys: () =>
      call<{ keys: ApiKeyInfo[] }>("/api/keys").then((r) => r.keys),
    /** The key itself comes back only here, once. */
    createKey: (name: string) =>
      call<{ key: string; info: ApiKeyInfo }>("/api/keys", { json: { name } }),
    revokeKey: (id: string) =>
      call<void>(`/api/keys/${encodeURIComponent(id)}`, { method: "DELETE" }),
    withdraw: (asset: Asset) =>
      call<{ seller: string; fee: string; txHash: string }>("/api/withdraw", {
        json: { asset },
      }),
    /** Arc payouts; null when this Paylight doesn't take Arc payments. */
    arc: () =>
      call<ArcAccount>("/api/arc").catch((e) => {
        if (e instanceof ApiError && e.status === 404) return null;
        throw e;
      }),
    arcChallenge: (wallet: string) =>
      call<{ wallet: string; message: string }>("/api/arc/challenge", {
        json: { wallet },
      }),
    linkArcWallet: (wallet: string, signature: string) =>
      call<ArcWallet>("/api/arc/wallet", { json: { wallet, signature } }),
    arcWithdraw: () =>
      call<{ results: ArcWithdrawal[] }>("/api/arc/withdraw", {
        method: "POST",
      }).then((r) => r.results),
  };
}

export type LinksApi = ReturnType<typeof createLinksApi>;
