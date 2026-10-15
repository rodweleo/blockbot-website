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
import { truncateAddress } from "@/lib/format";
import { explorerAccountUrl, explorerTxUrl } from "@/lib/stellarWallet";
import { formatAccess, formatWhen } from "@/lib/sellerFormat";
import {
  useDeleteLink,
  useEarnings,
  useSellerLinks,
  useWithdraw,
} from "./useSeller";
import { UsdcSetup } from "./UsdcSetup";

const card = "bg-card border-hairline border-border rounded-card";
const smallButton =
  "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border-hairline border-border text-xs hover:border-primary/60 disabled:opacity-50";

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
    <span className="rounded-full bg-muted px-1.5 font-mono text-[11px] text-muted-foreground">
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
          `Sent ${r.seller} ${asset} to your wallet (blockbot fee ${r.fee} ${asset}).`,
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
      {/* Money */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className={cn(card, "p-5 md:col-span-2")}>
          <div className="font-mono text-[11px] uppercase tracking-ui text-tertiary">
            ready to withdraw
          </div>
          {earnings.isPending ? (
            <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" />
          ) : earnings.isError ? (
            <p role="alert" className="mt-3 text-sm text-destructive">
              {errorMessage(earnings.error)}
            </p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-x-10 gap-y-4">
                {(["XLM", "USDC"] as Asset[]).map((asset) => {
                  const amount = available?.[asset];
                  const blocked = earnings.data?.canReceive?.[asset] === false;
                  const hasFunds = !!amount && amount !== "0" && !blocked;
                  return (
                    <div key={asset} className="flex items-end gap-3">
                      <div>
                        <div className="font-display font-extrabold text-3xl tracking-tight">
                          {amount ?? "—"}
                        </div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {asset}
                        </div>
                      </div>
                      <button
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-display font-medium",
                          hasFunds
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "border-hairline border-border text-muted-foreground",
                        )}
                        disabled={!hasFunds || withdraw.isPending}
                        onClick={() => void doWithdraw(asset)}
                      >
                        {withdraw.isPending && withdraw.variables === asset && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        Withdraw
                      </button>
                    </div>
                  );
                })}
              </div>
              <UsdcSetup />
              {available === null && (
                <p className="mt-3 text-xs text-muted-foreground">
                  Couldn&apos;t read your balance right now. Try again in a
                  moment.
                </p>
              )}
              <p className="mt-4 text-xs text-muted-foreground">
                Sales collect in your payment contract. Withdrawing sends 90% to
                your wallet and 10% to blockbot. Network fees are on us.
              </p>
            </>
          )}
          {withdrawResult && (
            <p role="status" className="mt-3 text-sm text-primary">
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
            <p role="alert" className="mt-3 text-sm text-destructive">
              {withdrawError}
            </p>
          )}
        </div>

        <div className={cn(card, "p-5 space-y-4")}>
          <div>
            <div className="font-mono text-[11px] uppercase tracking-ui text-tertiary">
              all-time sales
            </div>
            <div className="mt-2 font-display font-extrabold text-3xl tracking-tight">
              {totals?.count ?? "—"}
            </div>
            {totals && totals.count > 0 && (
              <div className="font-mono text-xs text-muted-foreground">
                {[
                  totals.XLM !== "0" && `${totals.XLM} XLM`,
                  totals.USDC !== "0" && `${totals.USDC} USDC`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            )}
          </div>
          {earnings.data?.splitContract && (
            <a
              href={explorerAccountUrl(earnings.data.splitContract)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-primary underline"
              title={earnings.data.splitContract}
            >
              Payment contract {truncateAddress(earnings.data.splitContract)}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      <Tabs value={tab} onValueChange={selectTab} className="gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="h-auto max-w-full overflow-x-auto">
            <TabsTrigger value="links" className={tabTrigger}>
              My links
              <TabCount n={links.data?.length} />
            </TabsTrigger>
            <TabsTrigger value="sales" className={tabTrigger}>
              Sales
              <TabCount n={totals?.count} />
            </TabsTrigger>
            <TabsTrigger value="withdrawals" className={tabTrigger}>
              Withdrawals
              <TabCount n={earnings.data?.withdrawals?.length} />
            </TabsTrigger>
          </TabsList>
          <Link
            href="/sell"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary text-primary-foreground font-display font-medium text-sm hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" /> New link
          </Link>
        </div>

        <TabsContent value="links">
          {links.isPending ? (
            <div className={cn(card, "p-6")}>
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : links.isError ? (
            <div
              className={cn(card, "p-6 text-sm text-destructive")}
              role="alert"
            >
              {errorMessage(links.error)}
            </div>
          ) : links.data.length === 0 ? (
            <div className={cn(card, "p-8 text-center")}>
              <p className="text-sm text-muted-foreground">
                You haven&apos;t created any links yet.
              </p>
              <Link
                href="/sell"
                className="mt-4 inline-flex items-center gap-1.5 text-primary underline text-sm"
              >
                Create your first link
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
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate">
                      {p.linkTitle ?? "Deleted link"}
                    </div>
                    <div className="font-mono text-[11px] text-tertiary">
                      {formatWhen(p.createdAt)}
                      {p.payer && ` · from ${truncateAddress(p.payer)}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-primary">
                      +{p.amount} {p.asset}
                    </span>
                    <a
                      href={explorerTxUrl(p.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="View payment on Stellar Expert"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={cn(card, "p-6 text-sm text-muted-foreground")}>
              No sales yet. Share your links and sales show up here.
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
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <div>Sent to your wallet</div>
                    <div className="font-mono text-[11px] text-tertiary">
                      {formatWhen(w.createdAt)} · blockbot fee {w.fee} {w.asset}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono">
                      {w.toSeller} {w.asset}
                    </span>
                    <a
                      href={explorerTxUrl(w.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="View withdrawal on Stellar Expert"
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={cn(card, "p-6 text-sm text-muted-foreground")}>
              No withdrawals yet. When you withdraw, each payout shows up here
              with a link to the transaction.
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
        <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
        <div className="min-w-0 flex-1 basis-48">
          <div className="truncate text-sm font-medium">{link.title}</div>
          <div className="font-mono text-[11px] text-tertiary truncate">
            {link.price} {link.asset} · {formatAccess(link.accessSeconds)} ·{" "}
            {link.url.replace(/^https?:\/\//, "")}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {confirming ? (
            <>
              <span className="text-xs text-muted-foreground">
                Delete this link?
              </span>
              <button
                className={cn(smallButton, "text-destructive")}
                onClick={() => void remove()}
                disabled={del.isPending}
              >
                {del.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                Delete
              </button>
              <button
                className={smallButton}
                onClick={() => setConfirming(false)}
              >
                Keep
              </button>
            </>
          ) : (
            <>
              <button className={smallButton} onClick={() => void copy()}>
                {copied ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
              <a
                className={smallButton}
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="h-3 w-3" /> Open
              </a>
              <button
                className={smallButton}
                onClick={() => setConfirming(true)}
                aria-label={`Delete ${link.title}`}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}
