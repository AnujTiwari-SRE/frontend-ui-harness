// Clean-room pattern (21st.dev category: Footers). Original implementation.
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type FooterMultiColumnProps = {
  brand: ReactNode;
  tagline?: string;
  columns: { heading: string; links: { label: string; href: string }[] }[];
  legalLine: string;
  legalLinks?: { label: string; href: string }[];
  className?: string;
};

export function FooterMultiColumn({ brand, tagline, columns, legalLine, legalLinks = [], className }: FooterMultiColumnProps) {
  return (
    <footer className={cn("border-t border-border bg-surface px-4 py-12 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            {brand}
            {tagline ? <p className="mt-4 max-w-xs text-sm text-pretty text-muted-foreground">{tagline}</p> : null}
          </div>
          {columns.map((column) => (
            <nav key={column.heading} aria-label={column.heading}>
              <h2 className="text-sm font-medium text-foreground">{column.heading}</h2>
              <ul className="mt-4 flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{link.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <p className="text-xs text-muted-foreground">{legalLine}</p>
          {legalLinks.length ? (
            <ul className="flex gap-4">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{link.label}</a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
export default FooterMultiColumn;
