"use client";

import { useEffect } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { BUYER_QUERY, useBuyer } from "@/contexts/BuyerContext";
import { ApiError } from "@/lib/buyerApi";

// React Query hooks for the buyer pages. A 401 means the sign-in ended:
// drop it so the page asks for the email code again.

function useSignOutOn401(result: UseQueryResult<unknown>) {
  const { onApiError } = useBuyer();
  const error = result.error;
  useEffect(() => {
    if (error) onApiError(error);
  }, [error, onApiError]);
}

/** Don't retry answers the service gave on purpose (4xx). */
const retry = (count: number, e: Error) =>
  !(e instanceof ApiError && e.status > 0 && e.status < 500) && count < 2;

function useKey(...parts: string[]) {
  const { session } = useBuyer();
  return [BUYER_QUERY, session?.buyerId ?? "", ...parts];
}

export function useBuyerMe() {
  const { api, status } = useBuyer();
  const q = useQuery({
    queryKey: useKey("me"),
    queryFn: () => api.me(),
    enabled: status === "signedIn",
    retry,
  });
  useSignOutOn401(q);
  return q;
}

/** The wallet; polls every 2 s while Circle is still setting it up. */
export function useBuyerWallet(settingUp: boolean) {
  const { api, status } = useBuyer();
  const q = useQuery({
    queryKey: useKey("wallet"),
    queryFn: () => api.wallet(),
    enabled: status === "signedIn",
    retry,
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return settingUp || s === "creating" ? 2000 : false;
    },
  });
  useSignOutOn401(q);
  return q;
}

export function usePurchases() {
  const { api, status } = useBuyer();
  const q = useQuery({
    queryKey: useKey("purchases"),
    queryFn: () => api.purchases(),
    enabled: status === "signedIn",
    retry,
    refetchInterval: 30_000,
  });
  useSignOutOn401(q);
  return q;
}

export function useConnections() {
  const { api, status } = useBuyer();
  const q = useQuery({
    queryKey: useKey("connections"),
    queryFn: () => api.connections(),
    enabled: status === "signedIn",
    retry,
  });
  useSignOutOn401(q);
  return q;
}

export function useApproval(id: string) {
  const { api, status } = useBuyer();
  const q = useQuery({
    queryKey: useKey("approval", id),
    queryFn: () => api.approval(id),
    enabled: status === "signedIn" && !!id,
    retry,
    // Another tab or the AI may change it (paid, expired): keep it fresh
    // while it can still change.
    refetchInterval: (query) => {
      const s = query.state.data?.status;
      return s === "pending" || s === "signing" ? 15_000 : false;
    },
  });
  useSignOutOn401(q);
  return q;
}

export function useSetLimits() {
  const { api, onApiError } = useBuyer();
  const qc = useQueryClient();
  const key = useKey("me");
  return useMutation({
    mutationFn: (limits: { perPurchase: string; perDay: string }) =>
      api.setLimits(limits),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: (e: Error) => onApiError(e),
  });
}

export function useDisconnect() {
  const { api, onApiError } = useBuyer();
  const qc = useQueryClient();
  const key = useKey("connections");
  return useMutation({
    mutationFn: (clientId: string) => api.disconnect(clientId),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: (e: Error) => onApiError(e),
  });
}

/** Refetch everything about the buyer (after paying, creating a wallet). */
export function useRefreshBuyer() {
  const qc = useQueryClient();
  const key = useKey();
  return () => qc.invalidateQueries({ queryKey: key });
}
