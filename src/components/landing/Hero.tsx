import Link from "next/link";
import { HOME } from "@/content/home";
import { HeroSteps } from "./HeroSteps";

export function Hero() {
  const [before, after] = HOME.hero.title.split(HOME.hero.highlight);
  return (
    <section className="container mx-auto grid items-center gap-12 px-4 pt-12 pb-20 sm:pt-20 md:grid-cols-[1.15fr_1fr] md:gap-16">
      <div>
        <h1 className="font-display text-[clamp(2.75rem,7vw,4.5rem)] leading-[1.02] text-balance">
          {before}
          <span className="sun-highlight">{HOME.hero.highlight}</span>
          {after}
        </h1>
        <p className="mt-6 max-w-[46ch] text-lg text-muted-foreground">
          {HOME.hero.lead}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            href="/app/new"
            className="press rounded-pill bg-primary px-6 py-3.5 font-bold text-primary-foreground hover:bg-primary/90"
          >
            {HOME.hero.cta}
          </Link>
          <Link href="#how-it-works" className="font-semibold underline">
            {HOME.hero.secondary}
          </Link>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          {HOME.hero.testMode}
        </p>
      </div>
      <HeroSteps />
    </section>
  );
}
