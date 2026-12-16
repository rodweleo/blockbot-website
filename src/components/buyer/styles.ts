// Shared class names for the buyer pages (match the seller app's cards and
// buttons). Buttons are at least 44 px tall for touch.

export const card = "rounded-card border border-border bg-card";

const button =
  "press inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-60";

export const primaryButton = `${button} bg-primary text-primary-foreground hover:bg-primary/90`;
export const secondaryButton = `${button} border border-border bg-background hover:border-foreground`;

export const input =
  "w-full min-h-11 rounded-[10px] border border-border bg-background px-3 py-2.5 text-base focus:border-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30 aria-[invalid=true]:border-destructive";

export const textLink =
  "font-semibold underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
