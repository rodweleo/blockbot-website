"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  FileText,
  Globe,
  Link2,
  Loader2,
  Type,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/contexts/WalletContext";
import {
  ApiError,
  type Asset,
  type CreateLinkInput,
  type LinkKind,
  type SellerLink,
} from "@/lib/linksApi";
import { APP_NETWORK } from "@/lib/stellarWallet";
import {
  ACCESS_PRESETS,
  MAX_UPLOAD_BYTES,
  PLATFORM_FEE_PERCENT,
  assetLabel,
  defaultAsset,
  feeAmount,
  formatBytes,
  isValidPrice,
  sellerShare,
} from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import { useCreateLink, useSellerAccount } from "@/components/seller/useSeller";
import { SellingAs } from "@/components/seller/SellingAs";
import { UsdcSetup } from "@/components/seller/UsdcSetup";
import { LinkReady } from "./LinkReady";

const COPY = SELLER_COPY.wizard;

const KIND_ICONS: Record<LinkKind, ReactNode> = {
  file: <FileText className="size-5" />,
  text: <Type className="size-5" />,
  url: <Link2 className="size-5" />,
  page: <Globe className="size-5" />,
};
const KINDS: LinkKind[] = ["file", "text", "url", "page"];

const label = "mb-1.5 block text-sm font-semibold";
const input =
  "w-full rounded-[10px] border border-border bg-card px-3 py-2.5 focus:border-foreground focus:outline-none";
const primaryButton =
  "press inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-5 py-3 font-bold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";
const ghostButton =
  "press inline-flex items-center justify-center gap-2 rounded-pill border border-border px-4 py-2.5 text-sm font-semibold hover:border-foreground";
const card = "rounded-card border border-border bg-card";

export function SellWizard() {
  const wallet = useWallet();
  const account = useSellerAccount();
  const create = useCreateLink();

  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<LinkKind>("file");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [asset, setAsset] = useState<Asset>(defaultAsset(APP_NETWORK));
  const [accessSeconds, setAccessSeconds] = useState<number>(86_400);
  const [created, setCreated] = useState<SellerLink | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function pickFile(f: File | undefined) {
    setFormError(null);
    if (!f) return;
    if (f.size > MAX_UPLOAD_BYTES) {
      setFormError(
        `That file is ${formatBytes(f.size)}. Files can be at most 25 MB. For bigger files, sell a link to where they're hosted.`,
      );
      return;
    }
    if (f.size === 0) {
      setFormError("That file is empty. Choose another one.");
      return;
    }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  const contentReady =
    (kind === "file" && !!file) ||
    (kind === "text" && text.trim().length > 0) ||
    ((kind === "url" || kind === "page") &&
      /^https?:\/\/\S+$/i.test(url.trim()));

  const priceReady = isValidPrice(price.trim());
  const share = sellerShare(price.trim(), PLATFORM_FEE_PERCENT);

  async function submit() {
    setFormError(null);
    const common = {
      price: price.trim(),
      asset,
      accessSeconds,
      ...(title.trim() ? { title: title.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
    };
    const payload: CreateLinkInput =
      kind === "file"
        ? { ...common, kind, file: file! }
        : kind === "text"
          ? { ...common, kind, text }
          : { ...common, kind, url: url.trim() };
    try {
      const link = await create.mutateAsync(payload);
      setCreated(link);
      setStep(2);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        wallet.signOut();
        return;
      }
      setFormError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  function startOver() {
    setStep(0);
    setFile(null);
    setText("");
    setUrl("");
    setTitle("");
    setDescription("");
    setPrice("");
    setCreated(null);
    setFormError(null);
  }

  const blocker =
    step === 0
      ? contentReady
        ? null
        : COPY.missing[kind]
      : priceReady
        ? null
        : price === ""
          ? COPY.missingPrice
          : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className={cn(card, "min-w-0 p-5 sm:p-8")}>
        <ol className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-2">
          {COPY.steps.map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full border text-xs font-bold",
                  i < step &&
                    "border-foreground bg-primary text-primary-foreground",
                  i === step && "border-foreground",
                  i > step && "border-border text-muted-foreground",
                )}
              >
                {i < step ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  "text-sm",
                  i === step ? "font-semibold" : "text-muted-foreground",
                )}
                aria-current={i === step ? "step" : undefined}
              >
                {s}
              </span>
              {i < COPY.steps.length - 1 && (
                <span aria-hidden className="h-px w-5 bg-border" />
              )}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl">{COPY.whatTitle}</h2>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup">
              {KINDS.map((k) => (
                <button
                  key={k}
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => {
                    setKind(k);
                    setFormError(null);
                  }}
                  className={cn(
                    "rounded-[10px] border p-4 text-left",
                    kind === k
                      ? "border-foreground bg-sun-wash"
                      : "border-border hover:border-foreground",
                  )}
                >
                  <span className="mb-2 block">{KIND_ICONS[k]}</span>
                  <span className="block font-bold">{COPY.kinds[k].title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {COPY.kinds[k].hint}
                  </span>
                </button>
              ))}
            </div>

            {kind === "file" && (
              <div>
                <span className={label}>{COPY.fileLabel}</span>
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    pickFile(e.dataTransfer.files?.[0]);
                  }}
                  className={cn(
                    "w-full rounded-[10px] border border-dashed px-4 py-8 text-center",
                    dragging
                      ? "border-foreground bg-sun-wash"
                      : "border-border hover:border-foreground",
                  )}
                >
                  <Upload className="mx-auto size-5 text-muted-foreground" />
                  {file ? (
                    <span className="mt-2 block break-all">
                      {file.name}{" "}
                      <span className="text-muted-foreground">
                        ({formatBytes(file.size)})
                      </span>
                    </span>
                  ) : (
                    <span className="mt-2 block text-muted-foreground">
                      {COPY.fileDrop}
                    </span>
                  )}
                </button>
                <input
                  ref={fileInput}
                  type="file"
                  className="hidden"
                  onChange={(e) => pickFile(e.target.files?.[0])}
                />
              </div>
            )}

            {kind === "text" && (
              <div>
                <label htmlFor="sell-text" className={label}>
                  {COPY.textLabel}
                </label>
                <textarea
                  id="sell-text"
                  value={text}
                  onChange={(e) => setText(e.target.value.slice(0, 100_000))}
                  rows={7}
                  placeholder={COPY.textPlaceholder}
                  className={cn(input, "resize-y")}
                />
              </div>
            )}

            {(kind === "url" || kind === "page") && (
              <div>
                <label htmlFor="sell-url" className={label}>
                  {kind === "page" ? COPY.pageLabel : COPY.urlLabel}
                </label>
                <input
                  id="sell-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={
                    kind === "page" ? COPY.pagePlaceholder : COPY.urlPlaceholder
                  }
                  inputMode="url"
                  className={cn(input, "font-mono text-sm")}
                />
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {kind === "page" ? COPY.pageHint : COPY.urlHint}
                </p>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="sell-title" className={label}>
                  {COPY.titleLabel}
                </label>
                <input
                  id="sell-title"
                  value={title}
                  maxLength={120}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={COPY.titlePlaceholder}
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="sell-desc" className={label}>
                  {COPY.descriptionLabel}
                </label>
                <input
                  id="sell-desc"
                  value={description}
                  maxLength={1000}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={COPY.descriptionPlaceholder}
                  className={input}
                />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl">{COPY.priceTitle}</h2>
            <div>
              <label htmlFor="sell-price" className={label}>
                {COPY.priceLabel}
              </label>
              <input
                id="sell-price"
                value={price}
                onChange={(e) =>
                  setPrice(e.target.value.replace(",", ".").trim())
                }
                placeholder={COPY.pricePlaceholder}
                inputMode="decimal"
                className={cn(input, "tabular max-w-48 text-lg")}
                aria-invalid={price !== "" && !priceReady}
              />
              {price !== "" && !priceReady && (
                <p className="mt-1.5 text-sm text-destructive">
                  {COPY.priceInvalid}
                </p>
              )}
            </div>

            <fieldset>
              <legend className={label}>{COPY.currencyLabel}</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {(["USDC", "XLM"] as Asset[]).map((a) => (
                  <button
                    key={a}
                    role="radio"
                    aria-checked={asset === a}
                    onClick={() => setAsset(a)}
                    className={cn(
                      "rounded-pill border px-4 py-2 text-sm",
                      asset === a
                        ? "border-foreground bg-primary font-bold text-primary-foreground"
                        : "border-border hover:border-foreground",
                    )}
                  >
                    {assetLabel(a)}
                  </button>
                ))}
              </div>
              {asset === "USDC" && <UsdcSetup compact />}
            </fieldset>

            <fieldset>
              <legend className={label}>{COPY.accessLabel}</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {ACCESS_PRESETS.map((p) => (
                  <button
                    key={p.seconds}
                    role="radio"
                    aria-checked={accessSeconds === p.seconds}
                    onClick={() => setAccessSeconds(p.seconds)}
                    className={cn(
                      "rounded-pill border px-4 py-2 text-sm",
                      accessSeconds === p.seconds
                        ? "border-foreground bg-primary font-bold text-primary-foreground"
                        : "border-border hover:border-foreground",
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </fieldset>

            {priceReady && (
              <dl className="tabular rounded-[10px] border border-border p-4">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{COPY.buyerPays}</dt>
                  <dd>
                    {price} {asset}
                  </dd>
                </div>
                <div className="mt-1 flex justify-between gap-4">
                  <dt className="text-muted-foreground">
                    {COPY.fee} ({PLATFORM_FEE_PERCENT}%)
                  </dt>
                  <dd className="text-muted-foreground">
                    − {feeAmount(price.trim(), PLATFORM_FEE_PERCENT)} {asset}
                  </dd>
                </div>
                <div className="mt-2 flex justify-between gap-4 border-t border-border pt-2 font-bold">
                  <dt>{COPY.youGet}</dt>
                  <dd>
                    {share} {asset}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        )}

        {step === 2 && created && (
          <LinkReady link={created} onAnother={startOver} />
        )}

        {formError && (
          <p role="alert" className="mt-6 text-destructive">
            {formError}
          </p>
        )}

        {step < 2 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            {step > 0 ? (
              <button className={ghostButton} onClick={() => setStep(0)}>
                <ArrowLeft className="size-4" /> {COPY.back}
              </button>
            ) : (
              <span />
            )}
            <div className="flex flex-col items-end gap-1.5">
              {step === 0 ? (
                <button
                  className={primaryButton}
                  disabled={!contentReady}
                  aria-describedby={blocker ? "sell-blocker" : undefined}
                  onClick={() => setStep(1)}
                >
                  {COPY.next}
                </button>
              ) : (
                <button
                  className={primaryButton}
                  disabled={!priceReady || create.isPending}
                  aria-describedby={blocker ? "sell-blocker" : undefined}
                  onClick={() => void submit()}
                >
                  {create.isPending && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  {COPY.create}
                </button>
              )}
              {blocker && (
                <p id="sell-blocker" className="text-sm text-muted-foreground">
                  {blocker}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <SellingAs className={cn(card, "p-5")} />
        <div className={cn(card, "p-5")}>
          <h3 className="mb-3 font-bold">{COPY.howTitle}</h3>
          <ol className="list-decimal space-y-3 pl-4 text-muted-foreground">
            {COPY.how.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ol>
        </div>
        <p className="px-1 text-sm text-muted-foreground">
          {account.isPending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="size-4 animate-spin" /> {COPY.accountLoading}
            </span>
          ) : account.isError ? (
            <span className="text-destructive">
              {account.error instanceof Error
                ? account.error.message
                : "Couldn't load your account. Refresh the page to try again."}
            </span>
          ) : (
            COPY.accountReady
          )}
        </p>
      </aside>
    </div>
  );
}
