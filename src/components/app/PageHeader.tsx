/** Title and one-line lead at the top of each app page. */
export function PageHeader({
  title,
  lead,
  action,
}: {
  title: string;
  lead?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
        {lead && (
          <p className="mt-2 max-w-[62ch] text-muted-foreground">{lead}</p>
        )}
      </div>
      {action}
    </header>
  );
}
