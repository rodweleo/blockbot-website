import type { StatCardData } from "@/lib/statsView";

/** One total in the /stats row: shown value first, label under it. */
export function StatCard({ label, value }: StatCardData) {
  return (
    <div className="flex min-w-0 flex-col-reverse border-t-[1.5px] border-foreground pt-4">
      <dt className="mt-1 text-sm font-semibold text-muted-foreground">
        {label}
      </dt>
      <dd className="tabular truncate font-display text-4xl" title={value}>
        {value}
      </dd>
    </div>
  );
}
