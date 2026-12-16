import type { Metadata } from "next";
import { BuyerProvider } from "@/contexts/BuyerContext";

export const metadata: Metadata = {
  title: "Connect an AI app",
  robots: { index: false },
  // The request id is a secret: don't leak it to other sites.
  referrer: "no-referrer",
};

export default function ConnectLayout({ children }: { children: React.ReactNode }) {
  return <BuyerProvider>{children}</BuyerProvider>;
}
