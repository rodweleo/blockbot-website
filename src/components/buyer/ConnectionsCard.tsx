"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { shortDate } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { card, secondaryButton } from "./styles";
import { useConnections, useDisconnect } from "./useBuyerData";

const COPY = BUYER_COPY.connections;

/** AI apps the buyer has connected, each with a way to cut it off. */
export function ConnectionsCard() {
  const connections = useConnections();
  const disconnect = useDisconnect();
  const [done, setDone] = useState<string | null>(null);
  const rows = connections.data ?? [];

  return (
    <section aria-labelledby="connections-title" className={cn(card, "space-y-4 p-5 sm:p-6")}>
      <div>
        <h2 id="connections-title" className="font-display text-xl">
          {COPY.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{COPY.lead}</p>
      </div>
      {connections.isPending ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {BUYER_COPY.loading}
        </p>
      ) : connections.isError ? (
        <p role="alert" className="text-destructive">
          {connections.error.message}
        </p>
      ) : rows.length === 0 ? (
        <p className="text-muted-foreground">{COPY.empty}</p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border">
          {rows.map((c) => {
            const busy = disconnect.isPending && disconnect.variables === c.clientId;
            return (
              <li key={c.clientId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="break-words font-semibold">{c.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {COPY.connected(shortDate(c.connectedAt))},{" "}
                    {c.lastUsedAt ? COPY.lastUsed(shortDate(c.lastUsedAt)) : COPY.notUsed}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={disconnect.isPending}
                  aria-label={COPY.disconnectLabel(c.name)}
                  onClick={() => {
                    setDone(null);
                    disconnect.mutate(c.clientId, { onSuccess: () => setDone(c.name) });
                  }}
                  className={secondaryButton}
                >
                  {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  {busy ? COPY.disconnecting : COPY.disconnect}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div aria-live="polite" className="text-sm">
        {done && <p className="text-ok">{COPY.disconnected(done)}</p>}
        {disconnect.isError && (
          <p role="alert" className="text-destructive">
            {disconnect.error.message}
          </p>
        )}
      </div>
    </section>
  );
}
