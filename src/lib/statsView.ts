import type { PublicStats } from "./linksApi";

export interface StatCardData {
  label: string;
  value: string;
}

const count = (n: number) => n.toLocaleString("en-US");

/** Public totals as labelled values. Amounts stay exact strings. */
export function toStatCards(s: PublicStats): StatCardData[] {
  return [
    { label: "Creators", value: count(s.sellers) },
    { label: "Links", value: count(s.links) },
    { label: "Sales", value: count(s.sales) },
    // Gross volume (before Paylight's 10%), so it's what buyers paid.
    { label: "Paid by buyers in USDC", value: s.volume.USDC },
    { label: "Paid by buyers in XLM", value: s.volume.XLM },
  ];
}
