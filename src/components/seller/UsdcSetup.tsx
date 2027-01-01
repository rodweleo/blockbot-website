"use client";

import { Check, Loader2 } from "lucide-react";
import { explorerTxUrl } from "@/lib/stellarWallet";
import { useAddUsdc, useEarnings } from "./useSeller";

// Shows whether the seller's wallet can receive USDC, with a one-click fix.
// `compact` is the inline form used next to the price on /sell.

export function UsdcSetup({ compact = false }: { compact?: boolean }) {
  const earnings = useEarnings();
  const add = useAddUsdc();
  const ready = earnings.data?.canReceive?.USDC;

  if (add.isSuccess) {
    return (
      <p className="mt-2 inline-flex flex-wrap items-center gap-1 text-xs text-primary">
        <Check className="h-3.5 w-3.5" /> USDC is on. Your wallet can receive
        USDC now.
        <a
          className="underline"
          href={explorerTxUrl(add.data)}
          target="_blank"
          rel="noreferrer"
        >
          View transaction
        </a>
      </p>
    );
  }
  if (ready === true) {
    return compact ? (
      <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-primary">
        <Check className="h-3.5 w-3.5" /> Your wallet is ready to receive USDC.
      </p>
    ) : null;
  }
  // On the dashboard, only speak up when we know USDC is off.
  if (!compact && ready !== false) return null;

  return (
    <div className="mt-2 text-xs">
      <p className="text-muted-foreground">
        {ready === false
          ? "Your wallet can't receive USDC yet. Turn it on once and your USDC sales can be withdrawn."
          : "To receive USDC, your wallet needs USDC turned on (once)."}{" "}
        It uses 0.5 XLM of your wallet&apos;s balance as a reserve.
      </p>
      <button
        type="button"
        className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border-hairline border-primary/60 text-primary font-display font-medium hover:bg-primary/10 disabled:opacity-50"
        onClick={() => add.mutate()}
        disabled={add.isPending}
      >
        {add.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        Turn on USDC
      </button>
      {add.isError && (
        <p role="alert" className="mt-2 text-destructive">
          {add.error instanceof Error
            ? add.error.message
            : "Couldn't turn on USDC."}
        </p>
      )}
    </div>
  );
}
