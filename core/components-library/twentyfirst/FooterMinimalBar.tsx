// Clean-room pattern (21st.dev category: Footers). Original implementation.
import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";

export type FooterMinimalBarProps = {
  brand: ReactNode;
  legalLine: string;
  links?: { label: string; href: string }[];
  className?: string;
};

export function FooterMinimalBar({ brand, legalLine, links = [], className }: FooterMinimalBarProps) {
  return (
    <footer className={cn("border-t border-border bg-background px-4 py-6 sm:px-6 lg:px-8", className)}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {brand}
          <p className="text-xs text-muted-foreground">{legalLine}</p>
        </div>
        {links.length ? (
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </footer>
  );
}
export default FooterMinimalBar;
