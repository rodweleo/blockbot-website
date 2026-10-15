import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import { NavBar } from "@/components/navigation";
import Footer from "@/components/Footer";
import { MarketingOnly } from "@/components/MarketingOnly";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const description =
  "Recipes, class notes, templates, photos, guides. Set a price, share one link, and keep 90% of every sale. Paid in seconds on Stellar.";

export const metadata: Metadata = {
  title: {
    default: "Paylight: get paid for anything you share",
    template: "%s · Paylight",
  },
  description,
  openGraph: {
    title: "Paylight: get paid for anything you share",
    description,
    siteName: "Paylight",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body>
        <Providers>
          <MarketingOnly>
            <NavBar />
          </MarketingOnly>
          {children}
          <MarketingOnly>
            <Footer />
          </MarketingOnly>
        </Providers>
      </body>
    </html>
  );
}
