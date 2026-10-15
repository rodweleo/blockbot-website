"use client";

import { usePathname } from "next/navigation";
import { isAppRoute } from "@/components/navigation/links";

/** The marketing menu and footer; the seller app (/app) has its own sidebar. */
export function MarketingOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return isAppRoute(pathname ?? "") ? null : <>{children}</>;
}
