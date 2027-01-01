"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  Check,
  FileText,
  Globe,
  HandCoins,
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
import { approxKes } from "@/lib/kes";
import { TAG_PATTERN, normalizeTag, tagUrl } from "@/lib/paytag";
import { SELLER_COPY } from "@/content/seller";
import {
  useCreateLink,
  usePrices,
  useSellerAccount,
} from "@/components/seller/useSeller";
import { SellingAs } from "@/components/seller/SellingAs";
import { UsdcSetup } from "@/components/seller/UsdcSetup";
import { LinkReady } from "./LinkReady";

const COPY = SELLER_COPY.wizard;

const KIND_ICONS: Record<LinkKind, ReactNode> = {
  file: <FileText className="size-5" />,
  text: <Type className="size-5" />,
  url: <Link2 className="size-5" />,
  page: <Globe className="size-5" />,
  payment: <HandCoins className="size-5" />,
};
const KINDS: LinkKind[] = ["file", "text", "url", "page", "payment"];

type TagState =
  | { state: "empty" }
  | { state: "checking" }
  | { state: "free"; tag: string }
  | { state: "taken"; reason: string };

/** Asks the service whether a paytag is free, a moment after typing stops. */
function useTagCheck(raw: string, enabled: boolean): TagState {
  const { api } = useWallet();
  const tag = normalizeTag(raw);
  const [result, setResult] = useState<{ tag: string; value: TagState }>();

  useEffect(() => {
    if (!enabled || !tag || !TAG_PATTERN.test(tag)) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      api
        .checkTag(tag)
        .then((r) => {
          if (cancelled) return;
          setResult({
            tag,
            value: r.available
              ? { state: "free", tag: r.tag ?? tag }
              : { state: "taken", reason: r.reason ?? "That paytag is taken" },
          });
        })
        .catch(() => {
          if (!cancelled) {
            setResult({
              tag,
              value: {
                state: "taken",
                reason: "Couldn't check that paytag. Try again in a moment.",
              },
            });
          }
        });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [api, enabled, tag]);

  if (!enabled || !tag) return { state: "empty" };
  if (!TAG_PATTERN.test(tag)) {
    return { state: "taken", reason: COPY.tagHint };
  }
  return result?.tag === tag ? result.value : { state: "checking" };
}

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
  const prices = usePrices();

  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<LinkKind>("file");
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [preview, setPreview] = useState("");
  const [tag, setTag] = useState("");
  const [openAmount, setOpenAmount] = useState(false);
  const [sellToAgents, setSellToAgents] = useState(false);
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

  const isPayment = kind === "payment";
  const sellable = kind === "text" || kind === "file";
  const tagCheck = useTagCheck(tag, isPayment);
  const tagReady = tagCheck.state === "empty" || tagCheck.state === "free";

  const contentReady =
    (kind === "file" && !!file) ||
    (kind === "text" && text.trim().length > 0) ||
    ((kind === "url" || kind === "page") &&
      /^https?:\/\/\S+$/i.test(url.trim())) ||
    (isPayment && title.trim().length > 0 && tagReady);

  const priceReady = isValidPrice(price.trim());
  const share = sellerShare(price.trim(), PLATFORM_FEE_PERCENT);
  const kes = priceReady ? approxKes(price.trim(), asset, prices.data) : null;

  async function submit() {
    setFormError(null);
    const common = {
      price: price.trim(),
      asset,
      // A payment link's receipt stays open as long as the service allows.
      ...(isPayment ? {} : { accessSeconds }),
      ...(title.trim() ? { title: title.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(sellable && sellToAgents ? { sellToAgents: true } : {}),
    };
    const payload: CreateLinkInput =
      kind === "file"
        ? { ...common, kind, file: file! }
        : kind === "text"
          ? {
              ...common,
              kind,
              text,
              ...(preview.trim() ? { preview: preview.trim() } : {}),
            }
          : kind === "payment"
            ? {
                ...common,
                kind,
                ...(openAmount ? { openAmount: true } : {}),
                ...(tagCheck.state === "free" ? { tag: tagCheck.tag } : {}),
              }
            : { ...common, kind, url: url.trim() };
    try {
      const link = await create.mutateAsync(payload);
      setCreated(link);
      setStep(2);
      // Created, but the store refused it (e.g. it's full).
      if (link.warning) setFormError(link.warning);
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
    setPreview("");
    setTag("");
    setOpenAmount(false);
    setSellToAgents(false);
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
        : isPayment && title.trim() && !tagReady
          ? tagCheck.state === "checking"
            ? COPY.tagChecking
            : COPY.tagHint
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
                <label htmlFor="sell-preview" className={label}>
                  {COPY.previewLabel}
                </label>
                <textarea
                  id="sell-preview"
                  value={preview}
                  onChange={(e) => setPreview(e.target.value.slice(0, 5_000))}
                  rows={3}
                  placeholder={COPY.previewPlaceholder}
                  aria-describedby="sell-preview-hint"
                  className={cn(input, "resize-y")}
                />
                <p
                  id="sell-preview-hint"
                  className="mt-1.5 mb-4 text-sm text-muted-foreground"
                >
                  {COPY.previewHint}
                </p>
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
                  {isPayment ? COPY.paymentForLabel : COPY.titleLabel}
                </label>
                <input
                  id="sell-title"
                  value={title}
                  maxLength={120}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    isPayment
                      ? COPY.paymentForPlaceholder
                      : COPY.titlePlaceholder
                  }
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

            {isPayment && (
              <div>
                <label htmlFor="sell-tag" className={label}>
                  {COPY.tagLabel}
                </label>
                <input
                  id="sell-tag"
                  value={tag}
                  maxLength={31}
                  onChange={(e) => setTag(e.target.value.replace(/\s/g, ""))}
                  placeholder={COPY.tagPlaceholder}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-describedby="sell-tag-status"
                  aria-invalid={tagCheck.state === "taken"}
                  className={cn(input, "max-w-sm font-mono text-sm")}
                />
                <p
                  id="sell-tag-status"
                  aria-live="polite"
                  className={cn(
                    "mt-1.5 text-sm",
                    tagCheck.state === "taken"
                      ? "text-destructive"
                      : "text-muted-foreground",
                  )}
                >
                  {tagCheck.state === "empty" && COPY.tagHint}
                  {tagCheck.state === "checking" && COPY.tagChecking}
                  {tagCheck.state === "free" &&
                    COPY.tagFree(tagUrl(tagCheck.tag))}
                  {tagCheck.state === "taken" && tagCheck.reason}
                </p>
              </div>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl">
              {isPayment ? COPY.priceTitlePayment : COPY.priceTitle}
            </h2>
            {isPayment && (
              <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-border p-4 hover:border-foreground">
                <input
                  type="checkbox"
                  checked={openAmount}
                  onChange={(e) => setOpenAmount(e.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  <span className="block font-bold">
                    {COPY.openAmountLabel}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {COPY.openAmountHint}
                  </span>
                </span>
              </label>
            )}
            <div>
              <label htmlFor="sell-price" className={label}>
                {isPayment && openAmount ? COPY.minPriceLabel : COPY.priceLabel}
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
              {kes && (
                <p className="tabular mt-1.5 text-sm text-muted-foreground">
                  {COPY.approxKes(kes)}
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

            <fieldset hidden={isPayment}>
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

            {sellable && (
              <label className="flex cursor-pointer items-start gap-3 rounded-[10px] border border-border p-4 hover:border-foreground">
                <input
                  type="checkbox"
                  checked={sellToAgents}
                  onChange={(e) => setSellToAgents(e.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  <span className="block font-bold">
                    {COPY.sellToAgentsLabel}
                  </span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {COPY.sellToAgentsHint}
                  </span>
                </span>
              </label>
            )}

            {priceReady && (
              <dl className="tabular rounded-[10px] border border-border p-4">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{COPY.buyerPays}</dt>
                  <dd>
                    {isPayment && openAmount ? `${COPY.from} ` : ""}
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
                  {isPayment ? COPY.nextPayment : COPY.next}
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
