import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FOOTER_GROUPS } from "@/components/navigation/links";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-border bg-card">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="space-y-3">
            <Logo />
            <p className="max-w-xs text-sm text-muted-foreground">
              Get paid for anything you share.
            </p>
          </div>
          {FOOTER_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-2.5">
              <h2 className="text-sm font-semibold">{group.title}</h2>
              {group.links.map((l) =>
                l.external ? (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {l.label}
                  </a>
                ) : (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {l.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>
        <p className="mt-12 border-t border-border pt-6 text-sm text-muted-foreground">
          Built on Stellar · Test mode: no real money moves
        </p>
      </div>
    </footer>
  );
}
