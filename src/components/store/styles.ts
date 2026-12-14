import { STORE_COPY } from "@/content/store";

export const card = "rounded-card border border-border bg-card";
export const primaryButton =
  "press inline-flex items-center justify-center gap-2 rounded-pill bg-primary px-5 py-2.5 font-bold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50";
export const secondaryButton =
  "press inline-flex items-center justify-center gap-2 rounded-pill border border-border bg-card px-5 py-2.5 font-bold hover:border-foreground disabled:opacity-50";
export const smallButton =
  "press inline-flex items-center gap-1.5 rounded-pill border border-border px-3 py-1.5 text-sm font-semibold hover:border-foreground disabled:opacity-50";
export const field =
  "w-full min-w-0 rounded-[10px] border border-border bg-card px-3 py-2.5 focus:border-foreground focus:outline-none";
export const label = "mb-1.5 block text-sm font-semibold";
export const hint = "mt-1.5 text-sm text-muted-foreground";

export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : STORE_COPY.error;
