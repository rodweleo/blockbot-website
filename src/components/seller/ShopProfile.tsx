"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Link2,
  LogOut,
  Plus,
  Type,
} from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { explorerAccountUrl } from "@/lib/stellarWallet";
import { formatAccess } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import { DisplayNameField } from "./DisplayNameField";
import { UsdcSetup } from "./UsdcSetup";
import { useSellerAccount, useSellerLinks } from "./useSeller";

const COPY = SELLER_COPY.shop;
const card = "rounded-card border border-border bg-card p-5 sm:p-6";
const h2 = "font-display text-2xl";
const KIND_ICON = {
  file: FileText,
  text: Type,
  url: Link2,
  page: Globe,
} as const;
const SHOWN_LINKS = 5;

/** /shop: how buyers see you, where your money goes, what you sell. */
export function ShopProfile() {
  const wallet = useWallet();
  const me = useSellerAccount();
  const links = useSellerLinks();
  const [copied, setCopied] = useState(false);
  const address = wallet.address!;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the full address is selectable below
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-6">
        <section aria-labelledby="shop-name" className={card}>
          <h2 id="shop-name" className={h2}>
            {COPY.nameTitle}
          </h2>
          <p className="mt-1 mb-5 max-w-[60ch] text-muted-foreground">
            {COPY.nameBody}
          </p>
          <DisplayNameField className="max-w-xl" />
          {/* What the buyer page will say. */}
          <p className="mt-5 inline-block rounded-[10px] border border-border px-4 py-2.5 text-sm text-muted-foreground">
            Sold by{" "}
            <span className="text-foreground">
              {me.data?.displayName || "a Paylight creator"}
            </span>
          </p>
        </section>

        <section aria-labelledby="shop-links" className={card}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="shop-links" className={h2}>
              {COPY.linksTitle}
            </h2>
            <Link
              href="/app/new"
              className="press inline-flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="size-4" /> {COPY.newLink}
            </Link>
          </div>
          {links.data && links.data.length > 0 ? (
            <>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {links.data.slice(0, SHOWN_LINKS).map((l) => {
                  const Icon = KIND_ICON[l.kind];
                  return (
                    <li key={l.id} className="flex items-center gap-3 py-3">
                      <Icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">
                          {l.title}
                        </span>
                        <span className="tabular block text-sm text-muted-foreground">
                          {l.price} {l.asset} · {formatAccess(l.accessSeconds)}
                        </span>
                      </span>
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${l.title} as a buyer`}
                        className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    </li>
                  );
                })}
              </ul>
              <Link
                href="/app/links"
                className="mt-4 inline-block font-semibold underline"
              >
                {COPY.manageLinks}
              </Link>
            </>
          ) : links.isPending ? null : (
            <p className="mt-4 text-muted-foreground">
              {COPY.linksEmpty}{" "}
              <Link href="/app/new" className="font-semibold underline">
                {COPY.firstLink}
              </Link>
            </p>
          )}
        </section>
      </div>

      <aside className="min-w-0 space-y-6">
        <section aria-labelledby="shop-wallet" className={card}>
          <h2 id="shop-wallet" className={h2}>
            {COPY.walletTitle}
          </h2>
          <p className="mt-1 text-muted-foreground">{COPY.walletBody}</p>
          <p className="mt-4 rounded-[10px] bg-muted px-3 py-2.5 font-mono text-sm break-all">
            {address}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => void copyAddress()}
              className="press inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-2 text-sm font-semibold hover:border-foreground"
            >
              {copied ? (
                <Check className="size-4" />
              ) : (
                <Copy className="size-4" />
              )}
              {copied ? COPY.copied : COPY.copyAddress}
            </button>
            <a
              href={explorerAccountUrl(address)}
              target="_blank"
              rel="noreferrer"
              className="press inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-2 text-sm font-semibold hover:border-foreground"
            >
              <ExternalLink className="size-4" /> {COPY.viewOnStellar}
            </a>
          </div>
        </section>

        <section aria-labelledby="shop-usdc" className={card}>
          <h2 id="shop-usdc" className={h2}>
            {COPY.usdcTitle}
          </h2>
          <UsdcSetup compact />
        </section>

        <section aria-labelledby="shop-leave" className={card}>
          <h2 id="shop-leave" className={h2}>
            {COPY.leaveTitle}
          </h2>
          <p className="mt-1 text-muted-foreground">{COPY.leaveBody}</p>
          <button
            onClick={() => wallet.disconnect()}
            className="press mt-4 inline-flex items-center gap-1.5 rounded-pill border border-destructive px-4 py-2 text-sm font-bold text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <LogOut className="size-4" /> {COPY.disconnect}
          </button>
        </section>
      </aside>
    </div>
  );
}
