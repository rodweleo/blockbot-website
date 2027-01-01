"use client";

import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SellerStore } from "@/lib/linksApi";
import { APP_NETWORK } from "@/lib/stellarWallet";
import { storeSnippet } from "@/lib/store";
import { STORE_COPY } from "@/content/store";
import { CodeBlock } from "./CodeBlock";
import { card, errorText, smallButton } from "./styles";
import { useStoreChange } from "./useStore";

const COPY = STORE_COPY.website;

/** How agents find the store: its address, website code and listing switch. */
export function WebsitePanel({ store }: { store: SellerStore }) {
  const list = useStoreChange((api, listed: boolean) =>
    api.saveStore({ listed }),
  );
  const listed = list.isPending ? list.variables : store.listed;

  return (
    <section
      aria-labelledby="website-title"
      className={cn(card, "space-y-4 p-5 sm:p-6")}
    >
      <h2 id="website-title" className="font-display text-2xl">
        {COPY.title}
      </h2>
      <div>
        <p className="text-sm font-semibold">{COPY.address}</p>
        <p className="mt-1 font-mono text-sm break-all">{store.url}</p>
      </div>
      <p className="text-sm text-muted-foreground">{COPY.body}</p>
      <CodeBlock label={COPY.title} code={storeSnippet(store)}>
        <a
          href={store.url}
          target="_blank"
          rel="noreferrer"
          className={smallButton}
        >
          <ExternalLink className="size-3.5" /> {COPY.open}
        </a>
      </CodeBlock>
      <p className="text-sm text-muted-foreground">
        {COPY.note}
        {APP_NETWORK === "testnet" && <> {STORE_COPY.testMode}</>}
      </p>

      <div className="border-t border-border pt-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-primary"
            checked={listed}
            disabled={list.isPending}
            aria-describedby="listed-hint"
            onChange={(e) => list.mutate(e.target.checked)}
          />
          <span className="font-semibold">{COPY.listed}</span>
        </label>
        <p
          id="listed-hint"
          className="mt-1 pl-7 text-sm text-muted-foreground"
        >
          {COPY.listedHint}
        </p>
        {list.isError && (
          <p role="alert" className="mt-2 pl-7 text-sm text-destructive">
            {errorText(list.error)}
          </p>
        )}
      </div>

      <details className="border-t border-border pt-4">
        <summary className="cursor-pointer font-semibold">
          {COPY.connect}
        </summary>
        <p className="mt-2 text-sm text-muted-foreground">{COPY.connectHint}</p>
        <dl className="mt-3 space-y-3 text-sm">
          <div>
            <dt className="font-semibold">{COPY.mcp}</dt>
            <dd className="mt-1 font-mono break-all">{store.url}/mcp</dd>
          </div>
          <div>
            <dt className="font-semibold">{COPY.a2a}</dt>
            <dd className="mt-1 font-mono break-all">
              {store.url}/.well-known/agent-card.json
            </dd>
          </div>
        </dl>
      </details>
    </section>
  );
}
