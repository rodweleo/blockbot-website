import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";
import { NavBar } from "@/components/navigation";
import Footer from "@/components/Footer";
import { MarketingOnly } from "@/components/MarketingOnly";
import { connection } from "next/server";
import { PUBLIC_ENV_ATTRIBUTE, publicEnvAttribute } from "@/lib/publicEnv";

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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Render per request, so the public settings below come from this server's environment
  // (approval or production) and not from the build.
  await connection();
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${bricolage.variable} h-full antialiased`}
      // On <html>, so it exists before any script runs (see src/lib/publicEnv.ts).
      {...{ [PUBLIC_ENV_ATTRIBUTE]: publicEnvAttribute() }}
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
