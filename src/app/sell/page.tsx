"use client";

import { SellerGate } from "@/components/seller/SellerGate";
import { SellWizard } from "@/components/sell/SellWizard";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.sellPage;

export default function SellPage() {
  return (
    <main className="container mx-auto px-4 py-12">
      <header className="mb-8">
        <h1 className="font-display text-4xl sm:text-5xl">{COPY.title}</h1>
        <p className="mt-3 max-w-[62ch] text-lg text-muted-foreground">
          {COPY.lead}
        </p>
      </header>
      <SellerGate>
        <SellWizard />
      </SellerGate>
    </main>
  );
}
