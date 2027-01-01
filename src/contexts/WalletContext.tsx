"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  APP_NETWORK,
  NETWORK_PASSPHRASES,
  isExpectedNetwork,
  toBase64Signature,
} from "@/lib/stellarWallet";
import {
  WALLETS,
  isCancel,
  walletErrorText,
  type WalletId,
  type WalletInfo,
} from "@/lib/walletList";
import { loadWallet } from "@/lib/walletKit";
import { LINKS_API_URL, createLinksApi, type LinksApi } from "@/lib/linksApi";
import { WalletPicker } from "@/components/auth/WalletPicker";

// The seller's Stellar wallet (any wallet in walletList) + sign-in to the
// hosted link service. `connected`/`address`/`connect`/`disconnect` keep the
// shape the rest of the site already uses.

const ADDRESS_KEY = "blockbot:wallet";
const WALLET_ID_KEY = "blockbot:wallet-id";
const SESSION_KEY = "blockbot:session";
export const ACCOUNT_QUERY_KEY = ["wallet-account"];

export type WalletStatus =
  "loading" | "disconnected" | "wrong-network" | "connected";

type Session = { address: string; token: string; expiresAt: number };

export type WalletError = {
  message: string;
  link?: { href: string; text: string };
};

type WalletState = {
  status: WalletStatus;
  connected: boolean;
  address: string | null;
  /** The wallet in use (Freighter, xBull, …), once connected. */
  wallet: WalletInfo | null;
  connecting: boolean;
  /** True once the seller has signed in to the link service. */
  signedIn: boolean;
  signingIn: boolean;
  error: string | null;
  /** Opens "Choose your wallet"; resolves with the address, or null. */
  connect: () => Promise<string | null>;
  signIn: () => Promise<boolean>;
  /** Forget the seller session (e.g. after the service answers 401). */
  signOut: () => void;
  disconnect: () => void;
  refresh: () => Promise<void>;
  /** Signs a transaction with the connected wallet (USDC trustline). */
  signTransaction: (xdr: string) => Promise<string>;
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

const infoFor = (id: string | null) => WALLETS.find((w) => w.id === id) ?? null;

export function friendlyWalletError(e: unknown, walletName: string): string {
  if (isCancel(e)) return `You cancelled the request in ${walletName}.`;
  return walletErrorText(e) || `Something went wrong with ${walletName}.`;
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<WalletStatus>("loading");
  const [address, setAddress] = useState<string | null>(null);
  const [walletId, setWalletId] = useState<WalletId | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerError, setPickerError] = useState<WalletError | null>(null);
  const pickResolver = useRef<((a: string | null) => void) | null>(null);

  const applySession = useCallback((s: Session | null) => {
    currentSession = s;
    setSession(s);
    writeStorage(SESSION_KEY, s);
  }, []);

  /** Re-read the remembered wallet: which account and network? */
  const refresh = useCallback(async () => {
    const remembered = readStorage<string>(ADDRESS_KEY);
    // Before other wallets existed, a remembered address meant Freighter.
    const id =
      readStorage<WalletId>(WALLET_ID_KEY) ?? (remembered ? "freighter" : null);
    const info = infoFor(id);
    if (!remembered || !info) {
      setAddress(null);
      setWalletId(null);
      setStatus("disconnected");
      return;
    }
    try {
      let current = remembered;
      // Freighter can be asked quietly which account is active. Other
      // wallets would open a window, so the remembered address stands.
      if (info.id === "freighter") {
        const m = await loadWallet(info.id, APP_NETWORK);
        if (!(await m.isAvailable())) throw new Error("not available");
        const r = await m.getAddress({ skipRequestAccess: true });
        if (!r.address) throw new Error("no address");
        current = r.address;
      }
      setAddress(current);
      setWalletId(info.id);
      writeStorage(ADDRESS_KEY, current);
      writeStorage(WALLET_ID_KEY, info.id);

      const saved = readStorage<Session>(SESSION_KEY);
      applySession(
        saved && saved.address === current && saved.expiresAt > Date.now()
          ? saved
          : null,
      );

      let onNetwork = true;
      if (info.reportsNetwork) {
        const m = await loadWallet(info.id, APP_NETWORK);
        const net = await m.getNetwork().catch(() => undefined);
        if (net) onNetwork = isExpectedNetwork(net.networkPassphrase, APP_NETWORK);
      }
      setStatus(onNetwork ? "connected" : "wrong-network");
    } catch {
      setAddress(null);
      setWalletId(null);
      setStatus("disconnected");
    }
  }, [applySession]);

  useEffect(() => {
    // Initial read of the wallet; state updates happen after the awaits.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const finishPick = useCallback((addr: string | null) => {
    setPickerOpen(false);
    setPickerError(null);
    pickResolver.current?.(addr);
    pickResolver.current = null;
  }, []);

  const connect = useCallback(() => {
    setError(null);
    setPickerError(null);
    pickResolver.current?.(null);
    setPickerOpen(true);
    return new Promise<string | null>((resolve) => {
      pickResolver.current = resolve;
    });
  }, []);

  /** Called by the picker with the wallet the seller chose. */
  const connectWith = useCallback(
    async (info: WalletInfo) => {
      setPickerError(null);
      setConnecting(true);
      try {
        const m = await loadWallet(info.id, APP_NETWORK);
        if (!(await m.isAvailable())) {
          setPickerError({
            message: `${info.name} isn't installed in this browser.`,
            link: { href: info.url, text: `Get ${info.name}` },
          });
          return;
        }
        const { address: addr } = await m.getAddress();
        if (!addr) throw new Error(`${info.name} didn't share an account.`);
        writeStorage(ADDRESS_KEY, addr);
        writeStorage(WALLET_ID_KEY, info.id);
        await refresh();
        void queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY });
        finishPick(addr);
      } catch (e) {
        setPickerError({ message: friendlyWalletError(e, info.name) });
      } finally {
        setConnecting(false);
      }
    },
    [finishPick, queryClient, refresh],
  );

  const signIn = useCallback(async () => {
    setError(null);
    setSigningIn(true);
    try {
      const who = address ?? (await connect());
      if (!who) return false;
      const info = infoFor(readStorage<WalletId>(WALLET_ID_KEY) ?? walletId);
      if (!info) return false;
      const m = await loadWallet(info.id, APP_NETWORK);
      try {
        const { message } = await api.challenge(who);
        const signed = await m.signMessage(message, {
          address: who,
          networkPassphrase: NETWORK_PASSPHRASES[APP_NETWORK],
        });
        const { token, expiresAt } = await api.verify(
          who,
          toBase64Signature(signed.signedMessage),
        );
        applySession({ address: who, token, expiresAt });
        return true;
      } catch (e) {
        setError(friendlyWalletError(e, info.name));
        return false;
      }
    } finally {
      setSigningIn(false);
    }
  }, [address, applySession, connect, walletId]);

  const signTransaction = useCallback(
    async (xdr: string) => {
      const info = infoFor(walletId);
      if (!info || !address) throw new Error("Connect your wallet first.");
      const m = await loadWallet(info.id, APP_NETWORK);
      try {
        const { signedTxXdr } = await m.signTransaction(xdr, {
          address,
          networkPassphrase: NETWORK_PASSPHRASES[APP_NETWORK],
        });
        return signedTxXdr;
      } catch (e) {
        throw new Error(friendlyWalletError(e, info.name));
      }
    },
    [address, walletId],
  );

  const disconnect = useCallback(() => {
    const info = infoFor(walletId);
    if (info) {
      void loadWallet(info.id, APP_NETWORK)
        .then((m) => m.disconnect?.())
        .catch(() => undefined);
    }
    writeStorage(ADDRESS_KEY, null);
    writeStorage(WALLET_ID_KEY, null);
    applySession(null);
    setAddress(null);
    setWalletId(null);
    setError(null);
    setStatus("disconnected");
    void queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY });
  }, [applySession, queryClient, walletId]);

  // Expired sessions are never applied, and a 401 from the service calls
  // signOut(), so a stored session is a live one.
  const signedIn = !!session && session.address === address;

  return (
    <WalletContext.Provider
      value={{
        status,
        connected: status === "connected" && !!address,
        address,
        wallet: infoFor(walletId),
        connecting,
        signedIn,
        signingIn,
        error,
        connect,
        signIn,
        signOut: () => applySession(null),
        disconnect,
        refresh,
        signTransaction,
        api,
      }}
    >
      {children}
      <WalletPicker
        open={pickerOpen}
        connecting={connecting}
        error={pickerError}
        onPick={(w) => void connectWith(w)}
        onClose={() => finishPick(null)}
      />
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider");
  return ctx;
}
