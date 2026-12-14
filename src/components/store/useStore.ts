"use client";

import { useEffect } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryResult,
} from "@tanstack/react-query";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError, type LinksApi } from "@/lib/linksApi";

// React Query hooks for products and orders. A 401 ends the session, so
// SellerGate asks the seller to sign in again.

function useEndedSession(result: UseQueryResult<unknown>) {
  const { signOut } = useWallet();
  const error = result.error;
  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) signOut();
  }, [error, signOut]);
}

export function useStore() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "store"],
    queryFn: () => api.getStore(),
    enabled: signedIn,
  });
  useEndedSession(q);
  return q;
}

/** The first `pages` pages of products. */
export function useProducts(pages: number) {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "products", pages],
    queryFn: async () => {
      const all = await Promise.all(
        Array.from({ length: pages }, (_, i) => api.listProducts(i * 50)),
      );
      return {
        total: all[0].total,
        products: all.flatMap((p) => p.products),
      };
    },
    enabled: signedIn,
    placeholderData: keepPreviousData,
  });
  useEndedSession(q);
  return q;
}

export function useOrders() {
  const { api, signedIn, address } = useWallet();
  const q = useQuery({
    queryKey: ["seller", address, "orders"],
    queryFn: () => api.listOrders(),
    enabled: signedIn,
    refetchInterval: 30_000,
  });
  useEndedSession(q);
  return q;
}

/** A change to the store or its products; refreshes both afterwards. */
export function useStoreChange<I, O>(run: (api: LinksApi, input: I) => Promise<O>) {
  const { api, address, signOut } = useWallet();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: I) => run(api, input),
    onError: (e) => {
      if (e instanceof ApiError && e.status === 401) signOut();
    },
    // Also after an error: a product can be saved and its file refused.
    onSettled: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["seller", address, "store"] }),
        qc.invalidateQueries({ queryKey: ["seller", address, "products"] }),
      ]),
  });
}
