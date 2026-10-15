"use client";

import { useState } from "react";
import { ArrowLeft, Check, ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError, type Asset, type WithdrawalResult } from "@/lib/linksApi";
import { explorerTxUrl } from "@/lib/stellarWallet";
import type { BalanceView, WithdrawOption } from "@/lib/balanceView";
import {
  PLATFORM_FEE_PERCENT,
  feeAmount,
  sellerShare,
  shortAddress,
} from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import { TokenLogo } from "@/components/tokens/TokenLogo";
import { UsdcSetup } from "./UsdcSetup";
import { useWithdrawOption } from "./useSeller";

const COPY = SELLER_COPY.balance;
const primary =
  "press inline-flex w-full items-center justify-center gap-2 rounded-pill bg-primary px-5 py-3.5 font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-50";

const assetsOf = (o: WithdrawOption): Asset[] =>
  o === "ALL" ? ["USDC", "XLM"] : [o];

/** "12 USDC + 1 XLM" for the chosen currencies that have a balance. */
function joinAmounts(
  view: BalanceView,
  option: WithdrawOption,
  pick: (amount: string) => string,
): string {
  return view.rows
    .filter((r) => assetsOf(option).includes(r.asset) && r.amount !== "0")
    .map((r) => `${pick(r.amount)} ${r.asset}`)
    .join(" + ");
}

export function WithdrawSheet({
  open,
  onOpenChange,
  view,
  usdcBlocked,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  view: BalanceView;
  usdcBlocked: boolean;
}) {
  const wallet = useWallet();
  const withdraw = useWithdrawOption();
  const blocked = (o: WithdrawOption) =>
    usdcBlocked &&
    assetsOf(o).some(
      (a) =>
        a === "USDC" &&
        view.rows.find((r) => r.asset === "USDC")?.amount !== "0",
    );
  const usable = view.options.filter((o) => !blocked(o));
  const [choice, setChoice] = useState<WithdrawOption | null>(null);
  const [step, setStep] = useState<"choose" | "review" | "done">("choose");
  const [results, setResults] = useState<WithdrawalResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [needsUsdc, setNeedsUsdc] = useState(false);

  const selected = choice ?? usable[0] ?? null;
  // One currency (or everything else blocked): skip straight to review.
  const showChoose = step === "choose" && view.options.length > 1;
  const current = showChoose ? "choose" : step === "choose" ? "review" : step;

  function reset(next: boolean) {
    onOpenChange(next);
    if (!next) {
      setStep("choose");
      setChoice(null);
      setResults([]);
      setError(null);
      setNeedsUsdc(false);
      withdraw.reset();
    }
  }

  async function confirm() {
    if (!selected) return;
    setError(null);
    try {
      setResults(await withdraw.mutateAsync(selected));
      setStep("done");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        reset(false);
        wallet.signOut();
      } else if (e instanceof ApiError && e.code === "needs_trustline") {
        setNeedsUsdc(true);
      } else {
        setError(e instanceof Error ? e.message : "Something went wrong.");
      }
    }
  }

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent className="sheet-pop gap-0 rounded-card border-[1.5px] border-foreground bg-card p-6 sm:max-w-md">
        <DialogTitle className="font-display text-2xl">
          {current === "done" ? COPY.doneTitle : COPY.sheetTitle}
        </DialogTitle>
        <DialogDescription className="mt-1 text-muted-foreground">
          {current === "done" ? COPY.doneBody : COPY.sheetLead}
        </DialogDescription>

        {current === "choose" && (
          <div className="mt-5 space-y-2" role="radiogroup">
            {view.options.map((o) => {
              const off = blocked(o);
              return (
                <button
                  key={o}
                  role="radio"
                  aria-checked={selected === o}
                  disabled={off}
                  onClick={() => setChoice(o)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 rounded-[14px] border-[1.5px] px-4 py-3 text-left",
                    selected === o
                      ? "border-foreground bg-sun-wash"
                      : "border-border hover:border-foreground",
                    off && "cursor-not-allowed opacity-50",
                  )}
                >
                  <span className="flex items-center gap-3">
                    {o === "ALL" ? (
                      <span className="flex -space-x-2">
                        <TokenLogo asset="USDC" className="size-7" />
                        <TokenLogo asset="XLM" className="size-7" />
                      </span>
                    ) : (
                      <TokenLogo asset={o} className="size-7" />
                    )}
                    <span>
                      <span className="block font-bold">
                        {o === "ALL" ? COPY.everything : `${o} ${COPY.only}`}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {o === "ALL" ? COPY.everythingHint : COPY.tokenNames[o]}
                      </span>
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-right font-bold">
                    {o === "ALL" && view.receiveUsd
                      ? `≈ $${view.receiveUsd}`
                      : joinAmounts(view, o, (a) =>
                          sellerShare(a, PLATFORM_FEE_PERCENT),
                        )}
                  </span>
                </button>
              );
            })}
            {usdcBlocked && (
              <div className="pt-2 text-sm">
                <p className="text-muted-foreground">{COPY.usdcBlocked}</p>
                <UsdcSetup compact />
              </div>
            )}
            <button
              className={cn(primary, "mt-4")}
              disabled={!selected}
              onClick={() => setStep("review")}
            >
              {COPY.withdraw}
            </button>
          </div>
        )}

        {current === "review" && !selected && (
          <div className="mt-5 text-sm" role="alert">
            <p>{COPY.usdcBlocked}</p>
            <UsdcSetup compact />
          </div>
        )}

        {current === "review" && selected && (
          <div className="mt-5">
            <dl className="tabular space-y-2 border-y border-border py-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{COPY.balanceLabel}</dt>
                <dd className="text-right">
                  {joinAmounts(view, selected, (a) => a)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{COPY.feeLabel}</dt>
                <dd className="text-right text-muted-foreground">
                  −{" "}
                  {joinAmounts(view, selected, (a) =>
                    feeAmount(a, PLATFORM_FEE_PERCENT),
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4 text-base font-bold">
                <dt>{COPY.receiveLabel}</dt>
                <dd className="text-right">
                  {joinAmounts(view, selected, (a) =>
                    sellerShare(a, PLATFORM_FEE_PERCENT),
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{COPY.toLabel}</dt>
                <dd className="font-mono">
                  {wallet.address ? shortAddress(wallet.address) : ""}
                </dd>
              </div>
            </dl>

            {needsUsdc && (
              <div className="mt-4 text-sm" role="alert">
                <p>{COPY.usdcBlocked}</p>
                <UsdcSetup compact />
              </div>
            )}
            {error && (
              <p role="alert" className="mt-4 text-sm text-destructive">
                {error}
              </p>
            )}

            <button
              className={cn(primary, "mt-5")}
              disabled={withdraw.isPending}
              onClick={() => void confirm()}
            >
              {withdraw.isPending && (
                <Loader2 className="size-4 animate-spin" />
              )}
              {withdraw.isPending
                ? COPY.working
                : selected === "ALL"
                  ? COPY.confirmAll
                  : `${COPY.withdraw} ${joinAmounts(view, selected, (a) =>
                      sellerShare(a, PLATFORM_FEE_PERCENT),
                    )}`}
            </button>
            {view.options.length > 1 && !withdraw.isPending && (
              <button
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold underline"
                onClick={() => setStep("choose")}
              >
                <ArrowLeft className="size-4" /> {COPY.back}
              </button>
            )}
          </div>
        )}

        {current === "done" && (
          <div className="mt-5">
            {results.length === 0 ? (
              <p className="text-muted-foreground">{COPY.nothingNow}</p>
            ) : (
              <ul className="divide-y divide-border border-y border-border">
                {results.map((r) => (
                  <li
                    key={r.txHash}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid size-7 place-items-center rounded-full bg-ok-bg text-ok">
                        <Check className="size-4" />
                      </span>
                      <span className="tabular font-bold">
                        {r.seller} {r.asset}
                      </span>
                    </span>
                    <a
                      href={explorerTxUrl(r.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold underline"
                    >
                      {COPY.viewTx} <ExternalLink className="size-3.5" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <button
              className={cn(primary, "mt-5")}
              onClick={() => reset(false)}
            >
              {COPY.done}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
