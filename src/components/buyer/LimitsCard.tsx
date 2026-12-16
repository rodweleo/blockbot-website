"use client";

import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BuyerLimits } from "@/lib/buyerApi";
import { LIMIT_MAX, checkLimit, formatUsdc } from "@/lib/buyerFormat";
import { BUYER_COPY } from "@/content/buyer";
import { card, input, primaryButton } from "./styles";
import { useSetLimits } from "./useBuyerData";

const COPY = BUYER_COPY.limits;
type Field = "perPurchase" | "perDay";

/** Most per purchase and per day; the AI can't ask for more. */
export function LimitsCard({ limits }: { limits: BuyerLimits }) {
  const save = useSetLimits();
  const [values, setValues] = useState<Record<Field, string>>({
    perPurchase: limits.perPurchase,
    perDay: limits.perDay,
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  function submit(e: FormEvent) {
    e.preventDefault();
    save.reset();
    const next: Partial<Record<Field, string>> = {};
    const clean: Partial<Record<Field, string>> = {};
    for (const f of ["perPurchase", "perDay"] as const) {
      const r = checkLimit(values[f], LIMIT_MAX[f]);
      if (r.ok) clean[f] = r.value;
      else next[f] = r.why === "invalid" ? COPY.invalid : COPY.tooHigh(LIMIT_MAX[f]);
    }
    setErrors(next);
    if (next.perPurchase || next.perDay) {
      document.getElementById(next.perPurchase ? "limit-perPurchase" : "limit-perDay")?.focus();
      return;
    }
    save.mutate({ perPurchase: clean.perPurchase!, perDay: clean.perDay! });
  }

  const field = (f: Field, label: string) => (
    <div>
      <label htmlFor={`limit-${f}`} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={`limit-${f}`}
          inputMode="decimal"
          autoComplete="off"
          value={values[f]}
          onChange={(e) => {
            setValues((v) => ({ ...v, [f]: e.target.value }));
            setErrors((er) => ({ ...er, [f]: undefined }));
            save.reset();
          }}
          aria-invalid={!!errors[f]}
          aria-describedby={errors[f] ? `limit-${f}-error` : undefined}
          className={cn(input, "pr-16 tabular")}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
        >
          {COPY.unit}
        </span>
      </div>
      {errors[f] && (
        <p id={`limit-${f}-error`} role="alert" className="mt-1.5 text-sm text-destructive">
          {errors[f]}
        </p>
      )}
    </div>
  );

  return (
    <section
      id="limits"
      aria-labelledby="limits-title"
      className={cn(card, "space-y-4 p-5 sm:p-6")}
    >
      <div>
        <h2 id="limits-title" className="font-display text-xl">
          {COPY.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{COPY.lead}</p>
      </div>
      <p className="text-sm">
        {COPY.today(formatUsdc(limits.spentToday), formatUsdc(limits.leftToday))}
      </p>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {field("perPurchase", COPY.perPurchase)}
          {field("perDay", COPY.perDay)}
        </div>
        <button type="submit" disabled={save.isPending} className={cn(primaryButton, "w-full sm:w-auto")}>
          {save.isPending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {save.isPending ? COPY.saving : COPY.save}
        </button>
      </form>
      <div aria-live="polite" className="text-sm">
        {save.isSuccess && <p className="text-ok">{COPY.saved}</p>}
        {save.isError && (
          <p role="alert" className="text-destructive">
            {save.error.message}
          </p>
        )}
      </div>
    </section>
  );
}
