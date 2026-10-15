"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  getAddress,
  getNetwork,
  isAllowed,
  isConnected,
  requestAccess,
  signMessage,
} from "@stellar/freighter-api";
import { useQueryClient } from "@tanstack/react-query";
import {
  APP_NETWORK,
  NETWORK_PASSPHRASES,
  isExpectedNetwork,
  toBase64Signature,
} from "@/lib/stellarWallet";
import { LINKS_API_URL, createLinksApi, type LinksApi } from "@/lib/linksApi";

// Real Freighter wallet + seller sign-in for the hosted link service.
// `connected`/`address`/`connect`/`disconnect` keep the shape the rest of the
// site already uses.

const ADDRESS_KEY = "blockbot:wallet";
const SESSION_KEY = "blockbot:session";

export type WalletStatus =
  "loading" | "no-freighter" | "disconnected" | "wrong-network" | "connected";

type Session = { address: string; token: string; expiresAt: number };

type WalletState = {
  status: WalletStatus;
  connected: boolean;
  address: string | null;
  connecting: boolean;
  /** True once the seller has signed in to the link service. */
  signedIn: boolean;
  signingIn: boolean;
  error: string | null;
  connect: () => Promise<string | null>;
  signIn: () => Promise<boolean>;
  /** Forget the seller session (e.g. after the service answers 401). */
  signOut: () => void;
  disconnect: () => void;
  refresh: () => Promise<void>;
  api: LinksApi;
};

const WalletContext = createContext<WalletState | undefined>(undefined);

// One link-service client for the app. It reads the live session from here,
// outside React state, so API calls always use the latest token.
let currentSession: Session | null = null;
const api = createLinksApi(LINKS_API_URL, () =>
  currentSession && currentSession.expiresAt > Date.now()
    ? currentSession.token
    : null,
);

function readStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode): the session lasts for this page only
  }
}

function errorText(e: unknown): string {
  if (!e) return "";
  if (typeof e === "string") return e;
  if (typeof e === "object" && "message" in e) {
    return String((e as { message: unknown }).message ?? "");
  }
  return String(e);
}

function friendly(e: unknown): string {
  const msg = errorText(e);
  if (/declin|reject|denied|cancel/i.test(msg)) {
    return "You cancelled the request in Freighter.";
  }
  return msg || "Something went wrong with Freighter.";
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<WalletStatus>("loading");
  const [address, setAddress] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applySession = useCallback((s: Session | null) => {
    currentSession = s;
    setSession(s);
    writeStorage(SESSION_KEY, s);
  }, []);

  /** Re-read Freighter: installed? allowed? which account and network? */
  const refresh = useCallback(async () => {
    try {
      const installed = await isConnected();
      if (!installed.isConnected) {
        setStatus("no-freighter");
        return;
      }
      const allowed = await isAllowed();
      const remembered = readStorage<string>(ADDRESS_KEY);
      if (!allowed.isAllowed || !remembered) {
        setAddress(null);
        setStatus("disconnected");
        return;
      }
      const current = await getAddress();
      if (current.error || !current.address) {
        setAddress(null);
        setStatus("disconnected");
        return;
      }
      setAddress(current.address);
      writeStorage(ADDRESS_KEY, current.address);

      const saved = readStorage<Session>(SESSION_KEY);
      applySession(
        saved &&
          saved.address === current.address &&
          saved.expiresAt > Date.now()
          ? saved
          : null,
      );

      const net = await getNetwork();
      setStatus(
        isExpectedNetwork(net.networkPassphrase, APP_NETWORK)
          ? "connected"
          : "wrong-network",
      );
    } catch {
      setStatus("no-freighter");
    }
  }, [applySession]);

  useEffect(() => {
    // Initial read of the wallet; state updates happen after the awaits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const connect = useCallback(async () => {
    setError(null);
    setConnecting(true);
    try {
      const installed = await isConnected();
      if (!installed.isConnected) {
        setStatus("no-freighter");
        return null;
      }
      const access = await requestAccess();
      if (access.error || !access.address) {
        throw new Error(errorText(access.error));
      }
      writeStorage(ADDRESS_KEY, access.address);
      await refresh();
      void queryClient.invalidateQueries({
        queryKey: ["freighter-account-details"],
      });
      return access.address;
    } catch (e) {
      setError(friendly(e));
      return null;
    } finally {
      setConnecting(false);
    }
  }, [queryClient, refresh]);

  const signIn = useCallback(async () => {
    setError(null);
    setSigningIn(true);
    try {
      const who = address ?? (await connect());
      if (!who) return false;
      const net = await getNetwork();
      if (!isExpectedNetwork(net.networkPassphrase, APP_NETWORK)) {
        setStatus("wrong-network");
        setError(`Switch Freighter to ${APP_NETWORK} and try again.`);
        return false;
      }
      const { message } = await api.challenge(who);
      const signed = await signMessage(message, {
        address: who,
        networkPassphrase: NETWORK_PASSPHRASES[APP_NETWORK],
      });
      if (signed.error) throw new Error(errorText(signed.error));
      const { token, expiresAt } = await api.verify(
        who,
        toBase64Signature(signed.signedMessage),
      );
      applySession({ address: who, token, expiresAt });
      return true;
    } catch (e) {
      setError(friendly(e));
      return false;
    } finally {
      setSigningIn(false);
    }
  }, [address, applySession, connect]);

  const disconnect = useCallback(() => {
    writeStorage(ADDRESS_KEY, null);
    applySession(null);
    setAddress(null);
    setError(null);
    setStatus((s) => (s === "no-freighter" ? s : "disconnected"));
    void queryClient.invalidateQueries({
      queryKey: ["freighter-account-details"],
    });
  }, [applySession, queryClient]);

  // Expired sessions are never applied, and a 401 from the service calls
  // signOut(), so a stored session is a live one.
  const signedIn = !!session && session.address === address;

  return (
    <WalletContext.Provider
      value={{
        status,
        connected: status === "connected" && !!address,
        address,
        connecting,
        signedIn,
        signingIn,
        error,
        connect,
        signIn,
        signOut: () => applySession(null),
        disconnect,
        refresh,
        api,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
