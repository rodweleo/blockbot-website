"use client";

import { useEffect, useState } from "react";
import { Check, Copy, ExternalLink, Loader2, RefreshCw, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuyer } from "@/contexts/BuyerContext";
import { createWallet, payErrorText } from "@/lib/approvalFlow";
import { runChallenge } from "@/lib/circleWallet";
import { formatUsdc, safeRedirect } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { card, primaryButton, secondaryButton, textLink } from "./styles";
import { useBuyerMe, useBuyerWallet, useRefreshBuyer } from "./useBuyerData";

const COPY = BUYER_COPY.wallet;
const FAUCET = "https://faucet.circle.com";
const SLOW_MS = 30_000;

/** Create the wallet (Circle's window), then address, balance and faucet. */
export function WalletCard() {
  const { api, onApiError } = useBuyer();
  const me = useBuyerMe();
  const [phase, setPhase] = useState<"idle" | "opening" | "settingUp">("idle");
  const [error, setError] = useState<string | null>(null);
  const [slow, setSlow] = useState(false);
  const wallet = useBuyerWallet(phase === "settingUp");
  const refresh = useRefreshBuyer();

  const status = wallet.data?.status;
  const settingUp = phase === "settingUp" || status === "creating";

  // Circle finishes in the background: once the wallet is ready, stop
  // waiting and reload the account (address, balance).
  useEffect(() => {
    if (status === "ready" && phase === "settingUp") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase("idle");
      void refresh();
    }
  }, [status, phase, refresh]);

  useEffect(() => {
    if (!settingUp) return;
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => {
      clearTimeout(t);
      setSlow(false);
    };
  }, [settingUp]);

  async function create() {
    setError(null);
    setPhase("opening");
    try {
      await createWallet({ api, runChallenge });
      setPhase("settingUp");
      void wallet.refetch();
    } catch (e) {
      onApiError(e);
      setError(payErrorText(e));
      setPhase("idle");
    }
  }

  return (
    <section aria-labelledby="wallet-title" className={cn(card, "space-y-4 p-5 sm:p-6")}>
      <h2 id="wallet-title" className="font-display text-xl">
        {status === "ready" ? COPY.title : COPY.create.title}
      </h2>

      {wallet.isPending ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {BUYER_COPY.loading}
        </p>
      ) : wallet.isError && !settingUp ? (
        <p role="alert" className="text-destructive">
          {COPY.unavailable}
        </p>
      ) : settingUp ? (
        <p role="status" className="flex items-start gap-2">
          <Loader2 className="mt-1 size-4 shrink-0 animate-spin" aria-hidden />
          <span>{slow ? COPY.settingUpSlow : COPY.settingUp}</span>
        </p>
      ) : status === "ready" && wallet.data?.address ? (
        <ReadyWallet
          address={wallet.data.address}
          usdc={wallet.data.usdc ?? me.data?.wallet?.usdc ?? "0"}
          explorerUrl={safeRedirect(me.data?.wallet?.explorerUrl) ?? undefined}
          faucetUrl={safeRedirect(wallet.data.faucetUrl) ?? FAUCET}
          refreshing={wallet.isFetching}
          onRefresh={() => void refresh()}
        />
      ) : (
        <>
          <p className="text-muted-foreground">{COPY.create.body}</p>
          <button
            type="button"
            onClick={() => void create()}
            disabled={phase === "opening"}
            className={cn(primaryButton, "w-full sm:w-auto")}
          >
            {phase === "opening" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              <Wallet className="size-4" aria-hidden />
            )}
            {phase === "opening" ? COPY.create.opening : COPY.create.cta}
          </button>
        </>
      )}

      <div aria-live="polite" className="text-sm">
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

function ReadyWallet({
  address,
  usdc,
  explorerUrl,
  faucetUrl,
  refreshing,
  onRefresh,
}: {
  address: string;
  usdc: string;
  explorerUrl?: string;
  faucetUrl: string;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen to select by hand.
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold">{COPY.addressLabel}</p>
        <p className="mt-1 break-all rounded-xl border border-border bg-background px-3 py-2 font-mono text-sm">
          {address}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="button" onClick={() => void copy()} className={secondaryButton}>
            {copied ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <Copy className="size-4" aria-hidden />
            )}
            {COPY.copy}
          </button>
          {explorerUrl && (
            <a
              href={explorerUrl}
              target="_blank"
              rel="noreferrer"
              className={cn(textLink, "inline-flex items-center gap-1 text-sm")}
            >
              {COPY.viewAddress}
              <ExternalLink className="size-3.5" aria-hidden />
              <span className="sr-only">{COPY.opensNewTab}</span>
            </a>
          )}
        </div>
        <p aria-live="polite" className="mt-1 min-h-5 text-sm text-ok">
          {copied ? COPY.copied : ""}
        </p>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{COPY.balanceLabel}</p>
          <p className="tabular font-display text-3xl">
            {COPY.balance(formatUsdc(usdc))}
          </p>
          <p className="text-sm text-muted-foreground">{COPY.balanceNote}</p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className={secondaryButton}
        >
          <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden />
          {COPY.refresh}
        </button>
      </div>

      <div className="rounded-xl border border-border p-4">
        <h3 className="font-bold">{COPY.fundTitle}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{COPY.fundBody}</p>
        <a
          href={faucetUrl}
          target="_blank"
          rel="noreferrer"
          className={cn(primaryButton, "mt-3")}
        >
          {COPY.fundCta}
          <ExternalLink className="size-4" aria-hidden />
          <span className="sr-only">{COPY.opensNewTab}</span>
        </a>
      </div>
    </div>
  );
}
