"use client";

import { PageHeader } from "@/components/app/PageHeader";
import { SalesList } from "@/components/seller/SellerLists";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.app;

export default function SalesPage() {
  return (
    <>
      <PageHeader title={COPY.salesTitle} lead={COPY.salesLead} />
      <SalesList />
    </>
  );
}
