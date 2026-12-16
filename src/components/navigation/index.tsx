"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Wallet, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/brand/Logo";
import { ConnectButton } from "../auth/ConnectButton";
import { useWallet } from "@/contexts/WalletContext";
import { NAV_LINKS, WALLET_LINK } from "./links";

const startSelling =
  "press inline-flex items-center justify-center rounded-pill bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90";

export function NavBar() {
  const { address } = useWallet();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = address
    ? [...NAV_LINKS, { href: "/app", label: "Dashboard" }]
    : NAV_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-sm">
      <nav className="container mx-auto flex h-16 items-center gap-6 px-4">
        <Link href="/" aria-label="Paylight home" className="shrink-0">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-5 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={cn(
                  "text-sm font-semibold text-muted-foreground hover:text-foreground",
                  pathname === l.href && "text-foreground",
                )}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <Link
            href={WALLET_LINK.href}
            aria-current={pathname === WALLET_LINK.href ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground",
              pathname === WALLET_LINK.href && "text-foreground",
            )}
          >
            <Wallet className="h-4 w-4" aria-hidden />
            {WALLET_LINK.label}
          </Link>
          <ConnectButton />
          <Link href="/app/new" className={startSelling}>
            Start selling
          </Link>
        </div>

        <button
          className="ml-auto p-2 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-border bg-background md:hidden">
          <ul className="container mx-auto flex flex-col gap-1 px-4 py-3">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-md px-2 py-2.5 font-semibold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={WALLET_LINK.href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-md px-2 py-2.5 font-semibold"
              >
                <Wallet className="h-4 w-4" aria-hidden />
                {WALLET_LINK.label}
              </Link>
            </li>
            <li className="flex flex-col gap-2 pt-2">
              <ConnectButton />
              <Link
                href="/app/new"
                onClick={() => setOpen(false)}
                className={startSelling}
              >
                Start selling
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
