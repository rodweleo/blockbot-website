import { Check } from "lucide-react";
import { HOME } from "@/content/home";
import { HERO_STEP_DELAYS_MS } from "./heroTiming";

const delay = (i: number) => ({
  animationDelay: `${HERO_STEP_DELAYS_MS[i]}ms`,
});

/** The hero's "show it working" card: three steps, then a sale. */
export function HeroSteps() {
  return (
    <figure className="relative rounded-card border-[1.5px] border-foreground bg-card p-5 shadow-sun sm:p-6">
      <figcaption className="absolute -top-3 right-5 rounded-pill border border-border bg-background px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
        {HOME.heroTag}
      </figcaption>
      <ol className="space-y-3">
        {HOME.steps.map((step, i) => (
          <li
            key={step}
            className="hero-reveal flex items-center gap-3"
            style={delay(i)}
          >
            <span
              aria-hidden
              className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {i + 1}
            </span>
            <span className="font-semibold">{step}</span>
          </li>
        ))}
      </ol>
      <p
        className="hero-reveal hero-sale tabular mt-5 flex items-center gap-2 rounded-lg bg-ok-bg px-3 py-2.5 text-sm font-bold text-ok"
        style={delay(3)}
      >
        <Check aria-hidden className="size-4 shrink-0" />
        {HOME.sale}
      </p>
    </figure>
  );
}
