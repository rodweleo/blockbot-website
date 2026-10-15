"use client";

import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError, type Asset, type CreateLinkInput } from "@/lib/linksApi";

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

export function useWithdraw() {
  const { api, address } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (asset: Asset) => api.withdraw(asset),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ["seller", address, "earnings"] }),
  });
}
