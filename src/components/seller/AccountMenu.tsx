"use client";

import { useState } from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { Check, ChevronDown, Copy, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useWallet } from "@/contexts/WalletContext";
import { ACCOUNT_LINKS } from "@/components/navigation/links";
import { SELLER_COPY } from "@/content/seller";
import { shopLabel, shortAddress, withdrawSummary } from "@/lib/sellerFormat";
import { useEarnings, useSellerAccount } from "./useSeller";

const COPY = SELLER_COPY.shop;
const item =
  "flex cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold outline-none data-[highlighted]:bg-muted";

/** The shop button next to "Start selling", with the shop card menu. */
export function AccountMenu({ address }: { address: string }) {
  const wallet = useWallet();
  const me = useSellerAccount();
  const earnings = useEarnings();
  const [copied, setCopied] = useState(false);

  const name = me.data?.displayName ?? null;
  const label = wallet.signedIn ? shopLabel(name) : shortAddress(address);
  const initial = name ? [...name.trim()][0]?.toUpperCase() : null;
  const summary = withdrawSummary(earnings.data?.available);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the address is shown in full on /shop
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label={COPY.menuLabel}
          className="press inline-flex max-w-[16rem] items-center gap-2 rounded-pill border border-border bg-card py-1 pr-3 pl-1 text-sm font-semibold hover:border-foreground"
        >
          <span
            aria-hidden
            className="grid size-7 shrink-0 place-items-center rounded-full bg-sun font-display text-sm"
          >
            {initial}
          </span>
          <span className="truncate">{label}</span>
          <ChevronDown
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground"
          />
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          collisionPadding={16}
          className="menu-pop z-50 w-72 max-w-[calc(100vw-32px)] rounded-card border border-border bg-card p-2 shadow-[0_8px_24px_rgba(19,32,63,0.12)]"
        >
          <div className="px-3 pt-2 pb-3">
            <p className="truncate font-display text-xl">{shopLabel(name)}</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {COPY.wallet}:{" "}
              <span className="font-mono text-foreground">
                {shortAddress(address)}
              </span>
            </p>
            {wallet.signedIn ? (
              summary && (
                <p className="mt-3 text-sm">
                  <span className="text-muted-foreground">
                    {COPY.readyToWithdraw}:
                  </span>{" "}
                  <strong className="tabular">{summary}</strong>
                </p>
              )
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                {COPY.signedOut}
              </p>
            )}
          </div>

          <DropdownMenu.Item
            className={item}
            onSelect={(e) => {
              e.preventDefault(); // keep the menu open to show "Copied"
              void copyAddress();
            }}
          >
            {copied ? (
              <Check className="size-4" />
            ) : (
              <Copy className="size-4" />
            )}
            {copied ? COPY.copied : COPY.copyAddress}
          </DropdownMenu.Item>

          <DropdownMenu.Separator className="my-1 h-px bg-border" />

          {wallet.signedIn ? (
            ACCOUNT_LINKS.map((l) => (
              <DropdownMenu.Item key={l.href} asChild className={item}>
                <Link href={l.href}>{l.label}</Link>
              </DropdownMenu.Item>
            ))
          ) : (
            <DropdownMenu.Item
              className={item}
              disabled={wallet.signingIn}
              onSelect={() => void wallet.signIn()}
            >
              {COPY.signIn}
            </DropdownMenu.Item>
          )}

          <DropdownMenu.Separator className="my-1 h-px bg-border" />

          <DropdownMenu.Item
            className={cn(item, "text-destructive")}
            onSelect={() => wallet.disconnect()}
          >
            <LogOut className="size-4" /> {COPY.disconnect}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
