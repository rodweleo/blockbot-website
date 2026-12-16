"use client";

import { ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError } from "@/lib/linksApi";
import { ArcWalletError, arcAddressUrl, arcTxUrl } from "@/lib/arc";
import { shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import { FreshSignInRefused } from "@/lib/freshSignIn";
import { useArc, useArcWithdraw, useLinkArcWallet } from "./useSeller";

const COPY = SELLER_COPY.arc;
const card = "rounded-card border border-border bg-card";
const button =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-bold disabled:opacity-50";

function linkError(e: unknown): string {
  if (e instanceof ArcWalletError) {
    if (e.reason === "none") return COPY.needWallet;
    if (e.reason === "refused") return COPY.refused;
  }
  if (e instanceof FreshSignInRefused) return COPY.signInAgainRefused;
  if (e instanceof ApiError || e instanceof Error) return e.message;
  return "Something went wrong.";
}

// USDC has 6 decimals on Arc. Amounts are added as whole millionths, which
// stay exact as plain numbers far beyond any real balance.
const toUnits = (amount: string) => {
  const [whole, frac = ""] = amount.split(".");
  return Number(whole || "0") * 1e6 + Number(frac.padEnd(6, "0").slice(0, 6));
};
const sum = (amounts: string[]) => amounts.reduce((n, a) => n + toUnits(a), 0);
const usdc = (units: number) => {
  const frac = String(units % 1e6)
    .padStart(6, "0")
    .replace(/0+$/, "");
  return `${Math.floor(units / 1e6)}${frac ? `.${frac}` : ""}`;
};

/** Arc payout wallets: link one, see what each holds, withdraw 90/10. */
export function ArcCard() {
  const { signOut } = useWallet();
  const arc = useArc();
  const link = useLinkArcWallet();
  const withdraw = useArcWithdraw();

  // This Paylight doesn't take Arc payments.
  if (arc.data === null) return null;

  const wallets = arc.data?.wallets ?? [];
  const hasMoney = sum(wallets.map((w) => w.available)) > 0;
  const paidOut = withdraw.data
    ? usdc(sum(withdraw.data.map((r) => r.seller)))
    : null;

  async function doLink() {
    link.reset();
    try {
      await link.mutateAsync();
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) signOut();
    }
  }

  return (
    <section
      aria-labelledby="arc-title"
      className={cn(card, "space-y-4 p-5 sm:p-6")}
    >
      <div>
        <h2 id="arc-title" className="font-display text-lg">
          {COPY.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{COPY.lead}</p>
      </div>

      {arc.isPending ? (
        <Loader2
          aria-label="Loading your Arc wallets"
          className="size-5 animate-spin text-muted-foreground"
        />
      ) : arc.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {COPY.unavailable}
        </p>
      ) : (
        <>
          {wallets.length > 0 && (
            <ul className="divide-y divide-border rounded-xl border border-border">
              {wallets.map((w) => (
                <li
                  key={w.wallet}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3"
                >
                  <div className="min-w-0">
                    <a
                      href={arcAddressUrl(w.wallet)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-sm underline"
                      aria-label={`${COPY.viewWallet}: ${w.wallet}`}
                    >
                      {shortAddress(w.wallet)}
                      <ExternalLink className="size-3.5" />
                    </a>
                    <div className="text-xs text-muted-foreground">
                      {w.active ? COPY.gettingNewSales : COPY.olderWallet}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="tabular font-bold">{w.available} USDC</div>
                    <div className="text-xs text-muted-foreground">
                      {COPY.readyToWithdraw}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {wallets.length > 0 &&
            (hasMoney ? (
              <button
                onClick={() => withdraw.mutate()}
                disabled={withdraw.isPending}
                className={cn(
                  button,
                  "w-full bg-primary text-primary-foreground",
                )}
              >
                {withdraw.isPending && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                {withdraw.isPending ? COPY.withdrawing : COPY.withdraw}
              </button>
            ) : (
              <p className="rounded-pill border border-border px-5 py-3 text-center text-sm font-semibold text-muted-foreground">
                {COPY.nothingToWithdraw}
              </p>
            ))}
          {wallets.length > 0 && (
            <p className="text-xs text-muted-foreground">{COPY.withdrawNote}</p>
          )}

          <div aria-live="polite" className="space-y-1 text-sm">
            {withdraw.isError && (
              <p role="alert" className="text-destructive">
                {withdraw.error.message}
              </p>
            )}
            {withdraw.data && paidOut && withdraw.data.length > 0 && (
              <p className="text-ok">
                {COPY.withdrawn(paidOut)}{" "}
                {withdraw.data.map((r) => (
                  <a
                    key={r.txHash}
                    href={arcTxUrl(r.txHash)}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold underline"
                  >
                    {COPY.viewTx}
                  </a>
                ))}
              </p>
            )}
            {link.isPending && <p>{COPY.linking}</p>}
            {link.isError && (
              <p role="alert" className="text-destructive">
                {linkError(link.error)}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <button
              onClick={() => void doLink()}
              disabled={link.isPending}
              className={cn(
                button,
                wallets.length
                  ? "border border-border hover:border-foreground"
                  : "bg-primary text-primary-foreground",
              )}
            >
              {link.isPending && <Loader2 className="size-4 animate-spin" />}
              {wallets.length ? COPY.change : COPY.link}
            </button>
            <p className="text-xs text-muted-foreground">
              {wallets.length ? COPY.changeNote : COPY.signNote}
            </p>
          </div>
        </>
      )}
    </section>
  );
}
