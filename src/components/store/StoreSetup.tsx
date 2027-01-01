"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { LINKS_API_URL } from "@/lib/linksApi";
import { slugify } from "@/lib/store";
import { STORE_COPY } from "@/content/store";
import { useStoreChange } from "./useStore";
import { card, errorText, field, hint, label, primaryButton } from "./styles";

const COPY = STORE_COPY.setup;

/** First visit: a name and an address for the store. */
export function StoreSetup() {
  const [name, setName] = useState("");
  const [typedSlug, setTypedSlug] = useState<string | null>(null);
  const create = useStoreChange((api, input: { name: string; slug: string }) =>
    api.saveStore(input),
  );
  const slug = typedSlug ?? slugify(name);
  const ready = name.trim() !== "" && slug.length >= 3;

  return (
    <form
      className={cn(card, "max-w-xl space-y-5 p-5 sm:p-6")}
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) create.mutate({ name: name.trim(), slug });
      }}
    >
      <div>
        <h2 className="font-display text-2xl">{COPY.title}</h2>
        <p className="mt-1 text-muted-foreground">{COPY.body}</p>
      </div>
      <div>
        <label htmlFor="store-name" className={label}>
          {COPY.name}
        </label>
        <input
          id="store-name"
          className={field}
          value={name}
          maxLength={60}
          placeholder={COPY.namePlaceholder}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="store-slug" className={label}>
          {COPY.address}
        </label>
        <input
          id="store-slug"
          className={cn(field, "font-mono text-sm")}
          value={slug}
          maxLength={30}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="store-slug-hint"
          onChange={(e) =>
            setTypedSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
          }
        />
        <p id="store-slug-hint" className={cn(hint, "break-words")}>
          {COPY.addressHint}{" "}
          <span className="font-mono">
            {LINKS_API_URL.replace(/^https?:\/\//, "")}/s/{slug || "…"}
          </span>
        </p>
      </div>
      {create.isError && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(create.error)}
        </p>
      )}
      <div>
        <button
          className={primaryButton}
          disabled={!ready || create.isPending}
          aria-describedby={!ready ? "store-missing" : undefined}
        >
          {create.isPending && <Loader2 className="size-4 animate-spin" />}
          {COPY.create}
        </button>
        {!ready && (
          <p id="store-missing" className={hint}>
            {COPY.missing}
          </p>
        )}
      </div>
    </form>
  );
}
