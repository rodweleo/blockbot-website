"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  HandCoins,
  Link2,
  Loader2,
  QrCode,
  Trash2,
  Type,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError, type SellerLink } from "@/lib/linksApi";
import { explorerAccountUrl, explorerTxUrl } from "@/lib/stellarWallet";
import { isArcTx, txUrl } from "@/lib/arc";
import { formatWhen, linkTerms, shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import { PageSnippet } from "@/components/sell/LinkReady";
import { PrintableQr } from "@/components/sell/PrintableQr";
import {
  useDeleteLink,
  useEarnings,
  useSellerLinks,
  useSetSellToAgents,
} from "./useSeller";

// The seller app's lists: links, sales and withdrawals, plus the all-time card.

const COPY = SELLER_COPY.dashboard;
const card = "rounded-card border border-border bg-card";
const smallButton =
  "press inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1.5 text-sm font-semibold hover:border-foreground disabled:opacity-50";
const KIND_ICON = {
  file: FileText,
  text: Type,
  url: Link2,
  page: Globe,
  payment: HandCoins,
} as const;

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

function Loading() {
  return (
    <div className={cn(card, "p-6")}>
      <Loader2
        aria-label="Loading"
        className="size-5 animate-spin text-muted-foreground"
      />
    </div>
  );
}

export function LinksList() {
  const links = useSellerLinks();
  if (links.isPending) return <Loading />;
  if (links.isError) {
    return (
      <div className={cn(card, "p-6 text-destructive")} role="alert">
        {errorMessage(links.error)}
      </div>
    );
  }
  if (links.data.length === 0) {
    return (
      <div className={cn(card, "p-8 text-center")}>
        <p className="text-muted-foreground">{COPY.noLinks}</p>
        <Link
          href="/app/new"
          className="press mt-4 inline-flex rounded-pill bg-primary px-5 py-2.5 font-bold text-primary-foreground"
        >
          {COPY.firstLink}
        </Link>
      </div>
    );
  }
  return (
    <ul className={cn(card, "divide-y divide-border")}>
      {links.data.map((l) => (
        <LinkRow key={l.id} link={l} />
      ))}
    </ul>
  );
}

export function SalesList({ limit }: { limit?: number }) {
  const earnings = useEarnings();
  if (earnings.isPending) return <Loading />;
  const payments = earnings.data?.payments ?? [];
  if (payments.length === 0) {
    return (
      <div className={cn(card, "p-6 text-muted-foreground")}>
        {COPY.noSales}
      </div>
    );
  }
  return (
    <ul className={cn(card, "divide-y divide-border")}>
      {payments.slice(0, limit ?? payments.length).map((p) => (
        <li
          key={p.txHash}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3"
        >
          <div className="min-w-0">
            <div className="truncate font-semibold">
              {p.linkTitle ?? COPY.deletedLink}
            </div>
            <div className="text-sm text-muted-foreground">
              {formatWhen(p.createdAt)}
              {p.payer && (
                <>
                  {" "}
                  · from{" "}
                  <span className="font-mono">{shortAddress(p.payer)}</span>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="tabular font-bold text-ok">
              +{p.amount} {p.asset}
            </span>
            {p.chain === "arc" && <ArcTag />}
            <TxLink hash={p.txHash} what="payment" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function WithdrawalsList() {
  const earnings = useEarnings();
  if (earnings.isPending) return <Loading />;
  const withdrawals = earnings.data?.withdrawals ?? [];
  if (withdrawals.length === 0) {
    return (
      <div className={cn(card, "p-6 text-muted-foreground")}>
        {COPY.noWithdrawals}
      </div>
    );
  }
  return (
    <ul className={cn(card, "divide-y divide-border")}>
      {withdrawals.map((w) => (
        <li
          key={w.txHash}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3"
        >
          <div className="min-w-0">
            <div className="font-semibold">{COPY.sentToWallet}</div>
            <div className="tabular text-sm text-muted-foreground">
              {formatWhen(w.createdAt)} · Paylight fee {w.fee} {w.asset}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="tabular font-bold">
              {w.toSeller} {w.asset}
            </span>
            {w.chain === "arc" && <ArcTag />}
            <TxLink hash={w.txHash} what="withdrawal" />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ArcTag() {
  return (
    <span className="rounded-pill border border-border px-2 py-0.5 text-xs font-semibold text-muted-foreground">
      {SELLER_COPY.arc.onArc}
    </span>
  );
}

/** The transaction on Stellar Expert or Arcscan, whichever chain it was. */
function TxLink({ hash, what }: { hash: string; what: string }) {
  const href = txUrl(hash, (h) => explorerTxUrl(h));
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`View ${what} on ${isArcTx(hash) ? "Arcscan" : "Stellar Expert"}`}
      className="grid size-11 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      <ExternalLink className="size-4" />
    </a>
  );
}

/** How earnings work, with a link to the payment contract on Stellar. */
export function EarningsNote() {
  const earnings = useEarnings();
  return (
    <section className={cn(card, "space-y-3 p-5 sm:p-6")}>
      <p className="text-sm text-muted-foreground">{COPY.earningsNote}</p>
      {earnings.data?.splitContract && (
        <a
          href={explorerAccountUrl(earnings.data.splitContract)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold underline"
        >
          {COPY.viewEarnings}
          <ExternalLink className="size-3.5" />
        </a>
      )}
    </section>
  );
}

const SELLABLE: ReadonlySet<SellerLink["kind"]> = new Set(["text", "file"]);

/** The "Sell to AI agents" switch: puts a text or file link in the store. */
function SellToAgents({ link }: { link: SellerLink }) {
  const wallet = useWallet();
  const toggle = useSetSellToAgents();
  const sellable = SELLABLE.has(link.kind);
  const id = `sell-${link.id}`;

  function flip() {
    toggle.mutate(
      { id: link.id, on: !link.sellToAgents },
      {
        onError: (e) => {
          if (e instanceof ApiError && e.status === 401) wallet.signOut();
        },
      },
    );
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <button
        id={id}
        role="switch"
        aria-checked={link.sellToAgents}
        disabled={!sellable || toggle.isPending}
        onClick={flip}
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full border border-border transition-colors disabled:opacity-50",
          link.sellToAgents ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "absolute top-0.5 left-0.5 size-4.5 rounded-full bg-card shadow transition-transform",
            link.sellToAgents && "translate-x-4",
          )}
        />
      </button>
      <label htmlFor={id} className="font-semibold">
        {COPY.sellToAgents}
      </label>
      {toggle.isPending && (
        <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
      )}
      {!sellable && (
        <span className="text-muted-foreground">{COPY.sellToAgentsLater}</span>
      )}
      {link.sellToAgents && link.storeUrl && (
        <span className="min-w-0 truncate text-muted-foreground">
          {COPY.inStore}{" "}
          <a
            href={link.storeUrl}
            target="_blank"
            rel="noreferrer"
            className="font-mono underline"
          >
            {link.storeUrl.replace(/^https?:\/\//, "")}
          </a>
        </span>
      )}
      {toggle.isError &&
        !(toggle.error instanceof ApiError && toggle.error.status === 401) && (
          <p role="alert" className="basis-full text-destructive">
            {errorMessage(toggle.error)}
          </p>
        )}
    </div>
  );
}

function LinkRow({ link }: { link: SellerLink }) {
  const wallet = useWallet();
  const del = useDeleteLink();
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [showSnippet, setShowSnippet] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const Icon = KIND_ICON[link.kind];

  async function copy() {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked
    }
  }

  async function remove() {
    setError(null);
    try {
      await del.mutateAsync(link.id);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) wallet.signOut();
      else setError(errorMessage(e));
      setConfirming(false);
    }
  }

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1 basis-48">
          <div className="truncate font-semibold">{link.title}</div>
          <div className="truncate text-sm text-muted-foreground">
            <span className="tabular">{linkTerms(link)}</span> ·{" "}
            <span className="font-mono">
              {link.url.replace(/^https?:\/\//, "")}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {confirming ? (
            <>
              <span className="text-sm text-muted-foreground">
                {COPY.deleteConfirm}
              </span>
              <button
                className={cn(smallButton, "text-destructive")}
                onClick={() => void remove()}
                disabled={del.isPending}
              >
                {del.isPending && <Loader2 className="size-3.5 animate-spin" />}
                {COPY.delete}
              </button>
              <button
                className={smallButton}
                onClick={() => setConfirming(false)}
              >
                {COPY.keep}
              </button>
            </>
          ) : (
            <>
              <button className={smallButton} onClick={() => void copy()}>
                {copied ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
              <a
                className={smallButton}
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="size-3.5" /> Open
              </a>
              {link.kind === "page" && (
                <button
                  className={smallButton}
                  onClick={() => setShowSnippet((s) => !s)}
                  aria-expanded={showSnippet}
                >
                  <Code2 className="size-3.5" /> Snippet
                </button>
              )}
              {link.kind === "payment" && (
                <button
                  className={smallButton}
                  onClick={() => setShowQr((s) => !s)}
                  aria-expanded={showQr}
                >
                  <QrCode className="size-3.5" /> QR code
                </button>
              )}
              <button
                className={smallButton}
                onClick={() => setConfirming(true)}
                aria-label={`Delete ${link.title}`}
              >
                <Trash2 className="size-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
      <SellToAgents link={link} />
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {showSnippet && (
        <div className="mt-3">
          <PageSnippet link={link} />
        </div>
      )}
      {showQr && (
        <div className="mt-3">
          <PrintableQr link={link} />
        </div>
      )}
    </li>
  );
}
