"use client";

import type { ReactNode } from "react";
import { AlertTriangle, Loader2, PenLine, Wallet } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { APP_NETWORK, FREIGHTER_INSTALL_URL } from "@/lib/stellarWallet";
import { truncateAddress } from "@/lib/format";

// Shows the one next step a seller needs (install, connect, switch network,
// sign in) and renders the page only once they are signed in.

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
    <div className="max-w-xl mx-auto bg-card border-hairline border-border rounded-card p-6 sm:p-8 text-center">
      <div className="mx-auto mb-4 grid place-items-center h-11 w-11 rounded-full bg-primary/10 text-primary">
        {icon}
      </div>
      <h2 className="font-display font-bold text-xl">{title}</h2>
      <div className="mt-3 text-sm text-muted-foreground space-y-4">
        {children}
      </div>
    </div>
  );
}

const primaryButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-primary-foreground font-display font-medium text-sm hover:bg-primary/90 disabled:opacity-60";

export function SellerGate({ children }: { children: ReactNode }) {
  const wallet = useWallet();

  if (wallet.status === "loading") {
    return (
      <div className="grid place-items-center py-24 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" aria-label="Loading" />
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
      <Panel icon={<Wallet className="h-5 w-5" />} title="Install Freighter">
        <p>
          Freighter is a free Stellar wallet for your browser. Your earnings are
          paid into it, and you use it to sign in. No password needed.
        </p>
        <a
          href={FREIGHTER_INSTALL_URL}
          target="_blank"
          rel="noreferrer"
          className={primaryButton}
        >
          Get Freighter
        </a>
        <p className="text-xs">
          Installed it already?{" "}
          <button
            className="text-primary underline"
            onClick={() => void wallet.refresh()}
          >
            Check again
          </button>
        </p>
      </Panel>
    );
  }

  if (!wallet.address || wallet.status === "disconnected") {
    return (
      <Panel icon={<Wallet className="h-5 w-5" />} title="Connect your wallet">
        <p>Your earnings go straight to this wallet.</p>
        <button
          className={primaryButton}
          onClick={() => void wallet.connect()}
          disabled={wallet.connecting}
        >
          {wallet.connecting && <Loader2 className="h-4 w-4 animate-spin" />}
          Connect Freighter
        </button>
        {error}
      </Panel>
    );
  }

  if (wallet.status === "wrong-network") {
    return (
      <Panel
        icon={<AlertTriangle className="h-5 w-5" />}
        title={`Switch Freighter to ${APP_NETWORK}`}
      >
        <p>
          blockbot runs on Stellar {APP_NETWORK} for now. Open Freighter, choose
          the network menu at the top, and pick{" "}
          <strong className="text-foreground">
            {APP_NETWORK === "testnet" ? "Test Net" : "Main Net"}
          </strong>
          .
        </p>
        <button className={primaryButton} onClick={() => void wallet.refresh()}>
          I&apos;ve switched
        </button>
      </Panel>
    );
  }

  if (!wallet.signedIn) {
    return (
      <Panel icon={<PenLine className="h-5 w-5" />} title="Sign in to sell">
        <p>
          Freighter will ask you to sign a short message. It proves this wallet
          is yours. It&apos;s free and doesn&apos;t move any money.
        </p>
        <p className="font-mono text-xs text-tertiary">
          {truncateAddress(wallet.address)}
        </p>
        <button
          className={primaryButton}
          onClick={() => void wallet.signIn()}
          disabled={wallet.signingIn}
        >
          {wallet.signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in with Freighter
        </button>
        {error}
      </Panel>
    );
  }

  return <>{children}</>;
}
