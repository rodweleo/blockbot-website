"use client";

import { SellerGate } from "@/components/seller/SellerGate";
import { SellerDashboard } from "@/components/seller/SellerDashboard";
import { SellingAs } from "@/components/seller/SellingAs";
import { useWallet } from "@/contexts/WalletContext";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.dashboard;

export default function DashboardPage() {
  const { signedIn } = useWallet();

  return (
    <main className="container mx-auto px-4 py-12">
      <header className="mb-8">
        <h1 className="font-display text-4xl sm:text-5xl">{COPY.title}</h1>
        {signedIn && <SellingAs className="mt-2" />}
      </header>
      <SellerGate>
        <SellerDashboard />
      </SellerGate>
    </main>
  );
}
