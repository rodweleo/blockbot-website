"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  ExternalLink,
  FileText,
  Link2,
  Loader2,
  Plus,
  Trash2,
  Type,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError, type Asset, type SellerLink } from "@/lib/linksApi";
import { explorerAccountUrl, explorerTxUrl } from "@/lib/stellarWallet";
import {
  formatAccess,
  formatWhen,
  shortAddress,
  withdrawLabel,
} from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import {
  useDeleteLink,
  useEarnings,
  useSellerLinks,
  useWithdraw,
} from "./useSeller";
import { DisplayNameField } from "./DisplayNameField";
import { UsdcSetup } from "./UsdcSetup";

const COPY = SELLER_COPY.dashboard;
const card = "rounded-card border border-border bg-card";
const smallButton =
  "press inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1.5 text-sm font-semibold hover:border-foreground disabled:opacity-50";
const sectionLabel = "text-sm font-semibold text-muted-foreground";

const KIND_ICON = {
  file: FileText,
  text: Type,
  url: Link2,
} as const;

const TABS = ["links", "sales", "withdrawals"] as const;
type Tab = (typeof TABS)[number];
const isTab = (v: unknown): v is Tab => TABS.includes(v as Tab);
const tabTrigger = "flex-none px-3 py-1.5";

function TabCount({ n }: { n?: number }) {
  if (n === undefined) return null;
  return (
    <span className="tabular rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
      {n}
    </span>
  );
}

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

export function SellerDashboard() {
  const wallet = useWallet();
  const links = useSellerLinks();
  const earnings = useEarnings();
  const withdraw = useWithdraw();
  const [tab, setTab] = useState<Tab>("links");

  // The open tab lives in ?tab= so it survives a reload and can be linked.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isTab(t)) setTab(t);
  }, []);

  function selectTab(value: string) {
    if (!isTab(value)) return;
    setTab(value);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", value);
    window.history.replaceState(null, "", url);
  }
  const [withdrawResult, setWithdrawResult] = useState<string | null>(null);
  const [withdrawTx, setWithdrawTx] = useState<string | null>(null);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);

  async function doWithdraw(asset: Asset) {
    setWithdrawResult(null);
    setWithdrawTx(null);
    setWithdrawError(null);
    try {
      const r = await withdraw.mutateAsync(asset);
      if (r.seller === "0" && r.fee === "0") {
        setWithdrawResult(`There was no ${asset} to withdraw.`);
      } else {
        setWithdrawResult(
          `Withdrawn: ${r.seller} ${asset} sent to your wallet (Paylight fee ${r.fee} ${asset}).`,
        );
        setWithdrawTx(r.txHash);
      }
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) wallet.signOut();
      else setWithdrawError(errorMessage(e));
    }
  }

  const available = earnings.data?.available;
  const totals = earnings.data?.totals;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-3">
        <section
          aria-labelledby="ready-title"
          className={cn(card, "p-5 sm:p-6 md:col-span-2")}
        >
          <h2 id="ready-title" className={sectionLabel}>
            {COPY.readyToWithdraw}
          </h2>
          {earnings.isPending ? (
            <Loader2 className="mt-4 size-5 animate-spin text-muted-foreground" />
          ) : earnings.isError ? (
            <p role="alert" className="mt-3 text-destructive">
              {errorMessage(earnings.error)}
            </p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-x-10 gap-y-5">
                {(["USDC", "XLM"] as Asset[]).map((asset) => {
                  const amount = available?.[asset];
                  const blocked = earnings.data?.canReceive?.[asset] === false;
                  const hasFunds = !!amount && amount !== "0" && !blocked;
                  return (
                    <div key={asset} className="space-y-2">
                      <div className="tabular font-display text-4xl">
                        {amount ?? "—"}{" "}
                        <span className="text-lg text-muted-foreground">
                          {asset}
                        </span>
                      </div>
                      <button
                        className={cn(
                          "press inline-flex items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-bold",
                          hasFunds
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "cursor-default border border-border text-muted-foreground",
                        )}
                        disabled={!hasFunds || withdraw.isPending}
                        onClick={() => void doWithdraw(asset)}
                      >
                        {withdraw.isPending && withdraw.variables === asset && (
                          <Loader2 className="size-4 animate-spin" />
                        )}
                        {hasFunds
                          ? withdrawLabel(amount, asset)
                          : COPY.nothingToWithdraw}
                      </button>
                    </div>
                  );
                })}
              </div>
              <UsdcSetup />
              {available === null && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {COPY.balanceUnavailable}
                </p>
              )}
              <p className="mt-5 max-w-[62ch] text-sm text-muted-foreground">
                {COPY.earningsNote}
              </p>
            </>
          )}
          {withdrawResult && (
            <p role="status" className="mt-3 font-semibold text-ok">
              {withdrawResult}{" "}
              {withdrawTx && (
                <a
                  href={explorerTxUrl(withdrawTx)}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  View transaction
                </a>
              )}
            </p>
          )}
          {withdrawError && (
            <p role="alert" className="mt-3 text-destructive">
              {withdrawError}
            </p>
          )}
        </section>

        <section className={cn(card, "space-y-4 p-5 sm:p-6")}>
          <div>
            <h2 className={sectionLabel}>{COPY.allTime}</h2>
            <div className="tabular mt-2 font-display text-4xl">
              {totals?.count ?? "—"}
            </div>
            {totals && totals.count > 0 && (
              <div className="tabular text-sm text-muted-foreground">
                {[
                  totals.USDC !== "0" && `${totals.USDC} USDC`,
                  totals.XLM !== "0" && `${totals.XLM} XLM`,
                ]
                  .filter(Boolean)
                  .join(" and ")}
              </div>
            )}
          </div>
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
      </div>

      <div className={cn(card, "p-5 sm:p-6")}>
        <DisplayNameField className="max-w-xl" />
      </div>

      <Tabs value={tab} onValueChange={selectTab} className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="h-auto max-w-full overflow-x-auto overflow-y-hidden">
            <TabsTrigger value="links" className={tabTrigger}>
              {COPY.tabs.links}
              <TabCount n={links.data?.length} />
            </TabsTrigger>
            <TabsTrigger value="sales" className={tabTrigger}>
              {COPY.tabs.sales}
              <TabCount n={totals?.count} />
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className={tabTrigger}>
              {COPY.tabs.withdrawals}
              <TabCount n={earnings.data?.withdrawals?.length} />
            </TabsTrigger>
          </TabsList>
          <Link
            href="/sell"
            className="press inline-flex items-center gap-1.5 rounded-pill bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="size-4" /> {COPY.newLink}
          </Link>
        </div>

        <TabsContent value="links">
          {links.isPending ? (
            <div className={cn(card, "p-6")}>
              <Loader2 className="size-5 animate-spin text-muted-foreground" />
            </div>
          ) : links.isError ? (
            <div className={cn(card, "p-6 text-destructive")} role="alert">
              {errorMessage(links.error)}
            </div>
          ) : links.data.length === 0 ? (
            <div className={cn(card, "p-8 text-center")}>
              <p className="text-muted-foreground">{COPY.noLinks}</p>
              <Link
                href="/sell"
                className="press mt-4 inline-flex rounded-pill bg-primary px-5 py-2.5 font-bold text-primary-foreground"
              >
                {COPY.firstLink}
              </Link>
            </div>
          ) : (
            <ul className={cn(card, "divide-y divide-border")}>
              {links.data.map((l) => (
                <LinkRow key={l.id} link={l} />
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="sales">
          {earnings.data && earnings.data.payments.length > 0 ? (
            <ul className={cn(card, "divide-y divide-border")}>
              {earnings.data.payments.map((p) => (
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
                          <span className="font-mono">
                            {shortAddress(p.payer)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular font-bold text-ok">
                      +{p.amount} {p.asset}
                    </span>
                    <a
                      href={explorerTxUrl(p.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="View payment on Stellar Expert"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={cn(card, "p-6 text-muted-foreground")}>
              {COPY.noSales}
            </div>
          )}
        </TabsContent>

        <TabsContent value="withdrawals">
          {earnings.data?.withdrawals &&
          earnings.data.withdrawals.length > 0 ? (
            <ul className={cn(card, "divide-y divide-border")}>
              {earnings.data.withdrawals.map((w) => (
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
                    <a
                      href={explorerTxUrl(w.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="View withdrawal on Stellar Expert"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={cn(card, "p-6 text-muted-foreground")}>
              {COPY.noWithdrawals}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function LinkRow({ link }: { link: SellerLink }) {
  const wallet = useWallet();
  const del = useDeleteLink();
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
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
            <span className="tabular">
              {link.price} {link.asset}
            </span>{" "}
            · {formatAccess(link.accessSeconds)} ·{" "}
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
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}
