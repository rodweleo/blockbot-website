import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { HOME } from "@/content/home";

const h2 = "font-display text-3xl leading-tight sm:text-4xl text-balance";
const button =
  "press inline-flex rounded-pill bg-primary px-6 py-3.5 font-bold text-primary-foreground hover:bg-primary/90";

export function ExamplesShelf() {
  return (
    <section
      aria-labelledby="examples"
      className="container mx-auto px-4 py-16"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="examples" className={h2}>
          {HOME.examplesTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{HOME.examplesNote}</p>
      </div>
      <ul className="mt-8 grid border-t border-border sm:grid-cols-2 sm:gap-x-12">
        {HOME.examples.map((e) => (
          <li
            key={e.title}
            className="flex items-center justify-between gap-4 border-b border-border py-4"
          >
            <span className="min-w-0">
              <span className="block font-semibold">{e.title}</span>
              <span className="block text-sm text-muted-foreground">
                {e.meta}
              </span>
            </span>
            <span className="tabular shrink-0 rounded-pill bg-sun px-3 py-1 text-sm font-bold">
              {e.price}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-title"
      className="scroll-mt-24 border-y border-border bg-card"
    >
      <div className="container mx-auto grid gap-14 px-4 py-20 lg:grid-cols-2">
        <div>
          <h2 id="how-title" className={h2}>
            {HOME.howTitle}
          </h2>
          <ol className="mt-8 space-y-8">
            {HOME.how.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span
                  aria-hidden
                  className="font-display text-3xl leading-none text-muted-foreground"
                >
                  {i + 1}
                </span>
                <span>
                  <span className="block text-lg font-bold">{s.title}</span>
                  <span className="mt-1 block max-w-[52ch] text-muted-foreground">
                    {s.body}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
        <dl className="grid content-start gap-x-10 gap-y-8 sm:grid-cols-2 lg:pt-16">
          {HOME.getPaid.map((p) => (
            <div key={p.title}>
              <dt className="text-lg font-bold">{p.title}</dt>
              <dd className="mt-1 text-muted-foreground">{p.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function BuyerPreview() {
  return (
    <section
      aria-labelledby="buyer-title"
      className="container mx-auto grid items-center gap-12 px-4 py-20 md:grid-cols-2"
    >
      <div>
        <h2 id="buyer-title" className={h2}>
          {HOME.buyerTitle}
        </h2>
        <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
          {HOME.buyerBody}
        </p>
      </div>
      {/* A static picture of the buyer page's card. */}
      <div
        aria-hidden
        className="mx-auto w-full max-w-sm rounded-card border-[1.5px] border-foreground bg-card p-6"
      >
        <p className="text-sm text-muted-foreground">
          Sold by Amina&apos;s Kitchen
        </p>
        <p className="mt-1 text-lg font-bold">Grandma&apos;s chili recipe</p>
        <p className="text-sm text-muted-foreground">PDF · 1.2 MB</p>
        <p className="tabular mt-5 font-display text-4xl">2 USDC</p>
        <p className="text-sm text-muted-foreground">
          One payment, open for 30 days
        </p>
        <span className="mt-5 block rounded-pill bg-primary py-3 text-center font-bold text-primary-foreground">
          Pay and open
        </span>
      </div>
    </section>
  );
}

export function WebsitePaywall() {
  return (
    <section aria-labelledby="website-title" className="bg-sun-wash">
      <div className="container mx-auto grid items-center gap-10 px-4 py-16 md:grid-cols-2">
        <div>
          <h2 id="website-title" className={h2}>
            {HOME.websiteTitle}
          </h2>
          <p className="mt-3 max-w-[52ch] text-lg text-muted-foreground">
            {HOME.websiteBody}
          </p>
          <ul className="mt-5 space-y-2">
            {HOME.websitePoints.map((p) => (
              <li key={p} className="flex gap-2.5">
                <Check aria-hidden className="mt-1 size-4 shrink-0" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <Link href="/app/new" className={`${button} mt-7`}>
            {HOME.websiteCta}
          </Link>
        </div>
        {/* A static picture of a blog post with the pay box in it. */}
        <div
          aria-hidden
          className="mx-auto w-full max-w-md rounded-card border border-border bg-card p-5 font-serif"
        >
          <p className="text-xl font-bold">Ten things I learned selling recipes</p>
          <p className="mt-2 text-sm text-muted-foreground">
            The intro is free for everyone. The good part is below.
          </p>
          <div className="mt-4 rounded-card border-[1.5px] border-foreground bg-card p-4 font-sans">
            <p className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-bold text-foreground">
                <span className="size-2.5 rounded-full bg-sun" />
                Paylight
              </span>
              One payment, open for 30 days
            </p>
            <p className="tabular mt-2 font-display text-2xl">1 USDC</p>
            <span className="mt-3 block rounded-pill bg-primary py-2.5 text-center text-sm font-bold text-primary-foreground">
              Pay and unlock
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DevelopersTeaser() {
  return (
    <section className="container mx-auto px-4 py-20">
      <h2 className={h2}>{HOME.developersTitle}</h2>
      <p className="mt-3 max-w-[52ch] text-muted-foreground">
        {HOME.developersBody}
      </p>
      <Link href="/developers" className="mt-4 inline-block font-bold underline">
        {HOME.developersCta}
      </Link>
    </section>
  );
}

export function Faq() {
  return (
    <section
      aria-labelledby="faq-title"
      className="container mx-auto max-w-3xl px-4 py-16"
    >
      <h2 id="faq-title" className={h2}>
        {HOME.faqTitle}
      </h2>
      <div className="mt-8 border-t border-border">
        {HOME.faq.map((f) => (
          <details key={f.q} className="group border-b border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-bold">
              {f.q}
              <Plus
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-[cubic-bezier(0.23,1,0.32,1)]"
              />
            </summary>
            <p className="max-w-[62ch] pb-5 text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="container mx-auto px-4 py-20 text-center">
      <h2 className="font-display text-4xl text-balance sm:text-5xl">
        {HOME.finalTitle}
      </h2>
      <Link href="/app/new" className={`${button} mt-8`}>
        {HOME.finalCta}
      </Link>
    </section>
  );
}
