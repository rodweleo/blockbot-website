"use client";

import Link from "next/link";
import { ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatUsdc, safeRedirect, shortDate } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { card, textLink } from "./styles";
import { usePurchases } from "./useBuyerData";

const COPY = BUYER_COPY.purchases;

const STATUS_TONE: Record<string, string> = {
  paid: "bg-ok-bg text-ok",
  pending: "bg-sun-wash text-foreground",
  signing: "bg-sun-wash text-foreground",
  failed: "bg-destructive/10 text-destructive",
};

/** Newest first. Titles and store names are the store's own words: text only. */
export function PurchasesCard() {
  const purchases = usePurchases();
  const rows = purchases.data ?? [];

  return (
    <section aria-labelledby="purchases-title" className={cn(card, "space-y-4 p-5 sm:p-6")}>
      <h2 id="purchases-title" className="font-display text-xl">
        {COPY.title}
      </h2>
      {purchases.isPending ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {BUYER_COPY.loading}
        </p>
      ) : purchases.isError ? (
        <p role="alert" className="text-destructive">
          {purchases.error.message}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-muted-foreground">{COPY.empty}</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {rows.map((p) => {
            const tx = safeRedirect(p.explorerUrl);
            return (
              <li key={p.approvalId} className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold">{p.title}</p>
                  <p className="break-words text-sm text-muted-foreground">
                    {COPY.from(p.store)} · {shortDate(p.createdAt)}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-3 text-sm">
                    {p.status === "pending" && (
                      <Link
                        href={`/approve/${encodeURIComponent(p.approvalId)}`}
                        className={cn(textLink, "inline-flex min-h-11 items-center")}
                        aria-label={COPY.openLabel(p.title)}
                      >
                        {COPY.open}
                      </Link>
                    )}
                    {tx && (
                      <a
                        href={tx}
                        target="_blank"
                        rel="noreferrer"
                        className={cn(textLink, "inline-flex min-h-11 items-center gap-1")}
                      >
                        {COPY.viewTx}
                        <ExternalLink className="size-3.5" aria-hidden />
                        <span className="sr-only">{BUYER_COPY.wallet.opensNewTab}</span>
                      </a>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="tabular font-bold">{formatUsdc(p.amount)} USDC</p>
                  <span
                    className={cn(
                      "mt-1 inline-block rounded-pill px-2.5 py-0.5 text-xs font-semibold",
                      STATUS_TONE[p.status] ?? "bg-muted text-foreground",
                    )}
                  >
                    {COPY.status[p.status] ?? p.status}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
