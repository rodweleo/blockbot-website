"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Loader2, Mail } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBuyer } from "@/contexts/BuyerContext";
import { isWalletsOff } from "@/lib/buyerApi";
import { isCode, isEmail } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { card, input, primaryButton, textLink } from "./styles";

const COPY = BUYER_COPY.signIn;

function errorText(e: unknown): string {
  if (isWalletsOff(e)) return BUYER_COPY.off;
  if (e instanceof Error && e.message) return e.message;
  return BUYER_COPY.genericError;
}

/** Sign in with a 6-digit code sent by email. */
export function EmailSignIn({ lead }: { lead?: string }) {
  const { requestCode, verifyCode } = useBuyer();
  const ids = useId();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    setError(null);
    setNote(null);
    const target = sentTo ?? email.trim();
    if (!isEmail(target)) {
      setError(COPY.invalidEmail);
      emailRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      await requestCode(target);
      if (sentTo) setNote(COPY.resent);
      setSentTo(target.toLowerCase());
      setCode("");
      // Move focus to the code box once it renders.
      setTimeout(() => codeRef.current?.focus(), 0);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNote(null);
    if (!sentTo) return;
    if (!isCode(code)) {
      setError(COPY.invalidCode);
      codeRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      await verifyCode(sentTo, code);
    } catch (err) {
      setError(errorText(err));
      codeRef.current?.focus();
    } finally {
      setBusy(false);
    }
  }

  const errorId = `${ids}-error`;
  const hintId = `${ids}-hint`;

  return (
    <section
      aria-labelledby={`${ids}-title`}
      className={cn(card, "mx-auto max-w-md p-5 sm:p-6")}
    >
      <div className="mb-4 grid size-11 place-items-center rounded-full bg-sun-wash">
        <Mail className="size-5" aria-hidden />
      </div>
      <h2 id={`${ids}-title`} className="font-display text-2xl">
        {COPY.title}
      </h2>
      <p className="mt-2 text-muted-foreground">{lead ?? COPY.lead}</p>

      {!sentTo ? (
        <form onSubmit={(e) => void send(e)} noValidate className="mt-5 space-y-3">
          <div>
            <label htmlFor={`${ids}-email`} className="mb-1.5 block text-sm font-semibold">
              {COPY.emailLabel}
            </label>
            <input
              ref={emailRef}
              id={`${ids}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder={COPY.emailPlaceholder}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              className={input}
            />
          </div>
          <button type="submit" disabled={busy} className={cn(primaryButton, "w-full")}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {busy ? COPY.sending : COPY.send}
          </button>
        </form>
      ) : (
        <form onSubmit={(e) => void verify(e)} noValidate className="mt-5 space-y-3">
          <p id={hintId} className="text-sm text-muted-foreground">
            {COPY.codeSent(sentTo)}
          </p>
          <div>
            <label htmlFor={`${ids}-code`} className="mb-1.5 block text-sm font-semibold">
              {COPY.codeLabel}
            </label>
            <input
              ref={codeRef}
              id={`${ids}-code`}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              required
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError(null);
              }}
              aria-invalid={!!error}
              aria-describedby={error ? `${hintId} ${errorId}` : hintId}
              className={cn(input, "font-mono text-xl tracking-[0.3em]")}
            />
          </div>
          <button type="submit" disabled={busy} className={cn(primaryButton, "w-full")}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {busy ? COPY.verifying : COPY.verify}
          </button>
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 text-sm">
            <button
              type="button"
              className={cn(textLink, "min-h-11")}
              disabled={busy}
              onClick={() => void send()}
            >
              {COPY.resend}
            </button>
            <button
              type="button"
              className={cn(textLink, "min-h-11")}
              disabled={busy}
              onClick={() => {
                setSentTo(null);
                setCode("");
                setError(null);
                setNote(null);
                setTimeout(() => emailRef.current?.focus(), 0);
              }}
            >
              {COPY.otherEmail}
            </button>
          </div>
        </form>
      )}

      <div aria-live="polite" className="mt-3 text-sm">
        {error && (
          <p id={errorId} role="alert" className="text-destructive">
            {error}
          </p>
        )}
        {note && <p className="text-ok">{note}</p>}
      </div>
    </section>
  );
}
