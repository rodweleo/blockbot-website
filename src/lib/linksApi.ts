// Client for the blockbot hosted link service (/api). See the service's
// docs/HOSTED.md for the routes.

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
}

export interface SellerPayment {
  txHash: string;
  linkId: string;
  linkTitle?: string;
  payer: string;
  amount: string;
  asset: Asset;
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
  createdAt: string;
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
} & (
  | { kind: "text"; text: string; preview?: string }
  | { kind: "url"; url: string }
  | { kind: "page"; url: string }
  | { kind: "file"; file: File }
  | { kind: "payment"; openAmount?: boolean; tag?: string }
);

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    /** Machine-readable reason, e.g. "needs_trustline". */
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const LINKS_API_URL = (
  process.env.NEXT_PUBLIC_LINKS_API_URL || "http://localhost:8080"
).replace(/\/+$/, "");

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
      );
    }
    return data as T;
  }

  return {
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
      };
      if (input.kind === "file") {
        const form = new FormData();
        for (const [k, v] of Object.entries(common)) form.set(k, String(v));
        form.set("file", input.file, input.file.name);
        return call<{ link: SellerLink }>("/api/links", { form }).then(
          (r) => r.link,
        );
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
      return call<{ link: SellerLink }>("/api/links", { json }).then(
        (r) => r.link,
      );
    },
    /** Is a paytag free? */
    checkTag: (tag: string) =>
      call<{ available: boolean; tag?: string; reason?: string }>(
        `/api/tags/${encodeURIComponent(tag)}`,
      ),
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
  };
}

export type LinksApi = ReturnType<typeof createLinksApi>;
