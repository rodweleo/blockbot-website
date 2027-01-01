"use client";

import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuyer } from "@/contexts/BuyerContext";
import { BUYER_COPY } from "@/content/buyer";
import { EmailSignIn } from "./EmailSignIn";
import { textLink } from "./styles";

/** The page frame for buyer pages: title, test-mode note, sign-in. */
export function BuyerPage({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main"
      className="container mx-auto max-w-2xl px-4 py-10 md:py-16"
    >
      <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
      {lead && <p className="mt-2 text-muted-foreground">{lead}</p>}
      <p className="mt-4 rounded-xl border border-border bg-sun-wash px-4 py-3 text-sm">
        {BUYER_COPY.testMode}
      </p>
      <div className="mt-6 space-y-6">{children}</div>
    </main>
  );
}

/** Shows the email sign-in until the buyer is signed in. */
export function BuyerGate({
  signInLead,
  children,
}: {
  signInLead?: string;
  children: ReactNode;
}) {
  const { status } = useBuyer();
  if (status === "loading") {
    return (
      <div role="status" className="flex items-center gap-2 py-10 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" aria-hidden />
        {BUYER_COPY.loading}
      </div>
    );
  }
  if (status === "signedOut") return <EmailSignIn lead={signInLead} />;
  return (
    <>
      <SignedInAs />
      {children}
    </>
  );
}

export function SignedInAs({ className }: { className?: string }) {
  const { session, signOut } = useBuyer();
  if (!session) return null;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground",
        className,
      )}
    >
      <span className="min-w-0 break-all">
        {BUYER_COPY.signIn.signedInAs(session.email)}
      </span>
      <button type="button" onClick={signOut} className={cn(textLink, "min-h-11")}>
        {BUYER_COPY.signIn.signOut}
      </button>
    </div>
  );
}
