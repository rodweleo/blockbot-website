// Client for the buyer side of Paylight's service: email sign-in, the
// buyer's Circle wallet, spending limits, purchase approvals and connected
// AI apps. Buyer sessions are separate from seller sessions: this client is
// only ever given the buyer token.

import { ApiError, LINKS_API_URL } from "@/lib/linksApi";
import type { ChallengeInput } from "@/lib/circleWallet";

export { ApiError };

export interface Buyer {
  id: string;
  email: string;
}

export interface BuyerLimits {
  perPurchase: string;
  perDay: string;
  spentToday: string;
  leftToday: string;
}

export interface BuyerMe {
  id: string;
  email: string;
  wallet: null | {
    address: string;
    network: string;
    explorerUrl: string;
    usdc: string;
  };
  limits: BuyerLimits;
}

export interface BuyerWallet {
  status: "none" | "creating" | "ready";
  address?: string;
  usdc?: string;
  faucetUrl: string;
}

export type ApprovalStatus =
  | "pending"
  | "signing"
  | "paid"
  | "refused"
  | "expired"
  | "failed";

export interface Purchase {
  approvalId: string;
  status: ApprovalStatus;
  store: string;
  title: string;
  amount: string;
  createdAt: string;
  paidTx?: string;
  explorerUrl?: string;
  orderId: string;
}

/** An approval as the service builds it from its own order record. */
export interface Approval {
  id: string;
  status: ApprovalStatus;
  store: { slug: string; name: string };
  item: { title: string; quantity: number };
  amount: string;
  network: string;
  expiresAt: string;
  limits: { perPurchase: string; leftToday: string };
  withinLimits: boolean;
  /** The connected app that asked, or null. */
  requestedBy: string | null;
  /** When paid. */
  paidTx?: string;
  explorerUrl?: string;
  /** When failed: a code such as "order_expired". */
  reason?: string;
}

export type FinishResult =
  | { status: "paid"; paidTx: string; explorerUrl: string; orderId: string }
  | { status: "failed"; reason: string }
  /** Sent but not confirmed yet: call finish again with the same signature. */
  | { status: "confirming"; reason?: string };

export interface Connection {
  clientId: string;
  name: string;
  connectedAt: string;
  lastUsedAt: string | null;
}

export interface OAuthRequest {
  clientName: string;
  redirectHost: string;
  scope: string;
}

export interface VerifyResult {
  token: string;
  /** As the service sends it: a date string or a time in ms or seconds. */
  expiresAt: string | number;
  buyer: Buyer;
}

type FetchImpl = (url: string, init?: RequestInit) => Promise<Response>;

/** Lists may arrive bare or wrapped ({ purchases: [...] }); accept both. */
function list<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  const inner = (data as Record<string, unknown> | null)?.[key];
  return Array.isArray(inner) ? (inner as T[]) : [];
}

export function createBuyerApi(
  baseUrl: string,
  getToken: () => string | null,
  fetchImpl: FetchImpl = (url, init) => fetch(url, init),
) {
  const base = baseUrl.replace(/\/+$/, "");
  const id = (s: string) => encodeURIComponent(s);

  async function call<T>(
    path: string,
    init: { method?: string; json?: unknown; auth?: boolean } = {},
  ): Promise<T> {
    const headers = new Headers({ Accept: "application/json" });
    const token = init.auth === false ? null : getToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    let body: string | undefined;
    if (init.json !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(init.json);
    }
    let res: Response;
    try {
      res = await fetchImpl(`${base}${path}`, {
        method: init.method ?? (body !== undefined ? "POST" : "GET"),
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

  return {
    requestCode: (email: string) =>
      call<void>("/api/buyer/auth/email", { json: { email }, auth: false }),
    verifyCode: (email: string, code: string) =>
      call<VerifyResult>("/api/buyer/auth/verify", {
        json: { email, code },
        auth: false,
      }),
    me: () => call<BuyerMe>("/api/buyer/me"),
    /** Starts wallet creation; run the challenge in Circle's window. */
    createWallet: () =>
      call<ChallengeInput>("/api/buyer/wallet", { method: "POST" }),
    wallet: () => call<BuyerWallet>("/api/buyer/wallet"),
    setLimits: (limits: { perPurchase: string; perDay: string }) =>
      call<unknown>("/api/buyer/limits", { method: "PUT", json: limits }),
    purchases: () =>
      call<unknown>("/api/buyer/purchases").then((d) =>
        list<Purchase>(d, "purchases"),
      ),
    approval: (approvalId: string) =>
      call<Approval>(`/api/buyer/approvals/${id(approvalId)}`),
    startApproval: (approvalId: string) =>
      call<ChallengeInput>(`/api/buyer/approvals/${id(approvalId)}/start`, {
        method: "POST",
      }),
    finishApproval: (approvalId: string, signature: string) =>
      call<FinishResult>(`/api/buyer/approvals/${id(approvalId)}/finish`, {
        json: { signature },
      }),
    refuseApproval: (approvalId: string) =>
      call<{ status: "refused" }>(
        `/api/buyer/approvals/${id(approvalId)}/refuse`,
        { method: "POST" },
      ),
    connections: () =>
      call<unknown>("/api/buyer/connections").then((d) =>
        list<Connection>(d, "connections"),
      ),
    disconnect: (clientId: string) =>
      call<void>(`/api/buyer/connections/${id(clientId)}`, {
        method: "DELETE",
      }),
    oauthRequest: (requestId: string) =>
      call<OAuthRequest>(`/api/buyer/oauth/request/${id(requestId)}`),
    answerOauthRequest: (requestId: string, approve: boolean) =>
      call<{ redirectTo: string }>(`/api/buyer/oauth/request/${id(requestId)}`, {
        json: { approve },
      }),
  };
}

export type BuyerApi = ReturnType<typeof createBuyerApi>;

export const BUYER_API_URL = LINKS_API_URL;

/** The service answers 404 with this code when buyer wallets are off. */
export const isWalletsOff = (e: unknown) =>
  e instanceof ApiError && e.code === "buyer_wallets_off";
