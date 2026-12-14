"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import {
  ArrowDownToLine,
  ArrowLeft,
  Check,
  ChevronsUpDown,
  Copy,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  Link2,
  LogIn,
  LogOut,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Store,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { APP_NAV, SIDEBAR_ACCOUNT_LINKS } from "@/components/navigation/links";
import { useWallet } from "@/contexts/WalletContext";
import { APP_NETWORK, explorerAccountUrl } from "@/lib/stellarWallet";
import { shopLabel, shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import {
  useEarnings,
  useSellerAccount,
  useSellerLinks,
} from "@/components/seller/useSeller";

const COPY = SELLER_COPY.app;
const SHOP = SELLER_COPY.shop;

const ICONS: Record<string, LucideIcon> = {
  "/app": LayoutDashboard,
  "/app/links": Link2,
  "/app/products": Package,
  "/app/orders": ShoppingBag,
  "/app/sales": Receipt,
  "/app/withdrawals": ArrowDownToLine,
  "/app/shop": Store,
  "/app/developers": KeyRound,
  "/": ArrowLeft,
};

const menuItem =
  "flex cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold outline-none data-[highlighted]:bg-muted [&_svg]:size-4";

export function AppSidebar() {
  const pathname = usePathname();
  const links = useSellerLinks();
  const earnings = useEarnings();
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);

  const counts: Record<string, number | undefined> = {
    "/app/links": links.data?.length,
    "/app/sales": earnings.data?.totals.count,
  };

  return (
    <Sidebar>
      <SidebarHeader className="gap-3 p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="rounded-[12px]">
              <Link href="/app" onClick={close}>
                <span
                  aria-hidden
                  className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-ink"
                >
                  <span className="size-3.5 rounded-full bg-sun ring-[3px] ring-sun-halo/40" />
                </span>
                <span className="grid leading-tight">
                  <span className="font-display text-lg">Paylight</span>
                  <span className="text-xs text-muted-foreground">
                    {APP_NETWORK === "testnet"
                      ? COPY.testModeShort
                      : COPY.sellerApp}
                  </span>
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <Link
          href="/app/new"
          onClick={close}
          className="press inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-4 py-2.5 font-bold text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="size-4" /> {COPY.newLink}
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {APP_NAV.map((item) => {
                const Icon = ICONS[item.href];
                const active =
                  item.href === "/app"
                    ? pathname === "/app"
                    : pathname?.startsWith(item.href);
                const count = counts[item.href];
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={!!active}
                      className="h-10 rounded-[10px] px-3 font-semibold data-[active=true]:bg-sun-wash"
                    >
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                      >
                        <Icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {count !== undefined && count > 0 && (
                      <SidebarMenuBadge className="tabular text-muted-foreground">
                        {count}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border p-3">
        <SidebarAccount onNavigate={close} />
      </SidebarFooter>
    </Sidebar>
  );
}

/** Footer: the shop and wallet, with the account actions in a menu. */
function SidebarAccount({ onNavigate }: { onNavigate: () => void }) {
  const wallet = useWallet();
  const me = useSellerAccount();
  const { isMobile } = useSidebar();
  const [copied, setCopied] = useState(false);

  if (!wallet.signedIn || !wallet.address) {
    return (
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            size="lg"
            className="rounded-[12px] font-semibold"
            disabled={wallet.signingIn || !wallet.address}
            onClick={() => void wallet.signIn()}
          >
            <LogIn />
            <span>{SHOP.signedOut}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    );
  }

  const address = wallet.address;
  const name = me.data?.displayName ?? null;
  const initial = name ? [...name.trim()][0]?.toUpperCase() : null;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked: the full address is on My shop
    }
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <SidebarMenuButton
              size="lg"
              aria-label={SHOP.menuLabel}
              className="rounded-[12px] data-[state=open]:bg-sun-wash"
            >
              <span
                aria-hidden
                className="grid size-8 shrink-0 place-items-center rounded-full bg-sun font-display"
              >
                {initial}
              </span>
              <span className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate font-bold">{shopLabel(name)}</span>
                <span className="truncate font-mono text-xs text-muted-foreground">
                  {shortAddress(address)}
                </span>
              </span>
              <ChevronsUpDown className="ml-auto text-muted-foreground" />
            </SidebarMenuButton>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              side={isMobile ? "top" : "right"}
              align="end"
              sideOffset={8}
              collisionPadding={16}
              className="menu-pop z-50 w-64 rounded-card border border-border bg-card p-2 shadow-[0_8px_24px_rgba(19,32,63,0.12)]"
            >
              <div className="px-3 pt-2 pb-3">
                <p className="truncate font-display text-lg">
                  {shopLabel(name)}
                </p>
                <p className="text-sm text-muted-foreground">
                  {SHOP.wallet}:{" "}
                  <span className="font-mono text-foreground">
                    {shortAddress(address)}
                  </span>
                </p>
              </div>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />

              {SIDEBAR_ACCOUNT_LINKS.map((l) => {
                const Icon = ICONS[l.href];
                return (
                  <DropdownMenu.Item key={l.href} asChild className={menuItem}>
                    <Link href={l.href} onClick={onNavigate}>
                      <Icon /> {l.label}
                    </Link>
                  </DropdownMenu.Item>
                );
              })}
              <DropdownMenu.Item
                className={menuItem}
                onSelect={(e) => {
                  e.preventDefault(); // stay open to show "Copied"
                  void copyAddress();
                }}
              >
                {copied ? <Check /> : <Copy />}
                {copied ? SHOP.copied : SHOP.copyAddress}
              </DropdownMenu.Item>
              <DropdownMenu.Item asChild className={menuItem}>
                <a
                  href={explorerAccountUrl(address)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink /> {COPY.walletOnStellar}
                </a>
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item
                className={cn(menuItem, "text-destructive")}
                onSelect={() => wallet.disconnect()}
              >
                <LogOut /> {COPY.disconnect}
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
