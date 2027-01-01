"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, KeyRound, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/PageHeader";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError, LINKS_API_URL, type ApiKeyInfo } from "@/lib/linksApi";
import { formatWhen } from "@/lib/sellerFormat";
import { API_KEYS_COPY as COPY } from "@/content/apiKeys";
import {
  useApiKeys,
  useCreateKey,
  useRevokeKey,
} from "@/components/seller/useSeller";

const API_GUIDE =
  "https://github.com/rodweleo/blockbot/blob/main/docs/HOSTED.md#seller-api";
const card = "rounded-card border border-border bg-card";
const primaryButton =
  "press inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-5 py-2.5 font-bold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";
const smallButton =
  "press inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1.5 text-sm font-semibold hover:border-foreground disabled:opacity-50";

function errorText(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong.";
}

export default function DevelopersPage() {
  const keys = useApiKeys();
  return (
    <>
      <PageHeader title={COPY.title} lead={COPY.lead} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="keys-title" className="space-y-4">
          <h2 id="keys-title" className="font-display text-2xl">
            {COPY.keysTitle}
          </h2>
          <NewKey />
          {keys.isPending ? (
            <div className={cn(card, "p-6")}>
              <Loader2
                aria-label="Loading"
                className="size-5 animate-spin text-muted-foreground"
              />
            </div>
          ) : keys.isError ? (
            <p role="alert" className={cn(card, "p-6 text-destructive")}>
              {errorText(keys.error)}
            </p>
          ) : keys.data.length === 0 ? (
            <p className={cn(card, "p-6 text-muted-foreground")}>
              {COPY.empty}
            </p>
          ) : (
            <ul className={cn(card, "divide-y divide-border")}>
              {keys.data.map((k) => (
                <KeyRow key={k.id} k={k} />
              ))}
            </ul>
          )}
          <p className="text-sm text-muted-foreground">{COPY.limits}</p>
        </section>

        <aside className={cn(card, "h-fit space-y-3 p-5")}>
          <h2 className="font-bold">{COPY.cliTitle}</h2>
          <pre className="overflow-x-auto rounded-[10px] bg-sun-wash p-3 font-mono text-xs leading-relaxed">
            {COPY.cliSteps
              .map((s) => s.replace("SERVICE_URL", LINKS_API_URL))
              .join("\n")}
          </pre>
          <a
            href={API_GUIDE}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold underline"
          >
            {COPY.docs} <ExternalLink className="size-3.5" />
          </a>
        </aside>
      </div>
    </>
  );
}

function NewKey() {
  const create = useCreateKey();
  const { signOut } = useWallet();
  const [name, setName] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const { key } = await create.mutateAsync(name.trim());
      setFresh(key);
      setName("");
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) signOut();
      else setError(errorText(err));
    }
  }

  async function copy() {
    if (!fresh) return;
    try {
      await navigator.clipboard.writeText(fresh);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the key is selectable
    }
  }

  if (fresh) {
    return (
      <div
        role="status"
        className="rounded-card border-[1.5px] border-foreground bg-card p-5"
      >
        <h3 className="font-bold">{COPY.newTitle}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{COPY.newBody}</p>
        <input
          readOnly
          value={fresh}
          aria-label="Your new API key"
          onFocus={(e) => e.currentTarget.select()}
          className="mt-3 w-full rounded-[10px] border border-border bg-background px-3 py-2.5 font-mono text-sm"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className={primaryButton} onClick={() => void copy()}>
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? COPY.copied : COPY.copy}
          </button>
          <button className={smallButton} onClick={() => setFresh(null)}>
            {COPY.done}
          </button>
        </div>
      </div>
    );
  }

  const ready = name.trim().length > 0;
  return (
    <form onSubmit={(e) => void submit(e)} className={cn(card, "p-5")}>
      <label htmlFor="key-name" className="mb-1.5 block text-sm font-semibold">
        {COPY.nameLabel}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          id="key-name"
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          placeholder={COPY.namePlaceholder}
          className="min-w-0 flex-1 rounded-[10px] border border-border bg-card px-3 py-2.5 focus:border-foreground focus:outline-none"
        />
        <button
          type="submit"
          className={primaryButton}
          disabled={!ready || create.isPending}
          aria-describedby={!ready ? "key-missing" : undefined}
        >
          {create.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <KeyRound className="size-4" />
          )}
          {COPY.create}
        </button>
      </div>
      {!ready && (
        <p id="key-missing" className="mt-1.5 text-sm text-muted-foreground">
          {COPY.missingName}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}

function KeyRow({ k }: { k: ApiKeyInfo }) {
  const revoke = useRevokeKey();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function doRevoke() {
    setError(null);
    try {
      await revoke.mutateAsync(k.id);
    } catch (e) {
      setError(errorText(e));
      setConfirming(false);
    }
  }

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <div className="truncate font-semibold">{k.name}</div>
          <div className="text-sm text-muted-foreground">
            <span className="font-mono">{k.prefix}…</span> · {COPY.created}{" "}
            {formatWhen(k.createdAt)} ·{" "}
            {k.lastUsedAt
              ? `${COPY.lastUsed} ${formatWhen(k.lastUsedAt)}`
              : COPY.neverUsed}
          </div>
        </div>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {COPY.revokeConfirm}
            </span>
            <button
              className={cn(smallButton, "text-destructive")}
              onClick={() => void doRevoke()}
              disabled={revoke.isPending}
            >
              {revoke.isPending && <Loader2 className="size-3.5 animate-spin" />}
              {COPY.revoke}
            </button>
            <button className={smallButton} onClick={() => setConfirming(false)}>
              {COPY.keep}
            </button>
          </div>
        ) : (
          <button
            className={smallButton}
            onClick={() => setConfirming(true)}
            aria-label={`Revoke ${k.name}`}
          >
            {COPY.revoke}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </li>
  );
}
