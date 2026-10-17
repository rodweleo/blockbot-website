"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { TAG_PATTERN, normalizeTag, tagUrl } from "@/lib/paytag";
import { PAY_COPY as COPY } from "@/content/pay";

// /pay: type a paytag, go to its payment page on the link service. The
// service decides whether the tag exists (it shows a "not found" page).

export default function PayPage() {
  // useSearchParams needs a Suspense boundary on a static page.
  return (
    <Suspense fallback={<PayForm initialTag="" />}>
      <PayFromQuery />
    </Suspense>
  );
}

/** /pay?tag=… prefills (e.g. a link read out on a stream). */
function PayFromQuery() {
  const given = useSearchParams().get("tag");
  return <PayForm initialTag={given ? normalizeTag(given) : ""} />;
}

function PayForm({ initialTag }: { initialTag: string }) {
  const [tag, setTag] = useState(initialTag);
  const [error, setError] = useState<string | null>(null);

  function submit(e: FormEvent) {
    e.preventDefault();
    const t = normalizeTag(tag);
    if (!TAG_PATTERN.test(t)) {
      setError(COPY.invalid);
      return;
    }
    window.location.assign(tagUrl(t));
  }

  return (
    <main className="container mx-auto max-w-xl px-4 py-12 md:py-20">
      <h1 className="font-display text-4xl sm:text-5xl">{COPY.title}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{COPY.lead}</p>

      <form
        onSubmit={submit}
        noValidate
        className="mt-8 rounded-card border-[1.5px] border-foreground bg-card p-5 shadow-[6px_6px_0_var(--sun)] sm:p-6"
      >
        <label htmlFor="paytag" className="mb-1.5 block text-sm font-semibold">
          {COPY.label}
        </label>
        <input
          id="paytag"
          value={tag}
          onChange={(e) => {
            setTag(e.target.value.replace(/\s/g, ""));
            setError(null);
          }}
          placeholder={COPY.placeholder}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          maxLength={31}
          aria-invalid={!!error}
          aria-describedby="paytag-help"
          className={cn(
            "w-full rounded-[10px] border bg-background px-3 py-3 font-mono text-xl focus:border-foreground focus:outline-none",
            error ? "border-destructive" : "border-border",
          )}
        />
        <p
          id="paytag-help"
          role={error ? "alert" : undefined}
          className={cn(
            "mt-1.5 text-sm",
            error ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {error ?? COPY.hint}
        </p>
        <button
          type="submit"
          className="press mt-5 inline-flex w-full items-center justify-center gap-2 rounded-pill bg-primary px-5 py-3 font-bold text-primary-foreground hover:bg-primary/90"
        >
          {COPY.submit} <ArrowRight className="size-4" />
        </button>
      </form>

      <ul className="mt-8 space-y-2 text-muted-foreground">
        {COPY.how.map((h) => (
          <li key={h} className="flex gap-2">
            <span
              aria-hidden
              className="mt-2 size-1.5 shrink-0 rounded-full bg-sun"
            />
            {h}
          </li>
        ))}
      </ul>

      <section className="mt-12 border-t border-border pt-8">
        <h2 className="font-display text-2xl">{COPY.sellerTitle}</h2>
        <p className="mt-2 text-muted-foreground">{COPY.sellerBody}</p>
        <Link
          href="/app/new"
          className="press mt-4 inline-flex items-center gap-2 rounded-pill border border-border px-4 py-2.5 text-sm font-semibold hover:border-foreground"
        >
          {COPY.sellerCta}
        </Link>
      </section>
    </main>
  );
}
