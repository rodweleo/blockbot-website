"use client";

import { SectionLabel } from "@/components/SectionLabel";
import { SellerGate } from "@/components/seller/SellerGate";
import { SellerDashboard } from "@/components/seller/SellerDashboard";
import { useWallet } from "@/contexts/WalletContext";
import { truncateAddress } from "@/lib/format";

export default function DashboardPage() {
  const { address, signedIn } = useWallet();

  return (
    <div className="container mx-auto py-12 px-4">
      <header className="mb-8">
        <SectionLabel>{"// dashboard"}</SectionLabel>
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tighter">
          Your sales
        </h1>
        {signedIn && address && (
          <p className="mt-2 font-mono text-sm text-muted-foreground">
            signed in as{" "}
            <span className="text-primary" title={address}>
              {truncateAddress(address)}
            </span>
          </p>
        )}
      </header>
      <SellerGate>
        <SellerDashboard />
      </SellerGate>
    </div>
  );
}
