"use client";

import { Button } from "@/components/ui/button";
import { useIsMounted } from "@/hooks/useIsMounted";
import { useWallet } from "@/contexts/WalletContext";
import { AccountMenu } from "@/components/seller/AccountMenu";

/** Wallet state in the nav: sign in (choose a wallet), or the shop menu. */
export const ConnectButton = () => {
  const wallet = useWallet();
  const mounted = useIsMounted();

  if (!mounted || wallet.status === "loading") {
    // Same footprint as the real button, so nothing flashes or shifts.
    return (
      <span
        aria-busy="true"
        aria-label="Checking your wallet"
        className="inline-block h-9 w-36 rounded-pill border border-border bg-card"
      />
    );
  }

  if (wallet.address) return <AccountMenu address={wallet.address} />;

  return (
    <Button
      variant="outline"
      className="rounded-pill"
      onClick={() => void wallet.connect()}
      disabled={wallet.connecting}
    >
      {wallet.connecting ? "Connecting…" : "Sign in"}
    </Button>
  );
};
