"use client";

import Link from "next/link";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app/AppSidebar";
import { Logo } from "@/components/brand/Logo";
import { SellerGate } from "@/components/seller/SellerGate";
import { SELLER_COPY } from "@/content/seller";

/** The seller app: sidebar on the left, the signed-in page on the right. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-background">
        {/* Phones: the sidebar becomes a drawer behind this bar. */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-sm md:hidden">
          <SidebarTrigger aria-label={SELLER_COPY.app.openMenu} />
          <Link href="/app" aria-label="Paylight dashboard">
            <Logo />
          </Link>
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          <SellerGate>{children}</SellerGate>
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
