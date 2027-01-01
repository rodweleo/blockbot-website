"use client";

import { PageHeader } from "@/components/app/PageHeader";
import { ShopProfile } from "@/components/seller/ShopProfile";
import { useSellerAccount } from "@/components/seller/useSeller";
import { shopLabel } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.shop;

export default function ShopPage() {
  const me = useSellerAccount();
  return (
    <>
      <PageHeader
        title={
          me.data?.displayName ? shopLabel(me.data.displayName) : COPY.title
        }
        lead={COPY.lead}
      />
      <ShopProfile />
    </>
  );
}
