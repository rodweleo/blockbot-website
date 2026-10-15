"use client";

import { SectionLabel } from "@/components/SectionLabel";
import { SellerGate } from "@/components/seller/SellerGate";
import { SellWizard } from "@/components/sell/SellWizard";

export default function SellPage() {
  return (
    <div className="container mx-auto py-12 px-4">
      <header className="mb-8">
        <SectionLabel>{"// sell"}</SectionLabel>
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
          Put a price on anything
        </h1>
        <p className="mt-2 text-sm text-muted-foreground max-w-xl">
          Upload a file, paste some text or link an API. Get one link that
          people and AI agents can pay to open. Payments go straight to your
          wallet.
        </p>
      </header>
      <SellerGate>
        <SellWizard />
      </SellerGate>
    </div>
  );
}
