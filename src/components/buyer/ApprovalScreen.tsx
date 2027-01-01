"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuyer } from "@/contexts/BuyerContext";
import { ApiError, isWalletsOff, type Approval, type FinishResult } from "@/lib/buyerApi";
import { approveAndPay, failedText, payErrorText, type PayStep } from "@/lib/approvalFlow";
import { runChallenge } from "@/lib/circleWallet";
import { approvalView, formatUsdc, safeRedirect, timeLeft } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { BuyerGate, BuyerPage } from "./BuyerGate";
import { card, primaryButton, secondaryButton, textLink } from "./styles";
import { useApproval, useBuyerMe, usePurchases, useRefreshBuyer } from "./useBuyerData";

const COPY = BUYER_COPY.approve;

/** /approve/[id]: everything shown comes from the service's approval record. */
export function ApprovalScreen({ id }: { id: string }) {
  return (
    <BuyerPage title={COPY.title}>
      <BuyerGate signInLead={COPY.signInLead}>
        <ApprovalBody id={id} />
      </BuyerGate>
    </BuyerPage>
  );
}

/** The current time, ticking while `active`. */
function useNow(active: boolean, everyMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(t);
  }, [active, everyMs]);
  return now;
}

type Busy = PayStep | "refusing" | null;

function ApprovalBody({ id }: { id: string }) {
  const { api, onApiError, signOut } = useBuyer();
  const approval = useApproval(id);
  const me = useBuyerMe();
  const refresh = useRefreshBuyer();
  const [busy, setBusy] = useState<Busy>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FinishResult | { status: "refused" } | null>(null);

  const a = approval.data;
  const open = !!a && (a.status === "pending" || a.status === "signing") && !result;
  const now = useNow(open);

  if (approval.isPending) {
    return (
      <p role="status" className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {COPY.loading}
      </p>
    );
  }

  if (approval.isError) {
    const e = approval.error;
    // Sign-in ended: the gate shows the email sign-in next.
    if (e instanceof ApiError && e.status === 401) return null;
    if (isWalletsOff(e)) return <Notice title={BUYER_COPY.off} />;
    if (e instanceof ApiError && e.status === 404) {
      return (
        <Notice title={COPY.notFound.title} body={COPY.notFound.body}>
          <button type="button" onClick={signOut} className={secondaryButton}>
            {COPY.notFound.cta}
          </button>
        </Notice>
      );
    }
    return (
      <Notice title={BUYER_COPY.genericError} body={e.message} tone="error">
        <button type="button" onClick={() => void approval.refetch()} className={secondaryButton}>
          {COPY.tryAgain}
        </button>
      </Notice>
    );
  }

  const approvalData = approval.data;

  async function pay() {
    setError(null);
    try {
      const r = await approveAndPay(id, { api, runChallenge, onStep: setBusy });
      if (r.status === "confirming") {
        setError(COPY.stillConfirming);
        void approval.refetch();
      } else {
        setResult(r);
      }
    } catch (e) {
      onApiError(e);
      setError(payErrorText(e));
    } finally {
      setBusy(null);
      void refresh();
    }
  }

  async function refuse() {
    setError(null);
    setBusy("refusing");
    try {
      await api.refuseApproval(id);
      setResult({ status: "refused" });
    } catch (e) {
      onApiError(e);
      setError(payErrorText(e));
    } finally {
      setBusy(null);
      void refresh();
    }
  }

  // What happened in this tab wins over a possibly older record.
  const view = result ? result.status : approvalView(approvalData, now);

  if (view === "paid") {
    return (
      <Paid
        approval={approvalData}
        explorerUrl={result?.status === "paid" ? result.explorerUrl : undefined}
      />
    );
  }
  if (view === "refused") {
    return <Final title={COPY.refused.title} body={COPY.refused.body} approval={approvalData} />;
  }
  if (view === "expired") {
    return <Final title={COPY.expired.title} body={COPY.expired.body} approval={approvalData} />;
  }
  if (view === "failed") {
    return (
      <Final
        title={COPY.failed.title}
        body={failedText(result?.status === "failed" ? result.reason : approvalData.reason)}
        approval={approvalData}
        tone="error"
      >
        <Link href="/wallet" className={secondaryButton}>
          {COPY.walletLink}
        </Link>
      </Final>
    );
  }

  const noWallet = me.isSuccess && !me.data.wallet;
  const left = timeLeft(approvalData.expiresAt, now);
  const working = busy !== null;

  return (
    <section aria-labelledby="approval-title" className={cn(card, "space-y-5 p-5 sm:p-6")}>
      <div>
        <h2 id="approval-title" className="font-display text-xl">
          {approvalData.requestedBy
            ? COPY.askedBy(approvalData.requestedBy)
            : COPY.askedByUnknown}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{COPY.fromOrder}</p>
      </div>

      <Details approval={approvalData}>
        <Row label={COPY.timeLeft}>
          <span className="tabular">{left.expired ? COPY.nothingLeft : COPY.left(left.text)}</span>
        </Row>
        <Row label={COPY.limitLeft}>
          <span className="tabular">{formatUsdc(approvalData.limits.leftToday)} USDC</span>
        </Row>
        <Row label={COPY.perPurchase}>
          <span className="tabular">{formatUsdc(approvalData.limits.perPurchase)} USDC</span>
        </Row>
      </Details>

      {view === "overLimit" && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
          <h3 className="font-bold text-destructive">{COPY.overLimit.title}</h3>
          <p className="mt-1 text-sm">{COPY.overLimit.body}</p>
          <Link href="/wallet#limits" className={cn(textLink, "mt-2 inline-flex min-h-11 items-center text-sm")}>
            {COPY.overLimit.cta}
          </Link>
        </div>
      )}

      {view === "signing" && !working && (
        <div className="rounded-xl border border-border bg-sun-wash p-4">
          <h3 className="font-bold">{COPY.signing.title}</h3>
          <p className="mt-1 text-sm">{COPY.signing.body}</p>
        </div>
      )}

      {noWallet ? (
        <div className="rounded-xl border border-border p-4">
          <h3 className="font-bold">{COPY.noWallet.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{COPY.noWallet.body}</p>
          <Link href="/wallet" className={cn(primaryButton, "mt-3")}>
            {COPY.noWallet.cta}
          </Link>
        </div>
      ) : (
        view !== "overLimit" && <p className="text-sm text-muted-foreground">{COPY.pinNote}</p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        {!noWallet && view !== "overLimit" && (
          <button
            type="button"
            onClick={() => void pay()}
            disabled={working}
            className={cn(primaryButton, "w-full sm:w-auto")}
          >
            {busy && busy !== "refusing" && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {COPY.approve}
          </button>
        )}
        <button
          type="button"
          onClick={() => void refuse()}
          disabled={working}
          className={cn(secondaryButton, "w-full sm:w-auto")}
        >
          {busy === "refusing" && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {COPY.dontBuy}
        </button>
      </div>

      <div aria-live="polite" className="text-sm">
        {busy && <p role="status">{COPY.steps[busy]}</p>}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 gap-y-0.5 py-2.5">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-semibold">{children}</dd>
    </div>
  );
}

/** Store, item, amount and network. Store-written text is shown as text only. */
function Details({ approval, children }: { approval: Approval; children?: ReactNode }) {
  return (
    <dl className="divide-y divide-border rounded-xl border border-border px-4">
      <Row label={COPY.store}>
        <span className="break-words">{approval.store.name}</span>
      </Row>
      <Row label={COPY.item}>
        <span className="block break-words">{approval.item.title}</span>
        {approval.item.quantity !== 1 && (
          <span className="block text-sm font-normal text-muted-foreground">
            {COPY.quantity(approval.item.quantity)}
          </span>
        )}
      </Row>
      <Row label={COPY.amount}>
        <span className="tabular text-lg">{formatUsdc(approval.amount)} USDC</span>
      </Row>
      <Row label={COPY.network}>{approval.network}</Row>
      {children}
    </dl>
  );
}

/** A heading that takes focus when it appears, so screen readers hear it. */
function FocusHeading({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <h2 ref={ref} tabIndex={-1} className={cn("font-display text-xl focus:outline-none", className)}>
      {children}
    </h2>
  );
}

function Final({
  title,
  body,
  approval,
  tone,
  children,
}: {
  title: string;
  body: string;
  approval: Approval;
  tone?: "error";
  children?: ReactNode;
}) {
  return (
    <section className={cn(card, "space-y-4 p-5 sm:p-6")}>
      <FocusHeading className={tone === "error" ? "text-destructive" : undefined}>
        {title}
      </FocusHeading>
      <p>{body}</p>
      <Details approval={approval} />
      {children}
    </section>
  );
}

function Paid({ approval, explorerUrl }: { approval: Approval; explorerUrl?: string }) {
  // After a reload, the transaction link comes from the purchase history.
  const purchases = usePurchases();
  const fromHistory = purchases.data?.find((p) => p.approvalId === approval.id)?.explorerUrl;
  const tx = safeRedirect(explorerUrl ?? fromHistory);
  return (
    <section className={cn(card, "space-y-4 p-5 sm:p-6")}>
      <div className="flex items-center gap-3">
        <CheckCircle2 className="size-7 shrink-0 text-ok" aria-hidden />
        <FocusHeading>{COPY.paid.title}</FocusHeading>
      </div>
      <p>{COPY.paid.body(formatUsdc(approval.amount), approval.store.name)}</p>
      <Details approval={approval} />
      {tx && (
        <a href={tx} target="_blank" rel="noreferrer" className={cn(textLink, "inline-flex min-h-11 items-center gap-1")}>
          {COPY.paid.tx}
          <ExternalLink className="size-3.5" aria-hidden />
          <span className="sr-only">{BUYER_COPY.wallet.opensNewTab}</span>
        </a>
      )}
      <p className="rounded-xl bg-ok-bg px-4 py-3 font-semibold text-ok">{COPY.paid.back}</p>
    </section>
  );
}

function Notice({
  title,
  body,
  tone,
  children,
}: {
  title: string;
  body?: string;
  tone?: "error";
  children?: ReactNode;
}) {
  return (
    <section className={cn(card, "space-y-3 p-5 sm:p-6")}>
      <FocusHeading className={tone === "error" ? "text-destructive" : undefined}>
        {title}
      </FocusHeading>
      {body && <p className="text-muted-foreground">{body}</p>}
      {children}
    </section>
  );
}
