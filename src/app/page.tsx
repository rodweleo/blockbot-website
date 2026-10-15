import { Hero } from "@/components/landing/Hero";
import {
  BuyerPreview,
  DevelopersTeaser,
  ExamplesShelf,
  Faq,
  FinalCta,
  HowItWorks,
  WebsitePaywallSoon,
} from "@/components/landing/HomeSections";

export default function Home() {
  return (
    <main>
      <Hero />
      <ExamplesShelf />
      <HowItWorks />
      <BuyerPreview />
      <WebsitePaywallSoon />
      <DevelopersTeaser />
      <Faq />
      <FinalCta />
    </main>
  );
}
