"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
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
import {
  ACCESS_PRESETS,
  MAX_UPLOAD_BYTES,
  PLATFORM_FEE_PERCENT,
  feeAmount,
  formatBytes,
  isValidPrice,
  sellerShare,
} from "@/lib/sellerFormat";
import { useCreateLink, useSellerAccount } from "@/components/seller/useSeller";
import { LinkReady } from "./LinkReady";

const STEPS = ["What you're selling", "Price", "Your link"];

const KINDS: {
  kind: LinkKind;
  icon: ReactNode;
  title: string;
  hint: string;
}[] = [
  {
    kind: "file",
    icon: <FileText className="h-5 w-5" />,
    title: "A file",
    hint: "PDF, ebook, photo, music, zip… up to 25 MB",
  },
  {
    kind: "text",
    icon: <Type className="h-5 w-5" />,
    title: "Some text",
    hint: "A recipe, a guide, a code, a secret tip",
  },
  {
    kind: "url",
    icon: <Link2 className="h-5 w-5" />,
    title: "A web address or API",
    hint: "Charge each time someone opens your URL",
  },
];

const label =
  "block font-mono text-[11px] uppercase tracking-ui text-tertiary mb-2";
const input =
  "w-full bg-background border-hairline border-border rounded-md px-3 py-2.5 text-sm focus:outline-none focus:border-primary";
const primaryButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-primary-foreground font-display font-medium text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed";
const ghostButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border-hairline border-border text-sm hover:border-primary/60";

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
  const [asset, setAsset] = useState<Asset>("XLM");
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
      setFormError("That file is empty.");
      return;
    }
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  }

  const contentReady =
    (kind === "file" && !!file) ||
    (kind === "text" && text.trim().length > 0) ||
    (kind === "url" && /^https?:\/\/\S+$/i.test(url.trim()));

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

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6">
      <div className="bg-card border-hairline border-border rounded-card p-5 sm:p-8 min-w-0">
        <ol className="mb-8 flex items-center gap-2 overflow-x-auto pb-1">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-2 shrink-0">
              <span
                className={cn(
                  "grid place-items-center h-6 w-6 rounded-full border-hairline font-mono text-[10px]",
                  i < step &&
                    "bg-primary border-primary text-primary-foreground",
                  i === step && "border-primary text-primary",
                  i > step && "border-border text-tertiary",
                )}
              >
                {i < step ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              <span
                className={cn(
                  "font-mono text-[11px]",
                  i === step ? "text-foreground" : "text-tertiary",
                )}
              >
                {s}
              </span>
              {i < STEPS.length - 1 && <span className="w-6 h-px bg-border" />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <div className="space-y-6">
            <h2 className="font-display font-bold text-xl">
              What are you selling?
            </h2>
            <div className="grid sm:grid-cols-3 gap-3" role="radiogroup">
              {KINDS.map((k) => (
                <button
                  key={k.kind}
                  role="radio"
                  aria-checked={kind === k.kind}
                  onClick={() => {
                    setKind(k.kind);
                    setFormError(null);
                  }}
                  className={cn(
                    "text-left rounded-md border-hairline p-4 transition-colors",
                    kind === k.kind
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50",
                  )}
                >
                  <span
                    className={cn(
                      "block mb-2",
                      kind === k.kind
                        ? "text-primary"
                        : "text-muted-foreground",
                    )}
                  >
                    {k.icon}
                  </span>
                  <span className="block font-display font-medium text-sm">
                    {k.title}
                  </span>
                  <span className="block mt-1 text-xs text-muted-foreground">
                    {k.hint}
                  </span>
                </button>
              ))}
            </div>

            {kind === "file" && (
              <div>
                <span className={label}>your file</span>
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
                    "w-full rounded-md border border-dashed px-4 py-8 text-center transition-colors",
                    dragging
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/60",
                  )}
                >
                  <Upload className="mx-auto h-5 w-5 text-muted-foreground" />
                  {file ? (
                    <span className="mt-2 block text-sm">
                      {file.name}{" "}
                      <span className="text-muted-foreground">
                        ({formatBytes(file.size)})
                      </span>
                    </span>
                  ) : (
                    <span className="mt-2 block text-sm text-muted-foreground">
                      Drop a file here, or click to choose one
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
                  the text buyers unlock
                </label>
                <textarea
                  id="sell-text"
                  value={text}
                  onChange={(e) => setText(e.target.value.slice(0, 100_000))}
                  rows={7}
                  placeholder="Paste or type what people get after paying"
                  className={cn(input, "resize-y")}
                />
              </div>
            )}

            {kind === "url" && (
              <div>
                <label htmlFor="sell-url" className={label}>
                  web address
                </label>
                <input
                  id="sell-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://api.example.com/report"
                  inputMode="url"
                  className={cn(input, "font-mono")}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  blockbot fetches this address for each buyer, so it stays
                  private. Only sell content you have the rights to.
                </p>
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="sell-title" className={label}>
                  title
                </label>
                <input
                  id="sell-title"
                  value={title}
                  maxLength={120}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Grandma's chili recipe"
                  className={input}
                />
              </div>
              <div>
                <label htmlFor="sell-desc" className={label}>
                  short description (optional)
                </label>
                <input
                  id="sell-desc"
                  value={description}
                  maxLength={1000}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What buyers get"
                  className={input}
                />
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="font-display font-bold text-xl">
              How much does it cost?
            </h2>
            <div>
              <label htmlFor="sell-price" className={label}>
                price
              </label>
              <div className="flex gap-2">
                <input
                  id="sell-price"
                  value={price}
                  onChange={(e) =>
                    setPrice(e.target.value.replace(",", ".").trim())
                  }
                  placeholder="0.5"
                  inputMode="decimal"
                  className={cn(input, "font-mono text-lg")}
                  aria-invalid={price !== "" && !priceReady}
                />
                <div
                  className="flex rounded-md border-hairline border-border overflow-hidden shrink-0"
                  role="radiogroup"
                  aria-label="Currency"
                >
                  {(["XLM", "USDC"] as Asset[]).map((a) => (
                    <button
                      key={a}
                      role="radio"
                      aria-checked={asset === a}
                      onClick={() => setAsset(a)}
                      className={cn(
                        "px-3 font-mono text-xs",
                        asset === a
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {a}
                    </button>
                  ))}
                </div>
              </div>
              {price !== "" && !priceReady && (
                <p className="mt-1.5 text-xs text-destructive">
                  Enter a number above zero, like 0.5 or 2.
                </p>
              )}
              {asset === "USDC" && (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  To receive USDC, add USDC to your Freighter wallet first
                  (Freighter → Manage assets → USDC).
                </p>
              )}
            </div>

            <div>
              <span className={label}>one payment unlocks it for</span>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {ACCESS_PRESETS.map((p) => (
                  <button
                    key={p.seconds}
                    role="radio"
                    aria-checked={accessSeconds === p.seconds}
                    onClick={() => setAccessSeconds(p.seconds)}
                    className={cn(
                      "px-3 py-1.5 rounded-pill border-hairline text-xs transition-colors",
                      accessSeconds === p.seconds
                        ? "bg-primary/15 border-primary text-primary"
                        : "border-border text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {priceReady && (
              <div className="rounded-md bg-background border-hairline border-border p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Buyer pays</span>
                  <span className="font-mono">
                    {price} {asset}
                  </span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-muted-foreground">
                    blockbot fee ({PLATFORM_FEE_PERCENT}%)
                  </span>
                  <span className="font-mono text-muted-foreground">
                    − {feeAmount(price.trim(), PLATFORM_FEE_PERCENT)} {asset}
                  </span>
                </div>
                <div className="flex justify-between mt-2 pt-2 border-t-hairline border-border font-medium">
                  <span>You get</span>
                  <span className="font-mono text-primary">
                    {share} {asset}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 2 && created && (
          <LinkReady link={created} onAnother={startOver} />
        )}

        {formError && (
          <p role="alert" className="mt-6 text-sm text-destructive">
            {formError}
          </p>
        )}

        {step < 2 && (
          <div className="mt-8 flex items-center justify-between gap-3">
            {step > 0 ? (
              <button className={ghostButton} onClick={() => setStep(0)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            ) : (
              <span />
            )}
            {step === 0 ? (
              <button
                className={primaryButton}
                disabled={!contentReady}
                onClick={() => setStep(1)}
              >
                Next: set a price <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                className={primaryButton}
                disabled={!priceReady || create.isPending}
                onClick={() => void submit()}
              >
                {create.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Create my link
              </button>
            )}
          </div>
        )}
      </div>

      <aside className="space-y-4">
        <div className="bg-card border-hairline border-border rounded-card p-5 text-sm">
          <h3 className="font-display font-semibold mb-3">How it works</h3>
          <ol className="space-y-3 text-muted-foreground list-decimal pl-4">
            <li>Share your link anywhere: social media, email, a chat.</li>
            <li>
              Buyers pay with the Freighter wallet. AI agents can pay it too.
            </li>
            <li>
              Money collects in your own payment contract. Withdraw it to your
              wallet from the{" "}
              <Link href="/dashboard" className="text-primary underline">
                dashboard
              </Link>
              .
            </li>
          </ol>
        </div>
        <div className="bg-card border-hairline border-border rounded-card p-5 text-xs text-muted-foreground">
          {account.isPending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Setting up your
              payment contract…
            </span>
          ) : account.isError ? (
            <span className="text-destructive">
              {account.error instanceof Error
                ? account.error.message
                : "Couldn't load your account."}
            </span>
          ) : (
            <span>
              Your payment contract is ready. It sends{" "}
              {100 - PLATFORM_FEE_PERCENT}% of every sale to you and{" "}
              {PLATFORM_FEE_PERCENT}% to blockbot. No one can change that,
              including us.
            </span>
          )}
        </div>
      </aside>
    </div>
  );
}
