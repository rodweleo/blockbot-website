"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { STORE_COPY } from "@/content/store";
import { smallButton } from "./styles";

const COPY = STORE_COPY.website;

/** Website code with a copy button. `children` go next to the button. */
export function CodeBlock({
  label,
  code,
  children,
}: {
  label: string;
  code: string;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the code is selectable
    }
  }

  return (
    <div className="space-y-3">
      <pre
        tabIndex={0}
        aria-label={label}
        className="max-h-72 overflow-y-auto rounded-[10px] bg-sun-wash p-3 font-mono text-xs leading-relaxed break-words whitespace-pre-wrap"
      >
        {code}
      </pre>
      <div className="flex flex-wrap items-center gap-2">
        <button className={smallButton} onClick={() => void copy()}>
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
          {copied ? COPY.copied : COPY.copy}
        </button>
        {children}
      </div>
    </div>
  );
}
