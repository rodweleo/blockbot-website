"use client";

import { useEffect, useRef } from "react";
import { Check, Download, Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { EXAMPLE_CSV, STORE_COPY } from "@/content/store";
import { useStoreChange } from "./useStore";
import { card, errorText, primaryButton, smallButton } from "./styles";

const COPY = STORE_COPY.import;

/** A spreadsheet of products, with what went wrong on each row. */
export function ProductImport({ onClose }: { onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const run = useStoreChange((api, file: File) => api.importProducts(file));
  const result = run.data;
  const saved = result ? result.created + result.updated : 0;

  return (
    <section
      aria-labelledby="import-title"
      className={cn(card, "space-y-4 p-5 sm:p-6")}
    >
      <div className="flex items-start justify-between gap-4">
        <h2
          id="import-title"
          ref={heading}
          tabIndex={-1}
          className="font-display text-2xl outline-none"
        >
          {COPY.title}
        </h2>
        <button className={smallButton} onClick={onClose}>
          {COPY.close}
        </button>
      </div>
      <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
        {COPY.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="text-sm text-muted-foreground">{COPY.note}</p>
      <p className="text-sm text-muted-foreground">{COPY.files}</p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = ""; // the same file can be chosen again
            if (file) run.mutate(file);
          }}
        />
        <button
          className={primaryButton}
          disabled={run.isPending}
          onClick={() => input.current?.click()}
        >
          {run.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Upload className="size-4" />
          )}
          {run.isPending ? COPY.working : COPY.choose}
        </button>
        <a
          href={`data:text/csv;charset=utf-8,${encodeURIComponent(EXAMPLE_CSV)}`}
          download="paylight-products.csv"
          className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold underline"
        >
          <Download className="size-3.5" /> {COPY.example}
        </a>
      </div>

      <div role="status" className="space-y-3 empty:hidden">
        {result && saved > 0 && (
          <p className="flex items-center gap-2 font-semibold text-ok">
            <Check className="size-4" />
            {COPY.done(result.created, result.updated)}
          </p>
        )}
        {result && result.errors.length > 0 && (
          <>
            <p className="font-semibold text-destructive">
              {COPY.problems(result.errors.length)}
            </p>
            <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-[10px] border border-border text-sm">
              {result.errors.map((e) => (
                <li key={e.row} className="px-3 py-2 break-words">
                  <span className="font-semibold">
                    {COPY.row} {e.row}
                    {e.sku ? ` (${e.sku})` : ""}:
                  </span>{" "}
                  {e.error}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      {run.isError && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(run.error)}
        </p>
      )}
    </section>
  );
}
