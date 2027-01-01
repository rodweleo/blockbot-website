"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { toBalanceView } from "@/lib/balanceView";
import { approxKes } from "@/lib/kes";
import { shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import { TOKEN_COLOR, TokenLogo } from "@/components/tokens/TokenLogo";
import { useEarnings, usePrices } from "./useSeller";
import { WithdrawSheet } from "./WithdrawSheet";

const COPY = SELLER_COPY.balance;

/** The "Passbook": your balance per token, the share bar, one Withdraw. */
export function BalanceCard() {
  const wallet = useWallet();
  const earnings = useEarnings();
  const prices = usePrices();
  const [open, setOpen] = useState(false);

  const view = toBalanceView(
    earnings.data?.available,
    prices.data ? { USDC: prices.data.USDC, XLM: prices.data.XLM } : null,
  );
  const usdcBlocked = earnings.data?.canReceive?.USDC === false;

  return (
    <section
      aria-labelledby="balance-title"
      className="rounded-2xl bg-ink p-6 text-background shadow-[0_12px_28px_rgba(19,32,63,0.18)] sm:p-7"
    >
      <h2 id="balance-title" className="text-sm font-semibold text-ink-muted">
        {COPY.title}
      </h2>

      {earnings.isPending ? (
        <Loader2
          aria-label="Loading your balance"
          className="mt-5 size-6 animate-spin text-ink-muted"
        />
      ) : earnings.isError || !view ? (
        <p role="alert" className="mt-3 text-ink-muted">
          {COPY.unavailable}
        </p>
      ) : (
        <>
          {view.totalUsd !== null ? (
            <>
              <p className="tabular mt-2 font-display text-5xl leading-none">
                ≈ ${view.totalUsd}
              </p>
              {Number(view.totalUsd) > 0 &&
                approxKes(view.totalUsd, "USDC", prices.data) && (
                  <p className="tabular mt-1.5 text-ink-muted">
                    {approxKes(view.totalUsd, "USDC", prices.data)}
                  </p>
                )}
              {view.receiveUsd !== null && Number(view.totalUsd) > 0 && (
                <p className="mt-2 text-sm text-ink-muted">
                  {COPY.receivePrefix} ≈ ${view.receiveUsd} {COPY.receiveSuffix}
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">{COPY.noPrice}</p>
          )}

          {view.shares && (
            <>
              <div
                role="img"
                aria-label={view.shares
                  .map((s) => `${s.pct}% ${s.asset}`)
                  .join(", ")}
                className="mt-6 flex h-2.5 gap-0.5 overflow-hidden rounded-pill"
              >
                {view.shares.map((s) => (
                  <span
                    key={s.asset}
                    style={{ flex: s.pct, background: TOKEN_COLOR[s.asset] }}
                  />
                ))}
              </div>
              <ul className="mt-2 flex gap-4 text-xs text-ink-muted">
                {view.shares.map((s) => (
                  <li
                    key={s.asset}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span
                      aria-hidden
                      className="size-2.5 rounded-[3px]"
                      style={{ background: TOKEN_COLOR[s.asset] }}
                    />
                    {s.asset} {s.pct}%
                  </li>
                ))}
              </ul>
            </>
          )}

          <ul className="mt-5 border-t border-ink-line">
            {view.rows.map((r) => (
              <li
                key={r.asset}
                className="flex items-center justify-between gap-3 border-b border-ink-line py-3"
              >
                <span className="flex items-center gap-3">
                  <TokenLogo asset={r.asset} />
                  <span>
                    <span className="block font-bold">{r.asset}</span>
                    <span className="block text-xs text-ink-muted">
                      {COPY.tokenNames[r.asset]}
                    </span>
                  </span>
                </span>
                <span className="text-right">
                  <span className="tabular block font-display text-lg">
                    {r.amount}
                  </span>
                  {r.usd !== null && (
                    <span className="tabular block text-xs text-ink-muted">
                      ≈ ${r.usd}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>

          {view.options.length > 0 ? (
            <button
              onClick={() => setOpen(true)}
              className="press mt-6 w-full rounded-pill bg-sun px-5 py-3.5 font-bold text-ink hover:bg-sun-halo"
            >
              {COPY.withdraw}
            </button>
          ) : (
            <p className="mt-6 rounded-pill border border-ink-line px-5 py-3 text-center text-sm font-semibold text-ink-muted">
              {COPY.nothingToWithdraw}
            </p>
          )}
          {wallet.address && (
            <p className="mt-3 text-center text-xs text-ink-muted">
              {COPY.toWallet}{" "}
              <span className="font-mono">{shortAddress(wallet.address)}</span>{" "}
              · {COPY.speed}
            </p>
          )}

          <WithdrawSheet
            open={open}
            onOpenChange={setOpen}
            view={view}
            usdcBlocked={usdcBlocked}
          />
        </>
      )}
    </section>
  );
}
