"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Loader2, PenLine, Wallet } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { APP_NETWORK, FREIGHTER_INSTALL_URL } from "@/lib/stellarWallet";
import { shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";

// Shows the one next step a seller needs (get a wallet, connect, switch
// network, sign in) and renders the page only once they are signed in.

const COPY = SELLER_COPY.gate;
export const SLOW_WALLET_MS = 8000;

function Panel({
  icon,
  title,
  children,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-card border border-border bg-card p-6 text-center sm:p-8">
      <div className="mx-auto mb-4 grid size-11 place-items-center rounded-full bg-sun-wash">
        {icon}
      </div>
      <h2 className="font-display text-2xl">{title}</h2>
      <div className="mt-3 space-y-4 text-muted-foreground">{children}</div>
    </div>
  );
}

const primaryButton =
  "press inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-5 py-3 font-bold text-primary-foreground hover:bg-primary/90 disabled:opacity-60";

/** Waiting on the wallet extension for longer than SLOW_WALLET_MS. */
function useSlow(active: boolean) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(() => setSlow(true), SLOW_WALLET_MS);
    return () => {
      clearTimeout(t);
      setSlow(false);
    };
  }, [active]);
  return active && slow;
}

export function SellerGate({ children }: { children: ReactNode }) {
  const wallet = useWallet();
  const slow = useSlow(wallet.status === "loading");

  if (wallet.status === "loading") {
    return (
      <div
        className="grid place-items-center gap-4 py-24 text-center text-muted-foreground"
        role="status"
      >
        <Loader2 className="size-5 animate-spin" aria-hidden />
        <p>{slow ? COPY.slowWallet : COPY.loading}</p>
        {slow && (
          <button
            className={primaryButton}
            onClick={() => window.location.reload()}
          >
            {COPY.refresh}
          </button>
        )}
      </div>
    );
  }

  const error = wallet.error && (
    <p role="alert" className="text-destructive">
      {wallet.error}
    </p>
  );

  if (wallet.status === "no-freighter") {
    return (
      <Panel icon={<Wallet className="size-5" />} title={COPY.installTitle}>
        <p>{COPY.installBody}</p>
        <a
          href={FREIGHTER_INSTALL_URL}
          target="_blank"
          rel="noreferrer"
          className={primaryButton}
        >
          {COPY.installCta}
        </a>
        <p className="text-sm">
          {COPY.installedAlready}{" "}
          <button
            className="font-semibold text-foreground underline"
            onClick={() => void wallet.refresh()}
          >
            {COPY.checkAgain}
          </button>
        </p>
      </Panel>
    );
  }

  if (!wallet.address || wallet.status === "disconnected") {
    return (
      <Panel icon={<Wallet className="size-5" />} title={COPY.connectTitle}>
        <p>{COPY.connectBody}</p>
        <button
          className={primaryButton}
          onClick={() => void wallet.connect()}
          disabled={wallet.connecting}
        >
          {wallet.connecting && <Loader2 className="size-4 animate-spin" />}
          {COPY.connectCta}
        </button>
        {error}
      </Panel>
    );
  }

  if (wallet.status === "wrong-network") {
    const test = APP_NETWORK === "testnet";
    return (
      <Panel
        icon={<AlertTriangle className="size-5" />}
        title={test ? COPY.testModeTitle : COPY.mainTitle}
      >
        <p>{test ? COPY.testModeBody : COPY.mainBody}</p>
        <button className={primaryButton} onClick={() => void wallet.refresh()}>
          {COPY.switched}
        </button>
      </Panel>
    );
  }

  if (!wallet.signedIn) {
    return (
      <Panel icon={<PenLine className="size-5" />} title={COPY.signInTitle}>
        <p>{COPY.signInBody}</p>
        <p className="font-mono text-sm">{shortAddress(wallet.address)}</p>
        <button
          className={primaryButton}
          onClick={() => void wallet.signIn()}
          disabled={wallet.signingIn}
        >
          {wallet.signingIn && <Loader2 className="size-4 animate-spin" />}
          {COPY.signInCta}
        </button>
        {error}
      </Panel>
    );
  }

  return <>{children}</>;
}
