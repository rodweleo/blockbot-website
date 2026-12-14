"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SellerStore } from "@/lib/linksApi";
import { APP_NETWORK } from "@/lib/stellarWallet";
import { storeSnippet } from "@/lib/store";
import { STORE_COPY } from "@/content/store";
import { card, smallButton } from "./styles";

const COPY = STORE_COPY.website;

/** The store's address, and the link a seller pastes into their own site. */
export function WebsitePanel({ store }: { store: SellerStore }) {
  const [copied, setCopied] = useState(false);
  const snippet = storeSnippet(store);

  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the snippet is selectable
    }
  }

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
      <pre
        tabIndex={0}
        aria-label={COPY.title}
        className="rounded-[10px] bg-sun-wash p-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap"
      >
        {snippet}
      </pre>
      <div className="flex flex-wrap items-center gap-2">
        <button className={smallButton} onClick={() => void copy()}>
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? COPY.copied : COPY.copy}
        </button>
        <a
          href={store.url}
          target="_blank"
          rel="noreferrer"
          className={smallButton}
        >
          <ExternalLink className="size-3.5" /> {COPY.open}
        </a>
      </div>
      <p className="text-sm text-muted-foreground">
        {COPY.note}
        {APP_NETWORK === "testnet" && <> {STORE_COPY.testMode}</>}
      </p>
    </section>
  );
}
