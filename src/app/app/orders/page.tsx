"use client";

import Link from "next/link";
import { ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/PageHeader";
import { card, errorText, primaryButton } from "@/components/store/styles";
import { useOrders } from "@/components/store/useStore";
import type { StoreOrder } from "@/lib/linksApi";
import { formatWhen, shortAddress } from "@/lib/sellerFormat";
import { explorerTxUrl } from "@/lib/stellarWallet";
import { STORE_COPY } from "@/content/store";

const COPY = STORE_COPY.orders;

export default function OrdersPage() {
  return (
    <>
      <PageHeader title={COPY.title} lead={COPY.lead} />
      <Orders />
    </>
  );
}

function Orders() {
  const list = useOrders();
  if (list.isPending) {
    return (
      <div className={cn(card, "p-6")}>
        <Loader2
          aria-label="Loading"
          className="size-5 animate-spin text-muted-foreground"
        />
      </div>
    );
  }
  if (list.isError) {
    return (
      <p role="alert" className={cn(card, "p-6 text-destructive")}>
        {errorText(list.error)}
      </p>
    );
  }
  if (list.data.orders.length === 0) {
    return (
      <div className={cn(card, "p-8 text-center")}>
        <p className="text-muted-foreground">{COPY.empty}</p>
        <Link href="/app/products" className={cn(primaryButton, "mt-4")}>
          {COPY.toProducts}
        </Link>
      </div>
    );
  }
  return (
    <ul className={cn(card, "divide-y divide-border")}>
      {list.data.orders.map((o) => (
        <OrderRow key={o.id} order={o} />
      ))}
    </ul>
  );
}

function OrderRow({ order: o }: { order: StoreOrder }) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div className="min-w-0">
        <div className="truncate font-semibold">
          {o.quantity > 1 ? `${o.quantity} × ` : ""}
          {o.title}
        </div>
        <div className="text-sm text-muted-foreground">
          {formatWhen(o.paidAt ?? o.createdAt)}
          {o.payer && (
            <>
              {" "}
              · {COPY.from}{" "}
              <span className="font-mono">{shortAddress(o.payer)}</span>
            </>
          )}
        </div>
        <div
          className={cn(
            "text-sm font-semibold",
            o.status === "needs_attention"
              ? "text-destructive"
              : o.status === "fulfilled"
                ? "text-ok"
                : "text-muted-foreground",
          )}
        >
          {COPY.status[o.status]}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="tabular font-bold">
          {o.total.amount} {o.total.asset}
        </span>
        {o.txHash && (
          <a
            href={explorerTxUrl(o.txHash)}
            target="_blank"
            rel="noreferrer"
            aria-label={COPY.receipt}
            className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ExternalLink className="size-4" />
          </a>
        )}
      </div>
    </li>
  );
}
