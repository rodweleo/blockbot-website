"use client";

import { SellerGate } from "@/components/seller/SellerGate";
import { ShopProfile } from "@/components/seller/ShopProfile";
import { useSellerAccount } from "@/components/seller/useSeller";
import { useWallet } from "@/contexts/WalletContext";
import { shopLabel } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.shop;

export default function ShopPage() {
  const { signedIn } = useWallet();
  const me = useSellerAccount();

  return (
    <main className="container mx-auto px-4 py-12">
      <header className="mb-8">
        <h1 className="font-display text-4xl sm:text-5xl">
          {signedIn && me.data?.displayName
            ? shopLabel(me.data.displayName)
            : COPY.title}
        </h1>
        <p className="mt-3 max-w-[62ch] text-lg text-muted-foreground">
          {COPY.lead}
        </p>
      </header>
      <SellerGate>
        <ShopProfile />
      </SellerGate>
    </main>
  );
}
