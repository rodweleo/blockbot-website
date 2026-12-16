"use client";

import { Loader2 } from "lucide-react";
import { isWalletsOff } from "@/lib/buyerApi";
import { BUYER_COPY } from "@/content/buyer";
import { BuyerGate, BuyerPage } from "./BuyerGate";
import { ConnectionsCard } from "./ConnectionsCard";
import { LimitsCard } from "./LimitsCard";
import { PurchasesCard } from "./PurchasesCard";
import { WalletCard } from "./WalletCard";
import { useBuyerMe } from "./useBuyerData";

/** /wallet: the buyer's wallet, limits, purchases and connected apps. */
export function WalletPage() {
  return (
    <BuyerPage title={BUYER_COPY.wallet.title} lead={BUYER_COPY.wallet.lead}>
      <BuyerGate>
        <WalletSections />
      </BuyerGate>
    </BuyerPage>
  );
}

function WalletSections() {
  const me = useBuyerMe();

  if (me.isPending) {
    return (
      <p role="status" className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {BUYER_COPY.loading}
      </p>
    );
  }
  if (me.isError) {
    return (
      <p role="alert" className="text-destructive">
        {isWalletsOff(me.error) ? BUYER_COPY.off : BUYER_COPY.wallet.unavailable}
      </p>
    );
  }

  return (
    <>
      <WalletCard />
      <LimitsCard key={me.data.id} limits={me.data.limits} />
      <PurchasesCard />
      <ConnectionsCard />
    </>
  );
}
