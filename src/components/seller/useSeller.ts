"use client";

import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useWallet } from "@/contexts/WalletContext";
import {
  ApiError,
  type Asset,
  type CreateLinkInput,
  type WithdrawalResult,
} from "@/lib/linksApi";
import { APP_NETWORK } from "@/lib/stellarWallet";
import { pickArcAddress, signWithArcWallet } from "@/lib/arc";
import { withFreshSignIn } from "@/lib/freshSignIn";
import { addUsdcTrustline } from "@/lib/trustline";

// React Query hooks for the seller pages. A 401 means the session ended:
// drop it so SellerGate asks the seller to sign in again.

function useSignOutOn401(result: UseQueryResult<unknown>) {
  const { signOut } = useWallet();
  const error = result.error;
  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) signOut();
  }, [error, signOut]);
}

export function useSellerAccount() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "me"],
    queryFn: () => api.me(),
    enabled: signedIn,
    staleTime: Infinity,
    retry: (count, e) =>
      !(e instanceof ApiError && e.status < 500) && count < 2,
  });
  useSignOutOn401(q);
  return q;
}

export function useSellerLinks() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "links"],
    queryFn: () => api.listLinks(),
    enabled: signedIn,
  });
  useSignOutOn401(q);
  return q;
}

export function useEarnings() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "earnings"],
    queryFn: () => api.earnings(),
    enabled: signedIn,
    refetchInterval: 30_000,
  });
  useSignOutOn401(q);
  return q;
}

export function useCreateLink() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateLinkInput) => api.createLink(input),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "links"] }),
  });
}

export function useDeleteLink() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteLink(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "links"] }),
  });
}

/** The first switch-on also creates the store, so refresh it with the products. */
export function useSetSellToAgents() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, on }: { id: string; on: boolean }) =>
      api.setSellToAgents(id, on),
    onSettled: () =>
      Promise.all(
        ["links", "store", "products"].map((k) =>
          qc.invalidateQueries({ queryKey: ["seller", address, k] }),
        ),
      ),
  });
}

export function useApiKeys() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "keys"],
    queryFn: () => api.listKeys(),
    enabled: signedIn,
  });
  useSignOutOn401(q);
  return q;
}

export function useCreateKey() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => api.createKey(name),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "keys"] }),
  });
}

export function useRevokeKey() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.revokeKey(id),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "keys"] }),
  });
}

/** Sets or clears the seller's display name ("Sold by …"). */
export function useUpdateMe() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (displayName: string | null) => api.updateMe({ displayName }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "me"] }),
  });
}

/** Adds a USDC trustline to the signed-in wallet (signed in that wallet). */
export function useAddUsdc() {
  const { address, signTransaction } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => {
      if (!address) throw new Error("Connect your wallet first.");
      return addUsdcTrustline(address, APP_NETWORK, signTransaction);
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "earnings"] }),
  });
}

/** Dollars per token, for the balance card's "≈ $" (public, refreshed each minute). */
export function usePrices() {
  const { api } = useWallet();
  return useQuery({
    queryKey: ["prices"],
    queryFn: () => api.prices(),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });
}

/** One currency, or "ALL": always resolves to the list of payouts made. */
export function useWithdrawOption() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (option: Asset | "ALL"): Promise<WithdrawalResult[]> => {
      if (option === "ALL") return api.withdrawAll();
      const r = await api.withdraw(option);
      return r.seller === "0" && r.fee === "0" ? [] : [{ asset: option, ...r }];
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "earnings"] }),
  });
}

/** Arc payout wallets; null when this Paylight doesn't take Arc payments. */
export function useArc() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "arc"],
    queryFn: () => api.arc(),
    enabled: signedIn,
    refetchInterval: 30_000,
  });
  useSignOutOn401(q);
  return q;
}

/**
 * Picks a wallet in the browser, signs Paylight's message, links it. Linking
 * needs a recent Stellar sign-in, so a stolen session can't redirect payouts.
 */
export function useLinkArcWallet() {
  const { api, address, signIn } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const wallet = await pickArcAddress();
      const { message } = await withFreshSignIn(
        () => api.arcChallenge(wallet),
        signIn,
      );
      const signature = await signWithArcWallet(wallet, message);
      return withFreshSignIn(
        () => api.linkArcWallet(wallet, signature),
        signIn,
      );
    },
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "arc"] }),
  });
}

export function useArcWithdraw() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.arcWithdraw(),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["seller", address, "arc"] });
      void qc.invalidateQueries({ queryKey: ["seller", address, "earnings"] });
    },
  });
}

export function useWithdraw() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (asset: Asset) => api.withdraw(asset),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "earnings"] }),
  });
}
