"use client";

import { Button } from "@/components/ui/button";
import { useIsMounted } from "@/hooks/useIsMounted";
import { useFreighterAccount } from "@/hooks/useFreighterAccount";
import { useWallet } from "@/contexts/WalletContext";
import { FREIGHTER_INSTALL_URL } from "@/lib/stellarWallet";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";
import { LogOut, Copy, Check } from "lucide-react";
import { truncateAddress } from "@/lib/format";

export const ConnectButton = () => {
  const { isLoading, data } = useFreighterAccount();
  const wallet = useWallet();
  const mounted = useIsMounted();
  const [copied, setCopied] = useState(false);

  //   console.log(account);
  const handleCopy = () => {
    if (!data?.address) return;
    navigator.clipboard.writeText(data?.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDisconnect = () => {
    // Freighter has no programmatic disconnect: forget the account and the
    // seller session on this site.
    wallet.disconnect();
  };

  return (
    <div>
      {!mounted || isLoading ? (
        // Same footprint as the real button, so nothing flashes or shifts.
        <span
          aria-busy="true"
          aria-label="Checking your wallet"
          className="inline-block h-9 w-36 rounded-pill border border-border bg-card"
        />
      ) : data && data.address ? (
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="rounded-pill">
              <span aria-hidden className="size-2 rounded-full bg-ok" />
              <span>
                Your wallet:{" "}
                <span className="font-mono">
                  {truncateAddress(data.address)}
                </span>
              </span>
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-md overflow-hidden">
            <DialogHeader>
              <DialogTitle>Wallet Details</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 min-w-0">
              {/* Address */}
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Address</p>
                <div className="items-center gap-4 flex-1">
                  <span className="font-mono text-sm wrap-break-word">
                    {data.address}
                  </span>
                  <button
                    onClick={handleCopy}
                    className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {copied ? (
                      <Check className="size-4 text-green-500" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Balances */}
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Balances</p>
                <div className="rounded-md divide-y">
                  {isLoading ? (
                    <div className="px-3 py-4 text-center text-sm text-muted-foreground animate-pulse">
                      Loading balances...
                    </div>
                  ) : data.accountBalances?.length === 0 ? (
                    <div className="px-3 py-4 text-center text-sm text-muted-foreground">
                      No balances found
                    </div>
                  ) : (
                    data.accountBalances?.map((b) => (
                      <div
                        key={b.asset}
                        className="flex items-center  px-3 py-2"
                      >
                        <span className="font-medium text-sm">{b.asset}</span>
                        &nbsp; - {"    "} &nbsp;
                        <span className="text-md ">{b.amount}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Disconnect */}
              <Button
                variant="destructive"
                className="w-full"
                onClick={handleDisconnect}
              >
                <LogOut className="size-4" />
                Disconnect
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      ) : wallet.status === "no-freighter" ? (
        <Button variant="outline" className="rounded-pill" asChild>
          <a href={FREIGHTER_INSTALL_URL} target="_blank" rel="noreferrer">
            Get a Stellar wallet
          </a>
        </Button>
      ) : (
        <Button
          variant="outline"
          className="rounded-pill"
          onClick={() => void wallet.connect()}
          disabled={wallet.connecting}
        >
          {wallet.connecting ? "Connecting…" : "Connect wallet"}
        </Button>
      )}
    </div>
  );
};
