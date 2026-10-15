"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { SellerGate } from "@/components/seller/SellerGate";
import { SellerDashboard } from "@/components/seller/SellerDashboard";
import { useWallet } from "@/contexts/WalletContext";
import { shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.dashboard;

export default function DashboardPage() {
  const { address, signedIn } = useWallet();
  const [copied, setCopied] = useState(false);

  async function copyAddress() {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked
    }
  }

  return (
    <main className="container mx-auto px-4 py-12">
      <header className="mb-8">
        <h1 className="font-display text-4xl sm:text-5xl">{COPY.title}</h1>
        {signedIn && address && (
          <p className="mt-2 flex items-center gap-2 text-muted-foreground">
            {COPY.wallet}:{" "}
            <span className="font-mono text-foreground" title={address}>
              {shortAddress(address)}
            </span>
            <button
              onClick={() => void copyAddress()}
              aria-label={COPY.copyAddress}
              className="grid size-11 place-items-center rounded-full hover:bg-muted hover:text-foreground"
            >
              {copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
            </button>
          </p>
        )}
      </header>
      <SellerGate>
        <SellerDashboard />
      </SellerGate>
    </main>
  );
}
