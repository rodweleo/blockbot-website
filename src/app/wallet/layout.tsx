import type { Metadata } from "next";
import { BuyerProvider } from "@/contexts/BuyerContext";

export const metadata: Metadata = {
  title: "Your wallet",
  robots: { index: false },
};

export default function WalletLayout({ children }: { children: React.ReactNode }) {
  return <BuyerProvider>{children}</BuyerProvider>;
}
