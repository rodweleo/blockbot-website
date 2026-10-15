"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useWallet } from "@/contexts/WalletContext";
import { ApiError } from "@/lib/linksApi";
import { SELLER_COPY } from "@/content/seller";
import { useSellerAccount, useUpdateMe } from "./useSeller";

const COPY = SELLER_COPY.displayName;
const MAX = 60;

/** "Your name or shop name": shown to buyers as "Sold by …". */
export function DisplayNameField({ className }: { className?: string }) {
  const wallet = useWallet();
  const account = useSellerAccount();
  const update = useUpdateMe();
  const saved = account.data?.displayName ?? "";
  const [draft, setDraft] = useState<string | null>(null);
  const value = draft ?? saved;
  const length = [...value.trim()].length;
  const dirty = draft !== null && draft.trim() !== saved;

  async function save() {
    try {
      await update.mutateAsync(value.trim() || null);
      setDraft(null);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) wallet.signOut();
    }
  }

  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (dirty && length <= MAX) void save();
      }}
    >
      <label
        htmlFor="display-name"
        className="mb-1.5 block text-sm font-semibold"
      >
        {COPY.label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="display-name"
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={COPY.placeholder}
          aria-describedby="display-name-hint"
          aria-invalid={length > MAX}
          className="min-w-0 flex-1 rounded-[10px] border border-border bg-card px-3 py-2.5 focus:border-foreground focus:outline-none"
        />
        <button
          type="submit"
          disabled={!dirty || length > MAX || update.isPending}
          className="press inline-flex items-center gap-2 rounded-pill border border-foreground px-4 py-2 text-sm font-bold disabled:opacity-50"
        >
          {update.isPending && <Loader2 className="size-4 animate-spin" />}
          {COPY.save}
        </button>
      </div>
      <p
        id="display-name-hint"
        className="mt-1.5 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground"
      >
        <span>
          {update.isSuccess && !dirty ? (
            <span className="inline-flex items-center gap-1 text-ok">
              <Check className="size-4" /> {COPY.saved}
            </span>
          ) : (
            COPY.hint
          )}
        </span>
        <span className={length > MAX ? "text-destructive" : undefined}>
          {length}/{MAX}
        </span>
      </p>
      {update.isError &&
        !(update.error instanceof ApiError && update.error.status === 401) && (
          <p role="alert" className="mt-1 text-sm text-destructive">
            {update.error instanceof Error
              ? update.error.message
              : "Couldn't save your name."}
          </p>
        )}
    </form>
  );
}
