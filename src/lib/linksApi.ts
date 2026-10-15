// Client for the blockbot hosted link service (/api). See the service's
// docs/HOSTED.md for the routes.

export type Asset = "XLM" | "USDC";
export type LinkKind = "file" | "text" | "url";

export interface SellerLink {
  id: string;
  title: string;
  description?: string;
  kind: LinkKind;
  text?: string;
  upstream?: string;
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

export interface Earnings {
  splitContract: string;
  available: Record<Asset, string> | null;
  totals: { XLM: string; USDC: string; count: number };
  payments: SellerPayment[];
}

export type CreateLinkInput = {
  price: string;
  asset?: Asset;
  title?: string;
  description?: string;
  accessSeconds?: number;
} & (
  | { kind: "text"; text: string }
  | { kind: "url"; url: string }
  | { kind: "file"; file: File }
);

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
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
    init: { method?: string; json?: unknown; form?: FormData } = {},
  ): Promise<T> {
    const headers = new Headers();
    const token = getToken();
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
        "Couldn't reach blockbot. Check your connection and try again.",
        0,
      );
    }
    if (res.status === 204) return undefined as T;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new ApiError(
        (data as { error?: string }).error || `Request failed (${res.status})`,
        res.status,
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
    me: () =>
      call<{ address: string; splitContract: string; network: string }>(
        "/api/me",
      ),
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
          ? { ...common, text: input.text }
          : { ...common, url: input.url };
      return call<{ link: SellerLink }>("/api/links", { json }).then(
        (r) => r.link,
      );
    },
    deleteLink: (id: string) =>
      call<void>(`/api/links/${encodeURIComponent(id)}`, { method: "DELETE" }),
    earnings: () => call<Earnings>("/api/earnings"),
    withdraw: (asset: Asset) =>
      call<{ seller: string; fee: string; txHash: string }>("/api/withdraw", {
        json: { asset },
      }),
  };
}

export type LinksApi = ReturnType<typeof createLinksApi>;
