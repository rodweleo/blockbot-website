import { Hero } from "@/components/landing/Hero";
import {
  BuyerPreview,
  DevelopersTeaser,
  ExamplesShelf,
  Faq,
  FinalCta,
  HowItWorks,
  WebsitePaywall,
} from "@/components/landing/HomeSections";

export default function Home() {
  return (
    <main>
      <Hero />
      <ExamplesShelf />
      <HowItWorks />
      <BuyerPreview />
      <WebsitePaywall />
      <DevelopersTeaser />
      <Faq />
      <FinalCta />
    </main>
  );
}
