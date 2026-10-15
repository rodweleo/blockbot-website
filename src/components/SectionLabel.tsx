import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}

/** Older pages pass "// label" strings; show them as plain sentence case. */
function clean(node: React.ReactNode): React.ReactNode {
  if (typeof node !== "string") return node;
  const text = node.replace(/^\s*\/\/\s*/, "").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function SectionLabel({
  children,
  right,
  className,
}: SectionLabelProps) {
  return (
    <div className={cn("mb-6 flex items-end justify-between", className)}>
      <span className="text-sm font-semibold text-muted-foreground">
        {clean(children)}
      </span>
      {right && <span className="text-sm text-muted-foreground">{right}</span>}
    </div>
  );
}
