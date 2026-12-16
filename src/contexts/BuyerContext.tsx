"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, BUYER_API_URL, createBuyerApi, type BuyerApi } from "@/lib/buyerApi";
import {
  BUYER_SESSION_KEY,
  readSession,
  sessionFromVerify,
  writeSession,
  type BuyerSession,
} from "@/lib/buyerSession";

// The buyer's email sign-in for /wallet, /approve and /connect. Separate
// from WalletContext (the seller's Stellar sign-in): own storage key, own
// API client, own React Query keys.

export type BuyerStatus = "loading" | "signedOut" | "signedIn";

interface BuyerState {
  status: BuyerStatus;
  session: BuyerSession | null;
  api: BuyerApi;
  requestCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  signOut: () => void;
  /** Call with any API error: a 401 means the sign-in ended. */
  onApiError: (e: unknown) => void;
}

const BuyerContext = createContext<BuyerState | undefined>(undefined);

// One client for the app, reading the live token from outside React state.
let currentToken: { token: string; expiresAt: number } | null = null;
const api = createBuyerApi(BUYER_API_URL, () =>
  currentToken && currentToken.expiresAt > Date.now() ? currentToken.token : null,
);

const storage = () => (typeof window === "undefined" ? undefined : window.localStorage);

export const BUYER_QUERY = "buyer";

export function BuyerProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<BuyerStatus>("loading");
  const [session, setSession] = useState<BuyerSession | null>(null);

  const apply = useCallback(
    (s: BuyerSession | null, persist: boolean) => {
      currentToken = s;
      setSession(s);
      setStatus(s ? "signedIn" : "signedOut");
      if (persist) writeSession(storage(), s);
      if (!s) queryClient.removeQueries({ queryKey: [BUYER_QUERY] });
    },
    [queryClient],
  );

  useEffect(() => {
    // Read the saved sign-in once on the client (not during server render).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    apply(readSession(storage(), Date.now()), false);
    // Signing in or out in another tab (e.g. /wallet) updates this one.
    const onStorage = (e: StorageEvent) => {
      if (e.key === BUYER_SESSION_KEY) {
        apply(readSession(storage(), Date.now()), false);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [apply]);

  const requestCode = useCallback(
    (email: string) => api.requestCode(email.trim().toLowerCase()),
    [],
  );

  const verifyCode = useCallback(
    async (email: string, code: string) => {
      const r = await api.verifyCode(email.trim().toLowerCase(), code);
      apply(sessionFromVerify(r), true);
    },
    [apply],
  );

  const signOut = useCallback(() => apply(null, true), [apply]);

  const onApiError = useCallback(
    (e: unknown) => {
      if (e instanceof ApiError && e.status === 401) signOut();
    },
    [signOut],
  );

  const value = useMemo(
    () => ({ status, session, api, requestCode, verifyCode, signOut, onApiError }),
    [status, session, requestCode, verifyCode, signOut, onApiError],
  );

  return <BuyerContext.Provider value={value}>{children}</BuyerContext.Provider>;
}

export function useBuyer() {
  const ctx = useContext(BuyerContext);
  if (!ctx) throw new Error("useBuyer must be used inside BuyerProvider");
  return ctx;
}
