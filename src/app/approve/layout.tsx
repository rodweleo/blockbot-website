import type { Metadata } from "next";
import { BuyerProvider } from "@/contexts/BuyerContext";

export const metadata: Metadata = {
  title: "Approve a purchase",
  robots: { index: false },
  // Approval ids are secrets: don't leak them to other sites.
  referrer: "no-referrer",
};

export default function ApproveLayout({ children }: { children: React.ReactNode }) {
  return <BuyerProvider>{children}</BuyerProvider>;
}
