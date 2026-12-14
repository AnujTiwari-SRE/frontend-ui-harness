import type { ReactNode } from "react";
import { cn } from "../../../lib/utils";
import type { FooterColumn, FooterLink } from "./GiantWordmarkFooter";

export type LegalGridFooterProps = {
  brand: ReactNode;
  description?: string;
  columns?: FooterColumn[];
  legalLinks?: FooterLink[];
  /** Registered entity line, address, registration numbers — supplied facts only. */
  entityLine?: string;
  copyright?: string;
  locale?: ReactNode;
  assumed?: boolean;
  className?: string;
};

const linkCls = "text-[13px] leading-5 text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";

/**
 * Small-type legal grid: dense link columns over a hairline legal bar.
 * The workhorse for SaaS/devtool sites with many destinations and real
 * compliance copy. Density is the point — keep type small, targets 24px+.
 */
export function LegalGridFooter({ brand, description, columns = [], legalLinks = [], entityLine, copyright, locale, assumed = false, className }: LegalGridFooterProps) {
  return (
    <footer data-assumed={assumed ? "footer-content" : undefined} className={cn("border-t border-border bg-background text-foreground", className)}>
      <div className="mx-auto w-full max-w-[var(--container-content)] px-[var(--container-gutter)] py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
          <div className="space-y-3">
            <div className="text-base font-semibold">{brand}</div>
            {description ? <p className="max-w-xs text-[13px] leading-5 text-muted-foreground">{description}</p> : null}
            {assumed ? <span data-assumed-badge className="inline-block rounded-full border border-warning-border bg-warning-subtle px-3 py-1 text-xs font-medium">Sample content — replace before launch</span> : null}
          </div>
          {columns.map((col) => (
            <nav key={col.heading} aria-label={col.heading}>
              <h2 className="pb-3 text-xs font-semibold uppercase tracking-widest text-foreground">{col.heading}</h2>
              <ul className="space-y-1">{col.links.map((l) => <li key={l.href + l.label}><a className={cn(linkCls, "inline-block py-0.5")} href={l.href}>{l.label}</a></li>)}</ul>
            </nav>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
          <div className="space-y-1">
            {copyright ? <p className="text-xs text-muted-foreground">{copyright}</p> : null}
            {entityLine ? <p className="text-xs text-muted-foreground">{entityLine}</p> : null}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {legalLinks.length ? <nav aria-label="Legal"><ul className="flex flex-wrap gap-4">{legalLinks.map((l) => <li key={l.href}><a className={cn(linkCls, "text-xs")} href={l.href}>{l.label}</a></li>)}</ul></nav> : null}
            {locale}
          </div>
        </div>
      </div>
    </footer>
  );
}
export default LegalGridFooter;
