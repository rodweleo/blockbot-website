"use client";

import { useState } from "react";
import { FileText, Loader2, Package, Ticket, Trash2, Type } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SellerProduct } from "@/lib/linksApi";
import { STORE_COPY } from "@/content/store";
import { useProducts, useStoreChange } from "./useStore";
import { card, errorText, smallButton } from "./styles";

const COPY = STORE_COPY.products;
const ICON = { file: FileText, text: Type, code: Ticket } as const;

export function ProductsList({
  onEdit,
}: {
  onEdit: (p: SellerProduct) => void;
}) {
  const [pages, setPages] = useState(1);
  const list = useProducts(pages);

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
  const { products, total } = list.data;
  if (total === 0) {
    return (
      <p className={cn(card, "p-8 text-center text-muted-foreground")}>
        {COPY.empty}
      </p>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{COPY.total(total)}</p>
      <ul className={cn(card, "divide-y divide-border")}>
        {products.map((p) => (
          <ProductRow key={p.sku} product={p} onEdit={() => onEdit(p)} />
        ))}
      </ul>
      {products.length < total && (
        <button
          className={smallButton}
          onClick={() => setPages((n) => n + 1)}
          disabled={list.isFetching}
        >
          {list.isFetching && <Loader2 className="size-3.5 animate-spin" />}
          {COPY.more}
        </button>
      )}
    </div>
  );
}

function ProductRow({
  product: p,
  onEdit,
}: {
  product: SellerProduct;
  onEdit: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const remove = useStoreChange((api, sku: string) => api.deleteProduct(sku));
  const Icon = p.delivery ? ICON[p.delivery] : Package;

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1 basis-48">
          <div className="truncate font-semibold">{p.title}</div>
          <div className="text-sm text-muted-foreground">
            <span className="tabular">
              {p.price} {p.currency}
            </span>{" "}
            · <span className="font-mono break-all">{p.sku}</span>
          </div>
        </div>
        <div className="text-sm">
          {p.problem ? (
            <span className="font-semibold text-destructive">
              {COPY.problems[p.problem]}
            </span>
          ) : (
            <span className="text-muted-foreground">
              {COPY.onSale} ·{" "}
              {p.available === null ? COPY.unlimited : COPY.left(p.available)}
            </span>
          )}
        </div>
        {!confirming && (
          <div className="flex items-center gap-2">
            <button
              className={smallButton}
              onClick={onEdit}
              aria-label={`${COPY.edit} ${p.title}`}
            >
              {COPY.edit}
            </button>
            <button
              className={smallButton}
              onClick={() => setConfirming(true)}
              aria-label={`${COPY.remove} ${p.title}`}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        )}
      </div>
      {confirming && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {COPY.removeConfirm}
          </span>
          <button
            className={cn(smallButton, "text-destructive")}
            onClick={() => remove.mutate(p.sku)}
            disabled={remove.isPending}
          >
            {remove.isPending && <Loader2 className="size-3.5 animate-spin" />}
            {COPY.remove}
          </button>
          <button className={smallButton} onClick={() => setConfirming(false)}>
            {COPY.keep}
          </button>
        </div>
      )}
      {remove.isError && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {errorText(remove.error)}
        </p>
      )}
    </li>
  );
}
