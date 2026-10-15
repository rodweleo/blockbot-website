"use client";

import Link from "next/link";
import { SELLER_COPY } from "@/content/seller";
import { useSellerAccount } from "./useSeller";

const COPY = SELLER_COPY.shop;

/** "Selling as Amina's Kitchen · Change": the name now lives on /shop. */
export function SellingAs({ className }: { className?: string }) {
  const me = useSellerAccount();
  if (me.isPending || me.isError) return null;
  const name = me.data.displayName;
  return (
    <p className={className}>
      {name ? (
        <>
          <span className="text-muted-foreground">{COPY.sellingAs}</span>{" "}
          <strong>{name}</strong> ·{" "}
          <Link href="/app/shop" className="font-semibold underline">
            {COPY.change}
          </Link>
        </>
      ) : (
        <>
          <span className="text-muted-foreground">{COPY.unnamed}</span>{" "}
          <Link href="/app/shop" className="font-semibold underline">
            {COPY.addName}
          </Link>
        </>
      )}
    </p>
  );
}
