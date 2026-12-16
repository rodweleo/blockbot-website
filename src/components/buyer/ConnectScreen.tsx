"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Loader2, PlugZap } from "lucide-react";
import { cn } from "@/lib/utils";
import { BUYER_QUERY, useBuyer } from "@/contexts/BuyerContext";
import { ApiError, isWalletsOff } from "@/lib/buyerApi";
import { safeRedirect } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { BuyerGate, BuyerPage } from "./BuyerGate";
import { card, primaryButton, secondaryButton } from "./styles";

const COPY = BUYER_COPY.connect;

/** /connect?request=…: let an AI app ask this buyer to approve purchases. */
export function ConnectScreen() {
  return (
    <BuyerPage title={COPY.pageTitle}>
      <Suspense
        fallback={
          <p role="status" className="text-muted-foreground">
            {COPY.loading}
          </p>
        }
      >
        <FromQuery />
      </Suspense>
    </BuyerPage>
  );
}

function FromQuery() {
  const request = useSearchParams().get("request");
  if (!request) {
    return <Notice title={COPY.missing.title} body={COPY.missing.body} />;
  }
  return (
    <BuyerGate signInLead={COPY.signInLead}>
      <Consent request={request} />
    </BuyerGate>
  );
}

function Consent({ request }: { request: string }) {
  const { api, session, onApiError } = useBuyer();
  const [busy, setBusy] = useState<"allow" | "deny" | "leaving" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const q = useQuery({
    queryKey: [BUYER_QUERY, session?.buyerId ?? "", "oauth", request],
    queryFn: () => api.oauthRequest(request),
    retry: false,
    staleTime: Infinity,
  });
  const loadError = q.error;
  useEffect(() => {
    if (loadError) onApiError(loadError);
  }, [loadError, onApiError]);

  if (q.isPending || (loadError instanceof ApiError && loadError.status === 401)) {
    return (
      <p role="status" className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden />
        {COPY.loading}
      </p>
    );
  }
  if (q.isError) {
    if (isWalletsOff(q.error)) return <Notice title={BUYER_COPY.off} />;
    if (q.error instanceof ApiError && q.error.status >= 400 && q.error.status < 500) {
      return <Notice title={COPY.expired.title} body={COPY.expired.body} />;
    }
    return <Notice title={BUYER_COPY.genericError} body={q.error.message} />;
  }

  const { clientName, redirectHost } = q.data;

  async function answer(approve: boolean) {
    setError(null);
    setBusy(approve ? "allow" : "deny");
    try {
      const { redirectTo } = await api.answerOauthRequest(request, approve);
      const target = safeRedirect(redirectTo);
      if (!target) {
        setError(COPY.badRedirect);
        setBusy(null);
        return;
      }
      setBusy("leaving");
      window.location.assign(target);
    } catch (e) {
      onApiError(e);
      setError(e instanceof Error ? e.message : BUYER_COPY.genericError);
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="connect-title" className={cn(card, "space-y-4 p-5 sm:p-6")}>
      <div className="grid size-11 place-items-center rounded-full bg-sun-wash">
        <PlugZap className="size-5" aria-hidden />
      </div>
      {/* The app's name is chosen by the app itself: text only. */}
      <h2 id="connect-title" className="break-words font-display text-2xl">
        {COPY.title(clientName)}
      </h2>
      <p className="text-lg">{COPY.body(clientName)}</p>
      {redirectHost && (
        <p className="break-words text-sm text-muted-foreground">{COPY.returnTo(redirectHost)}</p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => void answer(true)}
          disabled={busy !== null}
          className={cn(primaryButton, "w-full sm:w-auto")}
        >
          {busy === "allow" && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {COPY.allow}
        </button>
        <button
          type="button"
          onClick={() => void answer(false)}
          disabled={busy !== null}
          className={cn(secondaryButton, "w-full sm:w-auto")}
        >
          {busy === "deny" && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {COPY.deny}
        </button>
      </div>
      <div aria-live="polite" className="text-sm">
        {(busy === "allow" || busy === "deny") && <p role="status">{COPY.working}</p>}
        {busy === "leaving" && <p role="status">{COPY.redirecting}</p>}
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}

function Notice({ title, body }: { title: string; body?: string }) {
  return (
    <section className={cn(card, "space-y-2 p-5 sm:p-6")}>
      <h2 className="font-display text-xl">{title}</h2>
      {body && <p className="text-muted-foreground">{body}</p>}
    </section>
  );
}
