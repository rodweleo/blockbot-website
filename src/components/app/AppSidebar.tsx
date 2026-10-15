"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowDownToLine,
  ArrowLeft,
  LayoutDashboard,
  Link2,
  LogOut,
  Plus,
  Receipt,
  Store,
  type LucideIcon,
} from "lucide-react";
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
import { Logo } from "@/components/brand/Logo";
import { APP_NAV } from "@/components/navigation/links";
import { useWallet } from "@/contexts/WalletContext";
import { APP_NETWORK } from "@/lib/stellarWallet";
import { shopLabel, shortAddress } from "@/lib/sellerFormat";
import { SELLER_COPY } from "@/content/seller";
import {
  useEarnings,
  useSellerAccount,
  useSellerLinks,
} from "@/components/seller/useSeller";

const COPY = SELLER_COPY.app;

const ICONS: Record<string, LucideIcon> = {
  "/app": LayoutDashboard,
  "/app/links": Link2,
  "/app/sales": Receipt,
  "/app/withdrawals": ArrowDownToLine,
  "/app/shop": Store,
};

export function AppSidebar() {
  const pathname = usePathname();
  const wallet = useWallet();
  const me = useSellerAccount();
  const links = useSellerLinks();
  const earnings = useEarnings();
  const { setOpenMobile } = useSidebar();
  const close = () => setOpenMobile(false);

  const name = me.data?.displayName ?? null;
  const initial = name ? [...name.trim()][0]?.toUpperCase() : null;
  const counts: Record<string, number | undefined> = {
    "/app/links": links.data?.length,
    "/app/sales": earnings.data?.totals.count,
  };

  return (
    <Sidebar>
      <SidebarHeader className="gap-4 p-4">
        <Link href="/app" onClick={close} aria-label="Paylight dashboard">
          <Logo />
        </Link>

        {wallet.signedIn && wallet.address ? (
          <Link
            href="/app/shop"
            onClick={close}
            className="flex items-center gap-3 rounded-[12px] border border-border p-2.5 hover:border-foreground"
          >
            <span
              aria-hidden
              className="grid size-9 shrink-0 place-items-center rounded-full bg-sun font-display"
            >
              {initial}
            </span>
            <span className="min-w-0">
              <span className="block truncate font-bold">
                {shopLabel(name)}
              </span>
              <span className="block font-mono text-xs text-muted-foreground">
                {shortAddress(wallet.address)}
              </span>
            </span>
          </Link>
        ) : null}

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

      <SidebarFooter className="gap-2 border-t border-border p-4 text-sm">
        {APP_NETWORK === "testnet" && (
          <span className="self-start rounded-pill border border-border bg-sun-wash px-2.5 py-0.5 text-xs font-semibold">
            {COPY.testMode}
          </span>
        )}
        <Link
          href="/"
          className="inline-flex items-center gap-2 py-1 font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> {COPY.backToSite}
        </Link>
        {wallet.address && (
          <button
            onClick={() => wallet.disconnect()}
            className="inline-flex items-center gap-2 py-1 text-left font-semibold text-destructive"
          >
            <LogOut className="size-4" /> {COPY.disconnect}
          </button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
