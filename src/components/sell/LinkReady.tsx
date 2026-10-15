"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { Check, Copy, ExternalLink, PartyPopper } from "lucide-react";
import type { SellerLink } from "@/lib/linksApi";
import { formatAccess } from "@/lib/sellerFormat";

export function LinkReady({
  link,
  onAnother,
}: {
  link: SellerLink;
  onAnother: () => void;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(link.url, { margin: 1, width: 360 })
      .then((data) => {
        if (!cancelled) setQr(data);
      })
      .catch(() => {
        if (!cancelled) setQr(null);
      });
    return () => {
      cancelled = true;
    };
  }, [link.url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the link is selectable below
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <span className="grid place-items-center h-10 w-10 rounded-full bg-primary/15 text-primary">
          <PartyPopper className="h-5 w-5" />
        </span>
        <div>
          <h2 className="font-display font-bold text-xl">Your link is live</h2>
          <p className="text-sm text-muted-foreground">
            {link.title} · {link.price} {link.asset} ·{" "}
            {formatAccess(link.accessSeconds)} of access
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          readOnly
          value={link.url}
          aria-label="Your paywall link"
          onFocus={(e) => e.currentTarget.select()}
          className="flex-1 min-w-0 bg-background border-hairline border-primary/40 rounded-md px-3 py-2.5 font-mono text-sm text-primary"
        />
        <button
          onClick={() => void copy()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-primary text-primary-foreground font-display font-medium text-sm hover:bg-primary/90"
        >
          {copied ? (
            <Check className="h-4 w-4" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-6 items-start">
        {qr && (
          // eslint-disable-next-line @next/next/no-img-element -- data URL
          <img
            src={qr}
            alt={`QR code for ${link.url}`}
            width={160}
            height={160}
            className="rounded-md bg-white p-1"
          />
        )}
        <div className="space-y-3 text-sm">
          <p className="text-muted-foreground">
            Share it anywhere. People who open it see your title and price, pay
            with Freighter, and get access straight away.
          </p>
          <a
            href={link.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-primary underline"
          >
            See what buyers see <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          onClick={onAnother}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border-hairline border-border text-sm hover:border-primary/60"
        >
          Sell something else
        </button>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border-hairline border-border text-sm hover:border-primary/60"
        >
          Go to my dashboard
        </Link>
      </div>
    </div>
  );
}
