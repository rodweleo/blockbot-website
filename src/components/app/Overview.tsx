"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { greeting, onboardingSteps } from "@/lib/appShell";
import { SELLER_COPY } from "@/content/seller";
import { BalanceCard } from "@/components/seller/BalanceCard";
import { SalesList } from "@/components/seller/SellerLists";
import {
  useEarnings,
  useSellerAccount,
  useSellerLinks,
} from "@/components/seller/useSeller";
import { PageHeader } from "./PageHeader";

const COPY = SELLER_COPY.app;
const card = "rounded-card border border-border bg-card";

export function Overview() {
  const me = useSellerAccount();
  const links = useSellerLinks();
  const earnings = useEarnings();
  // The hour is read after mount so the server and client render the same.
  const [hour, setHour] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHour(new Date().getHours());
  }, []);

  const totals = earnings.data?.totals;
  const steps = onboardingSteps({
    hasName: !!me.data?.displayName,
    links: links.data?.length ?? 0,
    sales: totals?.count ?? 0,
    usdcReady: earnings.data?.canReceive?.USDC === true,
  });
  const loaded = !!me.data && !!links.data && !!earnings.data;
  const showSteps = loaded && !steps.every((s) => s.done);
  const earned = [
    totals?.USDC && totals.USDC !== "0" ? `${totals.USDC} USDC` : null,
    totals?.XLM && totals.XLM !== "0" ? `${totals.XLM} XLM` : null,
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        title={greeting(hour ?? 12, me.data?.displayName)}
        lead={COPY.overviewLead}
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
        <BalanceCard />

        <div className="space-y-6">
          <dl className="grid grid-cols-3 gap-3">
            {[
              [COPY.statsSales, totals ? String(totals.count) : "—"],
              [COPY.statsLinks, links.data ? String(links.data.length) : "—"],
              [COPY.statsEarned, earned.length ? earned.join(" + ") : "0"],
            ].map(([label, value]) => (
              <div
                key={label}
                className={cn(card, "flex min-w-0 flex-col-reverse p-4")}
              >
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd
                  className="tabular truncate font-display text-2xl"
                  title={value}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          {showSteps && (
            <section aria-labelledby="get-started" className={cn(card, "p-5")}>
              <h2 id="get-started" className="font-bold">
                {COPY.getStarted}
              </h2>
              <ol className="mt-3 space-y-1">
                {steps.map((s) => (
                  <li key={s.id}>
                    <Link
                      href={s.href}
                      className="flex items-center gap-3 rounded-[10px] px-2 py-2 hover:bg-muted"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px]",
                          s.done
                            ? "border-ok bg-ok text-white"
                            : "border-foreground",
                        )}
                      >
                        {s.done && <Check className="size-3.5" />}
                      </span>
                      <span
                        className={cn(
                          s.done && "text-muted-foreground line-through",
                        )}
                      >
                        {s.label}
                      </span>
                      <span className="sr-only">
                        {s.done ? "(done)" : "(to do)"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      </div>

      <section aria-labelledby="latest-sales" className="mt-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="latest-sales" className="font-display text-2xl">
            {COPY.latestSales}
          </h2>
          <Link href="/app/sales" className="font-semibold underline">
            {COPY.seeAllSales}
          </Link>
        </div>
        <SalesList limit={5} />
      </section>
    </>
  );
}
