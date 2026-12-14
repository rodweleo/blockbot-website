"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ApiError,
  type ProductCurrency,
  type SellerProduct,
} from "@/lib/linksApi";
import { slugify, splitCodes } from "@/lib/store";
import { STORE_COPY } from "@/content/store";
import { useStoreChange } from "./useStore";
import {
  card,
  errorText,
  field,
  hint,
  label,
  primaryButton,
  secondaryButton,
} from "./styles";

const COPY = STORE_COPY.form;
type Kind = "file" | "text" | "code";
const KINDS: Kind[] = ["file", "text", "code"];
const CURRENCIES: ProductCurrency[] = ["KES", "USDC", "XLM"];

/** Adds a product, or edits `product`. */
export function ProductForm({
  product,
  onDone,
}: {
  product?: SellerProduct;
  onDone: () => void;
}) {
  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [typedSku, setTypedSku] = useState<string | null>(null);
  const [price, setPrice] = useState(product?.price ?? "");
  const [currency, setCurrency] = useState<ProductCurrency>(
    product?.currency ?? "KES",
  );
  const [kind, setKind] = useState<Kind>(product?.delivery ?? "file");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState(product?.deliverText ?? "");
  const [codes, setCodes] = useState("");
  const [stock, setStock] = useState(product?.stock?.toString() ?? "");
  const [active, setActive] = useState(product?.active ?? true);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const sku = product?.sku ?? typedSku ?? slugify(title, 40);
  const newCodes = splitCodes(codes);
  const has = (k: Kind) => product?.delivery === k;
  const hasDelivery =
    kind === "file"
      ? !!file || has("file")
      : kind === "text"
        ? text.trim() !== ""
        : newCodes.length > 0 || has("code");
  const ready = !!title.trim() && !!price.trim() && !!sku && hasDelivery;

  const save = useStoreChange(async (api, _: void) => {
    await api.saveProduct({
      sku,
      title: title.trim(),
      description: description.trim(),
      price: price.trim(),
      currency,
      active,
      ...(kind === "code"
        ? newCodes.length
          ? { codes: newCodes }
          : {}
        : { stock: stock.trim() === "" ? null : Number(stock) }),
      ...(kind === "text" ? { deliver_text: text.trim() } : {}),
    });
    if (kind === "file" && file) {
      try {
        await api.setProductFile(sku, file);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) throw e;
        throw new Error(COPY.fileFailed(errorText(e)));
      }
    }
  });

  return (
    <form
      className={cn(card, "space-y-5 p-5 sm:p-6")}
      aria-labelledby="product-form-title"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) save.mutate(undefined, { onSuccess: onDone });
      }}
    >
      <h2
        id="product-form-title"
        ref={heading}
        tabIndex={-1}
        className="font-display text-2xl outline-none"
      >
        {product ? COPY.editTitle : COPY.addTitle}
      </h2>

      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        <div>
          <label htmlFor="p-title" className={label}>
            {COPY.name}
          </label>
          <input
            id="p-title"
            className={field}
            value={title}
            maxLength={120}
            placeholder={COPY.namePlaceholder}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="p-sku" className={label}>
            {COPY.sku}
          </label>
          <input
            id="p-sku"
            className={cn(field, "font-mono text-sm disabled:opacity-60")}
            value={sku}
            maxLength={64}
            disabled={!!product}
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby="p-sku-hint"
            onChange={(e) =>
              setTypedSku(e.target.value.replace(/[^A-Za-z0-9._-]/g, ""))
            }
          />
          <p id="p-sku-hint" className={hint}>
            {COPY.skuHint}
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="p-description" className={label}>
          {COPY.description}
        </label>
        <textarea
          id="p-description"
          className={field}
          rows={3}
          maxLength={2000}
          value={description}
          placeholder={COPY.descriptionPlaceholder}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="p-price" className={label}>
            {COPY.price}
          </label>
          <input
            id="p-price"
            className={cn(field, "tabular")}
            inputMode="decimal"
            value={price}
            placeholder={currency === "KES" ? "250" : "2.50"}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="p-currency" className={label}>
            {COPY.currency}
          </label>
          <select
            id="p-currency"
            className={field}
            value={currency}
            onChange={(e) => setCurrency(e.target.value as ProductCurrency)}
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {COPY.currencies[c]}
              </option>
            ))}
          </select>
        </div>
        {currency === "KES" && (
          <p className="-mt-3 text-sm text-muted-foreground sm:col-span-2">
            {COPY.kesHint}
          </p>
        )}
      </div>

      <fieldset>
        <legend className={label}>{COPY.gets}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {KINDS.map((k) => (
            <label
              key={k}
              className={cn(
                "flex cursor-pointer gap-3 rounded-[10px] border border-border p-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
                kind === k && "border-foreground bg-sun-wash",
              )}
            >
              <input
                type="radio"
                name="p-kind"
                className="mt-1 accent-primary"
                checked={kind === k}
                onChange={() => setKind(k)}
              />
              <span>
                <span className="block font-semibold">
                  {COPY.kinds[k].title}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {COPY.kinds[k].hint}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {kind === "file" && (
        <div>
          <label htmlFor="p-file" className={label}>
            {COPY.file}
          </label>
          <input
            id="p-file"
            type="file"
            className={cn(field, "text-sm")}
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          {has("file") && product?.fileName && (
            <p className={cn(hint, "break-words")}>
              {COPY.currentFile(product.fileName)}
            </p>
          )}
        </div>
      )}
      {kind === "text" && (
        <div>
          <label htmlFor="p-text" className={label}>
            {COPY.text}
          </label>
          <textarea
            id="p-text"
            className={field}
            rows={4}
            maxLength={20000}
            value={text}
            aria-describedby="p-text-hint"
            onChange={(e) => setText(e.target.value)}
          />
          <p id="p-text-hint" className={hint}>
            {COPY.textHint}
          </p>
        </div>
      )}
      {kind === "code" ? (
        <div>
          <label htmlFor="p-codes" className={label}>
            {COPY.codes}
          </label>
          <textarea
            id="p-codes"
            className={cn(field, "font-mono text-sm")}
            rows={5}
            value={codes}
            spellCheck={false}
            aria-describedby="p-codes-hint"
            onChange={(e) => setCodes(e.target.value)}
          />
          <p id="p-codes-hint" className={hint}>
            {has("code") ? `${COPY.codesNow(product?.available ?? 0)} ` : ""}
            {COPY.codesHint}
          </p>
        </div>
      ) : (
        <div className="max-w-xs">
          <label htmlFor="p-stock" className={label}>
            {COPY.stock}
          </label>
          <input
            id="p-stock"
            className={cn(field, "tabular")}
            inputMode="numeric"
            value={stock}
            aria-describedby="p-stock-hint"
            onChange={(e) => setStock(e.target.value.replace(/\D/g, ""))}
          />
          <p id="p-stock-hint" className={hint}>
            {COPY.stockHint}
          </p>
        </div>
      )}

      <label className="flex cursor-pointer items-center gap-3 font-semibold">
        <input
          type="checkbox"
          className="size-4 accent-primary"
          checked={active}
          onChange={(e) => setActive(e.target.checked)}
        />
        {COPY.visible}
      </label>

      {save.isError && (
        <p role="alert" className="text-sm text-destructive">
          {errorText(save.error)}
        </p>
      )}
      <div>
        <div className="flex flex-wrap gap-2">
          <button
            className={primaryButton}
            disabled={!ready || save.isPending}
            aria-describedby={!ready ? "p-missing" : undefined}
          >
            {save.isPending && <Loader2 className="size-4 animate-spin" />}
            {COPY.save}
          </button>
          <button
            type="button"
            className={secondaryButton}
            onClick={onDone}
            disabled={save.isPending}
          >
            {COPY.cancel}
          </button>
        </div>
        {!ready && (
          <p id="p-missing" className={hint}>
            {COPY.missing}
          </p>
        )}
      </div>
    </form>
  );
}
