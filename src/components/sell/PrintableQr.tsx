"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import type { SellerLink } from "@/lib/linksApi";
import { SELLER_COPY } from "@/content/seller";

const COPY = SELLER_COPY.linkReady;

// Daylight colours (DESIGN.md): ink on cream, sun accent.
const INK = "#13203F";
const CREAM = "#FFFBF0";
const SUN = "#FFC93C";
const MUTED = "#5A6478";

/** Breaks text into lines that fit `width` on the canvas. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

/**
 * A card to print for a vehicle, a stall or a stream overlay: the QR code,
 * what it's for, the paytag in big letters and how to pay without scanning.
 */
export async function drawPayCard(
  link: SellerLink,
  payPageUrl: string,
): Promise<string> {
  const target = link.tagUrl ?? link.url;
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = SUN;
  ctx.fillRect(0, 0, W, 24);

  // Brand
  ctx.fillStyle = SUN;
  ctx.beginPath();
  ctx.arc(110, 120, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = "800 52px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillText("Paylight", 150, 122);

  // What it's for
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = "700 44px system-ui, sans-serif";
  ctx.fillStyle = MUTED;
  ctx.fillText("Scan to pay", W / 2, 260);
  ctx.font = "800 72px system-ui, sans-serif";
  ctx.fillStyle = INK;
  wrap(ctx, link.title, W - 160).forEach((l, i) =>
    ctx.fillText(l, W / 2, 350 + i * 84),
  );

  // QR code
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, target, {
    margin: 1,
    width: 760,
    errorCorrectionLevel: "M",
    color: { dark: INK, light: "#FFFFFF" },
  });
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(W / 2 - 400, 490, 800, 800);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(W / 2 - 400, 490, 800, 800);
  ctx.drawImage(qr, W / 2 - 380, 510, 760, 760);

  // Paytag and the no-camera route
  if (link.tag) {
    ctx.font = "800 84px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillStyle = INK;
    ctx.fillText(link.tag, W / 2, 1410);
    ctx.font = "500 36px system-ui, sans-serif";
    ctx.fillStyle = MUTED;
    ctx.fillText(
      `No camera? Go to ${payPageUrl.replace(/^https?:\/\//, "")}`,
      W / 2,
      1480,
    );
    ctx.fillText("and type the paytag above.", W / 2, 1530);
  } else {
    ctx.font = "500 36px system-ui, sans-serif";
    ctx.fillStyle = MUTED;
    ctx.fillText("Pay with a Stellar wallet", W / 2, 1420);
  }

  return canvas.toDataURL("image/png");
}

export function PrintableQr({ link }: { link: SellerLink }) {
  const [card, setCard] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    drawPayCard(link, `${window.location.origin}/pay`)
      .then((data) => {
        if (!cancelled) setCard(data);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [link]);

  if (error) return null;
  const file = `paylight-${link.tag ?? link.id}.png`;

  return (
    <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-6">
      {card ? (
        // eslint-disable-next-line @next/next/no-img-element -- data URL
        <img
          src={card}
          alt={COPY.qrFor(link.title)}
          width={180}
          height={240}
          className="rounded-md border border-border"
        />
      ) : (
        <div className="h-[240px] w-[180px] animate-pulse rounded-md bg-sun-wash" />
      )}
      <div className="space-y-3 text-sm">
        <p className="text-muted-foreground">{COPY.paymentShare}</p>
        {card && (
          <a
            href={card}
            download={file}
            className="press inline-flex items-center gap-2 rounded-pill bg-primary px-4 py-2 font-bold text-primary-foreground hover:bg-primary/90"
          >
            <Download className="size-4" /> {COPY.downloadQr}
          </a>
        )}
        <p className="text-muted-foreground">{COPY.mpesaSoon}</p>
      </div>
    </div>
  );
}
