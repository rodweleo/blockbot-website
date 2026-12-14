"use client";

import { useState } from "react";
import { Loader2, Plus, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/app/PageHeader";
import { ProductForm } from "@/components/store/ProductForm";
import { ProductImport } from "@/components/store/ProductImport";
import { ProductsList } from "@/components/store/ProductsList";
import { StoreSetup } from "@/components/store/StoreSetup";
import { WebsitePanel } from "@/components/store/WebsitePanel";
import {
  card,
  errorText,
  primaryButton,
  secondaryButton,
} from "@/components/store/styles";
import { useStore } from "@/components/store/useStore";
import type { SellerProduct } from "@/lib/linksApi";
import { STORE_COPY } from "@/content/store";

const COPY = STORE_COPY.products;

type Open =
  { panel: "add" } | { panel: "import" } | { panel: "edit"; p: SellerProduct };

export default function ProductsPage() {
  const store = useStore();
  const [open, setOpen] = useState<Open | null>(null);
  const close = () => setOpen(null);

  if (store.isPending) {
    return (
      <>
        <PageHeader title={COPY.title} lead={COPY.lead} />
        <div className={cn(card, "p-6")}>
          <Loader2
            aria-label="Loading"
            className="size-5 animate-spin text-muted-foreground"
          />
        </div>
      </>
    );
  }
  if (store.isError || !store.data) {
    return (
      <>
        <PageHeader title={COPY.title} lead={COPY.lead} />
        {store.isError ? (
          <p role="alert" className={cn(card, "p-6 text-destructive")}>
            {errorText(store.error)}
          </p>
        ) : (
          <StoreSetup />
        )}
      </>
    );
  }
  return (
    <>
      <PageHeader
        title={COPY.title}
        lead={COPY.lead}
        action={
          <div className="flex flex-wrap gap-2">
            <button
              className={primaryButton}
              onClick={() => setOpen({ panel: "add" })}
            >
              <Plus className="size-4" /> {COPY.add}
            </button>
            <button
              className={secondaryButton}
              onClick={() => setOpen({ panel: "import" })}
            >
              <Upload className="size-4" /> {COPY.import}
            </button>
          </div>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="min-w-0 space-y-6">
          {open?.panel === "add" && <ProductForm key="add" onDone={close} />}
          {open?.panel === "edit" && (
            <ProductForm key={open.p.sku} product={open.p} onDone={close} />
          )}
          {open?.panel === "import" && <ProductImport onClose={close} />}
          <ProductsList store={store.data} onEdit={(p) => setOpen({ panel: "edit", p })} />
        </div>
        <aside className="min-w-0">
          <WebsitePanel store={store.data} />
        </aside>
      </div>
    </>
  );
}
