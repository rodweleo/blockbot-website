"use client";

import { Button } from "@/components/ui/button";
import { useIsMounted } from "@/hooks/useIsMounted";
import { useFreighterAccount } from "@/hooks/useFreighterAccount";
import { useWallet } from "@/contexts/WalletContext";
import { FREIGHTER_INSTALL_URL } from "@/lib/stellarWallet";
import { AccountMenu } from "@/components/seller/AccountMenu";

/** Wallet state in the nav: connect, get a wallet, or the shop menu. */
export const ConnectButton = () => {
  const { isLoading, data } = useFreighterAccount();
  const wallet = useWallet();
  const mounted = useIsMounted();

  if (!mounted || isLoading) {
    // Same footprint as the real button, so nothing flashes or shifts.
    return (
      <span
        aria-busy="true"
        aria-label="Checking your wallet"
        className="inline-block h-9 w-36 rounded-pill border border-border bg-card"
      />
    );
  }

  if (data?.address) return <AccountMenu address={data.address} />;

  if (wallet.status === "no-freighter") {
    return (
      <Button variant="outline" className="rounded-pill" asChild>
        <a href={FREIGHTER_INSTALL_URL} target="_blank" rel="noreferrer">
          Get a Stellar wallet
        </a>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      className="rounded-pill"
      onClick={() => void wallet.connect()}
      disabled={wallet.connecting}
    >
      {wallet.connecting ? "Connecting…" : "Connect wallet"}
    </Button>
  );
};
