"use client";

import { useQuery } from "@tanstack/react-query";
import { useWallet } from "@/contexts/WalletContext";
import { StatCard } from "@/components/stats/StatCard";
import { toStatCards } from "@/lib/statsView";

// Live totals from the hosted service's GET /api/stats. If the service can't
// be reached, the page says so and shows no numbers at all.

export default function StatsPage() {
  const { api } = useWallet();
  const stats = useQuery({
    queryKey: ["public-stats"],
    queryFn: () => api.stats(),
    refetchInterval: 60_000,
  });

  return (
    <main className="container mx-auto px-4 py-12 md:py-20">
      <h1 className="font-display text-4xl sm:text-5xl">Paylight in numbers</h1>
      {stats.data && (
        <p className="mt-3 text-muted-foreground">
          Live totals from the Paylight service, as of{" "}
          {new Date(stats.data.asOf).toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit",
          })}
          {stats.data.network === "testnet" &&
            ". Test mode: no real money moves yet."}
        </p>
      )}

      {stats.isPending ? (
        <p className="mt-10 text-muted-foreground" role="status">
          Loading the latest totals…
        </p>
      ) : stats.isError ? (
        <p className="mt-10 max-w-[62ch]" role="alert">
          We can&apos;t reach Paylight right now, so there are no numbers to
          show. Try again in a minute.
        </p>
      ) : (
        <dl className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {toStatCards(stats.data).map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
        </dl>
      )}
    </main>
  );
}
