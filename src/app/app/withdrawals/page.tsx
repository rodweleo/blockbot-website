"use client";

import { PageHeader } from "@/components/app/PageHeader";
import { ArcCard } from "@/components/seller/ArcCard";
import { BalanceCard } from "@/components/seller/BalanceCard";
import { EarningsNote, WithdrawalsList } from "@/components/seller/SellerLists";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.app;

export default function WithdrawalsPage() {
  return (
    <>
      <PageHeader title={COPY.withdrawalsTitle} lead={COPY.withdrawalsLead} />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        <div className="space-y-6">
          <BalanceCard />
          <EarningsNote />
          <ArcCard />
        </div>
        <WithdrawalsList />
      </div>
    </>
  );
}
