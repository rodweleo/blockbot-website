import { cn } from "@/lib/utils";

// Paylight wordmark: a sun dot and the name. A designed logo comes later.
export function Logo({
  size = "sm",
  className,
}: {
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-display text-foreground",
        size === "lg" ? "gap-2.5 text-3xl" : "gap-2 text-xl",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "rounded-full bg-sun ring-sun-halo",
          size === "lg" ? "size-6 ring-4" : "size-4 ring-[3px]",
        )}
      />
      Paylight
    </span>
  );
}
