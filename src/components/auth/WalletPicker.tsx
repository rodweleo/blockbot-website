"use client";

import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { APP_NETWORK } from "@/lib/stellarWallet";
import { walletsFor, type WalletInfo } from "@/lib/walletList";
import { WALLETCONNECT_PROJECT_ID } from "@/lib/walletKit";
import { WALLET_COPY } from "@/content/wallet";

type Props = {
  open: boolean;
  connecting: boolean;
  error: { message: string; link?: { href: string; text: string } } | null;
  onPick: (wallet: WalletInfo) => void;
  onClose: () => void;
};

/** "Choose your wallet": every wallet a seller can sign in with. */
export function WalletPicker({
  open,
  connecting,
  error,
  onPick,
  onClose,
}: Props) {
  const wallets = walletsFor("sign-in", {
    network: APP_NETWORK,
    walletConnectProjectId: WALLETCONNECT_PROJECT_ID,
  });

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sheet-pop gap-0 rounded-card border-[1.5px] border-foreground bg-card p-6 sm:max-w-md">
        <DialogTitle className="font-display text-2xl">
          {WALLET_COPY.title}
        </DialogTitle>
        <DialogDescription className="mt-2 text-muted-foreground">
          {WALLET_COPY.lead}
        </DialogDescription>

        <ul className="mt-5 grid gap-2">
          {wallets.map((w) => (
            <li key={w.id}>
              <button
                type="button"
                disabled={connecting}
                onClick={() => onPick(w)}
                className="press flex w-full items-center justify-between gap-3 rounded-[12px] border-[1.5px] border-border bg-card px-4 py-3 text-left hover:border-foreground disabled:opacity-60"
              >
                <span className="min-w-0">
                  <span className="block font-bold">{w.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {w.hint}
                  </span>
                </span>
                {connecting && (
                  <Loader2
                    aria-hidden
                    className="size-4 shrink-0 animate-spin text-muted-foreground"
                  />
                )}
              </button>
            </li>
          ))}
        </ul>

        {error && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {error.message}{" "}
            {error.link && (
              <a
                href={error.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline"
              >
                {error.link.text}
              </a>
            )}
          </p>
        )}

        <p className="mt-5 text-sm text-muted-foreground">{WALLET_COPY.help}</p>
      </DialogContent>
    </Dialog>
  );
}
