// Small pieces of the seller app's Overview, as plain logic.

/** "Good afternoon, Amina" by local hour; no name, no comma. */
export function greeting(
  hour: number,
  name: string | null | undefined,
): string {
  const part =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
        ? "Good afternoon"
        : "Good evening";
  return name?.trim() ? `${part}, ${name.trim()}` : part;
}

export interface OnboardingState {
  hasName: boolean;
  links: number;
  sales: number;
  usdcReady: boolean;
}

export interface OnboardingStep {
  id: "name" | "link" | "share" | "usdc";
  label: string;
  href: string;
  done: boolean;
}

/** The Overview's "Get started" checklist. A first sale means it was shared. */
export function onboardingSteps(s: OnboardingState): OnboardingStep[] {
  return [
    { id: "name", label: "Name your shop", href: "/app/shop", done: s.hasName },
    {
      id: "link",
      label: "Create your first link",
      href: "/app/new",
      done: s.links > 0,
    },
    {
      id: "share",
      label: "Share it where your audience hangs out",
      href: "/app/links",
      done: s.sales > 0,
    },
    {
      id: "usdc",
      label: "Turn on USDC to get paid in digital dollars",
      href: "/app/shop",
      done: s.usdcReady,
    },
  ];
}
